import { CatmullRomCurve3, Group, Mesh, TorusGeometry, type Vector3 } from "three";
import { tappable } from "../../bench/machines/kit";
import type { Paint } from "../../bench/materials";
import { clamp, easeInOut, linear, snap } from "../../bench/stage";
import type { World } from "./Bench";
import { makeParty, plastic, v } from "./props";
import { tock, thud } from "./sound";
import type { Ball, Colour, PieceId, Puzzle } from "./run-rules";

const reach = 2.75, drop = 2.5, gap = 0.86, radius = 0.36;
/** The run: glass tubes that go back and forth down a board, with an empty place at the end of each one. */
export function makeRun({ stage, tools: t }: World) {
  const party = makeParty(t, stage), deep = plastic("#172bc4"), dim = plastic("#2a40d8"), clear = t.glass.clone();
  clear.opacity = 0.15;
  let board = new Group(), puzzle: Puzzle, holders: Group[] = [], placed: (PieceId | undefined)[] = [], discs: Mesh[] = [], balls = new Map<number, Mesh>(), pin: Mesh, height = 0, turn = 0;
  const side = (level: number) => (level % 2 ? -1 : 1);
  const levelY = (level: number) => height - 1.7 - level * drop;
  const spot = (level: number, place: number) => v(side(level) * (reach - 0.4 - place * gap), levelY(level) + 0.02 + place * 0.035, 0);
  const stationX = (level: number) => side(level) * (reach + 1.25);
  stage.update = (seconds) => { party.tick(seconds); turn += seconds; holders.forEach((holder, i) => { const ring = holder.userData.ring as Mesh | undefined; if (ring) ring.scale.setScalar(placed[i] ? 1 : 1 + Math.sin(turn * 3 + i) * 0.04); }); };

  function tube(level: number) {
    const from = -side(level) * reach, to = side(level) * reach, y = levelY(level), length = reach * 2, mesh = t.mesh(t.rod(0.47, length), clear, board, [(from + to) / 2, y + 0.09, 0], [0, 0, Math.PI / 2 + side(level) * -0.04]);
    mesh.renderOrder = 3; mesh.castShadow = mesh.receiveShadow = false;
    for (const x of [from, to]) t.mesh(new TorusGeometry(0.48, 0.085, 12, 34), t.paints.white, board, [x, y + (x === to ? 0 : 0.2), 0], [0, Math.PI / 2, 0]);
  }
  /** The piece itself, small enough to sit at the end of a tube. */
  function piece(id: PieceId, holder: Group) {
    const node = new Group();
    holder.add(node);
    const box = (y = 0, h = 1.5) => t.mesh(t.slab(1.5, h, 0.5, 0.3), t.paints.white, node, [0, y, -0.72]);
    if (id === "undo") {
      box(-0.6, 0.9);
      const glass = t.mesh(t.rod(0.45, 3.9), clear, node, [0, 1.2, 0]); glass.renderOrder = 3; glass.castShadow = glass.receiveShadow = false;
      t.mesh(new TorusGeometry(0.45, 0.1, 12, 34), t.paints.go, node, [0, 3.15, 0], [Math.PI / 2, 0, 0]);
      t.mesh(t.rod(0.5, 0.16), t.paints.go, node, [0, -0.76, 0]);
    } else if (id === "only") {
      box();
      const arm = t.mesh(t.slab(0.2, 1.1, 0.2, 0.09), t.paints.go, node, [0, 0.35, -0.32], [0, 0, -0.5]);
      node.userData.arm = arm;
      t.ball("flow", 0.2, arm, [0, 0.62, 0]);
      const bin = t.mesh(t.slab(1.35, 0.55, 0.9, 0.16), t.paints.go, node, [0, -1.72, 0.1]);
      bin.userData.bin = true;
    } else if (id === "ripe") {
      box();
      const beam = t.mesh(t.slab(1.35, 0.14, 0.14, 0.06), t.paints.flow, node, [0, 0.35, -0.34], [0, 0, 0.16]);
      node.userData.beam = beam;
      for (const x of [-1, 1]) t.mesh(t.rod(0.24, 0.08, 0.3), t.paints.go, beam, [x * 0.6, -0.16, 0.08]);
      t.ball("flow", 0.14, beam, [0.6, 0.02, 0.08]);
    } else if (id === "next") {
      box();
      const ring = t.mesh(new TorusGeometry(0.42, 0.11, 14, 40), t.paints.flow, node, [0, 0.1, -0.36]);
      node.userData.loop = ring;
      t.ball("go", 0.15, ring, [0, 0.42, 0]);
    } else {
      box(0, 1.8);
      for (const [i, y] of [0.52, 0, -0.52].entries()) { t.mesh(t.slab(1.2, 0.42, 0.24, 0.09), [t.paints.go, t.paints.flow, t.paints.white][i], node, [0, y, -0.4]); t.ball("ink", 0.07, node, [0, y, -0.24]); }
    }
    return node;
  }
  function holder(level: number) {
    const node = tappable(new Group(), { slot: level }) as Group;
    node.position.set(stationX(level), levelY(level) - drop / 2 + 0.2, 0);
    board.add(node);
    const empty = new Group();
    node.add(empty);
    t.mesh(t.rod(0.85, 0.1), dim, empty, [0, 0, -0.9], [Math.PI / 2, 0, 0]);
    const ring = t.mesh(new TorusGeometry(0.85, 0.11, 14, 44), t.paints.go, empty, [0, 0, -0.85]);
    t.print(String(level + 1), 0.62, empty, [0, 0.02, -0.8], "white");
    node.userData.ring = ring; node.userData.empty = empty;
    return node;
  }
  function putBack() {
    puzzle.start.forEach((ball, place) => { const mesh = balls.get(ball.id)!; mesh.position.copy(spot(0, place)); mesh.scale.setScalar(radius); mesh.visible = true; });
    discs.forEach((disc) => { disc.position.z = 0; });
    pin.visible = true;
  }
  return {
    party,
    load(one: Puzzle) {
      stage.scene.remove(board);
      board = new Group(); puzzle = one; placed = Array.from({ length: one.slots }, () => undefined); balls = new Map(); discs = [];
      stage.scene.add(board);
      height = (one.slots + 1) * drop + 1.5;
      const wide = 10.6;
      t.mesh(t.slab(wide, height, 0.6, 0.8), t.paints.white, board, [0, height / 2 + 0.3, -1.75]);
      t.mesh(t.slab(wide - 0.7, height - 0.7, 0.3, 0.6), deep, board, [0, height / 2 + 0.3, -1.42]);
      for (const x of [-3.4, 3.4]) t.mesh(t.slab(1.6, 0.5, 2.4, 0.18), t.paints.go, board, [x, 0.25, -1.5]);
      for (let level = 0; level <= one.slots; level++) tube(level);
      holders = placed.map((_, i) => holder(i));
      pin = t.mesh(t.slab(0.16, 1.2, 0.5, 0.07), t.paints.go, board, [side(0) * (reach - 0.02), levelY(0), 0.2]);
      for (const ball of one.start) balls.set(ball.id, t.ball(ball.colour, radius, board));
      const last = one.slots;
      t.mesh(t.slab(reach * 2, 0.62, 0.3, 0.22), t.paints.white, board, [0, levelY(last) - 0.94, -0.3]);
      discs = one.goal.map((colour: Colour, place) => { const node = new Group(); const at = spot(last, place); node.position.set(at.x, levelY(last) - 0.94, 0); board.add(node); t.mesh(t.rod(0.26, 0.14), t.paints[colour as Paint], node, [0, 0, -0.1], [Math.PI / 2, 0, 0]); t.mesh(new TorusGeometry(0.27, 0.035, 10, 32), t.paints.ink, node, [0, 0, -0.04]); return node as unknown as Mesh; });
      t.mesh(t.rod(0.5, 0.14), t.paints.go, board, [side(last) * (reach + 0.05), levelY(last), 0], [0, 0, Math.PI / 2]);
      putBack();
      stage.setRatio(wide / (height + 0.6));
      stage.target.set(0, height / 2 + 0.3, 0);
      stage.distance = (height + 1) * 2.2;
      stage.yaw = -0.16; stage.pitch = 0.07;
      if (!stage.reducedMotion) { board.position.y = 9; void stage.tween(0.75, (k) => { board.position.y = 9 * (1 - k); }, snap); }
    },
    place(order: readonly (PieceId | undefined)[]) {
      order.forEach((id, i) => {
        if (placed[i] === id) return;
        const node = holders[i], old = node.userData.piece as Group | undefined;
        if (old) node.remove(old);
        placed[i] = id;
        (node.userData.empty as Group).visible = !id;
        node.userData.piece = id ? piece(id, node) : undefined;
        const made = node.userData.piece as Group | undefined;
        if (made) void stage.tween(0.35, (k) => made.scale.setScalar(Math.max(0.01, k)), snap);
      });
      putBack();
    },
    reset: putBack,
    async run(order: readonly PieceId[], steps: readonly Ball[][], stopped: () => boolean) {
      putBack();
      pin.visible = false;
      thud();
      for (let level = 0; level < order.length && !stopped(); level++) {
        const id = order[level], before = steps[level], after = steps[level + 1], way = side(level), node = holders[level], made = node.userData.piece as Group, base = node.position;
        const end = v(way * (reach + 0.15), levelY(level), 0), entry = v(way * (reach + 0.1), levelY(level + 1) + 0.1, 0);
        const colours = [...new Set(before.map((one) => one.colour))];
        const hold = (ball: Ball, place: number): Vector3 => {
          if (id === "undo") return v(base.x, base.y - 0.32 + place * 0.68, 0);
          if (id === "only") return ball.colour === "go" ? v(base.x + (place % 3 - 1) * 0.34, base.y - 1.5 + (place % 2) * 0.12, 0.45) : v(base.x, base.y + 0.1, 0.15);
          if (id === "ripe") return ball.colour === "flow" ? v(base.x, base.y - 0.35, 0.3) : v(base.x - 0.55 + (place % 3) * 0.55, base.y + 0.75 + Math.floor(place / 3) * 0.6, 0.35);
          if (id === "next") return place ? v(base.x, base.y - 0.2, 0.3) : v(base.x, base.y + 1.15, 0.45);
          const at = before.slice(0, place).filter((one) => one.colour === ball.colour).length;
          return v(base.x - 0.42 + at * 0.42, base.y + 0.52 - colours.indexOf(ball.colour) * 0.52, 0.2);
        };
        const kept = new Set(after.map((one) => one.id)), size = id === "undo" || id === "drawers" ? 0.32 : radius;
        await Promise.all(before.map(async (ball, place) => {
          const mesh = balls.get(ball.id)!, at = hold(ball, place), over = id === "undo" ? [v(base.x - way * 0.7, base.y + 3.3, 0.4), v(base.x, base.y + 3.55, 0)] : [];
          await stage.wait(place * 0.17);
          // Roll along behind the one in front, then in.
          const path = new CatmullRomCurve3([mesh.position.clone(), end, ...over, at], false, "centripetal");
          await stage.tween(0.75 + over.length * 0.12, (k) => { mesh.position.copy(path.getPoint(clamp(k))); mesh.scale.setScalar(radius + (size - radius) * k); }, easeInOut);
          tock(place + level * 2, 0.7);
          if (made.userData.beam) (made.userData.beam as Mesh).rotation.z = ball.colour === "flow" ? -0.2 : 0.2;
          if (made.userData.arm) (made.userData.arm as Mesh).rotation.z = ball.colour === "go" ? 0.5 : -0.5;
          if (made.userData.loop && !place) void stage.tween(0.8, (k) => { (made.userData.loop as Mesh).rotation.z = -k * Math.PI * 2; });
        }));
        if (stopped()) return;
        await stage.wait(0.18);
        await Promise.all(after.map(async (ball, place) => {
          const mesh = balls.get(ball.id)!;
          await stage.wait(place * 0.2);
          const lift = id === "undo" ? [v(base.x, base.y + 3.5, 0), v(base.x - way * 0.85, base.y + 2.6, 0.75), v(base.x - way * 0.75, base.y, 0.75)] : [];
          const path = new CatmullRomCurve3([mesh.position.clone(), ...lift, entry, spot(level + 1, place)], false, "centripetal");
          await stage.tween(0.8 + lift.length * 0.1, (k) => { mesh.position.copy(path.getPoint(clamp(k))); mesh.scale.setScalar(size + (radius - size) * k); }, easeInOut);
          tock(place + level * 2 + 1, 0.55);
        }));
        for (const ball of before) if (!kept.has(ball.id)) balls.get(ball.id)!.visible = true;
        await stage.wait(0.12);
      }
    },
    async judge(result: readonly Ball[], right: boolean) {
      await Promise.all(puzzle.goal.map(async (colour, place) => {
        const disc = discs[place], ok = result[place]?.colour === colour;
        await stage.wait(place * 0.07);
        if (ok) { tock(place + 4, 0.8); return stage.tween(0.35, (k) => { disc.position.z = Math.sin(k * Math.PI) * 0.6; }, linear); }
        const x = disc.position.x;
        await stage.tween(0.45, (k) => { disc.position.x = x + Math.sin(k * Math.PI * 5) * 0.1 * (1 - k); }, linear);
        disc.position.x = x;
      }));
      if (right) party.burst(v(0, height * 0.8, 0.6));
    },
  };
}
export type Run = ReturnType<typeof makeRun>;
