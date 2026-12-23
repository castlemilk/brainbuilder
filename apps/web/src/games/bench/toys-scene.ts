import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Shape, SphereGeometry, TorusGeometry, type Material } from "three";
import { tappable } from "../../bench/machines/kit";
import type { Paint } from "../../bench/materials";
import { clamp, fall, lerp, linear, snap } from "../../bench/stage";
import type { World } from "./Bench";
import { makeParty, plastic, v, water } from "./props";
import { thud, tock } from "./sound";
import { dateOf, fieldHolds } from "./toys-rules";

export type ToyId = "coats" | "field" | "room" | "coins";
export function makeToys({ stage, tools: t, narrow }: World) {
  const party = makeParty(t, stage), gone = plastic("#3f59ff", { roughness: 0.7, clearcoat: 0 });
  const ticks: ((seconds: number) => void)[] = [];
  let clock = 0;
  stage.update = (seconds) => { clock += seconds; party.tick(seconds); for (const tick of ticks) tick(seconds); };
  const groups = new Map<ToyId, Group>();
  const views: Record<ToyId, { middle: number; size: number; ratio: number; yaw: number; pitch: number; x?: number }> = {
    coats: { middle: 2.3, size: 5.4, ratio: 2.05, yaw: -0.12, pitch: 0.1 }, field: { middle: 3.35, size: 8.6, ratio: 1.12, yaw: 0.2, pitch: 0.16, x: 1.5 },
    room: narrow ? { middle: 3.5, size: 10, ratio: 0.62, yaw: 0, pitch: 0.55 } : { middle: 1.9, size: 6.2, ratio: 1.8, yaw: 0, pitch: 0.5 }, coins: { middle: 2.7, size: 6.4, ratio: 1.15, yaw: 0.14, pitch: 0.12 },
  };

  /* ---- a rail of coats ---- */
  function coats(root: Group, count: number) {
    const wide = 9.6, step = (wide - 1.2) / (count - 1), palette: Paint[] = ["go", "white", "flow", "field", "ink", "white"];
    for (const side of [-1, 1]) { t.mesh(t.rod(0.13, 4.1), t.paints.white, root, [side * wide / 2, 2.2, 0]); t.mesh(t.slab(0.5, 0.26, 2, 0.12), t.paints.go, root, [side * wide / 2, 0.14, 0]); t.ball("flow", 0.26, root, [side * wide / 2, 4.4, 0]); }
    t.mesh(t.rod(0.09, wide), t.paints.white, root, [0, 4, 0], [0, 0, Math.PI / 2]);
    const w = count > 20 ? 0.95 : 1.05, side = 1.12, shape = new Shape();
    // Half a coat, then the other half: collar, shoulder, sleeve, and a skirt that swings out.
    const half: [number, number][] = [[0.14, 1.06], [0.3, 0.98], [0.5, 0.78], [0.72, -0.22], [0.5, -0.32], [0.38, 0.34], [0.36, -0.1], [0.5, -1.1]];
    shape.moveTo(0, 0.86); for (const [x, y] of half) shape.lineTo(x * w, y); shape.quadraticCurveTo(0, -1.22, -0.5 * w, -1.1); for (const [x, y] of half.slice(0, -1).reverse()) shape.lineTo(-x * w, y); shape.closePath();
    const cloth = new ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, -0.06), hook = new TorusGeometry(0.12, 0.025, 8, 20, Math.PI * 1.4);
    const list = Array.from({ length: count }, (_, i) => {
      const node = tappable(new Group(), { coat: i }) as Group, paint = t.paints[palette[(i * 5) % 6]];
      node.position.set(-wide / 2 + 0.6 + i * step, 3.95, 0); root.add(node);
      t.mesh(hook, t.paints.ink, node, [0, 0, 0], [0, 0, -0.4]);
      const coat = t.mesh(cloth, paint, node, [0, -1.28, 0]);
      // A wide, unseen target, because the coats are thin.
      const grab = new Mesh(new BoxGeometry(step, 3.4, 0.9), t.glass.clone()); (grab.material as Material).visible = false; grab.position.set(node.position.x, 2.65, 0); tappable(grab, { coat: i }); root.add(grab);
      node.rotation.y = side;
      const tag = new Group(); tag.position.set(node.position.x, 0.95, 0.6); tag.visible = false; tag.rotation.y = -0.12; root.add(tag);
      t.mesh(t.slab(1.05, 0.6, 0.1, 0.16), t.paints.white, tag); const words = t.print("0", 0.3, tag, [0, 0, 0.07]);
      return { node, coat, paint, tag, words };
    });
    let swing = -1, since = 0;
    ticks.push((seconds) => { since += seconds; if (swing >= 0 && root.visible) list.forEach((one, i) => { const d = Math.abs(i - swing), amount = Math.exp(-since * 2.2) * Math.exp(-d * 0.6); one.node.rotation.z = stage.reducedMotion ? 0 : Math.sin(since * 9 - d * 0.7) * 0.32 * amount; }); });
    return {
      show(low: number, high: number, at?: number, number?: number, mine = false) {
        swing = at ?? -1; since = 0;
        list.forEach((one, i) => { const out = i < low || i > high; one.coat.material = mine && i === at ? t.paints.flow : out ? gone : one.paint; one.node.position.z = out && !(mine && i === at) ? -0.5 : 0; one.tag.visible = one.tag.visible && at !== undefined; if (one.node.rotation.y !== side) { const from = one.node.rotation.y; void stage.tween(0.3, (k) => { one.node.rotation.y = lerp(from, side, k); }); } });
        if (at === undefined) { list.forEach((one) => { one.tag.visible = false; one.node.scale.setScalar(1); }); return; }
        const one = list[at]; t.reprint(one.words, String(number)); one.tag.visible = true; one.node.position.z = 0.75; tock(at % 8);
        void stage.tween(0.42, (k) => { one.node.rotation.y = lerp(side, -0.1, k); }, snap);
        void stage.tween(0.4, (k) => one.tag.scale.setScalar(Math.max(0.01, k)), snap);
        // Only the newest few tags stay down, or they'd cover each other.
        list.forEach((other, i) => { if (i !== at && Math.abs(i - at) * step < 1.15) other.tag.visible = false; });
        if (mine) party.burst(v(one.node.position.x, 4, 0.5));
      },
    };
  }

  /* ---- a field in a glass box ---- */
  function field(root: Group) {
    const w = 4.4, h = 2.6, d = 2, base = 0.75;
    t.mesh(t.slab(w + 0.5, 0.6, d + 0.5, 0.2), t.paints.go, root, [0, 0.42, 0]);
    const glass = t.mesh(t.slab(w, h, d, 0.12), t.glass, root, [0, base + h / 2, 0]); glass.renderOrder = 4;
    const paints: Paint[] = ["white", "flow", "ink", "white", "go", "white"], wobble = (i: number) => ((Math.sin(i * 127.1) * 43758.5) % 1); let n = 0;
    // One draw for all the stones, so an old phone can keep up.
    const pebbles = new InstancedMesh(new SphereGeometry(1, 16, 12), new MeshStandardMaterial({ roughness: 0.45 }), 5 * 9 * 3), set = new Matrix4(), turn = new Quaternion(); pebbles.frustumCulled = false; root.add(pebbles);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) for (let z = 0; z < 3; z++) {
      const r = 0.2 + ((n * 13) % 7) * 0.012, at = v(clamp(-w / 2 + 0.3 + x * 0.475 + (y % 2) * 0.1 + wobble(n) * 0.13, -w / 2 + 0.27, w / 2 - 0.27), base + 0.27 + y * 0.46 + wobble(n + 9) * 0.05, clamp(-d / 2 + 0.36 + z * 0.62 + wobble(n + 5) * 0.12, -0.72, 0.72));
      pebbles.setMatrixAt(n, set.compose(at, turn, v(r, r, r))); pebbles.setColorAt(n, t.paints[paints[Math.floor(Math.abs(wobble(n * 3)) * 6)]].color); n++;
    }
    const level = t.mesh(new BoxGeometry(w - 0.12, 1, d - 0.12), water(), root, [0, base, 0]); level.renderOrder = 3; level.scale.y = 0.001;
    const grass = plastic("#5fd39c"); t.mesh(t.slab(w + 0.1, 0.2, d + 0.1, 0.09), grass, root, [0, base + h + 0.08, 0]);
    for (const [x, z] of [[-1.6, -0.4], [-0.7, 0.3], [1.5, -0.3]]) { t.mesh(t.rod(0.05, 0.6), t.paints.white, root, [x, base + h + 0.45, z]); t.ball("flow", 0.3, root, [x, base + h + 0.95, z]); }
    // The house it runs down to.
    const yard = v(4.5, 0, 0.3);
    t.mesh(t.slab(2.5, 0.3, 2.4, 0.12), grass, root, [yard.x, 0.15, yard.z]);
    const house = new Group(); house.position.set(yard.x, 0.3, yard.z); root.add(house);
    t.mesh(t.slab(1.4, 1.1, 1.2, 0.1), t.paints.white, house, [0, 0.55, 0]);
    const roof = new Shape(); roof.moveTo(-0.95, 0); roof.lineTo(0, 0.85); roof.lineTo(0.95, 0);
    t.mesh(new ExtrudeGeometry(roof, { depth: 1.35, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }).translate(0, 0, -0.68), t.paints.go, house, [0, 1.1, 0]);
    t.mesh(t.slab(0.34, 0.62, 0.08, 0.06), t.paints.flow, house, [-0.25, 0.33, 0.62]); t.mesh(t.slab(0.32, 0.32, 0.08, 0.05), t.paints.field, house, [0.36, 0.66, 0.62]);
    const slide = t.mesh(t.slab(3.1, 0.12, 1.5, 0.05), grass, root, [2.88, 1.98, 0.1], [0, 0, -1.17]); slide.receiveShadow = true;
    const flood = t.mesh(t.slab(2.9, 0.5, 2.8, 0.14), water(), root, [yard.x, 0.4, yard.z]); flood.visible = false; flood.renderOrder = 4;
    const cloud = tappable(new Group(), { rain: true }) as Group; cloud.position.set(-0.2, 6, 0); root.add(cloud);
    for (const [x, y, z, r] of [[-1, 0, 0, 0.62], [0, 0.32, 0, 0.88], [1, 0.02, 0, 0.66], [0.3, -0.12, 0.45, 0.6], [-0.45, -0.1, 0.4, 0.56]]) t.ball("white", r, cloud, [x, y, z]);
    const sun = new Group(); sun.position.set(-3, 5.6, -1.4); root.add(sun); t.ball("flow", 0.7, sun);
    const drop = plastic("#a8dcff"), rise = (amount: number) => { const tall = Math.max(0.001, (h - 0.12) * amount / fieldHolds); level.scale.y = tall; level.position.y = base + 0.06 + tall / 2; };
    let shown = 0;
    ticks.push(() => { if (!stage.reducedMotion) cloud.position.x = -0.2 + Math.sin(clock * 0.8) * 0.18; });
    const shower = (n: number, over: boolean) => Promise.all(Array.from({ length: n }, async (_, i) => {
      const x = -1.7 + ((i * 0.618) % 1) * 3.2, z = -0.7 + ((i * 0.38) % 1) * 1.5, bead = t.mesh(t.ball("white", 0.1).geometry, drop, root, [x, 5.4, z]); bead.scale.set(0.1, 0.15, 0.1); bead.visible = false;
      await stage.wait(i * 0.035); bead.visible = true;
      await stage.tween(0.36, (k) => { bead.position.y = lerp(5.4, base + h + 0.25, k); }, fall);
      if (i % 5 === 0) tock(9 - (i % 4), 0.25);
      if (over) { await stage.tween(0.3 + (2.2 - x) * 0.09, (k) => { bead.position.x = lerp(x, 2.5, k); }, linear); await stage.tween(0.4, (k) => { bead.position.x = lerp(2.5, 3.6, k); bead.position.y = lerp(base + h + 0.25, 0.5, k * k); }, linear); }
      root.remove(bead);
    }));
    return {
      reset() { shown = 0; rise(0); flood.visible = false; house.rotation.z = 0; },
      async rain(to: number, over: boolean) {
        const from = shown; shown = to;
        void stage.tween(0.18, (k) => cloud.scale.set(1 + Math.sin(k * Math.PI) * 0.12, 1 - Math.sin(k * Math.PI) * 0.18, 1), linear);
        const falling = shower(over ? 46 : 22, over);
        if (over) { flood.visible = true; flood.scale.y = 0.01; await stage.wait(0.8); thud(); void stage.tween(0.9, (k) => { flood.scale.y = Math.max(0.01, k); flood.position.y = 0.3 + k * 0.2; }); await stage.tween(0.9, (k) => { house.rotation.z = Math.sin(k * Math.PI * 4) * 0.05 * (1 - k); }, linear); }
        else { await stage.wait(0.3); await stage.tween(0.6, (k) => rise(lerp(from, to, k))); }
        await falling;
      },
      async day(to: number) {
        const from = shown; shown = to;
        const home = sun.position.clone();
        await stage.tween(1.1, (k) => { const angle = k * Math.PI * 2; sun.position.set(home.x + 3 - Math.cos(angle) * 3, home.y - Math.sin(angle) * 0.5 - (k > 0.5 ? Math.sin((k - 0.5) * 2 * Math.PI) * 6 : 0), home.z - 1); rise(lerp(from, to, k)); });
        sun.position.copy(home);
      },
    };
  }

  /* ---- a year of sockets ---- */
  function room(root: Group) {
    const cell = 0.3, across = narrow ? 12 : 31, down = narrow ? 31 : 12, wide = across * cell, long = down * cell, tray = new Group(); root.add(tray);
    tray.position.y = narrow ? 3.9 : 1.9; tray.rotation.x = narrow ? -0.75 : -0.85;
    t.mesh(t.slab(wide + 0.8, long + 0.8, 0.36, 0.32), t.paints.white, tray, [0, 0, -0.2]); t.mesh(t.slab(wide + 1.1, long + 1.1, 0.2, 0.36), t.paints.go, tray, [0, 0, -0.42]);
    const at = (day: number) => { const { month, date } = dateOf(day), a = date - 1; return narrow ? v((month - 5.5) * cell, (15 - a) * cell, 0) : v((a - 15) * cell, (5.5 - month) * cell, 0); };
    const holes = new InstancedMesh(new CylinderGeometry(0.105, 0.105, 0.03, 18).rotateX(Math.PI / 2), plastic("#c3ccff", { clearcoat: 0 }), 365), put = new Matrix4(); holes.receiveShadow = true;
    for (let day = 0; day < 365; day++) { const p = at(day); holes.setMatrixAt(day, put.makeTranslation(p.x, p.y, 0)); } tray.add(holes);
    const colours: Paint[] = ["go", "flow", "ink", "field"], people: Mesh[] = [], label = new Group(); tray.add(label); label.visible = false;
    t.mesh(t.slab(3.4, 0.72, 0.12, 0.2), plastic("#101538", { roughness: 0.95, clearcoat: 0, envMapIntensity: 0.2 }), label); const words = t.print("1 January", 0.32, label, [0, 0, 0.1], "white");
    return {
      reset() { for (const one of people) tray.remove(one); people.length = 0; label.visible = false; },
      async enter(day: number, matched: boolean) {
        const p = at(day), one = t.ball(matched ? "go" : colours[people.length % 4], 0.13, tray, [p.x, p.y, 4]); people.push(one);
        await stage.tween(0.34, (k) => { one.position.z = lerp(5, matched ? 0.42 : 0.12, k); }, fall); tock(people.length % 9, 0.6);
        if (!matched) return;
        party.burst(tray.localToWorld(v(p.x, p.y, 0.6)), 40); const under = people.find((other) => other !== one && Math.hypot(other.position.x - p.x, other.position.y - p.y) < 0.01); if (under) under.material = t.paints.go;
        t.reprint(words, dateOf(day).words); label.visible = true; label.position.set(clamp(p.x, -wide / 2 + 1.7, wide / 2 - 1.7), p.y + (p.y > 0 ? -0.85 : 0.85), 0.7);
        await stage.tween(0.45, (k) => { const grown = lerp(0.13, 0.24, k); one.scale.setScalar(grown); under?.scale.setScalar(grown); label.scale.setScalar(Math.max(0.01, k)); }, snap);
      },
    };
  }

  /* ---- coins on a scale ---- */
  function scale(root: Group) {
    const top = t.plinth(root, 3.2, 2); t.mesh(t.rod(0.28, 3.4, 0.2), t.paints.white, root, [0, top + 1.7, 0]);
    const beam = new Group(); beam.position.set(0, top + 3.1, 0.3); root.add(beam); t.mesh(t.slab(5.4, 0.3, 0.28, 0.14), t.paints.flow, beam); t.mesh(t.rod(0.36, 0.42), t.paints.go, beam, [0, 0, 0.06], [Math.PI / 2, 0, 0]);
    const pans = [-1, 1].map((side) => { const pan = new Group(); pan.position.set(side * 2.5, 0, 0); beam.add(pan); for (const x of [-0.85, 0.85]) t.mesh(t.rod(0.03, 1.9), t.paints.ink, pan, [x * 0.55, -0.92, 0], [0, 0, x * 0.56]); t.mesh(t.rod(1.02, 0.16, 1.1), t.paints.white, pan, [0, -1.85, 0]); return pan; });
    const weight = new Group(); weight.position.set(0, -1.1, 0); pans[0].add(weight); t.mesh(t.slab(1.35, 1.35, 1.1, 0.26), t.paints.ink, weight); const number = t.print("6", 0.62, weight, [0, 0, 0.57], "white");
    const paint: Record<number, Paint> = { 1: "white", 3: "field", 4: "go" }; let pile: Group[] = [], tilt = 0;
    const lean = (to: number) => { const from = tilt; tilt = to; return stage.tween(0.7, (k) => { beam.rotation.z = lerp(from, to, k); for (const pan of pans) pan.rotation.z = -beam.rotation.z; }, snap); };
    return {
      goal(n: number) { t.reprint(number, String(n)); for (const coin of pile) pans[1].remove(coin); pile = []; tilt = 0; beam.rotation.z = 0; void lean(0.24); },
      async set(list: readonly number[], goal: number) {
        while (pile.length > list.length) pans[1].remove(pile.pop()!);
        for (let i = pile.length; i < list.length; i++) {
          const value = list[i], coin = new Group(), r = 0.5 + value * 0.09, y = -1.62 + i * 0.27; pile.push(coin); pans[1].add(coin);
          t.mesh(t.rod(r, 0.22), t.paints[paint[value]], coin); t.mesh(t.rod(r * 0.8, 0.25), t.paints.flow, coin); coin.position.set((i % 2 ? 0.05 : -0.05), y + 3.4, 0);
          await stage.tween(0.38, (k) => { coin.position.y = lerp(y + 3.4, y, k); }, fall); tock(value + i);
        }
        await lean(clamp((goal - list.reduce((a, b) => a + b, 0)) * 0.05, -0.24, 0.24));
      },
    };
  }

  const make = { coats: (root: Group) => coats(root, narrow ? 15 : 31), field, room, coins: scale }, toys = {} as { coats: ReturnType<typeof coats>; field: ReturnType<typeof field>; room: ReturnType<typeof room>; coins: ReturnType<typeof scale> };
  let current: ToyId | undefined;
  return {
    toys, party, coatCount: narrow ? 15 : 31,
    async bring(id: ToyId) {
      if (!groups.has(id)) { const root = new Group(); stage.scene.add(root); groups.set(id, root); (toys as Record<string, unknown>)[id] = make[id](root); }
      const from = current && current !== id ? groups.get(current) : undefined, to = groups.get(id)!, view = views[id], shift = view.x ?? 0, first = !current; current = id;
      to.visible = true; stage.setRatio(view.ratio);
      void stage.look({ target: [0, view.middle, 0], distance: view.size * 2.25, yaw: view.yaw, pitch: view.pitch }, first ? 0.01 : 0.9);
      if (first) { to.position.x = -shift; void stage.tween(0.7, (k) => { to.position.y = 7 * (1 - k); }, snap); return; }
      to.position.x = 20;
      // The old one goes straight down and out, so it never passes behind the words.
      if (from) { const was = from.position.y; await stage.tween(0.28, (k) => { from.scale.setScalar(Math.max(0.001, 1 - k)); from.position.y = was + k * 2; }, fall); from.visible = false; from.scale.setScalar(1); from.position.y = was; }
      await stage.tween(0.6, (k) => { to.position.x = lerp(20, -shift, k); });
    },
  };
}
export type Toys = ReturnType<typeof makeToys>;
