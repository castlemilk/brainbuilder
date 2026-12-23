import { layers, land, plateEdges, earthRadius, layerAt, type EarthFrame, type EdgeKind, type LayerId } from "@brainbuilder/courseware/kit";
import { BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshPhysicalMaterial, SphereGeometry, RepeatWrapping, SRGBColorSpace, Vector3, type Material } from "three";
import { clamp, lerp, type Stage } from "../../bench/stage";

/** One unit is about 2,100 km. */
const size = 3, middle = 3.75;
/** The wedge that comes out, from the Bering Sea round to the Pacific coast of America. Australia stays in view beside it. */
const wedge = { from: 172, wide: 96 };
const thickCrust = 70;
export const layerColour: Record<LayerId, string> = { crust: "#A9EBCB", mantle: "#FF5A36", outer: "#FFC800", inner: "#FFFFFF" };
const edgeColour: Record<EdgeKind, string> = { apart: "#FFC800", together: "#FF4B2E", past: "#FFFFFF" };
const radians = (degrees: number) => (degrees * Math.PI) / 180;
/** The same way round as the texture on a sphere: longitude 0 is halfway across it. */
const place = (lon: number, lat: number, radius: number) => { const phi = radians(lon + 180); return new Vector3(-Math.cos(phi) * Math.cos(radians(lat)) * radius, Math.sin(radians(lat)) * radius, Math.sin(phi) * Math.cos(radians(lat)) * radius); };

function paint(canvas: HTMLCanvasElement, edges: EarthFrame["edges"]) {
  const { width, height } = canvas, pen = canvas.getContext("2d")!;
  const x = (lon: number) => ((lon + 180) / 360) * width, y = (lat: number) => ((90 - lat) / 180) * height;
  pen.fillStyle = "#5570FF"; pen.fillRect(0, 0, width, height);
  pen.lineJoin = pen.lineCap = "round";
  pen.fillStyle = pen.strokeStyle = "#A9EBCB"; pen.lineWidth = width / 170;
  for (const path of land) { pen.beginPath(); path.forEach(([lon, lat], i) => (i ? pen.lineTo(x(lon), y(lat)) : pen.moveTo(x(lon), y(lat)))); pen.closePath(); pen.fill(); pen.stroke(); }
  // Antarctica runs along the bottom edge.
  pen.fillRect(0, y(-79), width, height);
  if (!edges) return;
  const draw = (kind: EdgeKind, colour: string, thick: number) => {
    pen.strokeStyle = colour; pen.lineWidth = thick;
    // A path can run past the date line, so it's drawn once each side of the seam.
    for (const edge of plateEdges) if (edge.kind === kind) for (const shift of [-360, 0, 360]) { pen.beginPath(); edge.path.forEach(([lon, lat], i) => (i ? pen.lineTo(x(lon + shift), y(lat)) : pen.moveTo(x(lon + shift), y(lat)))); pen.stroke(); }
  };
  const kinds: EdgeKind[] = ["apart", "together", "past"];
  for (const kind of kinds) draw(kind, "#101538", width / 105);
  for (const kind of kinds) draw(kind, edges === "all" ? "#FFFFFF" : edges === kind ? edgeColour[kind] : "#7F90E8", edges === kind ? width / 125 : width / 210);
}

/** Half a disc with a hole in it: one layer, seen where the wedge was cut. */
function face(from: number, to: number) {
  const steps = 72, points: number[] = [], index: number[] = [];
  for (let i = 0; i <= steps; i += 1) { const turn = -Math.PI / 2 + (i / steps) * Math.PI, c = Math.cos(turn), s = Math.sin(turn); points.push(c * from, s * from, 0, c * to, s * to, 0); if (i < steps) { const a = i * 2; index.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
  return geometry;
}
/** Part of a sphere with the map lined up as if it were a whole one. */
function shell(from: number, wide: number) {
  const geometry = new SphereGeometry(size, Math.round(wide / 3), 80, radians(from + 180), radians(wide));
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setX(i, (from + 180 + uv.getX(i) * wide) / 360);
  return geometry;
}

export type EarthScene = { show: (frame: EarthFrame, quick?: boolean) => void; /** Where to put each label, in pixels, or nothing when it's hidden. */ marks: () => Partial<Record<LayerId | "probe", { x: number; y: number }>>; dispose: () => void };
export function buildEarth(stage: Stage): EarthScene {
  const world = new Group(), globe = new Group(), door = new Group(), cut = new Group();
  world.position.y = middle; world.add(globe); globe.add(door, cut); stage.scene.add(world);
  const plastic = (more: ConstructorParameters<typeof MeshPhysicalMaterial>[0]) => new MeshPhysicalMaterial({ roughness: 0.38, clearcoat: 0.45, clearcoatRoughness: 0.25, ...more });
  const canvas = document.createElement("canvas"); canvas.width = 2048; canvas.height = 1024;
  const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8;
  // The bigger piece of shell starts past the date line and carries on round.
  map.wrapS = RepeatWrapping;
  const skin = plastic({ map, side: DoubleSide }), stand = plastic({ color: "#ffffff" }), rim = plastic({ color: "#ff4522" });
  const mesh = (geometry: BufferGeometry, material: Material, parent: Group) => { const one = new Mesh(geometry, material); one.castShadow = one.receiveShadow = true; parent.add(one); return one; };

  // One unbroken globe while it's shut, so there's no seam to spoil the surprise.
  const whole = mesh(shell(-180, 360), skin, globe), rest = mesh(shell(wedge.from + wedge.wide, 360 - wedge.wide), skin, globe);
  mesh(shell(wedge.from, wedge.wide), skin, door);
  const paints = Object.fromEntries(layers.map((layer) => [layer.id, plastic({ color: layerColour[layer.id], side: DoubleSide, clearcoat: 0.2 })])) as Record<LayerId, MeshPhysicalMaterial>;
  const reach = (depth: number) => (1 - depth / earthRadius) * size;
  const bands: [LayerId, number, number][] = [["crust", reach(thickCrust), size * 0.999], ["mantle", reach(layers[1].to), reach(thickCrust)], ["outer", 0, reach(layers[1].to)]];
  for (const [id, from, to] of bands) for (const lon of [wedge.from, wedge.from + wedge.wide]) mesh(face(from, to), paints[id], cut).rotation.y = radians(lon + 180) + Math.PI;
  mesh(new SphereGeometry(reach(layers[2].to), 48, 32), paints.inner, cut);
  const foot = mesh(new CylinderGeometry(1.15, 1.25, 0.34, 56), stand, new Group()), ring = mesh(new CylinderGeometry(1.25, 1.25, 0.14, 56), rim, new Group()), neck = mesh(new CylinderGeometry(0.34, 0.4, 0.7, 32), stand, new Group());
  foot.position.y = 0.31; ring.position.y = 0.07; neck.position.y = 0.7; stage.scene.add(foot, ring, neck);
  // The probe goes down one cut face, a little proud of it.
  const probe = new Group(), bead = mesh(new SphereGeometry(0.13, 24, 16), plastic({ color: "#101538" }), probe), halo = mesh(new SphereGeometry(0.2, 24, 16), plastic({ color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false }), probe), wire = mesh(new CylinderGeometry(0.035, 0.035, 1, 12).translate(0, 0.5, 0), bead.material as Material, probe);
  halo.castShadow = false; globe.add(probe);
  const slant = 34, side = wedge.from + wedge.wide;
  // Straight out of the face the probe rides on, towards the gap.
  const proud = place(side - 90, 0, 0.09);

  let open = 0, opening = 0, depth = 0, going = 0, turn = 0, turning = 0, tilt = 0, tilting = 0, lit: LayerId | undefined, painted: EarthFrame["edges"] | null = null, probing = false;
  const outward = place(wedge.from + wedge.wide / 2, 0, 1);
  /** Turn the world so a place faces the camera, going the short way round. */
  const facing = (lon: number) => { const p = place(lon, 0, 1), angle = stage.yaw - Math.atan2(p.x, p.z); return turn + Math.atan2(Math.sin(angle - turn), Math.cos(angle - turn)); };
  const settle = () => {
    globe.rotation.y = turn; world.rotation.x = tilt;
    whole.visible = open === 0; cut.visible = open > 0; rest.visible = open > 0; door.visible = open > 0 && open < 0.999; door.position.copy(outward).multiplyScalar(open * 2.6); door.scale.setScalar(1 - open * 0.999);
    probe.visible = probing && open > 0.5;
    const at = place(side, slant, reach(depth)).add(proud), top = place(side, slant, size * 1.06).add(proud);
    bead.position.copy(at); halo.position.copy(at); wire.position.copy(at); wire.scale.y = Math.max(0.001, at.distanceTo(top)); wire.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), top.clone().sub(at).normalize());
    for (const layer of layers) { const paint = paints[layer.id], dim = lit && lit !== layer.id; paint.color.set(layerColour[layer.id]).multiplyScalar(dim ? 0.6 : 1); paint.emissive.set(lit === layer.id ? layerColour[layer.id] : "#000000"); paint.emissiveIntensity = 0.28; }
  };
  stage.update = (seconds) => {
    const ease = stage.reducedMotion ? 1 : 1 - Math.exp(-seconds * 5);
    open = Math.abs(opening - open) < 0.002 ? opening : lerp(open, opening, ease); depth = Math.abs(going - depth) < 1 ? going : lerp(depth, going, stage.reducedMotion ? 1 : 1 - Math.exp(-seconds * 9)); turn = lerp(turn, turning, ease); tilt = lerp(tilt, tilting, ease);
    settle();
  };
  return {
    show(frame, quick) {
      if (painted !== frame.edges) { paint(canvas, frame.edges); map.needsUpdate = true; painted = frame.edges; }
      opening = frame.open ? 1 : 0; going = clamp(frame.depth ?? 0, 0, earthRadius); probing = frame.depth !== undefined;
      lit = frame.lit ?? (probing && going > 0 ? layerAt(going).id : undefined);
      turning = facing(frame.open ? wedge.from + wedge.wide / 2 - 14 : frame.face?.[0] ?? 134); tilting = frame.open ? 0.16 : radians(clamp(frame.face?.[1] ?? 0, -50, 50));
      if (quick) { open = opening; depth = going; turn = turning; tilt = tilting; settle(); }
    },
    marks() {
      world.updateMatrixWorld();
      const at = (point: Vector3) => stage.project(globe.localToWorld(point));
      if (open < 0.9) return {};
      if (probing) return { probe: at(place(side, slant, reach(depth)).add(proud)) };
      const on = (depthTo: number, lat: number) => at(place(side, lat, reach(depthTo)).add(proud));
      return { crust: on(35, 40), mantle: on(1450, 25), outer: on(3900, -30), inner: at(new Vector3(0, 0, 0)) };
    },
    dispose() { map.dispose(); },
  };
}
