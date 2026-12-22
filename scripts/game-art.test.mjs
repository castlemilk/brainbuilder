import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function trianglePack(edit = () => {}) {
  const doc = {
    asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [0] }],
    nodes: [{ name: "mill", children: [1, 2] }, { name: "mill-body", mesh: 0 }, { name: "sails", mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, COLOR_0: 1 }, indices: 2 }] }],
    accessors: [
      { bufferView: 0, type: "VEC3", componentType: 5126, count: 3 },
      { bufferView: 1, type: "VEC4", componentType: 5121, normalized: true, count: 3 },
      { bufferView: 2, type: "SCALAR", componentType: 5123, count: 3 },
    ],
    bufferViews: [{ buffer: 0, byteLength: 36 }, { buffer: 0, byteOffset: 36, byteLength: 12 },
      { buffer: 0, byteOffset: 48, byteLength: 6 }],
    buffers: [{ byteLength: 54 }],
  };
  const bin = Buffer.alloc(56);
  bin.writeFloatLE(1, 12);
  bin.writeFloatLE(1, 28);
  bin.fill(255, 36, 48);
  bin.writeUInt16LE(1, 50);
  bin.writeUInt16LE(2, 52);
  edit(doc, bin);
  const data = JSON.stringify(doc);
  const json = Buffer.from(data.padEnd(Math.ceil(data.length / 4) * 4));
  const header = Buffer.alloc(20), binary = Buffer.alloc(8);
  header.write("glTF");
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + json.length + bin.length, 8);
  header.writeUInt32LE(json.length, 12);
  header.write("JSON", 16);
  binary.writeUInt32LE(bin.length);
  binary.write("BIN", 4);
  return Buffer.concat([header, json, binary, bin]);
}

function fixture(t) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "game art-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const folder = join(dir, "game-art", "demo");
  mkdirSync(folder, { recursive: true });
  mkdirSync(join(dir, "scripts"));
  const cli = join(dir, "scripts", "game-art.mjs");
  copyFileSync(new URL("./game-art.mjs", import.meta.url), cli);
  const stub = join(dir, "fake blender");
  writeFileSync(stub, `#!/usr/bin/env node
    const fs = require("node:fs"), path = require("node:path");
    const args = process.argv.slice(2);
    fs.writeFileSync("invocation.json", JSON.stringify(args));
    const [, stage, source] = args.slice(-3);
    fs.copyFileSync("candidate.glb", path.join(stage, "demo.glb"));
    if (source === "-") fs.writeFileSync(path.join(stage, "demo.blend"), "generated");
  `, { mode: 0o755 });
  const put = (file, data) => writeFileSync(join(folder, file), data);
  const pack = { name: "Demo", maxBytes: 4096, models: { mill: { triangles: 2, parts: ["sails"] } } };
  put("pack.json", JSON.stringify(pack));
  put("candidate.glb", trianglePack());
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], {
    cwd: folder, env: { ...process.env, BLENDER_BIN: stub }, encoding: "utf8",
  });
  const read = file => readFileSync(join(folder, file), "utf8");
  return { folder, pack, put, read, run };
}

test("check finds all packs, counts repeated instances, and never runs Blender", t => {
  const { put, run, folder } = fixture(t);
  put("demo.glb", trianglePack());
  for (const args of [[], ["demo"]]) {
    const result = run("check", ...args);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /demo: .*mill 2\/2/);
  }
  assert(!readdirSync(folder).includes("invocation.json"));
  assert.match(run("check", "../demo").stderr, /Invalid pack slug/);
});

test("check rejects broken hierarchy, missing paint, bad geometry, and non-portable files", t => {
  const { put, run, pack } = fixture(t);
  const invalid = [
    [d => d.nodes[0].name = "unknown", /Model roots/],
    [d => d.nodes[2].name = "blade", /mill parts/],
    [d => d.nodes[0].children = [1, 1], /duplicate node/],
    [d => delete d.meshes[0].primitives[0].attributes.COLOR_0, /COLOR_0/],
    [d => d.accessors[1].count = 2, /vertex colors/],
    [d => d.accessors[0].count = 1000, /outside buffer/],
    [d => d.accessors[2].count = 2, /incomplete triangle/],
    [(_, bin) => bin.writeUInt16LE(9, 48), /index out of range/],
    [d => d.buffers[0].uri = "model.bin", /external files/],
    [d => d.animations = [{}], /animations/],
    [d => d.textures = [{}], /textures/],
  ];
  for (const [change, reason] of invalid) {
    put("demo.glb", trianglePack(change));
    const result = run("check");
    assert.equal(result.status, 1);
    assert.match(result.stderr, reason);
  }
  put("demo.glb", trianglePack());
  put("pack.json", JSON.stringify({ ...pack, maxBytes: 32 }));
  assert.match(run("check").stderr, /exceeds 32 bytes/);
  pack.models.mill.triangles = 1;
  put("pack.json", JSON.stringify(pack));
  assert.match(run("check").stderr, /exceeds 1 triangles/);
});

test("build stages a validated pair, preserves editable files, and export uses the selected project", t => {
  const { folder, put, read, run } = fixture(t);
  function invoke(...args) {
    const result = run(...args);
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(read("invocation.json"));
  }
  const args = invoke("build", "demo");
  assert.deepEqual(args.slice(0, -4), ["--background", "--factory-startup", "--threads", "2", "--disable-autoexec", "--python-exit-code", "1", "--python", join(folder, "..", "export.py")]);
  assert.equal(args.at(-1), "-");
  assert.equal(read("demo.blend"), "generated");
  put("demo.blend", "artist edits");
  invoke("build", "demo");
  assert.equal(read("demo.generated.blend"), "generated");
  assert.equal(read("demo.blend"), "artist edits");
  assert.equal(invoke("export", "demo").at(-1), join(folder, "demo.blend"));
  put("custom copy.blend", "custom");
  assert.equal(invoke("export", "demo", "custom copy.blend").at(-1), join(folder, "custom copy.blend"));
  assert.equal(read("custom copy.blend"), "custom");
  assert.equal(read("demo.blend"), "artist edits");
  const previous = read("demo.glb");
  put("candidate.glb", "invalid");
  assert.match(run("build", "demo").stderr, /Invalid GLB/);
  assert.equal(read("demo.glb"), previous);
  assert.equal(read("demo.blend"), "artist edits");
  assert(!readdirSync(folder).some(name => name.startsWith(".export-")));
});
