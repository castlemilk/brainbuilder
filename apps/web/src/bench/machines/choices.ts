import { CylinderGeometry, Group, SphereGeometry, TorusGeometry, type Mesh } from "three";
import { machineRules as rules } from "@brainbuilder/learning-model";
import { clamp, fall, lerp, linear, snap } from "../stage";
import { assembly, makePart } from "../parts";
import { scatter, type BuildMachine } from "./kit";

// ---- Only if: a day drops in at the top and comes out at the bus or on the path.
export const onlyIf: BuildMachine<rules.SwitchState> = (t, stage) => {
  const a = assembly();
  const body = a.piece([0, 0, -0.6]);
  t.mesh(t.slab(3.5, 0.24, 1.9, 0.1), t.paints.go, a.piece([0, -0.5, 0]), [0, 0.12, 0]);
  t.mesh(t.slab(3.3, 3.5, 1.6, 0.5), t.paints.casing, body, [0, 2, 0]);
  // Two gates and the word that joins them, printed on the front.
  const plates = [3.05, 1.98, 0.9].map((y, i) => {
    const plate = a.piece([i === 1 ? 0.5 : -0.5, (1 - i) * 0.5, 1.1], [0, y, 0.84]);
    t.mesh(t.slab(i === 1 ? 1.3 : 2.7, 0.78, 0.2, 0.2), i === 1 ? t.paints.flow : t.paints.white, plate);
    return { plate, word: t.print("", i === 1 ? 0.36 : 0.32, plate, [0, 0, 0.12]) };
  });
  const inlet = a.piece([0, 1.2, -0.4]);
  t.mesh(t.rod(0.62, 1.5), t.glass, inlet, [0, 4.55, 0]);
  t.mesh(new TorusGeometry(0.63, 0.09, 12, 34), t.paints.go, inlet, [0, 5.3, 0], [Math.PI / 2, 0, 0]);
  for (const side of [-1, 1]) {
    const node = a.piece([side * 0.9, 0, 0]);
    t.mesh(t.rod(0.62, 1.1), t.glass, node, [side * 2.1, 1.05, 0], [0, 0, Math.PI / 2]);
    t.mesh(new TorusGeometry(0.63, 0.09, 12, 34), t.paints.go, node, [side * 2.62, 1.05, 0], [0, Math.PI / 2, 0]);
  }
  // Bus on the left.
  const bus = a.piece([-1.6, 0, 0], [-4.75, 0, 0.2]);
  t.mesh(t.slab(2.9, 1.5, 1.4, 0.32), t.paints.flow, bus, [0, 1.15, -0.2]);
  for (const x of [-0.95, -0.2, 0.55]) t.mesh(t.slab(0.6, 0.55, 0.1, 0.1), t.paints.ink, bus, [x, 1.4, 0.5]);
  for (const x of [-0.85, 0.85]) t.mesh(t.rod(0.34, 1.5), t.paints.ink, bus, [x, 0.36, -0.2], [Math.PI / 2, 0, 0]);
  t.print("Bus", 0.3, bus, [0.62, 0.8, 0.52]);
  // A path on the right, with footprints.
  const path = a.piece([1.6, 0, 0], [4.75, 0, 0.2]);
  t.mesh(t.slab(3, 0.2, 2.2, 0.09), t.paints.white, path, [0, 0.1, 0]);
  for (let i = 0; i < 5; i++) t.mesh(t.rod(0.13, 0.04), t.paints.field, path, [-1.1 + i * 0.5, 0.22, i % 2 ? 0.75 : 0.5]).scale.set(1.5, 1, 0.8);
  const post = new Group();
  post.position.set(0.9, 0.2, -0.75);
  path.add(post);
  t.mesh(t.rod(0.07, 1.5), t.paints.ink, post, [0, 0.75, 0]);
  t.mesh(t.slab(1.3, 0.6, 0.14, 0.14), t.paints.go, post, [0, 1.6, 0]);
  t.print("Walk", 0.28, post, [0, 1.6, 0.09], "white");

  const token = (day: rules.SwitchCase) => {
    const node = new Group();
    t.ball(day.rain ? "field" : "flow", 0.36, node);
    if (day.rain) for (const [x, y] of [[-0.24, 0.3], [0.05, 0.42], [0.3, 0.3]]) t.ball("white", 0.2, node, [x, y, 0.02]);
    if (day.umbrella) {
      const top = t.mesh(new SphereGeometry(0.44, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2.4), t.paints.go, node, [0, day.rain ? 0.42 : 0.28, 0]);
      top.scale.y = 0.75;
      t.mesh(t.rod(0.03, 0.5), t.paints.ink, node, [0, day.rain ? 0.6 : 0.5, 0]);
    }
    a.group.add(node);
    return node;
  };
  const days = rules.switchCases.map((day) => ({ day, node: token(day) }));
  const waiting = (i: number): [number, number, number] => [-1.95 + i * 1.3, 0.42, 2.6];
  const words = (state: rules.SwitchState) => {
    t.reprint(plates[0].word, state.notA ? "dry" : "raining");
    t.reprint(plates[1].word, state.op);
    t.reprint(plates[2].word, state.notB ? "no umbrella" : "umbrella");
  };
  const finish = (state: rules.SwitchState) => {
    const taken = { bus: 0, walk: 0 };
    return days.map(({ day }) => { const isBus = rules.switchTest(state, day); const n = taken[isBus ? "bus" : "walk"]++; return { isBus, spot: ([(isBus ? -4.75 : 4.75) + (n % 2 ? 0.55 : -0.55), isBus ? 2.3 : 0.6, isBus ? 0 - Math.floor(n / 2) * 0.5 : 1.0 - Math.floor(n / 2) * 0.9]) as [number, number, number] }; });
  };
  return {
    group: a.group, middle: 2.5, size: 6.6, ratio: 1.85, yaw: 0, pitch: 0.17, open: a.open,
    async show(after, before) {
      words(after);
      if (!after.ran || !before) {
        const ends = finish(after);
        days.forEach(({ node }, i) => { node.position.set(...(after.ran ? ends[i].spot : waiting(i))); node.visible = true; });
        if (before && !before.ran) for (const [i, key] of (["notA", "op", "notB"] as const).entries()) if (before[key] !== after[key]) {
          const { plate } = plates[i];
          await stage.tween(0.4, (k) => (plate.rotation.x = Math.sin(k * Math.PI) * 0.5), linear);
          plate.rotation.x = 0;
        }
        return;
      }
      const ends = finish(after);
      days.forEach(({ node }, i) => node.position.set(...waiting(i)));
      for (const [i, { node }] of days.entries()) {
        const from = node.position.clone();
        await stage.tween(0.45, (k) => node.position.set(lerp(from.x, 0, k), lerp(from.y, 6, k), lerp(from.z, 0, k)));
        await stage.tween(0.3, (k) => { node.position.y = lerp(6, 4.2, k); }, fall);
        node.visible = false;
        for (const { plate } of plates) { await stage.tween(0.1, (k) => (plate.position.z = 0.84 + Math.sin(k * Math.PI) * 0.14), linear); plate.position.z = 0.84; }
        node.visible = true;
        const side = ends[i].isBus ? -1 : 1;
        await stage.tween(0.35, (k) => node.position.set(side * lerp(1.6, 2.8, k), 1.05, 0), linear);
        const out = node.position.clone();
        const [x, y, z] = ends[i].spot;
        await stage.tween(0.35, (k) => { node.position.set(lerp(out.x, x, k), lerp(out.y, y, k) + Math.sin(k * Math.PI) * (side < 0 ? 1.3 : 0.5), lerp(out.z, z, k)); }, linear);
      }
    },
  };
};

// ---- Enough: the belt goes round and each lap tips marbles into a cup.
export const enough: BuildMachine<rules.LoopState> = (t, stage) => {
  const a = assembly();
  const belt = makePart("loop", t, stage);
  belt.group.scale.setScalar(0.86);
  belt.group.position.set(-2.3, 0, 0);
  a.group.add(belt.group);
  const counter = a.piece([0, 0.4, 0.8], [-2.3, 3.55, 0.3]);
  t.mesh(t.slab(1.9, 1.1, 0.5, 0.3), t.paints.casing, counter);
  t.mesh(t.slab(1.6, 0.8, 0.2, 0.2), t.paints.ink, counter, [0, 0, 0.22]);
  const digits = t.print("0", 0.5, counter, [0, 0, 0.34], "white");
  const table = a.piece([0.6, -0.5, 0], [2.5, 0, 0.5]);
  const top = t.plinth(table, 2.7, 2.1, 0.35);
  let cup = new Group();
  a.group.add(cup);
  let marbles: Mesh[] = [];
  let shape = { radius: 0.72, ball: 0.27, holds: 12 };
  const layer = [[0, 0.38], [0, -0.38], [0.38, 0], [-0.38, 0]] as const;
  const spot = (i: number) => {
    const { ball, holds, radius } = shape;
    if (i >= holds) { const next = scatter(i * 77 + 5); const angle = next() * Math.PI * 1.5 - 0.6; const out = 1.7 + next() * 1.5; return [2.5 + Math.cos(angle) * out, ball, 0.5 + Math.sin(angle) * out * 0.8] as const; }
    if (holds > 24) {
      // A big jar: a flat grid of small marbles, 14 to a layer.
      const n = i % 14, ring = n < 4 ? 0.22 : 0.62, angle = (n < 4 ? n / 4 : (n - 4) / 10) * Math.PI * 2 + Math.floor(i / 14) * 0.4;
      return [2.5 + Math.cos(angle) * ring, top + 0.12 + ball + Math.floor(i / 14) * ball * 1.75, 0.5 + Math.sin(angle) * ring] as const;
    }
    const [x, z] = layer[i % 4];
    const turn = Math.floor(i / 4) * 0.78, scale = radius / 0.86;
    return [2.5 + (x * Math.cos(turn) - z * Math.sin(turn)) * scale, top + 0.12 + ball + Math.floor(i / 4) * ball * 1.62, 0.5 + (x * Math.sin(turn) + z * Math.cos(turn)) * scale] as const;
  };
  const makeCup = (state: rules.LoopState) => {
    const big = state.mode === "double";
    shape = { radius: big ? 0.9 : 0.74, ball: big ? 0.165 : 0.27, holds: big ? 100 : state.cup };
    cup.removeFromParent();
    cup = new Group();
    a.group.add(cup);
    const height = spot(shape.holds - 1)[1] + shape.ball + 0.06 - top;
    t.mesh(new CylinderGeometry(shape.radius, shape.radius * 0.94, height, 44, 1, true), t.glass, cup, [2.5, top + 0.06 + height / 2, 0.5]);
    t.mesh(new TorusGeometry(shape.radius, 0.07, 12, 44), t.paints.go, cup, [2.5, top + 0.06 + height, 0.5], [Math.PI / 2, 0, 0]);
    t.mesh(t.slab(1.3, 0.5, 0.1, 0.12), t.paints.white, cup, [2.5, 0.28, 1.62]);
    t.print(`holds ${shape.holds}`, 0.19, cup, [2.5, 0.28, 1.68]);
  };
  const put = (count: number) => { for (const marble of marbles) marble.removeFromParent(); marbles = Array.from({ length: count }, (_, i) => t.ball(i % 5 === 3 ? "flow" : "go", shape.ball, a.group, [...spot(i)])); };
  let laps = 0;
  belt.spin!(0);
  return {
    group: a.group, middle: 2.3, size: 6, ratio: 1.6, yaw: 0.06, pitch: 0.2,
    open(amount) { belt.open(amount); a.open(amount); },
    async show(after, before) {
      if (!before || before.cup !== after.cup || before.mode !== after.mode) makeCup(after);
      if (!before || !after.ran) { put(after.total); t.reprint(digits, String(after.done)); return; }
      put(after.mode === "double" ? 1 : 0);
      t.reprint(digits, "0");
      const quick = after.done > 5;
      for (let lap = 1; lap <= after.done; lap++) {
        const from = laps++;
        await stage.tween(quick ? 0.35 : 0.7, (k) => belt.spin!(from + k), linear);
        t.reprint(digits, String(lap));
        const already = marbles.length;
        const adding = after.mode === "double" ? already : after.add;
        const drops = Array.from({ length: adding }, (_, i) => {
          const marble = t.ball((already + i) % 5 === 3 ? "flow" : "go", shape.ball, a.group, [-0.5, 3.4, 0]);
          marbles.push(marble);
          const [x, y, z] = spot(already + i);
          const spill = already + i >= shape.holds;
          marble.visible = false;
          return stage.wait((adding > 12 ? 0.35 / adding : 0.07) * i).then(() => { marble.visible = true; return stage.tween(0.42, (k) => marble.position.set(lerp(-0.5, x, clamp(k * 1.3)), lerp(3.4, y, k * k) + Math.sin(k * Math.PI) * (spill ? 1.6 : 1.5), lerp(0, z, k)), linear); });
        });
        await Promise.all(drops);
      }
      if (after.total === after.cup) await stage.tween(0.4, (k) => (cup.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.04)), snap);
      cup.scale.setScalar(1);
    },
  };
};
