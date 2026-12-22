import {
  BoxGeometry, BufferAttribute, CanvasTexture, CatmullRomCurve3, Color, DoubleSide, Group, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial,
  SphereGeometry, Sprite, SpriteMaterial, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { machineRules as rules } from "@brainbuilder/learning-model";
import { clamp, easeInOut, lerp, linear, snap, type Stage } from "../stage";
import type { Paint, Toolbox } from "../materials";
import type { BuildMachine } from "./kit";

type Peach = rules.Peach;
type Setting = { red: number; soft: number; blocks: number };
type Triple = [number, number, number];
const curveOf = (points: Triple[]) => new CatmullRomCurve3(points.map((point) => new Vector3(...point)));

/** Where marbles come to rest in a pan, a layer at a time. */
const pile: Triple[] = [];
for (let layer = 0; layer < 5; layer++) {
  const spots: Triple[] = [];
  const shift = (layer % 2) * 0.14;
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    const x = (i + (j % 2 ? 0.5 : 0)) * 0.285 + shift;
    const z = j * 0.247 + shift * 0.6;
    if (Math.hypot(x, z) < 0.7 - layer * 0.13) spots.push([x, 0.13 + layer * 0.225, z]);
  }
  pile.push(...spots.sort((a, b) => Math.hypot(a[0], a[2]) - Math.hypot(b[0], b[2])));
}

/** Two hoppers, two dials, a balance and a lamp. It weighs marbles, and the lamp follows the beam. */
export class PeachScale {
  readonly group = new Group();
  private readonly pieces: { node: Group; home: Vector3; away: Vector3 }[] = [];
  private readonly hoppers: Mesh[][];
  private readonly knobs: Group[];
  private readonly spouts: Group[];
  private readonly mouths: Mesh[];
  private readonly beam = new Group();
  private readonly pans: { group: Group; hold: Group }[];
  private readonly blocks: Mesh[];
  private readonly lamp: MeshPhysicalMaterial;
  private readonly halo: Sprite;
  private load: Mesh[] = [];
  private setting: Setting = { red: 1, soft: 0, blocks: 5 };
  private tilt = 0;
  private speed = 0;
  private want = 0;
  private glow = 0;
  lit = false;

  constructor(private readonly t: Toolbox, private readonly stage: Stage, only?: "soft") {
    const { t: tools } = this;
    const base = this.piece([0, -0.6, 0]);
    tools.mesh(tools.slab(4.6, 0.62, 2.3, 0.28), tools.paints.casing, base, [0, 0.35, 0]);
    tools.mesh(tools.slab(4.75, 0.16, 2.42, 0.07), tools.paints.go, base, [0, 0.08, 0]);
    tools.mesh(tools.slab(0.95, 2.7, 0.62, 0.2), tools.paints.casing, base, [0, 1.75, -0.15]);
    tools.mesh(tools.slab(1.5, 0.3, 0.95, 0.14), tools.paints.go, base, [0, 0.76, -0.05]);
    const arch = this.piece([0, 0.9, -1.1]);
    tools.mesh(new TubeGeometry(curveOf([[-2.15, 0.5, -0.75], [-2.35, 3, -0.8], [-2.1, 5.2, -0.75], [-1.2, 5.9, -0.6], [0, 6, -0.55], [1.2, 5.9, -0.6], [2.1, 5.2, -0.75], [2.35, 3, -0.8], [2.15, 0.5, -0.75]]), 90, 0.17, 16), tools.paints.casing, arch);
    const sides: { x: number; paint: Paint }[] = [{ x: -1.05, paint: "go" }, { x: 1.05, paint: "flow" }];
    this.hoppers = sides.map(({ x, paint }) => {
      const node = this.piece([x, 1.7, 0.2], [x, 0, 0]);
      node.visible = !(only === "soft" && paint === "go");
      tools.mesh(tools.rod(0.66, 1.25), tools.glass, node, [0, 6.72, 0]);
      tools.mesh(tools.rod(0.74, 0.16), tools.paints[paint], node, [0, 7.36, 0]);
      tools.ball(paint, 0.13, node, [0, 7.53, 0]);
      tools.mesh(tools.rod(0.5, 0.3, 0.72), tools.paints[paint], node, [0, 6, 0]);
      return Array.from({ length: 10 }, (_, i) => {
        const angle = i * 2.4;
        const out = i % 5 === 4 ? 0 : 0.34;
        const marble = tools.ball(paint, 0.155, node, [Math.cos(angle) * out, 6.3 + Math.floor(i / 5) * 0.26 + (i % 5 === 4 ? 0.1 : 0), Math.sin(angle) * out]);
        marble.visible = false;
        return marble;
      });
    });
    this.knobs = [];
    this.spouts = [];
    this.mouths = [];
    for (const { x, paint } of sides) {
      const node = this.piece([x * 2, 0.1, 1.5], [x, 5.28, 0]);
      node.visible = !(only === "soft" && paint === "go");
      tools.mesh(tools.slab(1.18, 1.18, 0.5, 0.26), tools.paints.casing, node);
      const knob = new Group();
      knob.position.z = 0.3;
      node.add(knob);
      tools.mesh(tools.rod(0.47, 0.26, 0.43), tools.paints[paint], knob, [0, 0, 0.06], [Math.PI / 2, 0, 0]);
      tools.mesh(tools.slab(0.09, 0.36, 0.08, 0.04), tools.paints.ink, knob, [0, 0.2, 0.21]);
      for (let i = 0; i < 9; i++) {
        const angle = lerp(-2.36, 2.36, i / 8);
        tools.mesh(new BoxGeometry(0.035, i === 4 ? 0.13 : 0.08, 0.02), tools.paints.ink, node, [Math.sin(angle) * 0.53, Math.cos(angle) * 0.53, 0.26], [0, 0, -angle]);
      }
      const spout = new Group();
      spout.position.y = -0.58;
      node.add(spout);
      tools.mesh(new TubeGeometry(curveOf([[0, 0, 0.02], [-0.02, -0.24, 0.02], [-0.2, -0.5, 0.04], [-0.5, -0.62, 0.06]]), 24, 0.2, 18), tools.glass, spout);
      this.mouths.push(tools.mesh(new TorusGeometry(0.21, 0.045, 10, 26), tools.paints[paint], spout, [-0.5, -0.62, 0.06], [0, Math.PI / 2, 0]));
      this.knobs.push(knob);
      this.spouts.push(spout);
    }
    const beamPiece = this.piece([0, 0.1, 1.2]);
    this.beam.position.set(0, 3.12, 0.3);
    beamPiece.add(this.beam);
    tools.mesh(tools.slab(4.5, 0.26, 0.24, 0.12), tools.paints.flow, this.beam);
    tools.mesh(tools.rod(0.27, 0.36), tools.paints.go, this.beam, [0, 0, 0.06], [Math.PI / 2, 0, 0]);
    const dish = tools.paints.white.clone();
    dish.side = DoubleSide;
    this.pans = [-1, 1].map((side) => {
      const group = new Group();
      group.position.set(side * 2.1, -0.05, 0);
      this.beam.add(group);
      for (let i = 0; i < 3; i++) {
        const angle = i * 2.09 + 0.5;
        const line = tools.mesh(tools.rod(0.018, 1.15), tools.paints.ink, group, [Math.cos(angle) * 0.46, -0.44, Math.sin(angle) * 0.46]);
        line.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(-Math.cos(angle) * 0.88, 0.76, -Math.sin(angle) * 0.88).normalize());
      }
      tools.mesh(new LatheGeometry([[0, 0], [0.6, 0.01], [0.86, 0.1], [0.95, 0.24], [1, 0.24], [0.9, 0.02], [0.6, -0.09], [0, -0.1]].map(([x, y]) => new Vector2(x, y)), 44), dish, group, [0, -0.95, 0]);
      const hold = new Group();
      hold.position.y = -0.95;
      group.add(hold);
      return { group, hold };
    });
    const lampPiece = this.piece([0, 1.5, 0.9]);
    this.lamp = new MeshPhysicalMaterial({ color: "#dfe5ff", roughness: 0.25, emissive: "#FFC800", emissiveIntensity: 0, clearcoat: 1 });
    tools.mesh(new SphereGeometry(0.36, 32, 24), this.lamp, lampPiece, [0, 3.98, 0.12]);
    tools.mesh(tools.rod(0.46, 0.16, 0.42), tools.paints.go, lampPiece, [0, 3.66, 0.12]);
    tools.mesh(tools.slab(0.34, 0.55, 0.3, 0.1), tools.paints.casing, lampPiece, [0, 3.45, -0.12]);
    this.halo = new Sprite(new SpriteMaterial({ map: haloMap(), transparent: true, opacity: 0, depthWrite: false }));
    this.halo.scale.setScalar(3);
    this.halo.position.set(0, 3.98, 0.3);
    lampPiece.add(this.halo);
    const block = tools.slab(0.26, 0.26, 0.26, 0.05);
    this.blocks = Array.from({ length: 20 }, () => { const mesh = tools.mesh(block, tools.paints.ink, this.pans[1].hold); mesh.visible = false; return mesh; });
    this.jump(this.setting);
  }
  private piece(away: Triple, home: Triple = [0, 0, 0]) {
    const node = new Group();
    node.position.set(...home);
    this.group.add(node);
    this.pieces.push({ node, home: node.position.clone(), away: new Vector3(...away) });
    return node;
  }
  open(amount: number) {
    for (const { node, home, away } of this.pieces) node.position.copy(home).addScaledVector(away, amount);
  }
  private turn() {
    [this.setting.red, this.setting.soft].forEach((value, i) => {
      this.knobs[i].rotation.z = -clamp(value, -2, 2) / 2 * 2.36;
      this.spouts[i].rotation.y = value >= 0 ? 0 : Math.PI;
    });
    const count = Math.min(20, Math.abs(Math.round(this.setting.blocks)));
    const pan = this.pans[this.setting.blocks >= 0 ? 1 : 0].hold;
    this.blocks.forEach((block, i) => {
      block.visible = i < count;
      if (block.parent !== pan) pan.add(block);
      block.position.set(((i % 3) - 1) * 0.3, 0.16 + Math.floor(i / 9) * 0.27, (Math.floor((i % 9) / 3) - 1) * 0.3);
    });
  }
  private rest() { this.want = clamp(-this.setting.blocks * 0.025, -0.3, 0.3); }
  jump(setting: Setting) { this.setting = { ...setting }; this.turn(); this.rest(); this.tilt = this.want; }
  async set(setting: Setting, seconds = 0.4) {
    const from = { ...this.setting };
    await this.stage.tween(seconds, (k) => {
      this.setting = { red: lerp(from.red, setting.red, k), soft: lerp(from.soft, setting.soft, k), blocks: lerp(from.blocks, setting.blocks, k) };
      this.turn();
      this.rest();
    });
  }
  fill(peach: Peach) {
    this.hoppers[0].forEach((marble, i) => (marble.visible = i < peach.red));
    this.hoppers[1].forEach((marble, i) => (marble.visible = i < peach.soft));
  }
  async pour(peach: Peach, fast: boolean) {
    const { red, soft, blocks } = this.setting;
    const rested = [0, 0];
    const falling: Promise<void>[] = [];
    [peach.red * red, peach.soft * soft].forEach((amount, i) => {
      const from = this.mouths[i].getWorldPosition(new Vector3());
      this.group.worldToLocal(from);
      const side = amount >= 0 ? 0 : 1;
      const marbles = Math.min(24, Math.round(Math.abs(amount)));
      for (let n = 0; n < marbles; n++) falling.push((async () => {
        await this.stage.wait((fast ? 0.012 : 0.055) * n + (fast ? 0 : i * 0.12));
        const last = this.hoppers[i].filter((marble) => marble.visible).pop();
        if (last) last.visible = false;
        const marble = this.t.ball(i ? "flow" : "go", 0.135, this.group, [from.x, from.y, from.z]);
        this.load.push(marble);
        const blocked = blocks >= 0 ? side === 1 : side === 0;
        const spot = pile[Math.min(pile.length - 1, rested[side]++ + (blocked ? 14 : 0))];
        const to = new Vector3();
        await this.stage.tween(fast ? 0.16 : 0.42, (k) => {
          this.group.worldToLocal(this.pans[side].hold.localToWorld(to.set(...spot)));
          marble.position.lerpVectors(from, to, k);
          marble.position.y = lerp(from.y, to.y, k * k) + Math.sin(k * Math.PI) * 0.15;
          marble.position.z += Math.sin(k * Math.PI) * 0.5;
        }, linear);
        this.pans[side].hold.add(marble);
        marble.position.set(...spot);
      })());
    });
    await Promise.all(falling);
    const over = peach.red * red + peach.soft * soft - blocks;
    this.want = clamp(over * 0.055 + Math.sign(over) * 0.05, -0.31, 0.31);
    await this.stage.wait(fast ? 0.12 : 0.55);
    this.lit = over > 0;
  }
  clear() {
    for (const marble of this.load.splice(0)) marble.removeFromParent();
    this.lit = false;
    this.rest();
    for (const hopper of this.hoppers) for (const marble of hopper) marble.visible = false;
  }
  tick(seconds: number) {
    this.speed += ((this.want - this.tilt) * 60 - this.speed * 7) * seconds;
    this.tilt += this.speed * seconds;
    if (this.stage.reducedMotion) { this.tilt = this.want; this.speed = 0; }
    this.beam.rotation.z = this.tilt;
    for (const pan of this.pans) pan.group.rotation.z = -this.tilt;
    this.glow += ((this.lit ? 1 : 0) - this.glow) * Math.min(1, seconds * 12);
    this.lamp.emissiveIntensity = this.glow * 1.5;
    this.lamp.color.set("#dfe5ff").lerp(new Color("#FFC800"), this.glow);
    this.halo.material.opacity = this.glow * 0.9;
  }
}
function haloMap() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext("2d")!;
  const glow = pen.createRadialGradient(64, 64, 8, 64, 64, 64);
  glow.addColorStop(0, "rgba(255,225,110,.95)");
  glow.addColorStop(0.35, "rgba(255,205,40,.4)");
  glow.addColorStop(1, "rgba(255,200,0,0)");
  pen.fillStyle = glow;
  pen.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
}

/** Green and firm to red and soft, bruised once it's far too soft. */
function peachMesh(t: Toolbox, peach: Peach) {
  const geometry = new SphereGeometry(0.52, 40, 30);
  const position = geometry.attributes.position;
  const colours = new Float32Array(position.count * 3);
  const [green, gold, red, bruise, mix] = ["#9cc24a", "#ffb347", "#ee3f2f", "#6b3b25", "#000000"].map((colour) => new Color(colour));
  const ripe = peach.red / 10;
  const soft = peach.soft / 10;
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const around = Math.atan2(x, z);
    const seam = Math.exp(-(around * around) / 0.03) * Math.max(0, 1 - Math.abs(y) / 0.56);
    const dip = Math.exp(-(x * x + z * z) / 0.03) * (y > 0 ? 0.16 : 0.05);
    const sag = soft > 0.8 && y < 0 ? 1 + (soft - 0.8) * 0.25 : 1;
    const wide = (1 - seam * 0.07) * sag;
    position.setXYZ(i, x * wide, (y - Math.sign(y) * dip) * (1 - Math.max(0, soft - 0.5) * 0.28), z * wide);
    const blush = clamp(0.5 + 0.5 * Math.sin(around * 1.3 + 1) + y * 0.7);
    if (ripe < 0.5) mix.lerpColors(green, gold, ripe * 1.6 + blush * 0.15);
    else mix.lerpColors(gold, red, clamp((ripe - 0.5) * 1.5 + blush * 0.35));
    if (soft > 0.85) mix.lerp(bruise, clamp((Math.exp(-((around - 0.7) ** 2 + (y * 2.4 - 0.1) ** 2) / 0.16) + Math.exp(-((around + 0.9) ** 2 + (y * 2.4 + 0.6) ** 2) / 0.1)) * 0.9));
    mix.toArray(colours, i * 3);
  }
  geometry.setAttribute("color", new BufferAttribute(colours, 3));
  geometry.computeVertexNormals();
  const group = new Group();
  t.mesh(geometry, new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.62, sheen: 0.6, sheenColor: new Color("#ffd9c2"), sheenRoughness: 0.5 }), group);
  t.mesh(t.rod(0.035, 0.2, 0.025), new MeshStandardMaterial({ color: "#5b3a22" }), group, [0, 0.43, 0], [0, 0, 0.25]);
  t.mesh(new SphereGeometry(0.2, 14, 8), new MeshStandardMaterial({ color: "#3f9a45", roughness: 0.6 }), group, [0.2, 0.5, 0], [0, 0, 0.35]).scale.set(1, 0.13, 0.42);
  return group;
}

/** The belt in front of the scales, and the two crates at its end. */
class Belt {
  readonly group = new Group();
  private readonly ribs: Mesh[];
  private readonly peaches: Group[] = [];
  private travelled = 0;
  private speed = 0;
  private inside = { kept: 0, out: 0 };
  static readonly z = 2.75;
  constructor(private readonly t: Toolbox, private readonly stage: Stage) {
    const z = Belt.z;
    t.mesh(t.slab(9.8, 0.36, 1.25, 0.17), t.paints.casing, this.group, [-0.7, 0.62, z]);
    t.mesh(new BoxGeometry(9.4, 0.06, 1), t.paints.ink, this.group, [-0.7, 0.82, z]);
    for (const x of [-4.9, -1.9, 1.7, 3.5]) t.mesh(t.rod(0.22, 0.5, 0.16), t.paints.go, this.group, [x, 0.25, z]);
    this.ribs = Array.from({ length: 15 }, () => t.mesh(new BoxGeometry(0.05, 0.02, 0.96), t.paints.field, this.group, [0, 0.858, z]));
    this.crate(5.25, "flow", "Keep");
    this.crate(7.15, "white", "Out");
    const gate = new Group();
    t.mesh(new TorusGeometry(0.85, 0.09, 14, 40, Math.PI), t.paints.go, gate, [0, 0.85, 0]);
    for (const side of [-1, 1]) t.mesh(t.rod(0.11, 0.8, 0.09), t.paints.go, gate, [side * 0.85, 0.45, 0]);
    gate.position.set(0, 0.1, z);
    gate.rotation.y = Math.PI / 2;
    this.group.add(gate);
  }
  private crate(x: number, paint: Paint, word: string) {
    const crate = new Group();
    crate.position.set(x, 0, Belt.z - 0.1);
    const { t } = this;
    t.mesh(t.slab(1.7, 0.12, 1.6, 0.05), t.paints[paint], crate, [0, 0.08, 0]);
    for (const side of [-1, 1]) {
      t.mesh(t.slab(1.7, 0.95, 0.1, 0.05), t.paints[paint], crate, [0, 0.48, side * 0.8]);
      t.mesh(t.slab(0.1, 0.95, 1.6, 0.05), t.paints[paint], crate, [side * 0.85, 0.48, 0]);
    }
    t.print(word, 0.3, crate, [0, 0.48, 0.87]);
    this.group.add(crate);
  }
  tick(seconds: number) {
    this.travelled += this.speed * seconds;
    this.ribs.forEach((rib, i) => (rib.position.x = -5.35 + ((((i * 0.62 + this.travelled) % 9.3) + 9.3) % 9.3)));
  }
  sweep() {
    for (const peach of this.peaches.splice(0)) peach.removeFromParent();
    this.inside = { kept: 0, out: 0 };
  }
  async bring(peach: Peach, fast: boolean) {
    const mesh = peachMesh(this.t, peach);
    mesh.position.set(-5.1, 1.37, Belt.z);
    this.group.add(mesh);
    this.peaches.push(mesh);
    this.speed = fast ? 9 : 4.2;
    await this.stage.tween(fast ? 0.28 : 1.1, (k) => { mesh.position.x = lerp(-5.1, 0, k); mesh.rotation.z = -k * 6.28; }, easeInOut);
    this.speed = 0;
    return mesh;
  }
  private spot(kept: boolean): Triple {
    const n = kept ? this.inside.kept++ : this.inside.out++;
    return [(kept ? 5.25 : 7.15) + ((n % 3) - 1) * 0.42, 0.45 + Math.floor(n / 6) * 0.4, Belt.z - 0.1 + ((Math.floor(n / 3) % 2) - 0.3) * 0.5];
  }
  /** Straight into the crate, with no travelling. */
  put(peach: Peach, kept: boolean) {
    const mesh = peachMesh(this.t, peach);
    mesh.position.set(...this.spot(kept));
    mesh.scale.setScalar(0.74);
    this.group.add(mesh);
    this.peaches.push(mesh);
  }
  async take(mesh: Group, kept: boolean, fast: boolean) {
    const [x, y, z] = this.spot(kept);
    this.speed = fast ? 9 : 4.2;
    await this.stage.tween(fast ? 0.2 : 0.7, (k) => { mesh.position.x = lerp(0, 3.9, k); mesh.rotation.z = -k * 6; }, linear);
    this.speed = 0;
    const flight = this.stage.tween(fast ? 0.24 : 0.5, (k) => { mesh.position.set(lerp(3.9, x, k), lerp(1.37, y, k) + Math.sin(k * Math.PI) * 1.1, lerp(Belt.z, z, k)); mesh.scale.setScalar(lerp(1, 0.74, k)); }, linear);
    if (!fast) await flight;
  }
}

type Judged = { peach: Peach; kept: boolean };
function runner(belt: Belt, scales: PeachScale[], stage: Stage, join?: (lit: boolean[], fast: boolean) => Promise<void>) {
  return async (results: readonly Judged[], fast: boolean) => {
    for (const { peach, kept } of results) {
      const mesh = await belt.bring(peach, fast);
      for (const scale of scales) scale.fill(peach);
      await stage.wait(fast ? 0.05 : 0.5);
      await Promise.all(scales.map((scale) => scale.pour(peach, fast)));
      await join?.(scales.map((scale) => scale.lit), fast);
      await stage.wait(fast ? 0.18 : 0.7);
      await belt.take(mesh, kept, fast);
      for (const scale of scales) scale.clear();
    }
  };
}
const stamp = (group: Group, belt: Belt) => group.add(belt.group);

export const peachSorter: BuildMachine<rules.SorterState> = (t, stage) => {
  const group = new Group();
  const scale = new PeachScale(t, stage);
  const belt = new Belt(t, stage);
  group.add(scale.group);
  stamp(group, belt);
  stage.update = (seconds) => { scale.tick(seconds); belt.tick(seconds); };
  const run = runner(belt, [scale], stage);
  return {
    group, middle: 3.5, centre: 1.45, size: 8.2, ratio: 1.8, yaw: -0.12, pitch: 0.16,
    open: (amount) => { scale.open(amount); belt.group.visible = amount < 0.05; },
    async show(after, before) {
      if (!before) {
        scale.jump(after);
        belt.sweep();
        for (const { peach, kept } of after.results) belt.put(peach, kept);
        return;
      }
      if (after.runs !== before.runs) {
        const single = after.results.length === before.results.length + 1 || after.results.length === 1;
        if (!single || !before.results.length) belt.sweep();
        return run(single ? [after.last!] : after.results, !single);
      }
      if (!after.results.length) belt.sweep();
      await scale.set(after);
    },
  };
};

export const selfTuner: BuildMachine<rules.TunerState> = (t, stage) => {
  const group = new Group();
  const scale = new PeachScale(t, stage);
  const belt = new Belt(t, stage);
  group.add(scale.group);
  stamp(group, belt);
  stage.update = (seconds) => { scale.tick(seconds); belt.tick(seconds); };
  const run = runner(belt, [scale], stage);
  return {
    group, middle: 3.5, centre: 1.45, size: 8.2, ratio: 1.8, yaw: 0.12, pitch: 0.16,
    open: (amount) => { scale.open(amount); belt.group.visible = amount < 0.05; },
    async show(after, before) {
      if (!before) { scale.jump(after); belt.sweep(); return; }
      if (after.waiting && before.waiting) return;
      if (before.waiting) return scale.set(after, 0.7);
      if (after.results.length === before.results.length + 1 || after.results.length === 1) {
        if (after.results.length === 1) belt.sweep();
        return run([after.last!], false);
      }
      // Whole laps: show the dials feeling their way there, then one last run with the settings it found.
      belt.sweep();
      const laps = Math.max(1, after.laps - before.laps);
      const shown = Math.min(laps, 7);
      let from: rules.TunerState = before;
      for (let lap = 1; lap <= shown; lap++) {
        let to = after;
        if (lap < shown) { to = from; for (let i = 0; i < Math.max(1, Math.floor(laps / shown)); i++) to = nextLap(to); }
        await scale.set(to, laps === 1 ? 0.9 : 0.35);
        from = to;
      }
      await run(after.results, true);
    },
  };
};
const nextLap = (state: rules.TunerState) => rules.selfTuner.act(state, { type: "lap" }) as rules.TunerState;

export const twoHeads: BuildMachine<rules.HeadsState> = (t, stage) => {
  const group = new Group();
  const first = new PeachScale(t, stage);
  const second = new PeachScale(t, stage, "soft");
  for (const scale of [first, second]) scale.group.scale.setScalar(0.82);
  first.jump({ red: 1, soft: 1, blocks: 12 });
  const belt = new Belt(t, stage);
  group.add(first.group, second.group);
  stamp(group, belt);
  // The joiner: a marble from each lit scale, and a lamp of its own.
  const joiner = new Group();
  group.add(joiner);
  t.mesh(t.slab(2.3, 1.4, 1.1, 0.3), t.paints.flow, joiner, [0, 6.4, 0]);
  const word = t.print("both", 0.34, joiner, [0, 6.68, 0.57]);
  t.mesh(t.slab(1.3, 0.44, 0.2, 0.1), t.paints.ink, joiner, [0, 6.1, 0.52]);
  const bulb = new MeshPhysicalMaterial({ color: "#dfe5ff", emissive: "#FFC800", emissiveIntensity: 0, clearcoat: 1, roughness: 0.2 });
  t.mesh(new SphereGeometry(0.44, 30, 22), bulb, joiner, [0, 7.4, 0]);
  t.mesh(t.rod(0.54, 0.16, 0.5), t.paints.go, joiner, [0, 7.07, 0]);
  const tubes = [-1, 1].map((side) => curveOf([[side * 3.05, 3.3, 0.1], [side * 3.02, 4.8, 0.5], [side * 2.6, 6.1, 0.7], [side * 1.7, 6.45, 0.4], [side * 1.1, 6.4, 0.1]]));
  for (const tube of tubes) t.mesh(new TubeGeometry(tube, 60, 0.2, 16), t.glass, joiner);
  const waiting = [-1, 1].map((side) => { const ball = t.ball("white", 0.17, joiner, [side * 0.3, 6.1, 0.64]); ball.visible = false; return ball; });
  const running = tubes.map(() => { const ball = t.ball("white", 0.17, joiner); ball.visible = false; return ball; });
  let on = false;
  let glow = 0;
  let rule: rules.HeadsState["join"] = "off";
  stage.update = (seconds) => {
    first.tick(seconds); second.tick(seconds); belt.tick(seconds);
    glow += ((on ? 1 : 0) - glow) * Math.min(1, seconds * 12);
    bulb.emissiveIntensity = glow * 1.4;
    bulb.color.set("#dfe5ff").lerp(new Color("#FFC800"), glow);
  };
  const place = (amount: number) => {
    first.group.position.x = lerp(0, -3.1, amount);
    first.group.scale.setScalar(lerp(1, 0.82, amount));
    second.group.position.x = lerp(9, 3.1, amount);
    joiner.position.y = lerp(3, 0, amount);
    second.group.visible = joiner.visible = amount > 0.01;
    joiner.scale.setScalar(Math.max(0.01, amount));
  };
  const join = async (lit: boolean[], fast: boolean) => {
    if (rule === "off") return;
    await Promise.all(lit.map(async (yes, i) => {
      if (!yes) return;
      running[i].visible = true;
      await stage.tween(fast ? 0.2 : 0.7, (k) => tubes[i].getPoint(k, running[i].position));
      running[i].visible = false;
      waiting[i].visible = true;
    }));
    on = rule === "and" ? lit.every(Boolean) : lit.some(Boolean);
    await stage.wait(fast ? 0.15 : 0.3);
  };
  const reset = () => { on = false; for (const ball of waiting) ball.visible = false; };
  const secondSetting = (state: rules.HeadsState): Setting => ({ red: 0, soft: -1, blocks: -state.limit });
  return {
    group, middle: 3.8, centre: 1.4, size: 8.8, ratio: 1.68, yaw: 0, pitch: 0.12,
    open: (amount) => { if (rule !== "off") { first.open(amount * 0.45); second.open(amount * 0.45); } else first.open(amount); belt.group.visible = amount < 0.05; },
    async show(after, before) {
      rule = after.join;
      if (after.join !== "off") t.reprint(word, after.join === "and" ? "both" : "either");
      second.jump(secondSetting(after));
      if (!before || before.join === "off" !== (after.join === "off")) {
        belt.sweep();
        reset();
        if (before) await stage.tween(0.9, (k) => place(after.join === "off" ? 1 - k : k), snap);
        else place(after.join === "off" ? 0 : 1);
        if (!before) for (const { peach, kept } of after.results) belt.put(peach, kept);
      }
      if (!before || !after.results.length) { if (before) belt.sweep(); return; }
      belt.sweep();
      const active = after.join === "off" ? [first] : [first, second];
      for (const result of after.results) { await runner(belt, active, stage, join)([result], true); reset(); }
    },
  };
};
