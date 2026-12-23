import { describe, expect, it } from "vitest";
import { chapters, dressMachine, emptyWorkshop, finishMachine, machine, machineName, machines, machineState, benchPlan, optionOrder, nameMind, reachBeat, readWorkshop, retuneMachine, type AnyMachine, type Beat, type Control } from "./index";
import * as rules from "./rules";

type AnyBeat = Beat<unknown, unknown>;
const moves = (controls: Control<unknown>[], allowed?: readonly string[]) => controls.filter((control) => !allowed || allowed.includes(control.id)).flatMap((control) => {
  if (control.kind === "button") return control.disabled ? [] : [control.action];
  if (control.kind === "pick") return control.options.map((option) => option.action);
  return Array.from({ length: Math.round((control.max - control.min) / control.step) + 1 }, (_, i) => control.set(control.min + i * control.step));
});
/** Plays with the controls on the screen until the goal's met, trying everything. */
function solve(one: AnyMachine, start: unknown, beat: Extract<AnyBeat, { kind: "play" }>) {
  const seen = new Set([JSON.stringify(start)]);
  let edge = [start];
  for (let depth = 0; depth < 14 && edge.length; depth++) {
    const following: unknown[] = [];
    for (const state of edge) for (const action of moves(one.controls(state), beat.controls)) {
      const after = one.act(state, action);
      if (beat.goal(after)) return after;
      const key = JSON.stringify(after);
      if (!seen.has(key)) { seen.add(key); following.push(after); }
    }
    edge = following;
    if (seen.size > 60_000) break;
  }
  return null;
}
const words = (one: AnyMachine) => JSON.stringify([one.title, one.known, one.promise, one.ability, one.beats, one.retune]);

describe("the line of machines", () => {
  it("puts every machine in exactly one chapter, in building order", () => {
    expect(chapters.flatMap((chapter) => chapter.machines)).toEqual(machines.map((one) => one.id));
    expect(new Set(machines.map((one) => one.part)).size).toBe(12);
  });
  it.each(machines.map((one) => [one.title, one] as const))("%s can be played from start to finish", (_, one) => {
    let state = one.create();
    for (const beat of one.beats as readonly AnyBeat[]) {
      if (beat.setup) state = beat.setup(state);
      expect(one.say(state).length, beat.id).toBeGreaterThan(5);
      expect(one.read(state).length, beat.id).toBeGreaterThan(0);
      if (beat.kind === "play") {
        expect(beat.goal(state), `${beat.id} starts unsolved`).toBe(false);
        state = solve(one, state, beat);
        expect(state, `${beat.id} can be solved`).not.toBeNull();
      }
      if (beat.kind === "predict" || beat.kind === "elsewhere") {
        const answer = beat.question.answer(state);
        expect(beat.question.options[answer], beat.id).toBeTruthy();
        expect(new Set(beat.question.options).size).toBe(beat.question.options.length);
      }
      if (beat.kind === "watch" || beat.kind === "predict") for (const action of beat.run) state = one.act(state, action);
      expect(one.say(state)).not.toMatch(/undefined|NaN/);
      expect(JSON.stringify(one.read(state))).not.toMatch(/undefined|NaN/);
    }
  });
  it.each(machines.map((one) => [one.title, one] as const))("%s has a clean set of words and three retune questions", (_, one) => {
    expect(one.retune).toHaveLength(3);
    for (const question of one.retune) expect(question.options[question.answer(one.create())]).toBeTruthy();
    expect(words(one)).not.toMatch(/—| – |!"/);
    expect(one.beats.map((beat) => beat.id)).toHaveLength(new Set(one.beats.map((beat) => beat.id)).size);
    expect(one.beats[one.beats.length - 1].kind).toBe("elsewhere");
    expect(one.beats.some((beat) => beat.kind === "open") && one.beats.some((beat) => beat.kind === "play") && one.beats.some((beat) => beat.kind === "predict")).toBe(true);
  });
  it("shows number answers in order and mixes the rest the same way each time", () => {
    expect(optionOrder(["20", "1,000", "7"], "x")).toEqual([2, 0, 1]);
    expect(optionOrder(["9 minutes", "No way", "7 minutes"], "x")).toEqual([2, 0, 1]);
    expect(optionOrder(["a", "b", "c"], "x")).toEqual(optionOrder(["a", "b", "c"], "x"));
    const first = machines.flatMap((one) => one.retune.map((question) => optionOrder(question.options, question.ask)[0]));
    expect(new Set(first).size).toBeGreaterThan(1);
    expect(first.filter((index) => index === 0).length).toBeLessThan(first.length * 0.7);
  });
});

describe("answers that people will repeat", () => {
  it("weighs peaches", () => {
    expect(rules.sorterTotal({ red: 1, soft: 1 }, { red: 7, soft: 6, good: true })).toBe(13);
  });
  it("never settles once a rotten peach is in the set", () => {
    const beat = machine("self-tuner")!.beats.find((one) => one.id === "predict") as Extract<AnyBeat, { kind: "predict" }>;
    expect(beat.question.answer(beat.setup!(null))).toBe(1);
  });
  it("can't produce C, A, B from one stack, and can produce the other five", () => {
    expect(rules.possibleOrders()).toEqual(["ABC", "ACB", "BAC", "BCA", "CBA"]);
  });
  it("makes the first in line wait nine minutes when the newest goes first, and four when it's fair", () => {
    const worst = (rule: "first" | "last") => Math.max(...rules.serve({ rule, passes: false }).map((one) => one.wait));
    expect([worst("last"), worst("first")]).toEqual([9, 4]);
    const served = rules.serve({ rule: "first", passes: true }).map((one) => one.who);
    expect(served[0]).toBe("Ana");
    expect(served.indexOf("Bo")).toBe(6);
  });
  it("only gives every fruit its own drawer with seven drawers", () => {
    const works = [2, 3, 4, 5, 6, 7, 8, 9].filter((drawers) => rules.drawerContents({ drawers, stored: [...rules.fruit] }).every((words) => words.length < 2));
    expect(works).toEqual([7]);
    expect([rules.letterSum("fig"), rules.letterSum("pear"), rules.letterSum("dog") === rules.letterSum("god")]).toEqual([22, 40, true]);
  });
  it("finds one of fifteen in four looks and one of a million in twenty", () => {
    expect([rules.looksFor(15), rules.looksFor(1_000_000)]).toEqual([4, 20]);
    const half = machine("half-and-half")!;
    expect(half.act(half.create(), { type: "halve" }).looks).toHaveLength(4);
    expect(half.act(half.create(), { type: "oneByOne" }).looks).toHaveLength(15);
  });
  it("needs seven bad questions or three good ones", () => {
    const tree = machine("twenty-questions")!;
    expect(tree.act(tree.create(), { type: "oneByOne" }).asked).toHaveLength(7);
    expect(tree.act(tree.create(), { type: "wellAsked" })).toMatchObject({ asked: { length: 3 }, left: { length: 1 } });
  });
  it("knows the shortest walks", () => {
    expect(rules.shortest(false)).toEqual({ minutes: 8, path: [0, 1, 4, 5, 3] });
    expect(rules.shortest(true)).toEqual({ minutes: 11, path: [0, 1, 2, 3] });
    const map = machine("way-home")!;
    expect(rules.pathMinutes(map.act(map.create(), { type: "greedy" }))).toBe(9);
  });
  it("counts pegs with and without the board", () => {
    expect([rules.pegWays(3, 3)[8], rules.pegWays(4, 3)[11], rules.pegWays(5, 4)[19]]).toEqual([6, 10, 35]);
    expect([rules.questionsWithoutBoard(4, 3), rules.questionsWithoutBoard(9, 9)]).toEqual([69, 97239]);
  });
});

describe("workshop progress", () => {
  const now = 1_700_000_000_000;
  const day = 86_400_000;
  const built = (id: "peach-sorter" | "self-tuner" = "peach-sorter", at = now) => finishMachine(emptyWorkshop(), id, { name: "  Peggy   Sue " }, at);
  it("goes from boxed to building to running, then drifts", () => {
    let workshop = emptyWorkshop();
    expect(machineState(workshop, "peach-sorter", now)).toBe("boxed");
    workshop = reachBeat(workshop, "peach-sorter", 2, now);
    expect(machineState(workshop, "peach-sorter", now)).toBe("building");
    expect(reachBeat(workshop, "peach-sorter", 1, now)).toBe(workshop);
    workshop = finishMachine(workshop, "peach-sorter", { casing: "night" }, now);
    expect(machineState(workshop, "peach-sorter", now)).toBe("running");
    expect(machineState(workshop, "peach-sorter", now + 2 * day)).toBe("drifting");
    expect(workshop.machines["peach-sorter"]).toMatchObject({ casing: "night", startedAt: now, beat: 6 });
  });
  it("keeps a name tidy and falls back to the title", () => {
    expect(machineName(built(), "peach-sorter")).toBe("Peggy Sue");
    expect(machineName(dressMachine(built(), "peach-sorter", { name: " " }), "peach-sorter")).toBe("Teach it to choose");
    expect(nameMind(emptyWorkshop(), "a".repeat(40)).mind).toHaveLength(16);
  });
  it("spaces retunes out when they go well, and only when they were due", () => {
    let workshop = built();
    expect(retuneMachine(workshop, "peach-sorter", 3, 3, now + day).machines["peach-sorter"]).toMatchObject({ intervalDays: 2, dueAt: now + 2 * day, retunes: 1 });
    workshop = retuneMachine(workshop, "peach-sorter", 3, 3, now + 2 * day);
    expect(workshop.machines["peach-sorter"]).toMatchObject({ intervalDays: 5, dueAt: now + 7 * day });
    workshop = retuneMachine(workshop, "peach-sorter", 1, 3, now + 7 * day);
    expect(workshop.machines["peach-sorter"]!.dueAt).toBe(now + 8 * day);
    for (let i = 0; i < 9; i++) workshop = retuneMachine(workshop, "peach-sorter", 3, 3, workshop.machines["peach-sorter"]!.dueAt!);
    expect(workshop.machines["peach-sorter"]!.intervalDays).toBe(60);
  });
  it("finishing again never resets when it was built", () => {
    expect(finishMachine(built(), "peach-sorter", { name: "New" }, now + 5 * day).machines["peach-sorter"]).toMatchObject({ builtAt: now, dueAt: now + 2 * day, name: "New" });
  });
  it("plans the bench: half-built first, then the next box", () => {
    expect(benchPlan(emptyWorkshop(), now)).toMatchObject({ next: { id: "peach-sorter" }, resuming: false, chapter: { id: "choosing" }, finished: false });
    const one = built();
    expect(benchPlan(one, now).next!.id).toBe("self-tuner");
    expect(benchPlan(reachBeat(one, "half-and-half", 1, now), now)).toMatchObject({ next: { id: "half-and-half" }, resuming: true });
    expect(benchPlan(one, now + 3 * day).drifting.map((each) => each.id)).toEqual(["peach-sorter"]);
    const all = machines.reduce((workshop, each) => finishMachine(workshop, each.id, {}, now), emptyWorkshop());
    expect(benchPlan(all, now)).toMatchObject({ finished: true, next: undefined, chapter: undefined });
  });
  it("ignores saved data it can't trust", () => {
    expect(readWorkshop(JSON.parse(JSON.stringify(built())))).toEqual(built());
    for (const bad of [null, [], { version: 2 }, { version: 1, mind: "", machines: { "peach-sorter": { startedAt: "x" } } }]) expect(readWorkshop(bad)).toEqual(emptyWorkshop());
  });
});
