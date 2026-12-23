import { CircleGeometry, ExtrudeGeometry, Group, Mesh, Shape, Vector3 } from "three";
import { tappable } from "../../bench/machines/kit";
import type { Paint } from "../../bench/materials";
import { clamp, fall, snap } from "../../bench/stage";
import type { World } from "./Bench";
import { makeParty, makePip, plastic, v } from "./props";
import { tock } from "./sound";
import { minutes, paths, type Stone } from "./stones-rules";

const ground = 0.7;
export const stones: Record<Stone, [number, number]> = { start: [6.3, -1.2], tall: [2.6, -0.6], mossy: [4.2, -3.2], round: [-0.6, -2.2], flat: [1.2, -4.1], home: [-3.8, -2] };
/** A small town on a board, made of the same blocks as everything else. */
export function makeTown({ stage, tools: t, narrow }: World) {
  const party = makeParty(t, stage), town = new Group(), pip = makePip(t); stage.scene.add(town); town.add(pip.group); pip.group.scale.setScalar(0.72);
  const grass = plastic("#6fdcaa"), path = plastic("#fff3cf"), dark = plastic("#3fae80");
  t.mesh(t.slab(18.4, 12.4, ground - 0.16, 1.7).rotateX(-Math.PI / 2), t.paints.go, town, [0, (ground - 0.16) / 2, 0]);
  t.mesh(t.slab(18, 12, 0.34, 1.6).rotateX(-Math.PI / 2), grass, town, [0, ground - 0.17, 0]);
  const flat = (x: number, z: number, w: number, d: number, turn = 0, material = path) => t.mesh(t.slab(w, d, 0.1, 0.45).rotateX(-Math.PI / 2), material, town, [x, ground + 0.02, z], [0, turn, 0]);
  // The road: from the door, along the front, and up to the stones.
  flat(-4.9, 0.7, 5.2, 1.5, -0.72); flat(-0.9, 1.75, 6.4, 1.5, -0.06); flat(3.7, 1.9, 5.2, 1.5, 0.02); flat(6.1, 0.4, 1.6, 4.6);
  const roofShape = (w: number, h: number) => { const roof = new Shape(); roof.moveTo(-w / 2, 0); roof.lineTo(0, h); roof.lineTo(w / 2, 0); return roof; };
  function house(x: number, z: number, turn: number, wall: Paint, roof: Paint, size = 1) {
    const node = new Group(); node.position.set(x, ground, z); node.rotation.y = turn; node.scale.setScalar(size); town.add(node);
    t.mesh(t.slab(2, 1.5, 1.7, 0.12), t.paints[wall], node, [0, 0.75, 0]);
    t.mesh(new ExtrudeGeometry(roofShape(2.5, 1.1), { depth: 1.9, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3 }).translate(0, 0, -0.95), t.paints[roof], node, [0, 1.5, 0]);
    t.mesh(t.slab(0.52, 0.95, 0.1, 0.16), t.paints.flow, node, [-0.42, 0.5, 0.86]); t.mesh(t.slab(0.5, 0.5, 0.1, 0.08), t.paints.field, node, [0.48, 0.86, 0.86]); t.mesh(t.slab(0.72, 0.12, 0.3, 0.05), t.paints.white, node, [0.48, 0.56, 0.95]);
    return node;
  }
  const home = house(-6.5, -3, 0.5, "white", "go", 1.15); house(-1.9, -4.7, 0.15, "field", "white", 0.85); house(6.9, -4.4, -0.45, "white", "field", 0.9); house(-7, 3.7, 0.7, "flow", "field", 0.8);
  for (const [x, z, h, paint] of [[-8.2, 1.2, 1.1, "flow"], [-4.6, 4.9, 1.4, "white"], [8.1, 3.2, 0.9, "go"], [7.4, 5, 0.7, "flow"], [8, 0.4, 1.4, "white"], [-2.6, 0.1, 0.7, "flow"], [0.4, 0.5, 0.6, "white"], [4.5, -5.1, 1.2, "flow"]] as [number, number, number, Paint][]) { t.mesh(t.rod(0.09, h), t.paints.white, town, [x, ground + h / 2, z]); t.ball(paint, 0.34 + h * 0.18, town, [x, ground + h + 0.2, z]); t.mesh(t.rod(0.32, 0.08), dark, town, [x, ground + 0.06, z]); }

  /* the stall */
  const stand = new Group(); stand.position.set(-0.5, ground, 4.25); town.add(stand); stand.rotation.y = Math.PI;
  t.mesh(t.slab(4.7, 0.44, 1.6, 0.14), t.paints.field, stand, [0, 0.22, 0]); t.mesh(t.slab(5, 0.14, 1.9, 0.06), t.paints.white, stand, [0, 0.5, 0]);
  for (let i = 0; i < 8; i++) { const r = i % 3 ? 0.36 : 0.22; t.ball(i % 4 === 1 ? "go" : "flow", r, stand, [-1.86 + (i % 4) * 1.24, 0.57 + r, i < 4 ? 0.46 : -0.46]); }
  /* the stepping stones */
  const stoneNodes = {} as Record<Stone, Mesh>, links = new Group(); town.add(links);
  for (const [a, b, cost] of paths) { const from = v(stones[a][0], ground + 0.05, stones[a][1]), to = v(stones[b][0], ground + 0.05, stones[b][1]), long = from.distanceTo(to), mid = from.clone().lerp(to, 0.5), turn = -Math.atan2(to.z - from.z, to.x - from.x); for (let i = 1; i < long / 0.42; i++) { const p = from.clone().lerp(to, i / (long / 0.42)); if (p.distanceTo(mid) > 0.42) t.mesh(t.rod(0.09, 0.05), t.paints.white, links, [p.x, p.y, p.z]); } const sign = new Group(); sign.position.copy(mid).setY(ground + 0.1); links.add(sign); t.mesh(t.rod(0.34, 0.12), t.paints.white, sign); t.print(String(cost), 0.34, sign, [0, 0.08, 0]).rotation.x = -Math.PI / 2; void turn; }
  for (const id of Object.keys(stones) as Stone[]) stoneNodes[id] = tappable(t.mesh(t.rod(0.62, 0.2, 0.56), id === "home" ? t.paints.flow : t.paints.field, town, [stones[id][0], ground + 0.08, stones[id][1]]), { stone: id }) as Mesh;
  const footprint = t.mesh(new CircleGeometry(0.3, 28).rotateX(-Math.PI / 2), t.paints.white, town, [0, ground + 0.09, 0]); footprint.visible = false;
  const basket = new Group(); pip.body.add(basket); basket.visible = false; basket.position.set(0, 0.35, -0.85); t.mesh(t.slab(1.1, 0.5, 0.5, 0.12), t.paints.ink, basket); for (const x of [-0.3, 0, 0.3]) t.ball("flow", 0.2, basket, [x, 0.32, 0]);

  let target: Vector3 | undefined, arrive: (() => void) | undefined, heading = -1.4;
  const at = pip.group.position; at.set(stones.start[0], ground, stones.start[1]); basket.visible = true;
  const solid: [number, number, number][] = [[-6.5, -3, 1.75], [stand.position.x, stand.position.z, 1.2], [-1.9, -4.7, 1.3], [6.9, -4.4, 1.4], [-7, 3.7, 1.4]];
  stage.update = (seconds) => {
    party.tick(seconds);
    let moving = 0;
    if (target) {
      const dx = target.x - at.x, dz = target.z - at.z, left = Math.hypot(dx, dz), pace = stage.reducedMotion ? 99 : 3.7 * seconds;
      if (left < Math.max(0.06, pace)) { at.x = target.x; at.z = target.z; target = undefined; footprint.visible = false; const then = arrive; arrive = undefined; then?.(); }
      else { moving = 1; at.x += dx / left * pace; at.z += dz / left * pace; const want = Math.atan2(dx, dz), turn = Math.atan2(Math.sin(want - heading), Math.cos(want - heading)); heading += turn * Math.min(1, seconds * 10); for (const [x, z, r] of solid) { const ox = at.x - x, oz = at.z - z, d = Math.hypot(ox, oz); if (d < r) { at.x = x + ox / d * r; at.z = z + oz / d * r; if (Math.hypot(target.x - x, target.z - z) < r) { target.set(at.x, 0, at.z); } else { at.x += -oz / d * pace * 0.8; at.z += ox / d * pace * 0.8; } } } }
    }
    pip.group.rotation.y = heading; pip.tick(seconds, moving, stage.reducedMotion);
  };
  stage.setRatio(1); stage.distance = narrow ? 27 : 21; stage.pitch = narrow ? 1.12 : 0.98; stage.yaw = 0; stage.target.set(1, ground + 0.7, -1.7);
  const go = (x: number, z: number) => new Promise<void>((done) => { arrive = done; target = v(clamp(x, -8.2, 8.2), 0, clamp(z, -5.2, 5.2)); footprint.visible = true; footprint.position.x = target.x; footprint.position.z = target.z; });
  const focus = (x: number, z: number, distance: number, pitch: number, yaw = 0) => { return stage.look({ target: [x, ground + 0.7, z], distance, pitch, yaw }, 1); };
  return {
    party, pip,
    show(open: readonly Stone[]) { for (const id of Object.keys(stoneNodes) as Stone[]) if (id !== "home") stoneNodes[id].material = open.includes(id) ? t.paints.go : t.paints.field; else stoneNodes.home.material = open.includes("home") ? t.paints.go : t.paints.flow; },
    async hop(to: Stone, from: Stone) { await go(...stones[to]); for (let i = 0; i < (minutes(from, to) ?? 0); i++) { tock(i, 0.5); await stage.wait(0.07); } },
    async backToStart() { const [x, z] = stones.start; await stage.tween(0.25, (k) => pip.group.scale.setScalar(0.72 * (1 - k) + 0.001), fall); at.x = x; at.z = z; await stage.tween(0.35, (k) => pip.group.scale.setScalar(Math.max(0.01, 0.72 * k)), snap); },
    async arriveHome() { await go(-5.3, -1.5); heading = 0.5; void focus(-5.2, -1.6, narrow ? 15 : 13, 0.5, 0.35); party.burst(new Vector3(home.position.x, 4, home.position.z + 1)); await pip.jump(stage, 3); },
  };
}
export type Town = ReturnType<typeof makeTown>;
