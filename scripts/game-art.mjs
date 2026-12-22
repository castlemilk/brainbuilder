import { execFileSync } from "node:child_process";
import {
  constants, copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const art = fileURLToPath(new URL("../game-art/", import.meta.url));
const macBlender = "/Applications/Blender.app/Contents/MacOS/Blender";
const usage = "Usage: node scripts/game-art.mjs check [slug] | build <slug> | export <slug> [source.blend]";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const positive = n => Number.isSafeInteger(n) && n > 0;

function requireThat(ok, reason) {
  if (!ok) throw new Error(reason);
}

function manifest(folder) {
  const spec = JSON.parse(readFileSync(join(folder, "pack.json"), "utf8"));
  requireThat(positive(spec.maxBytes) && Object.keys(spec.models ?? {}).length, "Expected maxBytes and models in pack.json");
  const names = new Set();
  for (const [name, model] of Object.entries(spec.models)) {
    requireThat(positive(model.triangles) && Array.isArray(model.parts), `Invalid budget or parts for ${name}`);
    for (const key of [name, `${name}-body`, ...model.parts]) {
      requireThat(typeof key === "string" && slugPattern.test(key) && !names.has(key), `Invalid or duplicate name: ${key}`);
      names.add(key);
    }
  }
  return spec;
}

// The exporter writes a single scene and two aligned chunks, JSON then BIN.
// Read them directly so checks need neither Blender nor a graphics context.
function unpack(file, maxBytes) {
  requireThat(statSync(file).size <= maxBytes, `GLB exceeds ${maxBytes} bytes`);
  const data = readFileSync(file);
  requireThat(data.length >= 28 && data.toString("ascii", 0, 4) === "glTF"
    && data.readUInt32LE(4) === 2 && data.readUInt32LE(8) === data.length, "Invalid GLB header or length");
  let offset = 12;
  function chunk(type) {
    requireThat(offset + 8 <= data.length && data.toString("ascii", offset + 4, offset + 8) === type, `Expected GLB ${type} chunk`);
    const n = data.readUInt32LE(offset);
    offset += 8 + n;
    requireThat(n > 0 && n % 4 === 0 && offset <= data.length, `Invalid GLB ${type} length`);
    return data.subarray(offset - n, offset);
  }
  const doc = JSON.parse(chunk("JSON").toString("utf8"));
  const bin = chunk("BIN\0");
  requireThat(offset === data.length && doc.asset?.version === "2.0", "Expected GLB 2.0 without extra chunks");
  for (const field of ["animations", "textures", "images", "skins", "cameras"]) {
    requireThat(!doc[field]?.length, `Unexpected ${field} in vertex-painted pack`);
  }
  const buffer = doc.buffers?.[0];
  requireThat(doc.buffers?.length === 1 && !("uri" in buffer), "Expected one embedded buffer, no external files");
  requireThat(positive(buffer.byteLength) && bin.length - buffer.byteLength >= 0
    && bin.length - buffer.byteLength <= 3, "Invalid binary buffer length");
  return { doc, bin, bytes: data.length };
}

function countTriangles(doc, bin, primitive, name) {
  function attribute(id, semantic, types, components) {
    const value = doc.accessors?.[id];
    requireThat(Number.isInteger(id) && value && types.includes(value.type) && components.includes(value.componentType)
      && positive(value.count) && !value.sparse, `${name}: invalid or missing ${semantic}`);
    const view = doc.bufferViews?.[value.bufferView];
    const start = view?.byteOffset ?? 0, skip = value.byteOffset ?? 0;
    const size = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 }[value.componentType];
    const width = size * ({ SCALAR: 1, VEC3: 3, VEC4: 4 }[value.type]);
    const stride = view?.byteStride ?? width;
    requireThat(view?.buffer === 0 && positive(view.byteLength) && positive(stride) && stride >= width
      && [start, skip].every(n => Number.isSafeInteger(n) && n >= 0 && n % size === 0)
      && start + view.byteLength <= doc.buffers[0].byteLength
      && skip + (value.count - 1) * stride + width <= view.byteLength, `${name}: ${semantic} outside buffer`);
    return { ...value, offset: start + skip, stride, size };
  }

  requireThat((primitive.mode ?? 4) === 4 && !primitive.targets, `${name}: expected static triangles`);
  const attrs = primitive.attributes;
  const pos = attribute(attrs?.POSITION, "POSITION", ["VEC3"], [5126]);
  const paint = attribute(attrs?.COLOR_0, "COLOR_0", ["VEC3", "VEC4"], [5121, 5123, 5126]);
  requireThat(paint.count === pos.count && (paint.componentType === 5126 || paint.normalized === true),
    `${name}: invalid vertex colors`);
  let count = pos.count;
  if (primitive.indices !== undefined) {
    const indices = attribute(primitive.indices, "indices", ["SCALAR"], [5121, 5123, 5125]);
    count = indices.count;
    for (let i = 0; i < count; i++) {
      const vertex = bin.readUIntLE(indices.offset + i * indices.stride, indices.size);
      requireThat(vertex < pos.count, `${name}: vertex index out of range`);
    }
  }
  requireThat(count % 3 === 0, `${name}: incomplete triangle`);
  return count / 3;
}

function validate(file, spec) {
  const { doc, bin, bytes } = unpack(file, spec.maxBytes);
  const used = new Set();
  function children(ids, expected, label) {
    requireThat(Array.isArray(ids) && ids.length === expected.length, `${label}: expected ${expected.join(", ")}`);
    const nodes = new Map();
    for (const id of ids) {
      const node = doc.nodes?.[id];
      requireThat(Number.isInteger(id) && node && !used.has(id) && expected.includes(node.name) && !nodes.has(node.name),
        `${label}: unexpected or duplicate node ${node?.name ?? id}`);
      nodes.set(node.name, node);
      used.add(id);
    }
    return nodes;
  }

  requireThat(doc.scenes?.length === 1 && (doc.scene ?? 0) === 0, "Expected exactly one scene");
  const roots = children(doc.scenes[0].nodes, Object.keys(spec.models), "Model roots");
  const counts = [];
  for (const [name, root] of roots) {
    requireThat(root.mesh === undefined, `${name}: root must be an Empty`);
    const model = spec.models[name];
    const parts = children(root.children, [`${name}-body`, ...model.parts], `${name} parts`);
    let triangles = 0;
    for (const [key, part] of parts) {
      const primitives = doc.meshes?.[part.mesh]?.primitives;
      requireThat(!part.children?.length && Number.isInteger(part.mesh) && primitives?.length, `${key}: expected a mesh`);
      for (const primitive of primitives) triangles += countTriangles(doc, bin, primitive, key);
    }
    requireThat(triangles <= model.triangles, `${name}: ${triangles} exceeds ${model.triangles} triangles`);
    counts.push(`${name} ${triangles}/${model.triangles}`);
  }
  requireThat(used.size === doc.nodes.length, "Unreachable nodes in pack");
  return `${bytes}/${spec.maxBytes} bytes, triangles: ${counts.join(", ")}`;
}

function processPack(command, slug, source) {
  requireThat(slugPattern.test(slug), `Invalid pack slug: ${slug}`);
  const folder = join(art, slug);
  const spec = manifest(folder);
  const glb = join(folder, slug + ".glb");
  if (command === "check") return validate(glb, spec);

  const editable = join(folder, slug + ".blend");
  const input = command === "build" ? "-" : resolve(source ?? editable);
  if (input !== "-") requireThat(input.endsWith(".blend") && statSync(input).isFile(), "Expected a .blend source");
  // Stage next to the destination so the validated GLB can be installed in one rename.
  const stage = mkdtempSync(join(folder, ".export-"));
  try {
    const blender = process.env.BLENDER_BIN || (existsSync(macBlender) ? macBlender : "blender");
    execFileSync(blender, [
      "--background", "--factory-startup", "--threads", "2", "--disable-autoexec", "--python-exit-code", "1",
      "--python", join(art, "export.py"), "--", folder, stage, input,
    ], { stdio: "inherit" });

    const candidate = join(stage, slug + ".glb");
    const report = validate(candidate, spec);
    if (command === "build") {
      const generated = join(stage, slug + ".blend");
      requireThat(statSync(generated).size > 0, "Missing generated Blender project");
      try {
        copyFileSync(generated, editable, constants.COPYFILE_EXCL);
      } catch (error) {
        if (error.code !== "EEXIST") throw error;
        renameSync(generated, join(folder, slug + ".generated.blend"));
        console.log(`Preserved ${slug}.blend. Wrote ${slug}.generated.blend instead.`);
      }
    }
    renameSync(candidate, glb);
    return report;
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function main([command, slug, source, ...extra]) {
  requireThat(["check", "build", "export"].includes(command) && !extra.length
    && (command === "check" || slug) && (command === "export" || source === undefined), usage);
  const packs = slug === undefined
    ? readdirSync(art).filter(name => existsSync(join(art, name, "pack.json")))
    : [slug];
  requireThat(packs.length, "No game art packs found");
  for (const pack of packs) console.log(`${pack}: ${processPack(command, pack, source)}`);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(`Game art check failed: ${error.message}`);
  process.exitCode = 1;
}
