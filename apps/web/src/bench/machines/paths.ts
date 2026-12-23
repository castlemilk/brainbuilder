import { CatmullRomCurve3, ConeGeometry, Group, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type Mesh, type Object3D } from "three";
import { machineRules as rules } from "@brainbuilder/learning-model";
import { fall, lerp, linear, snap } from "../stage";
import { assembly } from "../parts";
import type { Paint, Toolbox } from "../materials";
import { tappable, type BuildMachine } from "./kit";

// ---- Half and half: fifteen columns, one marble.
const shuffledHeights = [6, 12, 2, 9, 14, 4, 0, 5, 11, 1, 8, 13, 3, 10, 7];
export const halfAndHalf: BuildMachine<rules.HalfState> = (t, stage) => {
  const a = assembly();
  const top = t.plinth(a.piece([0, -0.4, 0]), 11.6, 2, 0.5);
  const paints: Paint[] = ["go", "flow", "white", "field", "ink"];
  const posts = Array.from({ length: 15 }, (_, i) => {
    const node = a.piece([(i - 7) * 0.12, 0.3, 0], [(i - 7) * 0.74, top - 0.05, 0]);
    const stem = new Group();
    node.add(stem);
    const rod = t.mesh(t.rod(0.3, 1), t.paints[paints[i % 5]], stem);
    const cap = t.ball(paints[i % 5], 0.3, stem);
    cap.scale.y = 0.09;
    const plate = t.print(String(i + 1), 0.24, node, [0, -0.24, 1.02]);
    tappable(node, { type: "look", at: i });
    return { node, stem, rod, cap, plate, height: 1 };
  });
  const setHeights = (shuffled: boolean) => posts.forEach((post, i) => {
    post.height = 0.7 + (shuffled ? shuffledHeights[i] : i) * 0.21;
    post.rod.scale.y = post.height;
    post.rod.position.y = post.height / 2;
    post.cap.position.y = post.height;
  });
  const pointer = new Group();
  t.mesh(t.rod(0.02, 0.5, 0.28), t.paints.flow, pointer);
  t.ball("go", 0.15, pointer, [0, 0.36, 0]);
  a.group.add(pointer);
  const prize = t.ball("go", 0.27, a.group);
  prize.visible = false;
  const above = (i: number) => new Vector3((i - 7) * 0.74, top + posts[i].height + 0.55, 0);
  const sunk = (state: rules.HalfState, i: number) => (i < state.from || i > state.to || (state.shuffled && state.looks.includes(i)) ? -0.85 : 0);
  const known = (state: rules.HalfState): rules.HalfState => (state.shuffled ? { ...state, from: 0, to: 14 } : state);
  return {
    group: a.group, middle: 2.3, size: 6.4, ratio: 1.95, yaw: 0, pitch: 0.24, open: a.open,
    async show(after, before) {
      const now = known(after);
      if (!before || before.shuffled !== after.shuffled) setHeights(after.shuffled);
      const settle = (state: rules.HalfState) => posts.forEach(({ node }, i) => { node.position.z = sunk(state, i); node.position.y = sunk(state, i) ? top - 0.25 : top - 0.05; });
      if (!before || after.looks.length <= before.looks.length) {
        settle(now);
        prize.visible = after.found;
        const last = after.looks[after.looks.length - 1];
        pointer.position.copy(above(last ?? 7)).setY((last === undefined ? 5 : above(last).y));
        if (after.found) prize.position.copy(above(after.from)).add(new Vector3(0, 0.1, 0));
        return;
      }
      // Replay every look that's new, so running the whole search shows each step.
      let state = before.looks.length && after.looks.length === before.looks.length + 1 ? before : { ...after, from: 0, to: 14, looks: [], found: false };
      prize.visible = false;
      settle(known(state));
      const fresh = after.looks.slice(state.looks.length);
      const quick = fresh.length > 5;
      for (const at of fresh) {
        const from = pointer.position.clone();
        const to = above(at);
        await stage.tween(quick ? 0.16 : 0.45, (k) => { pointer.position.lerpVectors(from, to, k); pointer.position.y += Math.sin(k * Math.PI) * 0.7; });
        await stage.tween(quick ? 0.06 : 0.18, (k) => (pointer.position.y = to.y - Math.sin(k * Math.PI) * 0.22), linear);
        state = rules.halfAndHalf.act(state, { type: "look", at }) as rules.HalfState;
        const target = known(state);
        const starts = posts.map(({ node }) => node.position.clone());
        await stage.tween(quick ? 0.1 : 0.4, (k) => posts.forEach(({ node }, i) => { const z = sunk(target, i); node.position.z = lerp(starts[i].z, z, k); node.position.y = lerp(starts[i].y, z ? top - 0.25 : top - 0.05, k); }));
      }
      if (after.found) {
        prize.visible = true;
        const spot = above(after.from);
        const rest = pointer.position.clone();
        await stage.tween(0.6, (k) => { prize.position.set(spot.x, lerp(top, spot.y + 0.1, k), 0.1); pointer.position.y = lerp(rest.y, rest.y + 1, k); }, snap);
      }
    },
  };
};

// ---- Twenty questions: eight small animals on a board.
type Blob = [Paint, number, number, number, number, number, number];
/** Each animal is a handful of squashed balls: paint, x, y, z, then size each way. */
const bodies: Record<string, Blob[]> = {
  whale: [["field", 0, 0.42, 0, 0.62, 0.4, 0.4], ["field", -0.66, 0.6, 0, 0.2, 0.1, 0.14], ["field", -0.8, 0.72, 0.16, 0.16, 0.06, 0.16], ["field", -0.8, 0.72, -0.16, 0.16, 0.06, 0.16], ["white", 0.16, 0.26, 0, 0.46, 0.24, 0.34], ["ink", 0.42, 0.5, 0.29, 0.045, 0.045, 0.045]],
  hippo: [["ink", -0.1, 0.48, 0, 0.5, 0.34, 0.34], ["ink", 0.46, 0.56, 0, 0.26, 0.24, 0.27], ["ink", 0.66, 0.46, 0, 0.2, 0.17, 0.24], ["ink", 0.4, 0.8, 0.14, 0.07, 0.08, 0.05], ["ink", 0.4, 0.8, -0.14, 0.07, 0.08, 0.05], ["white", 0.56, 0.68, 0.2, 0.05, 0.05, 0.05], ["ink", -0.36, 0.16, 0.17, 0.12, 0.18, 0.12], ["ink", 0.16, 0.16, 0.17, 0.12, 0.18, 0.12], ["ink", -0.36, 0.16, -0.17, 0.12, 0.18, 0.12], ["ink", 0.16, 0.16, -0.17, 0.12, 0.18, 0.12]],
  goldfish: [["flow", 0.04, 0.4, 0, 0.32, 0.22, 0.14], ["go", -0.36, 0.42, 0, 0.18, 0.2, 0.05], ["go", 0.02, 0.62, 0, 0.14, 0.12, 0.04], ["ink", 0.22, 0.45, 0.12, 0.04, 0.04, 0.03]],
  frog: [["flow", 0, 0.26, 0, 0.34, 0.24, 0.3], ["flow", -0.24, 0.16, 0.24, 0.2, 0.14, 0.12], ["flow", -0.24, 0.16, -0.24, 0.2, 0.14, 0.12], ["flow", 0.26, 0.1, 0.22, 0.12, 0.09, 0.08], ["flow", 0.26, 0.1, -0.22, 0.12, 0.09, 0.08], ["white", 0.17, 0.5, 0.13, 0.1, 0.1, 0.1], ["white", 0.17, 0.5, -0.13, 0.1, 0.1, 0.1], ["ink", 0.24, 0.52, 0.16, 0.05, 0.05, 0.05], ["ink", 0.24, 0.52, -0.1, 0.05, 0.05, 0.05]],
  python: [["go", 0.3, 0.74, 0.12, 0.2, 0.13, 0.15], ["white", 0.4, 0.8, 0.22, 0.045, 0.045, 0.045]],
  horse: [["go", -0.06, 0.66, 0, 0.44, 0.24, 0.22], ["go", 0.36, 0.94, 0, 0.15, 0.32, 0.13], ["go", 0.52, 1.16, 0, 0.24, 0.13, 0.12], ["ink", 0.24, 1.08, 0, 0.09, 0.28, 0.06], ["ink", -0.52, 0.6, 0, 0.08, 0.24, 0.08], ["go", -0.34, 0.26, 0.12, 0.08, 0.28, 0.08], ["go", 0.2, 0.26, 0.12, 0.08, 0.28, 0.08], ["go", -0.34, 0.26, -0.12, 0.08, 0.28, 0.08], ["go", 0.2, 0.26, -0.12, 0.08, 0.28, 0.08], ["white", 0.54, 1.2, 0.11, 0.035, 0.035, 0.035]],
  worm: [["go", -0.42, 0.12, 0, 0.15, 0.12, 0.12], ["go", -0.24, 0.18, 0, 0.15, 0.13, 0.12], ["go", -0.04, 0.24, 0, 0.15, 0.14, 0.12], ["go", 0.16, 0.18, 0, 0.15, 0.13, 0.12], ["go", 0.36, 0.14, 0, 0.16, 0.13, 0.13], ["white", 0.44, 0.2, 0.1, 0.035, 0.035, 0.035]],
  ant: [["ink", -0.3, 0.28, 0, 0.22, 0.17, 0.17], ["ink", 0, 0.26, 0, 0.13, 0.11, 0.11], ["ink", 0.26, 0.32, 0, 0.17, 0.15, 0.15], ["ink", -0.12, 0.1, 0.2, 0.03, 0.12, 0.12], ["ink", 0.02, 0.1, 0.22, 0.03, 0.12, 0.12], ["ink", 0.14, 0.1, 0.2, 0.03, 0.12, 0.12], ["white", 0.36, 0.37, 0.1, 0.035, 0.035, 0.035]],
};
function animal(t: Toolbox, name: string) {
  const node = new Group();
  for (const [paint, x, y, z, wide, high, deep] of bodies[name]) t.ball(paint, 1, node, [x, y, z]).scale.set(wide, high, deep);
  if (name === "python") for (let i = 0; i < 3; i++) t.mesh(new TorusGeometry(0.36 - i * 0.06, 0.12, 12, 32), i % 2 ? t.paints.flow : t.paints.go, node, [0, 0.14 + i * 0.21, 0], [Math.PI / 2, 0, 0]);
  return node;
}
export const twentyQuestions: BuildMachine<rules.TreeState> = (t, stage) => {
  const a = assembly();
  const spots = rules.animals.map((_, i) => new Vector3(((i % 4) - 1.5) * 2.15, 0, i < 4 ? -1.35 : 1.15));
  t.mesh(t.slab(9.4, 0.3, 5.4, 0.14), t.paints.casing, a.piece([0, -0.5, 0]), [0, 0.15, 0]);
  const stands = rules.animals.map((one, i) => {
    const node = a.piece([0, 0.7, 0], [spots[i].x, 0.3, spots[i].z]);
    const lift = new Group();
    node.add(lift);
    const pad = t.mesh(t.rod(0.92, 0.3, 0.86), t.paints.flow, lift, [0, 0.15, 0]);
    const body = animal(t, one.name);
    body.position.y = 0.3;
    body.rotation.y = -0.35;
    lift.add(body);
    t.print(one.name, 0.25, node, [0, 0.05, 1.22]).rotation.x = -0.9;
    return { name: one.name, lift, pad, body };
  });
  const height = (state: rules.TreeState, name: string) => (state.left.includes(name) ? 0.05 : -0.28);
  const paintPads = (state: rules.TreeState) => stands.forEach(({ name, pad }) => (pad.material = state.left.includes(name) ? (state.left.length === 1 ? t.paints.go : t.paints.flow) : t.paints.white));
  const pose = (state: rules.TreeState) => stands.forEach(({ name, lift, body }) => { lift.position.y = height(state, name); body.scale.setScalar(state.left.includes(name) ? 1.12 : 0.62); });
  return {
    group: a.group, middle: 0.95, size: 6.2, ratio: 1.6, yaw: 0.1, pitch: 0.5, open: a.open,
    async show(after, before) {
      if (!before || after.asked.length < before.asked.length || !after.asked.length) { paintPads(after); pose(after); return; }
      // Rebuild the steps in between, so a whole run of questions plays one at a time.
      const steps: string[][] = [];
      if (after.asked.length - before.asked.length === 1) steps.push(after.left);
      else {
        let left = rules.animals.map((one) => one.name) as string[];
        for (const asked of after.asked) {
          const named = rules.animals.find((one) => asked.id === one.name);
          const question = named ? { test: (one: (typeof rules.animals)[number]) => one === named } : rules.treeQuestions[asked.id as rules.TreeQuestion];
          left = left.filter((name) => question.test(rules.animals.find((one) => one.name === name)!) === asked.yes);
          steps.push(left);
        }
        pose({ asked: [], left: rules.animals.map((one) => one.name) });
      }
      for (const left of steps) {
        const state = { asked: after.asked, left };
        const starts = stands.map(({ lift, body }) => ({ y: lift.position.y, scale: body.scale.x }));
        await stage.tween(0.28, (k) => stands.forEach(({ name, body }, i) => { if (left.includes(name)) body.position.y = 0.3 + Math.sin(k * Math.PI) * 0.35; else body.rotation.z = Math.sin(k * Math.PI * 2) * 0.12 * (starts[i].scale > 1 ? 1 : 0); }), linear);
        paintPads(state);
        await stage.tween(0.34, (k) => stands.forEach(({ name, lift, body }, i) => { lift.position.y = lerp(starts[i].y, height(state, name), k); body.scale.setScalar(lerp(starts[i].scale, left.includes(name) ? 1.12 : 0.62, k)); }));
      }
      if (after.left.length === 1) { const winner = stands.find(({ name }) => name === after.left[0])!; await stage.tween(0.7, (k) => { winner.body.position.y = 0.3 + Math.abs(Math.sin(k * Math.PI * 2)) * 0.6 * (1 - k); winner.body.rotation.y = -0.35 + k * Math.PI * 2; }, linear); winner.body.rotation.y = -0.35; }
    },
  };
};

// ---- Way home: a small town, a walker and some water.
export const wayHome: BuildMachine<rules.NetworkState> = (t, stage) => {
  const a = assembly();
  t.mesh(t.slab(11, 0.3, 7.2, 0.14), t.paints.casing, a.piece([0, -0.6, 0]), [0, 0.15, 0]);
  const at = [new Vector3(-4.3, 0.3, 0.3), new Vector3(-1.5, 0.3, -2.1), new Vector3(1.9, 0.3, -2.3), new Vector3(4.3, 0.3, 0.2), new Vector3(-1.7, 0.3, 1.7), new Vector3(1.5, 0.3, 1.6)];
  const ground = at.map((spot, i) => {
    const node = a.piece([0, 0.9, 0], [spot.x, spot.y, spot.z]);
    const pad = t.mesh(t.rod(0.86, 0.16, 0.8), t.paints.white, node, [0, 0.08, 0]);
    tappable(node, { type: "go", to: i });
    // Roads run in front of the far places, so their names stand on top.
    if (spot.z < -1) {
      t.mesh(t.slab(1.65, 0.46, 0.1, 0.14), t.paints.white, node, [0, 1.55, -0.1]);
      t.print(rules.places[i], 0.25, node, [0, 1.55, -0.02]);
    } else t.print(rules.places[i], 0.27, node, [0, 0.08, 1.2]).rotation.x = -1.1;
    building(t, i, node);
    return { node, pad };
  });
  const lift = new Vector3(0, 0.22, 0);
  const lanes = rules.roads.map(([from, to, minutes]) => {
    const start = at[from].clone().add(lift);
    const end = at[to].clone().add(lift);
    const way = end.clone().sub(start).normalize();
    start.addScaledVector(way, 0.86);
    end.addScaledVector(way, -0.86);
    const node = a.piece([0, 0.25, 0]);
    const line = new CatmullRomCurve3([start, end]);
    t.mesh(new TubeGeometry(line, 8, 0.2, 16), t.glass, node);
    const water = new Group();
    node.add(water);
    const middle = start.clone().lerp(end, 0.5);
    const stone = new Group();
    stone.position.copy(middle).add(new Vector3(0, 0.12, 0));
    node.add(stone);
    t.mesh(t.rod(0.36, 0.28, 0.33), t.paints.ink, stone, [0, 0.1, 0]);
    t.print(String(minutes), 0.34, stone, [0, 0.26, 0.02], "white").rotation.x = -Math.PI / 2 + 0.25;
    return { from, to, minutes, start, end, water, stone, middle };
  });
  const barrier = new Group();
  const shut = lanes.find((lane) => lane.from === 4 && lane.to === 5)!;
  barrier.position.copy(shut.middle).add(new Vector3(0, 0.2, 0));
  for (const turn of [0.75, -0.75]) t.mesh(t.slab(1.5, 0.24, 0.22, 0.1), t.paints.go, barrier, [0, 0.45, 0], [0, 0, turn]);
  a.group.add(barrier);
  const walker = new Group();
  t.mesh(t.rod(0.2, 0.5, 0.13), t.paints.go, walker, [0, 0.25, 0]);
  t.ball("flow", 0.2, walker, [0, 0.62, 0]);
  a.group.add(walker);
  const standing = (place: number) => at[place].clone().add(new Vector3(0, 0.18, 0.72));
  const laneFor = (x: number, y: number) => lanes.find((lane) => (lane.from === x && lane.to === y) || (lane.from === y && lane.to === x))!;
  const drop = (lane: (typeof lanes)[number], from: number, share: number, bright = false) => {
    for (const child of [...lane.water.children]) child.removeFromParent();
    const count = Math.round(12 * share);
    for (let i = 0; i < count; i++) {
      const k = (i + 0.5) / 12;
      const spot = lane.start.clone().lerp(lane.end, from === lane.from ? k : 1 - k);
      t.ball(bright ? "go" : "field", 0.16, lane.water, [spot.x, spot.y, spot.z]);
    }
  };
  const paint = (state: rules.NetworkState) => {
    ground.forEach(({ pad }, i) => (pad.material = state.best.includes(i) ? t.paints.go : i in state.settled && Object.keys(state.settled).length > 1 ? t.paints.field : state.path.includes(i) ? t.paints.flow : t.paints.white));
    const furthest = Math.max(...Object.values(state.settled));
    for (const lane of lanes) {
      const closed = state.closed && lane === shut;
      const [near, far] = [lane.from, lane.to].sort((x, y) => (state.settled[x] ?? 99) - (state.settled[y] ?? 99));
      const reached = state.settled[near];
      const onBest = state.best.some((place, i) => i && laneFor(state.best[i - 1], place) === lane);
      if (closed || reached === undefined || furthest === 0) drop(lane, lane.from, 0);
      else drop(lane, near, onBest ? 1 : Math.min(1, (Math.min(furthest, state.settled[far] === undefined ? furthest : 99) - reached) / lane.minutes), onBest);
    }
    barrier.visible = state.closed;
  };
  return {
    group: a.group, middle: 0.6, size: 7, ratio: 1.6, yaw: 0, pitch: 0.72, open: a.open,
    async show(after, before) {
      if (!before) { paint(after); walker.position.copy(standing(after.path[after.path.length - 1])); return; }
      const same = after.path.length > before.path.length && before.path.every((place, i) => after.path[i] === place);
      const legs = same ? after.path.slice(before.path.length - 1) : after.path;
      if (after.settled !== before.settled && Object.keys(after.settled).length > Object.keys(before.settled).length) {
        const [old, now] = [Math.max(...Object.values(before.settled)), Math.max(...Object.values(after.settled))];
        await stage.tween(0.35 + (now - old) * 0.12, (k) => {
          const minute = lerp(old, now, k);
          for (const lane of lanes) {
            if (after.closed && lane === shut) continue;
            const near = [lane.from, lane.to].filter((place) => place in before.settled).sort((x, y) => before.settled[x] - before.settled[y])[0];
            if (near !== undefined && minute > before.settled[near]) drop(lane, near, Math.min(1, (minute - before.settled[near]) / lane.minutes));
          }
        }, linear);
        paint(after);
        const reached = Number(Object.keys(after.settled).find((place) => !(place in before.settled)));
        const { node } = ground[reached];
        const base = node.position.y;
        await stage.tween(0.35, (k) => (node.position.y = base + Math.sin(k * Math.PI) * 0.3), linear);
        return;
      }
      if (after.path.length === 1) { const from = walker.position.clone(); await stage.tween(0.4, (k) => { walker.position.lerpVectors(from, standing(0), k); walker.position.y += Math.sin(k * Math.PI) * 1.4; }); paint(after); return; }
      for (let i = 1; i < legs.length; i++) {
        const from = i === 1 && !same ? standing(legs[0]) : walker.position.clone();
        const to = standing(legs[i]);
        const minutes = laneFor(legs[i - 1], legs[i]).minutes;
        await stage.tween(0.3 + minutes * 0.13, (k) => { walker.position.lerpVectors(from, to, k); walker.position.y += Math.abs(Math.sin(k * Math.PI * minutes)) * 0.24; });
      }
      paint(after);
    },
  };
};
function building(t: Toolbox, place: number, parent: Object3D) {
  const node = new Group();
  node.position.set(0, 0.16, -0.12);
  parent.add(node);
  const add = (geometry: Parameters<Toolbox["mesh"]>[0], paint: Paint, position: [number, number, number], rotation?: [number, number, number]): Mesh => t.mesh(geometry, t.paints[paint], node, position, rotation);
  if (place === 0) { add(t.slab(0.95, 0.65, 0.8, 0.1), "casing", [0, 0.33, 0]); add(new ConeGeometry(0.78, 0.55, 4), "go", [0, 0.9, 0], [0, Math.PI / 4, 0]); add(t.slab(0.22, 0.36, 0.06, 0.06), "ink", [0.12, 0.2, 0.42]); }
  if (place === 1) { add(t.slab(1.1, 0.72, 0.8, 0.1), "flow", [0, 0.36, 0]); for (let i = 0; i < 4; i++) add(t.slab(0.27, 0.12, 0.42, 0.05), i % 2 ? "white" : "go", [-0.41 + i * 0.275, 0.72, 0.45], [0.4, 0, 0]); add(t.slab(0.6, 0.28, 0.06, 0.06), "ink", [0, 0.36, 0.42]); }
  if (place === 2) { add(t.slab(1.3, 0.14, 0.95, 0.06), "white", [0, 0.07, 0]); for (const x of [-0.45, -0.15, 0.15, 0.45]) add(t.rod(0.09, 0.62, 0.08), "white", [x, 0.45, 0.3]); add(t.slab(1.1, 0.62, 0.5, 0.06), "field", [0, 0.45, -0.1]); add(new ConeGeometry(0.86, 0.34, 4), "field", [0, 0.94, 0.05], [0, Math.PI / 4, 0]).scale.z = 0.72; }
  if (place === 3) { add(t.slab(1.35, 0.75, 0.7, 0.1), "go", [0, 0.38, 0]); for (const x of [-0.42, 0, 0.42]) add(t.slab(0.24, 0.28, 0.06, 0.05), "white", [x, 0.42, 0.37]); add(t.rod(0.03, 0.9), "ink", [0.5, 1.1, 0]); add(t.slab(0.44, 0.26, 0.05, 0.04), "flow", [0.27, 1.4, 0]); }
  if (place === 4) { add(t.rod(0.62, 0.08), "field", [0, 0.02, 0]); add(new SphereGeometry(0.16, 16, 12), "white", [0.1, 0.17, 0.05]).scale.set(1.2, 0.75, 0.8); add(new SphereGeometry(0.09, 12, 10), "white", [0.26, 0.32, 0.05]); add(new ConeGeometry(0.045, 0.12, 8), "go", [0.37, 0.31, 0.05], [0, 0, -1.57]); for (const [x, z] of [[-0.45, -0.3], [-0.36, -0.4]]) add(t.rod(0.03, 0.5), "ink", [x, 0.26, z]); }
  if (place === 5) { add(t.slab(1.4, 0.16, 0.8, 0.07), "white", [0, 0.08, 0]); add(t.slab(1.15, 0.42, 0.36, 0.14), "flow", [0, 0.4, 0.05]); for (const x of [-0.32, 0, 0.32]) add(t.slab(0.22, 0.17, 0.05, 0.05), "ink", [x, 0.46, 0.24]); add(t.slab(1.4, 0.1, 0.7, 0.05), "go", [0, 0.98, -0.1]); for (const x of [-0.58, 0.58]) add(t.rod(0.05, 0.85), "casing", [x, 0.55, -0.3]); }
}

// ---- Peg board: every number comes from the two before it.
export const pegBoard: BuildMachine<rules.BoardState> = (t, stage) => {
  const a = assembly();
  let board = new Group();
  let pegs: { node: Group; word: Mesh; cap: Mesh }[] = [];
  let grid = "";
  const runner = t.ball("go", 0.2, a.group);
  runner.visible = false;
  const place = (state: rules.BoardState, peg: number) => new Vector3(((peg % state.columns) - (state.columns - 1) / 2) * 1.14, ((state.rows - 1) / 2 - Math.floor(peg / state.columns)) * 1.14 + 2.9, 0.42);
  const known = (state: rules.BoardState, peg: number) => peg < state.filled || peg < state.columns || peg % state.columns === 0;
  const build = (state: rules.BoardState) => {
    grid = `${state.columns}x${state.rows}`;
    board.removeFromParent();
    board = new Group();
    a.group.add(board);
    const wide = state.columns * 1.14 + 0.5;
    const high = state.rows * 1.14 + 0.5;
    t.mesh(t.slab(wide, high, 0.5, 0.42), t.paints.casing, board, [0, 2.9, 0]);
    for (const x of [-wide / 2 + 0.7, wide / 2 - 0.7]) {
      t.mesh(t.rod(0.16, 2.9 - high / 2 + 0.3), t.paints.casing, board, [x, (2.9 - high / 2 + 0.3) / 2, -0.05]);
      t.mesh(t.slab(1.2, 0.26, 1.8, 0.11), t.paints.go, board, [x, 0.13, 0]);
    }
    const ways = rules.pegWays(state.columns, state.rows);
    pegs = ways.map((value, peg) => {
      const spot = place(state, peg);
      t.mesh(t.rod(0.36, 0.06), t.paints.ink, board, [spot.x, spot.y, 0.25], [Math.PI / 2, 0, 0]);
      const node = new Group();
      node.position.copy(spot);
      board.add(node);
      const cap = t.mesh(t.rod(0.42, 0.34, 0.39), t.paints.flow, node, [0, 0, 0], [Math.PI / 2, 0, 0]);
      const word = t.print(String(value), value > 9 ? 0.32 : 0.38, node, [0, 0, 0.19]);
      return { node, word, cap };
    });
    const start = place(state, 0);
    t.ball("go", 0.17, board, [start.x - 0.86, start.y + 0.1, 0.36]);
  };
  const paint = (state: rules.BoardState) => pegs.forEach(({ node, cap }, peg) => {
    node.visible = known(state, peg);
    node.position.z = 0.42;
    cap.material = peg === pegs.length - 1 && state.filled >= pegs.length ? t.paints.go : t.paints.flow;
  });
  const lit = new TorusGeometry(0.44, 0.06, 10, 36);
  const ring = t.mesh(lit, t.paints.go, a.group);
  return {
    group: a.group, middle: 2.75, size: 6, ratio: 1.12, yaw: -0.2, pitch: 0.1,
    open(amount) { pegs.forEach(({ node }) => (node.position.z = 0.42 + amount * 1.4)); },
    async show(after, before) {
      if (`${after.columns}x${after.rows}` !== grid) { build(after); if (before) before = undefined; }
      const full = after.filled >= pegs.length;
      ring.visible = !full;
      if (!full) ring.position.copy(place(after, after.filled)).setZ(0.32);
      if (!before) return paint(after);
      if (after.wrong !== null && after.wrong !== before.wrong) { const x = ring.position.x; await stage.tween(0.4, (k) => (ring.position.x = x + Math.sin(k * Math.PI * 6) * 0.08 * (1 - k)), linear); ring.position.x = x; return; }
      if (after.filled === before.filled) return;
      const fresh = pegs.map((_, peg) => peg).filter((peg) => known(after, peg) && !known(before!, peg));
      for (const peg of fresh) {
        const sources = [pegs[peg - 1], pegs[peg - after.columns]];
        await stage.tween(fresh.length > 3 ? 0.18 : 0.45, (k) => sources.forEach(({ node }) => (node.position.z = 0.42 + Math.sin(k * Math.PI) * 0.45)), linear);
        const { node } = pegs[peg];
        node.visible = true;
        await stage.tween(fresh.length > 3 ? 0.14 : 0.35, (k) => (node.position.z = lerp(2.6, 0.42, k)), fall);
      }
      if (full) {
        // One marble walks one of the ways, right and down.
        runner.visible = true;
        let peg = 0;
        let turn = 0;
        while (peg < pegs.length - 1) {
          const right = (peg + 1) % after.columns !== 0;
          const down = peg + after.columns < pegs.length;
          const next = right && (!down || turn++ % 2 === 0) ? peg + 1 : peg + after.columns;
          const from = place(after, peg);
          const to = place(after, next);
          await stage.tween(0.2, (k) => runner.position.lerpVectors(from, to, k).setZ(0.95));
          peg = next;
        }
        runner.visible = false;
      }
      paint(after);
    },
  };
};
