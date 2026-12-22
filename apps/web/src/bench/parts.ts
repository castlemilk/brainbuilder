import { CatmullRomCurve3, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, Path, Shape, TorusGeometry, TubeGeometry, Vector2, Vector3, type Mesh } from "three";
import type { PartId } from "@brainbuilder/design-system";
import { easeInOut, fall, lerp, linear, snap, type Stage } from "./stage";
import type { Paint, Toolbox } from "./materials";

type Triple = [number, number, number];
/** A working part. `operate` runs it once and says, in one plain sentence, what just happened. */
export type Part = {
  readonly id: PartId;
  readonly group: Group;
  /** Where the camera should look, and how much room the part needs. */
  readonly middle: number;
  readonly size: number;
  operate: () => Promise<string>;
  /** 0 is assembled, 1 is fully taken apart. */
  open: (amount: number) => void;
  /** Loops only: how many laps the belt has turned. */
  spin?: (laps: number) => void;
};
type Build = (tools: Toolbox, stage: Stage) => Part;

/** Pieces remember where they belong, so any part can be opened and closed again. */
export function assembly() {
  const group = new Group();
  const pieces: { node: Group; home: Vector3; away: Vector3 }[] = [];
  return {
    group,
    piece(away: Triple, home: Triple = [0, 0, 0]) {
      const node = new Group();
      node.position.set(...home);
      group.add(node);
      pieces.push({ node, home: node.position.clone(), away: new Vector3(...away) });
      return node;
    },
    open(amount: number) {
      for (const { node, home, away } of pieces) node.position.copy(home).addScaledVector(away, amount);
    },
  };
}
export const v = (x: number, y: number, z = 0) => new Vector3(x, y, z);
export const curve = (points: Vector3[], closed = false) => new CatmullRomCurve3(points, closed, "centripetal");

const scale: Build = (t, stage) => {
  const a = assembly();
  const top = t.plinth(a.piece([0, -0.5, 0]), 2.9, 1.9);
  t.mesh(t.rod(0.26, 3.4, 0.2), t.paints.casing, a.piece([0, 0.1, -1]), [0, top + 1.6, 0]);
  const beam = a.piece([0, 0.9, 0.6], [0, top + 2.85, 0.3]);
  t.mesh(t.slab(4.3, 0.28, 0.26, 0.13), t.paints.flow, beam);
  t.mesh(t.rod(0.34, 0.4), t.paints.go, beam, [0, 0, 0.06], [Math.PI / 2, 0, 0]);
  const pans = [-1, 1].map((side) => {
    const pan = new Group();
    pan.position.set(side * 1.98, 0, 0);
    beam.add(pan);
    for (const angle of [0.5, 2.6, 4.7]) {
      const line = t.mesh(t.rod(0.022, 1.36), t.paints.ink, pan, [Math.cos(angle) * 0.33, -0.66, Math.sin(angle) * 0.33]);
      line.quaternion.setFromUnitVectors(v(0, 1), v(-Math.cos(angle) * 0.62, 1.22, -Math.sin(angle) * 0.62).normalize());
    }
    const profile = [[0, 0], [0.55, 0.02], [0.8, 0.14], [0.88, 0.3], [0.8, 0.3], [0.7, 0.2], [0.5, 0.1], [0, 0.08]].map(([x, y]) => new Vector2(x, y));
    const dish = t.mesh(new LatheGeometry(profile, 40), t.paints.casing, pan, [0, -1.42, 0]);
    dish.material = t.paints.casing.clone();
    (dish.material as typeof t.paints.casing).side = DoubleSide;
    return pan;
  });
  const heap: Triple[] = [[-0.26, 0, -0.16], [0.26, 0, -0.16], [0, 0, 0.28], [-0.5, 0.02, 0.24], [0.5, 0.02, 0.24], [0, 0.4, 0], [0.02, 0.04, -0.55]];
  const marbles = heap.map(([x, y, z]) => t.ball("go", 0.235, pans[0], [x, y - 1.1, z]));
  for (const [x, y, z] of heap.slice(0, 4)) t.mesh(t.slab(0.4, 0.4, 0.4, 0.07), t.paints.ink, pans[1], [x, y - 1.12, z]);
  let count = 3;
  let tilt = 0;
  const settle = (amount: number) => {
    tilt = amount;
    beam.rotation.z = tilt;
    for (const pan of pans) pan.rotation.z = -tilt;
  };
  const show = () => marbles.forEach((marble, i) => (marble.visible = i < count));
  show();
  settle((count - 4) * 0.08);
  const order = [5, 4, 7, 2, 3];
  let step = 0;
  return {
    id: "scale", group: a.group, middle: 2.3, size: 5.3, open: a.open,
    async operate() {
      count = order[step++ % order.length];
      show();
      const from = tilt;
      const to = Math.max(-0.24, Math.min(0.24, (count - 4) * 0.08));
      await stage.tween(0.9, (k) => settle(lerp(from, to, k)), snap);
      if (count === 4) return "Four marbles against four blocks. Level, so nothing is decided.";
      return `${count} marbles against 4 blocks. The ${count > 4 ? "marbles" : "blocks"} win.`;
    },
  };
};

const stack: Build = (t, stage) => {
  const a = assembly();
  const top = t.plinth(a.piece([0, -0.5, 0]), 2.7, 1.9);
  const tube = a.piece([-1.3, 0.2, 0]);
  t.mesh(t.rod(0.6, 3.9), t.glass, tube, [0, top + 1.95, 0]);
  t.mesh(new TorusGeometry(0.6, 0.13, 16, 40), t.paints.go, a.piece([-1.3, 0.9, 0]), [0, top + 3.95, 0], [Math.PI / 2, 0, 0]);
  const names: Paint[] = ["white", "ink", "field", "flow", "go"];
  const balls = names.map((paint, i) => t.ball(paint, 0.4, a.piece([1.2, 0.12 * i, 0]), [0, top + 0.44 + i * 0.76, 0]));
  const last = balls[4];
  const home = last.position.clone();
  let inside = true;
  return {
    id: "stack", group: a.group, middle: 2.6, size: 5.6, open: a.open,
    async operate() {
      const above = v(0, top + 4.8);
      const beside = v(1.05, top + 0.4, 0.95);
      if (inside) {
        inside = false;
        await stage.tween(0.55, (k) => last.position.lerpVectors(home, above, k));
        await stage.tween(0.5, (k) => { last.position.lerpVectors(above, beside, k); last.position.y = lerp(above.y, beside.y, k * k); }, linear);
        return "The red ball went in last, so it comes out first.";
      }
      inside = true;
      await stage.tween(0.55, (k) => { last.position.lerpVectors(beside, above, k); });
      await stage.tween(0.45, (k) => last.position.lerpVectors(above, home, k), fall);
      return "Back on top. Nothing under it can leave before it does.";
    },
  };
};

const queue: Build = (t, stage) => {
  const a = assembly();
  const top = t.plinth(a.piece([0, -0.5, 0]), 2.6, 1.8);
  t.mesh(t.rod(0.24, 1.7, 0.2), t.paints.casing, a.piece([0, 0, -0.8]), [-0.2, top + 0.7, -0.05]);
  const hopper = a.piece([0, 1.1, 0]);
  const wall = [[0.36, 0], [0.42, 0.25], [0.86, 0.62], [0.92, 1.45]].map(([x, y]) => new Vector2(x, y));
  t.mesh(new LatheGeometry(wall, 40), t.glass, hopper, [-1.7, top + 2.25, 0]);
  t.mesh(new TorusGeometry(0.92, 0.12, 16, 44), t.paints.flow, hopper, [-1.7, top + 3.7, 0], [Math.PI / 2, 0, 0]);
  const path = curve([v(-1.7, top + 2.5), v(-1.68, top + 1.95), v(-1.2, top + 1.62), v(0.2, top + 1.14), v(2.05, top + 0.52)]);
  t.mesh(new TubeGeometry(path, 70, 0.33, 20), t.glass, a.piece([0, 0.35, 0]));
  const dish = [[0, 0], [0.4, 0.02], [0.56, 0.2], [0.6, 0.36], [0.52, 0.36], [0.44, 0.18], [0, 0.1]].map(([x, y]) => new Vector2(x, y));
  t.mesh(new LatheGeometry(dish, 32), t.paints.casing, a.piece([0.9, -0.2, 0]), [2.45, top - 0.22, 0]);
  const count = 8;
  const colours: Paint[] = ["go", "flow", "white"];
  const holder = a.piece([0, 0.35, 0]);
  const balls = Array.from({ length: count }, (_, i) => t.ball(colours[i % 3], 0.27, holder));
  const spot = (place: number) => path.getPointAt(Math.max(0, Math.min(1, 0.97 - place * 0.125)));
  const line = [...balls];
  line.forEach((ball, i) => ball.position.copy(spot(i)));
  return {
    id: "queue", group: a.group, middle: 2.3, size: 5.6, open: a.open,
    async operate() {
      const first = line.shift()!;
      const from = first.position.clone();
      const dishSpot = v(2.45, top + 0.16);
      await stage.tween(0.32, (k) => { first.position.lerpVectors(from, dishSpot, k); first.position.y += Math.sin(k * Math.PI) * 0.12; }, linear);
      const starts = line.map((ball) => ball.position.clone());
      const moving = stage.tween(0.45, (k) => line.forEach((ball, i) => ball.position.lerpVectors(starts[i], spot(i), k)));
      await stage.tween(0.3, (k) => first.scale.setScalar(0.27 * (1 - k)), fall);
      const entry = v(-1.7, top + 4.7);
      await moving;
      line.push(first);
      first.scale.setScalar(0.27);
      await stage.tween(0.5, (k) => first.position.lerpVectors(entry, spot(count - 1), k), fall);
      return "The one that waited longest leaves first. A new one joins the back.";
    },
  };
};

const dial: Build = (t, stage) => {
  const a = assembly();
  t.mesh(t.slab(3.5, 0.24, 1.7, 0.1), t.paints.go, a.piece([0, -0.5, 0]), [0, 0.12, 0]);
  t.mesh(t.slab(3.4, 3.4, 1.5, 0.75), t.paints.casing, a.piece([0, 0, -0.4]), [0, 1.9, 0]);
  const face = a.piece([0, 0, 0.7], [0, 1.9, 0.78]);
  for (let i = 0; i <= 10; i++) {
    const angle = lerp(-2.3, 2.3, i / 10);
    t.mesh(t.slab(0.09, 0.27, 0.06, 0.04), t.paints.ink, face, [Math.sin(angle) * 1.3, Math.cos(angle) * 1.3, 0], [0, 0, -angle]);
  }
  const knob = a.piece([0, 0, 1.5], [0, 1.9, 0.8]);
  const outline = new Shape();
  for (let i = 0; i <= 140; i++) {
    const angle = (i / 140) * Math.PI * 2;
    const r = 0.94 - 0.05 * Math.pow(Math.max(0, Math.cos(angle * 12)), 2);
    if (i) outline.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    else outline.moveTo(r, 0);
  }
  t.mesh(new ExtrudeGeometry(outline, { depth: 0.34, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelOffset: -0.07, bevelSegments: 4 }), t.paints.go, knob);
  t.mesh(t.slab(0.12, 0.5, 0.08, 0.05), t.paints.ink, knob, [0, 0.52, 0.42]);
  const turn = (value: number) => (knob.rotation.z = -lerp(-2.3, 2.3, value / 10));
  let value = 5;
  turn(value);
  const order = [8, 2, 10, 0, 5];
  let step = 0;
  return {
    id: "dial", group: a.group, middle: 1.9, size: 4.4, open: a.open,
    async operate() {
      const from = value;
      value = order[step++ % order.length];
      await stage.tween(0.6, (k) => turn(lerp(from, value, k)), snap);
      if (value === 0) return "Turned to 0. Whatever this feeds stops counting at all.";
      return `Turned from ${from} to ${value}. Whatever this feeds now counts ${value > from ? "more" : "less"}.`;
    },
  };
};

const lever: Build = (t, stage) => {
  const a = assembly();
  t.mesh(t.slab(3.5, 0.24, 1.8, 0.1), t.paints.go, a.piece([0, -0.5, 0]), [0, 0.12, 0]);
  t.mesh(t.slab(3.3, 1.7, 1.6, 0.5), t.paints.casing, a.piece([0, 0, -0.6]), [0, 1.05, 0]);
  const handle = a.piece([0, 1, 0.3], [0, 1.75, 0.35]);
  t.mesh(t.rod(0.15, 1.7, 0.12), t.paints.go, handle, [0, 0.85, 0]);
  t.ball("flow", 0.4, handle, [0, 1.85, 0]);
  t.mesh(new TorusGeometry(0.36, 0.1, 14, 32), t.paints.go, a.piece([0, 0.5, 0.3]), [0, 1.88, 0.35], [Math.PI / 2, 0, 0]);
  const inlet = a.piece([0, 1.2, -0.6]);
  t.mesh(t.rod(0.36, 1.5), t.glass, inlet, [0, 2.6, -0.42]);
  t.mesh(new TorusGeometry(0.37, 0.07, 12, 30), t.paints.flow, inlet, [0, 3.35, -0.42], [Math.PI / 2, 0, 0]);
  const outlets = [-1, 1].map((side) => {
    const node = a.piece([side * 0.9, 0, 0]);
    t.mesh(t.rod(0.36, 1), t.glass, node, [side * 2.05, 0.8, 0], [0, 0, Math.PI / 2]);
    t.mesh(new TorusGeometry(0.37, 0.07, 12, 30), t.paints.flow, node, [side * 2.55, 0.8, 0], [0, Math.PI / 2, 0]);
    return side;
  });
  const ball = t.ball("flow", 0.29, a.group);
  ball.visible = false;
  let side = -1;
  handle.rotation.z = 0.55;
  return {
    id: "switch", group: a.group, middle: 1.7, size: 5.4, open: a.open,
    async operate() {
      side = outlets[side < 0 ? 1 : 0];
      const from = handle.rotation.z;
      await stage.tween(0.35, (k) => (handle.rotation.z = lerp(from, -side * 0.55, k)), snap);
      ball.visible = true;
      await stage.tween(0.5, (k) => ball.position.set(0, lerp(4.3, 1.6, k), -0.42), fall);
      await stage.tween(0.7, (k) => ball.position.set(side * lerp(0, 2.75, k), lerp(1.6, 0.74, Math.min(1, k * 1.6)), lerp(-0.42, 0, Math.min(1, k * 2))), linear);
      await stage.tween(0.3, (k) => ball.position.set(side * lerp(2.75, 3.1, k), lerp(0.74, 0.29, k * k), 0), linear);
      return side < 0 ? "The answer was yes, so the ball went left." : "The answer was no, so the ball went right.";
    },
  };
};

const tree: Build = (t, stage) => {
  const a = assembly();
  const top = t.plinth(a.piece([0, -0.5, 0]), 2.7, 1.9);
  t.mesh(t.rod(0.22, 3.5, 0.17), t.paints.casing, a.piece([0, 0, -0.9]), [0, top + 1.7, -0.3]);
  const nodes: { at: Vector3; mesh: Mesh }[] = [];
  const add = (x: number, y: number, r: number, paint: Paint, away: Triple) => nodes.push({ at: v(x, y), mesh: t.ball(paint, r, a.piece(away), [x, y, 0]) });
  add(0, top + 3.6, 0.42, "flow", [0, 0.8, 0]);
  for (const x of [-1.3, 1.3]) add(x, top + 2.35, 0.36, "go", [x * 0.35, 0.3, 0]);
  for (const x of [-1.95, -0.65, 0.65, 1.95]) add(x, top + 1.1, 0.32, "white", [x * 0.4, -0.1, 0]);
  const links = a.piece([0, 0.2, -0.5]);
  const wire = (from: number, to: number) => curve([nodes[from].at, nodes[from].at.clone().lerp(nodes[to].at, 0.5).add(v((nodes[to].at.x - nodes[from].at.x) * 0.16, 0.12)), nodes[to].at]);
  for (let child = 1; child < 7; child++) t.mesh(new TubeGeometry(wire(Math.floor((child - 1) / 2), child), 24, 0.14, 14), t.glass, links);
  const runner = t.ball("field", 0.2, a.group);
  runner.visible = false;
  const leaves = [5, 3, 6, 4];
  let step = 0;
  let lit = -1;
  return {
    id: "tree", group: a.group, middle: 2.5, size: 5.4, open: a.open,
    async operate() {
      if (lit >= 0) nodes[lit].mesh.material = t.paints.white;
      const leaf = leaves[step++ % 4];
      const branch = Math.floor((leaf - 1) / 2);
      runner.visible = true;
      for (const [from, to] of [[0, branch], [branch, leaf]]) {
        const path = wire(from, to);
        await stage.tween(0.6, (k) => runner.position.copy(path.getPoint(k)).setZ(0.42));
        await stage.wait(0.18);
      }
      runner.visible = false;
      lit = leaf;
      nodes[leaf].mesh.material = t.paints.field;
      const s = nodes[leaf].mesh;
      await stage.tween(0.35, (k) => s.scale.setScalar(0.32 * (1 + 0.35 * Math.sin(k * Math.PI))), linear);
      return "Two choices were enough to pick one out of four.";
    },
  };
};

const loop: Build = (t, stage) => {
  const a = assembly();
  const y = 1.75;
  const legs = a.piece([0, -0.6, 0]);
  for (const x of [-1.5, 1.5]) {
    t.mesh(t.rod(0.24, 1.2), t.paints.casing, legs, [x, 0.75, 0]);
    t.mesh(t.rod(0.31, 0.26), t.paints.go, legs, [x, 0.13, 0]);
  }
  t.mesh(t.slab(5, 1.05, 1.1, 0.52), t.paints.casing, a.piece([0, 0, -0.8]), [0, y, -0.05]);
  t.mesh(t.slab(4.7, 0.84, 1.24, 0.41), t.paints.ink, a.piece([0, 0, 0.5]), [0, y, 0]);
  t.mesh(t.slab(3.2, 0.62, 1.3, 0.12), t.paints.casing, a.piece([0, 0, 1.1]), [0, y - 0.02, 0]);
  const rollers = [-1.93, 1.93].map((x) => {
    const roller = a.piece([0, 0, 1.5], [x, y, 0.62]);
    t.mesh(t.rod(0.33, 0.14), t.paints.go, roller, [0, 0, 0], [Math.PI / 2, 0, 0]);
    t.mesh(t.slab(0.07, 0.24, 0.05, 0.03), t.paints.white, roller, [0, 0.16, 0.08]);
    return roller;
  });
  const deck = y + 0.42 + 0.26;
  const over = [v(1.95, deck), v(2.12, deck + 0.5), v(2.12, deck + 1.35), v(1.5, deck + 2), v(0, deck + 2.08), v(-1.5, deck + 2), v(-2.12, deck + 1.35), v(-2.1, deck + 0.5), v(-1.75, deck)];
  const tubeCurve = curve(over.slice(1, -1));
  const tube = a.piece([0, 1, 0]);
  t.mesh(new TubeGeometry(tubeCurve, 90, 0.34, 20), t.glass, tube);
  for (const end of [over[1], over[over.length - 2]]) t.mesh(new TorusGeometry(0.35, 0.08, 12, 30), t.paints.flow, tube, [end.x, end.y, 0], [Math.PI / 2, 0, 0]);
  const path = curve([...over, v(-0.8, deck), v(0.3, deck), v(1.2, deck)], true);
  const balls = Array.from({ length: 6 }, (_, i) => t.ball(i ? "go" : "flow", 0.25, a.group));
  let travelled = 0;
  const place = () => balls.forEach((ball, i) => ball.position.copy(path.getPointAt((((travelled - i * 0.115) % 1) + 1) % 1)));
  travelled = 0.86;
  place();
  let lap = 0;
  return {
    id: "loop", group: a.group, middle: 2.4, size: 5.8, open: a.open,
    spin(laps) {
      travelled = 0.86 + laps;
      for (const roller of rollers) roller.rotation.z = -travelled * 14;
      place();
    },
    async operate() {
      if (lap === 4) lap = 0;
      const from = travelled;
      await stage.tween(2.2, (k) => {
        travelled = from + k;
        for (const roller of rollers) roller.rotation.z = -travelled * 14;
        place();
      });
      lap += 1;
      return lap < 4 ? `Lap ${lap} of 4. The rule at the end sends it round again.` : "Lap 4 of 4. The count is reached, so it stops.";
    },
  };
};

export const drawerFor = (word: string) => ([...word].reduce((sum, letter) => sum + letter.charCodeAt(0) - 96, 0) % 9) + 1;
const letterTotal = (word: string) => [...word].reduce((sum, letter) => sum + letter.charCodeAt(0) - 96, 0);
const drawers: Build = (t, stage) => {
  const a = assembly();
  t.mesh(t.slab(3.9, 0.24, 2, 0.1), t.paints.go, a.piece([0, -0.5, 0]), [0, 0.12, 0]);
  t.mesh(t.slab(3.8, 3.8, 1.7, 0.5), t.paints.casing, a.piece([0, 0, -0.9]), [0, 2.1, 0]);
  const boxes = Array.from({ length: 9 }, (_, i) => {
    const x = ((i % 3) - 1) * 1.1;
    const y = 2.1 - (Math.floor(i / 3) - 1) * 1.1;
    const node = a.piece([((i % 3) - 1) * 0.35, (1 - Math.floor(i / 3)) * 0.35, 1.1], [x, y, 0.8]);
    t.mesh(t.slab(1, 1, 0.2, 0.16), i === 2 ? t.paints.go : i === 4 ? t.paints.flow : i === 7 ? t.paints.field : t.paints.casing, node);
    t.mesh(t.slab(0.8, 0.12, 1.2, 0.04), t.paints.white, node, [0, -0.36, -0.6]);
    t.ball(i === 2 ? "flow" : "go", 0.13, node, [0, 0.14, 0.16]);
    return node;
  });
  const token = t.ball("go", 0.26, a.group);
  token.visible = false;
  const words = ["kiwi", "plum", "fig", "lime", "pear"];
  let step = 0;
  let openBox: Group | null = null;
  return {
    id: "drawers", group: a.group, middle: 2.05, size: 4.8, open: a.open,
    async operate() {
      if (openBox) {
        const last = openBox;
        await stage.tween(0.25, (k) => (last.position.z = lerp(1.75, 0.8, k)));
        token.visible = false;
      }
      const word = words[step++ % words.length];
      const drawer = drawerFor(word);
      const box = boxes[drawer - 1];
      openBox = box;
      await stage.tween(0.4, (k) => (box.position.z = lerp(0.8, 1.75, k)), snap);
      token.visible = true;
      const { x, y } = box.position;
      await stage.tween(0.4, (k) => token.position.set(x, lerp(y + 1.6, y - 0.02, k), 1.3), fall);
      return `The letters of “${word}” add up to ${letterTotal(word)}, which points to drawer ${drawer}. One look, no searching.`;
    },
  };
};

/** Looks made by halving a row of seven, compared with checking from the left. */
export function halvingLooks(target: number) {
  const looks: number[] = [];
  let low = 0;
  let high = 6;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    looks.push(middle);
    if (middle === target) break;
    if (middle < target) low = middle + 1;
    else high = middle - 1;
  }
  return looks;
}
const columns: Build = (t, stage) => {
  const a = assembly();
  const top = t.plinth(a.piece([0, -0.4, 0]), 5.4, 1.5, 0.5);
  const paints: Paint[] = ["go", "flow", "white", "field", "ink", "go", "flow"];
  const posts = paints.map((paint, i) => {
    const height = 0.75 + i * 0.36;
    const node = a.piece([(i - 3) * 0.14, 0.4, 0], [(i - 3) * 0.7, top - 0.05, 0]);
    t.mesh(t.rod(0.29, height), t.paints[paint], node, [0, height / 2, 0]);
    t.ball(paint, 0.29, node, [0, height, 0]).scale.y = 0.2;
    return { node, height };
  });
  const pointer = a.piece([0, 0.9, 0], [0, 0, 0]);
  const tip = t.mesh(t.rod(0.02, 0.42, 0.24), t.paints.flow, pointer);
  t.ball("go", 0.13, pointer, [0, 0.3, 0]);
  const hover = (i: number) => top + posts[i].height + 0.72;
  const marker = v((3 - 3) * 0.7, hover(3));
  const point = () => { tip.position.set(marker.x, marker.y, 0); pointer.children[1].position.set(marker.x, marker.y + 0.32, 0); };
  point();
  const targets = [5, 4, 6, 3];
  let step = 0;
  return {
    id: "columns", group: a.group, middle: 1.8, size: 5.9, open: a.open,
    async operate() {
      const target = targets[step++ % targets.length];
      const looks = halvingLooks(target);
      const sunk = posts.map((post) => post.node.position.z);
      await stage.tween(0.3, (k) => posts.forEach((post, i) => (post.node.position.z = lerp(sunk[i], 0, k))));
      let low = 0;
      let high = 6;
      for (const look of looks) {
        const from = marker.clone();
        const to = v((look - 3) * 0.7, hover(look));
        await stage.tween(0.45, (k) => { marker.lerpVectors(from, to, k); marker.y += Math.sin(k * Math.PI) * 0.5; point(); });
        if (look === target) break;
        const gone = posts.filter((_, i) => i >= low && i <= high && (look < target ? i <= look : i >= look));
        if (look < target) low = look + 1;
        else high = look - 1;
        await stage.tween(0.35, (k) => gone.forEach((post) => (post.node.position.z = lerp(0, -0.75, k))));
      }
      const winner = posts[target].node;
      const base = winner.position.y;
      await stage.tween(0.4, (k) => (winner.position.y = base + Math.sin(k * Math.PI) * 0.35), linear);
      return `Found in ${looks.length} ${looks.length === 1 ? "look" : "looks"}. Checking from the left would have taken ${target + 1}.`;
    },
  };
};

const table: Build = (t, stage) => {
  const a = assembly();
  const top = t.plinth(a.piece([0, -0.5, 0]), 2.7, 1.8);
  t.mesh(t.rod(0.26, 0.9, 0.22), t.paints.casing, a.piece([0, -0.2, 0]), [0, top + 0.3, 0]);
  const board = a.piece([0, 0.4, -0.6], [0, top + 2, 0]);
  t.mesh(t.slab(3.9, 3, 0.42, 0.4), t.paints.casing, board);
  const place = (i: number): Triple => [((i % 5) - 2) * 0.68, (1.5 - Math.floor(i / 5)) * 0.64, 0.24];
  const pegs = a.piece([0, 0.4, 0.9], [0, top + 2, 0]);
  const cells = Array.from({ length: 20 }, (_, i) => {
    const [x, y, z] = place(i);
    t.mesh(t.rod(0.21, 0.06), t.paints.ink, board, [x, y, z - 0.03], [Math.PI / 2, 0, 0]);
    const peg = t.mesh(t.rod(0.235, 0.26, 0.21), t.paints.flow, pegs, [x, y, z + 0.06], [Math.PI / 2, 0, 0]);
    peg.visible = i < 11;
    return peg;
  });
  let next = 11;
  return {
    id: "table", group: a.group, middle: 2.4, size: 5.2, open: a.open,
    async operate() {
      if (next === 20) {
        next = 11;
        cells.forEach((peg, i) => { peg.visible = i < 11; peg.material = t.paints.flow; });
      }
      const peg = cells[next];
      if (next > 11) cells[next - 1].material = t.paints.flow;
      const used = [next - 5, ...(next % 5 ? [next - 1] : [])].map((i) => cells[i]);
      await stage.tween(0.5, (k) => used.forEach((one) => (one.position.z = 0.3 + Math.sin(k * Math.PI) * 0.4)), linear);
      peg.visible = true;
      peg.material = t.paints.go;
      await stage.tween(0.35, (k) => (peg.position.z = lerp(1.5, 0.3, k)), fall);
      next += 1;
      if (next === 20) return "The board is full, and the last peg is the answer.";
      return used.length === 2 ? "Worked out from the peg above and the one before it. Nothing is worked out twice." : "Worked out from the peg above. Nothing is worked out twice.";
    },
  };
};

/** Costs on the two ways across the network. The second set makes the lower way cheaper. */
export const networkCosts = [{ upper: [2, 2, 3], lower: [3, 4, 2] }, { upper: [2, 5, 3], lower: [3, 4, 2] }];
const network: Build = (t, stage) => {
  const a = assembly();
  const top = t.plinth(a.piece([0, -0.5, 0]), 5.6, 2.9, 0.5);
  const spots: [number, number][] = [[-2.1, 0], [-0.8, -0.85], [0.8, -0.85], [2.1, 0], [-0.8, 0.85], [0.8, 0.85]];
  const paint: Paint[] = ["go", "casing", "casing", "field", "casing", "casing"];
  spots.forEach(([x, z], i) => {
    const node = a.piece([x * 0.25, 0.1, z * 0.5], [x, top - 0.05, z]);
    t.mesh(t.rod(0.31, 0.95), t.paints[paint[i]], node, [0, 0.47, 0]);
    t.ball(paint[i], 0.31, node, [0, 0.95, 0]);
  });
  const routes = { upper: [0, 1, 2, 3], lower: [0, 4, 5, 3] };
  const tubes = a.piece([0, 0.9, 0]);
  const at = (i: number) => v(spots[i][0], top + 0.6, spots[i][1]);
  for (const route of Object.values(routes)) for (let i = 0; i < 3; i++) t.mesh(new TubeGeometry(curve([at(route[i]), at(route[i + 1])]), 8, 0.19, 16), t.glass, tubes);
  const fill = new Group();
  tubes.add(fill);
  let state = 1;
  const draw = () => {
    fill.clear();
    const costs = networkCosts[state];
    const total = (way: "upper" | "lower") => costs[way].reduce((sum, cost) => sum + cost, 0);
    const best = total("upper") < total("lower") ? "upper" : "lower";
    for (const way of ["upper", "lower"] as const) for (let leg = 0; leg < 3; leg++) {
      const from = at(routes[way][leg]);
      const to = at(routes[way][leg + 1]);
      for (let i = 0; i < costs[way][leg]; i++) {
        const k = (i + 1) / (costs[way][leg] + 1);
        const p = from.clone().lerp(to, lerp(0.2, 0.8, k));
        t.ball(way === best ? "flow" : "white", 0.13, fill, [p.x, p.y, p.z]);
      }
    }
    return { best, cost: total(best), other: total(best === "upper" ? "lower" : "upper") };
  };
  draw();
  return {
    id: "network", group: a.group, middle: 0.9, size: 5.9, open: a.open,
    async operate() {
      state = 1 - state;
      const { best, cost, other } = draw();
      const route = routes[best as "upper" | "lower"];
      const runner = t.ball("go", 0.2, a.group);
      for (let i = 0; i < 3; i++) {
        const from = at(route[i]).setY(top + 1.45);
        const to = at(route[i + 1]).setY(top + 1.45);
        await stage.tween(0.45, (k) => { runner.position.lerpVectors(from, to, k); runner.position.y += Math.sin(k * Math.PI) * 0.4; });
      }
      runner.removeFromParent();
      return `This way costs ${cost}. The other way costs ${other}.${state ? " One dearer tube was enough to change the route." : ""}`;
    },
  };
};

const gears: Build = (t, stage) => {
  const a = assembly();
  const top = t.plinth(a.piece([0, -0.5, 0]), 2.7, 1.8);
  t.mesh(t.rod(0.26, 0.8, 0.22), t.paints.casing, a.piece([0, -0.2, 0]), [0, top + 0.25, 0]);
  const middle = top + 2.15;
  t.mesh(t.slab(3.4, 3.5, 0.42, 0.55), t.paints.casing, a.piece([0, 0.2, -0.8]), [0, middle, 0]);
  const wheel = (teeth: number, paint: Paint, x: number, y: number, away: Triple) => {
    const r = teeth * 0.05;
    const shape = new Shape();
    const pitch = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const middleOfTooth = i * pitch;
      for (const [offset, radius] of [[-0.31, r - 0.085], [-0.16, r + 0.085], [0.16, r + 0.085], [0.31, r - 0.085]]) {
        const angle = middleOfTooth + offset * pitch;
        const point: [number, number] = [Math.cos(angle) * radius, Math.sin(angle) * radius];
        if (i === 0 && offset === -0.31) shape.moveTo(...point);
        else shape.lineTo(...point);
      }
    }
    shape.closePath();
    shape.holes.push(new Path().absarc(0, 0, 0.09, 0, Math.PI * 2, true) as Path);
    const node = a.piece(away, [x, y, 0.3]);
    t.mesh(new ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelOffset: -0.03, bevelSegments: 2 }), t.paints[paint], node);
    t.mesh(t.rod(0.16, 0.16), t.paints.white, node, [0, 0, 0.28], [Math.PI / 2, 0, 0]);
    t.ball("ink", 0.05, node, [r * 0.62, 0, 0.26]);
    return node;
  };
  const angle = 0.86;
  const along = (d: number): [number, number] => [-0.62 + Math.cos(angle) * d, middle - 0.72 + Math.sin(angle) * d];
  const big = wheel(18, "go", ...along(0), [-0.3, -0.2, 1]);
  const medium = wheel(12, "flow", ...along(1.5), [0, 0, 1.5]);
  const small = wheel(6, "field", ...along(2.4), [0.3, 0.2, 2]);
  const turn = (turns: number) => {
    const r = turns * Math.PI * 2;
    // Phases keep a tooth of one wheel in the gap of the next.
    big.rotation.z = angle - r;
    medium.rotation.z = angle + Math.PI + Math.PI / 12 + r * 1.5;
    small.rotation.z = angle + Math.PI - r * 3;
  };
  turn(0);
  return {
    id: "gears", group: a.group, middle: 2.4, size: 5.2, open: a.open,
    async operate() {
      await stage.tween(3, turn, easeInOut);
      return "One turn of the red gear is three turns of the blue one, because it has a third of the teeth.";
    },
  };
};

const builders: Record<PartId, Build> = { scale, stack, queue, dial, switch: lever, tree, loop, drawers, columns, table, network, gears };
export const makePart = (id: PartId, tools: Toolbox, stage: Stage) => builders[id](tools, stage);
