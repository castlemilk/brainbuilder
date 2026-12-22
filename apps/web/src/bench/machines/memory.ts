import { Group, TorusGeometry, Vector3 } from "three";
import { machineRules as rules } from "@brainbuilder/learning-model";
import { fall, lerp, linear, snap } from "../stage";
import { assembly } from "../parts";
import type { Paint } from "../materials";
import { tappable, type BuildMachine } from "./kit";

// ---- Undo tube: three lettered marbles, one way in and out.
export const undoTube: BuildMachine<rules.StackState> = (t, stage) => {
  const a = assembly();
  const top = t.plinth(a.piece([0, -0.5, 0]), 2.5, 1.9, 0.5);
  const tube = a.piece([0, 0.2, -0.6]);
  t.mesh(t.rod(0.68, 3.7), t.glass, tube, [0, top + 1.85, 0]);
  t.mesh(new TorusGeometry(0.68, 0.13, 16, 40), t.paints.go, a.piece([0, 1, 0]), [0, top + 3.75, 0], [Math.PI / 2, 0, 0]);
  tappable(tube, { type: "pop" });
  // A ramp they come in on, and a rack they leave on.
  const ramp = a.piece([-0.8, 0, 0], [-3.4, 0, 0]);
  t.mesh(t.slab(3.4, 0.24, 1.3, 0.1), t.paints.casing, ramp, [0, 1, 0]);
  for (const x of [-1.3, 1.3]) t.mesh(t.rod(0.15, 0.9), t.paints.go, ramp, [x, 0.45, 0]);
  const rack = a.piece([0.8, 0, 0], [3.4, 0, 0]);
  t.mesh(t.slab(3.4, 0.24, 1.3, 0.1), t.paints.casing, rack, [0, 1, 0]);
  for (const x of [-1.3, 1.3]) t.mesh(t.rod(0.15, 0.9), t.paints.go, rack, [x, 0.45, 0]);
  const wanted = [0, 1, 2].map((i) => {
    t.mesh(new TorusGeometry(0.4, 0.06, 10, 32), t.paints.flow, rack, [(i - 1) * 1.08, 1.14, 0], [Math.PI / 2, 0, 0]);
    t.mesh(t.slab(0.62, 0.55, 0.12, 0.12), t.paints.white, rack, [(i - 1) * 1.08, 0.62, 0.72]);
    return t.print("", 0.34, rack, [(i - 1) * 1.08, 0.62, 0.79]);
  });
  const paints: Record<string, Paint> = { A: "flow", B: "go", C: "white" };
  const balls = Object.fromEntries(["A", "B", "C"].map((letter) => {
    const node = new Group();
    t.ball(paints[letter], 0.5, node);
    t.print(letter, 0.46, node, [0, 0, 0.52], "ink");
    a.group.add(node);
    return [letter, node];
  }));
  const spots = (state: rules.StackState) => {
    const at: Record<string, Vector3> = {};
    state.incoming.forEach((letter, i) => (at[letter] = new Vector3(-2.3 - i * 1.08, 1.62, 0)));
    state.tube.forEach((letter, i) => (at[letter] = new Vector3(0, top + 0.54 + i * 1.02, 0)));
    state.out.forEach((letter, i) => (at[letter] = new Vector3(3.4 + (i - 1) * 1.08, 1.66, 0)));
    return at;
  };
  return {
    group: a.group, middle: 2.5, size: 6, ratio: 1.75, yaw: 0, pitch: 0.18, open: a.open,
    async show(after, before) {
      after.target.forEach((letter, i) => t.reprint(wanted[i], letter));
      const to = spots(after);
      for (const [letter, node] of Object.entries(balls)) {
        if (after.tube[after.tube.length - 1] === letter) tappable(node, { type: "pop" });
        else if (after.incoming[0] === letter) tappable(node, { type: "push" });
        else delete node.userData.action;
      }
      const moving = Object.entries(balls).filter(([letter, node]) => node.position.distanceTo(to[letter]) > 0.01);
      if (!before) return moving.forEach(([letter, node]) => node.position.copy(to[letter]));
      const jumper = [...after.tube, ...after.out].find((letter) => (after.tube.includes(letter) && before.incoming.includes(letter)) || (after.out.includes(letter) && before.tube.includes(letter)));
      const from = Object.fromEntries(moving.map(([letter, node]) => [letter, node.position.clone()]));
      if (jumper) {
        const node = balls[jumper];
        const start = from[jumper];
        const peak = top + 4.6;
        await stage.tween(0.4, (k) => node.position.set(after.tube.includes(jumper) ? lerp(start.x, 0, k) : 0, lerp(start.y, peak, k), 0));
        await stage.tween(0.45, (k) => { const end = to[jumper]; node.position.set(lerp(0, end.x, k), after.tube.includes(jumper) ? lerp(peak, end.y, k * k) : lerp(peak, end.y, k * k), 0); }, linear);
      }
      await stage.tween(0.3, (k) => { for (const [letter, node] of moving) if (letter !== jumper) node.position.lerpVectors(from[letter], to[letter], k); });
    },
  };
};

// ---- Next please: a shop, a line and a rule about who's next.
export const nextPlease: BuildMachine<rules.QueueState> = (t, stage) => {
  const a = assembly();
  const shop = a.piece([1.2, 0, -0.6], [4.1, 0, -0.4]);
  t.mesh(t.slab(2.5, 3, 1.8, 0.3), t.paints.casing, shop, [0, 1.5, -0.4]);
  t.mesh(t.slab(1.6, 1.1, 0.2, 0.14), t.paints.ink, shop, [0, 1.75, 0.5]);
  for (let i = 0; i < 5; i++) t.mesh(t.slab(0.56, 0.2, 1, 0.08), i % 2 ? t.paints.white : t.paints.go, shop, [-1.12 + i * 0.56, 2.62, 0.85], [0.35, 0, 0]);
  t.mesh(t.slab(2.7, 0.24, 1.1, 0.1), t.paints.flow, shop, [0, 1.05, 0.75]);
  for (const x of [-0.6, 0, 0.6]) t.ball("flow", 0.24, shop, [x, 1.36, 0.75]).scale.set(0.3, 0.18, 0.2);
  t.mesh(t.slab(8.6, 0.16, 1.6, 0.07), t.paints.white, a.piece([0, -0.5, 0]), [-1.9, 0.08, 1.3]);
  const names = ["Ana", "Bo", "Cy", "Di", "Ed", "Flo", "Gus", "Hal", "Ivy", "Jo"];
  const paints: Paint[] = ["go", "flow", "field", "white", "ink"];
  const people = names.map((name, i) => {
    const node = new Group();
    t.mesh(t.rod(0.34, 0.85, 0.22), t.paints[paints[i % 5]], node, [0, 0.42, 0]);
    t.ball(paints[(i + 1) % 5], 0.27, node, [0, 1.05, 0]);
    for (const x of [-0.09, 0.09]) t.ball(paints[(i + 1) % 5] === "ink" ? "white" : "ink", 0.035, node, [x, 1.08, 0.255]);
    t.print(name, 0.2, node, [0, 1.62, 0], "white");
    const pass = t.mesh(new TorusGeometry(0.2, 0.06, 10, 24), t.paints.flow, node, [0, 0.74, 0.05], [Math.PI / 2, 0, 0]);
    a.group.add(node);
    return { node, pass };
  });
  // A minute board on the shop.
  const clock = t.print("", 0.32, shop, [0, 1.78, 0.62], "white");
  const line = (place: number) => new Vector3(2.35 - place * 0.92, 0.16, 1.3);
  const served = (order: number) => new Vector3(3.2 + (order % 5) * 0.78 - 1.2, 0, 3.1 + Math.floor(order / 5) * 0.95);
  const waits = names.map((_, i) => t.print("", 0.24, people[i].node, [0, 0.44, 0.4], paints[i % 5] === "white" || paints[i % 5] === "flow" ? "ink" : "white"));
  const start = (state: rules.QueueState) => people.forEach(({ node, pass }, i) => {
    node.visible = i < 5;
    pass.visible = state.passes && i >= 5;
    node.position.copy(line(i));
    t.reprint(waits[i], "");
  });
  return {
    group: a.group, middle: 1.9, size: 6.4, ratio: 1.85, yaw: 0.08, pitch: 0.3, open: a.open,
    async show(after, before) {
      if (!before || !after.ran) {
        start(after);
        t.reprint(clock, "open");
        if (after.ran) after.waits.forEach(({ who, wait }, i) => { const person = names.indexOf(who); people[person].node.visible = true; people[person].node.position.copy(served(i)); t.reprint(waits[person], String(wait)); });
        return;
      }
      start(after);
      let waiting = [0, 1, 2, 3, 4];
      let next = 5;
      for (const [minute, { who, wait }] of after.waits.entries()) {
        const person = names.indexOf(who);
        t.reprint(clock, `${minute} min`);
        const node = people[person].node;
        const from = node.position.clone();
        const counter = new Vector3(2.9, 0.16, 1.9);
        const end = served(minute);
        await stage.tween(0.24, (k) => { node.position.lerpVectors(from, counter, k); node.position.y += Math.sin(k * Math.PI) * 0.5; });
        t.reprint(waits[person], String(wait));
        waiting = waiting.filter((one) => one !== person);
        if (next < names.length) {
          people[next].node.visible = true;
          people[next].node.position.set(-7, 0.16, 1.3);
          if (after.passes) waiting = [next, ...waiting];
          else waiting = [...waiting, next];
          next += 1;
        }
        const starts = waiting.map((one) => people[one].node.position.clone());
        await stage.tween(0.34, (k) => {
          node.position.lerpVectors(counter, end, k);
          waiting.forEach((one, i) => { people[one].node.position.lerpVectors(starts[i], line(i), k); if (starts[i].x < line(i).x - 1.5) people[one].node.position.z += Math.sin(k * Math.PI) * 1.1; });
        });
      }
      t.reprint(clock, "shut");
    },
  };
};

// ---- Drawer finder: the word picks the drawer.
export const drawerFinder: BuildMachine<rules.DrawerState> = (t, stage) => {
  const a = assembly();
  let cabinet = new Group();
  let boxes: { node: Group; x: number; y: number }[] = [];
  a.group.add(cabinet);
  const fruitPaint: Record<string, [Paint, string]> = { kiwi: ["field", "white"], plum: ["ink", "white"], fig: ["go", "ink"], lime: ["flow", "ink"], pear: ["white", "ink"] };
  const fruit = Object.fromEntries(rules.fruit.map((word) => {
    const node = new Group();
    const [paint, ink] = fruitPaint[word];
    t.ball(paint, 0.4, node).scale.set(0.42, word === "pear" || word === "fig" ? 0.44 : 0.38, 0.4);
    if (word === "pear" || word === "fig") t.ball(paint, 0.25, node, [0, 0.4, 0]);
    t.mesh(t.rod(0.03, 0.22), t.paints.ink, node, [0.02, word === "pear" || word === "fig" ? 0.7 : 0.46, 0], [0, 0, 0.25]);
    t.print(word, 0.17, node, [0, 0, 0.42], ink as "ink" | "white");
    a.group.add(node);
    return [word, node];
  }));
  const shelf = a.piece([0, -0.4, 0], [-3.7, 0, 0.6]);
  t.mesh(t.slab(1.5, 0.2, 5, 0.08), t.paints.casing, shelf, [0, 1, -0.6]);
  for (const z of [-2.6, 1.4]) t.mesh(t.rod(0.14, 0.9), t.paints.go, shelf, [0, 0.45, z]);
  const build = (count: number) => {
    cabinet.removeFromParent();
    cabinet = new Group();
    a.group.add(cabinet);
    const rows = Math.ceil(count / 3);
    const height = rows * 1.3 + 0.4;
    t.mesh(t.slab(4.5, 0.24, 2.2, 0.1), t.paints.go, cabinet, [0.6, 0.12, 0]);
    t.mesh(t.slab(4.4, height, 1.8, 0.4), t.paints.casing, cabinet, [0.6, 0.2 + height / 2, 0]);
    boxes = Array.from({ length: count }, (_, i) => {
      const row = Math.floor(i / 3);
      const inRow = Math.min(3, count - row * 3);
      const x = 0.6 + ((i % 3) - (inRow - 1) / 2) * 1.32;
      const y = 0.4 + (rows - 1 - row + 0.5) * 1.3;
      const node = new Group();
      node.position.set(x, y, 0.85);
      cabinet.add(node);
      t.mesh(t.slab(1.2, 1.1, 0.2, 0.18), i % 4 === 1 ? t.paints.flow : t.paints.white, node);
      t.mesh(t.slab(1, 0.12, 1.3, 0.04), t.paints.white, node, [0, -0.42, -0.65]);
      t.ball("go", 0.12, node, [0, -0.2, 0.16]);
      t.print(String(i + 1), 0.3, node, [0, 0.2, 0.12]);
      return { node, x, y };
    });
  };
  const outOf = (index: number) => 0.85 + (index ? 0.9 : 0);
  const spots = (state: rules.DrawerState) => {
    const at: Record<string, Vector3> = {};
    rules.fruit.filter((word) => !state.stored.includes(word)).forEach((word) => (at[word] = new Vector3(-3.7, 1.5, 2 - rules.fruit.indexOf(word) * 1)));
    rules.drawerContents(state).forEach((words, i) => words.forEach((word, place) => (at[word] = new Vector3(boxes[i].x + (words.length > 1 ? (place - (words.length - 1) / 2) * 0.5 : 0), boxes[i].y + 0.62 + (place % 2) * 0.12, outOf(1) - 0.42 - place * 0.12))));
    return at;
  };
  const drawersOut = (state: rules.DrawerState) => rules.drawerContents(state).map((words) => outOf(words.length ? 1 : 0));
  const act = (state: rules.DrawerState) => { for (const [word, node] of Object.entries(fruit)) tappable(node, state.stored.includes(word) ? { type: "find", word } : { type: "store", word }); };
  return {
    group: a.group, middle: 2.4, size: 6.2, ratio: 1.45, yaw: 0.18, pitch: 0.3, open: a.open,
    async show(after, before) {
      act(after);
      if (!before || before.drawers !== after.drawers) {
        build(after.drawers);
        const to = spots(after);
        const out = drawersOut(after);
        if (!before) { boxes.forEach((box, i) => (box.node.position.z = out[i])); for (const [word, node] of Object.entries(fruit)) node.position.copy(to[word]); return; }
        const from = Object.fromEntries(Object.entries(fruit).map(([word, node]) => [word, node.position.clone()]));
        boxes.forEach((box, i) => (box.node.position.z = out[i]));
        await stage.tween(0.5, (k) => { for (const [word, node] of Object.entries(fruit)) { node.position.lerpVectors(from[word], to[word], k); node.position.y += Math.sin(k * Math.PI) * 0.9; node.position.z += Math.sin(k * Math.PI) * 1.2; } });
        return;
      }
      if (after.looked && after.looked !== before.looked) {
        const { word, drawer } = after.looked;
        const words = rules.drawerContents(after)[drawer - 1];
        for (const each of words.slice(0, words.indexOf(word) + 1)) {
          const node = fruit[each];
          const base = node.position.clone();
          await stage.tween(0.6, (k) => { node.position.y = base.y + Math.sin(k * Math.PI) * (each === word ? 1 : 0.4); node.position.z = base.z + Math.sin(k * Math.PI) * 0.9; }, linear);
          node.position.copy(base);
        }
        return;
      }
      const to = spots(after);
      const out = drawersOut(after);
      const word = after.stored.find((one) => !before.stored.includes(one));
      const index = word ? rules.drawerOf(word, after.drawers) - 1 : -1;
      if (index >= 0) { const from = boxes[index].node.position.z; await stage.tween(0.35, (k) => (boxes[index].node.position.z = lerp(from, out[index], k)), snap); }
      const from = Object.fromEntries(Object.entries(fruit).map(([name, node]) => [name, node.position.clone()]));
      await stage.tween(0.6, (k) => { for (const [name, node] of Object.entries(fruit)) { node.position.lerpVectors(from[name], to[name], k); if (name === word) { node.position.y = lerp(from[name].y, to[name].y, fall(k)) + Math.sin(k * Math.PI) * 2.6; node.position.z += Math.sin(k * Math.PI) * 1.4; } } }, linear);
      boxes.forEach((box, i) => (box.node.position.z = out[i]));
    },
  };
};
