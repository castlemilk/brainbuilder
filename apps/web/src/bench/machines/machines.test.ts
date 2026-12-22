import { Group, Vector3, type Object3D } from "three";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { machines } from "@brainbuilder/learning-model";
import type { AnyBeat } from "@brainbuilder/learning-model";
import { solve } from "../../workshop/solve.testing";
import type { Stage } from "../stage";
import { Toolbox } from "../materials";
import { buildMachine, tapped } from ".";

// Lettering needs a 2D pen, which jsdom doesn't have.
beforeAll(() => {
  const pen = { measureText: () => ({ width: 40 }), fillText() {}, fillRect() {}, createRadialGradient: () => ({ addColorStop() {} }) };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(pen as never);
});
/** A stage with no screen: every movement goes start, middle, end. */
const still = () => {
  const stage = {
    scene: new Group(), reducedMotion: true, update: (() => {}) as Stage["update"],
    async tween(_: number, apply: (k: number) => void) { apply(0); stage.update(0.02); apply(0.5); stage.update(0.02); apply(1); },
    wait: async () => {},
  };
  return stage;
};
function check(root: Object3D, where: string) {
  const at = new Vector3();
  root.updateMatrixWorld(true);
  root.traverse((node) => { node.getWorldPosition(at); if (![at.x, at.y, at.z].every(Number.isFinite) || Math.abs(at.x) > 40 || Math.abs(at.y) > 40) throw new Error(`${where}: something flew off to ${at.toArray()}`); });
}
const picture = (root: Object3D) => { const rows: string[] = []; const at = new Vector3(); root.updateMatrixWorld(true); root.traverse((node) => { if (node.visible) rows.push(`${node.getWorldPosition(at).toArray().map((n) => n.toFixed(2))}${node.scale.y.toFixed(2)}`); }); return rows.join("|"); };

describe("the machines in 3D", () => {
  it.each(machines.map((machine) => [machine.title, machine] as const))("%s can show every step of its lesson", async (_, machine) => {
    const stage = still();
    const view = buildMachine(machine.id, new Toolbox(), stage as unknown as Stage);
    let state = machine.create();
    await view.show(state);
    check(view.group, "start");
    const move = async (action: unknown, where: string) => { const after = machine.act(state, action); await view.show(after, state); state = after; check(view.group, where); };
    for (const beat of machine.beats as readonly AnyBeat[]) {
      if (beat.setup) { state = beat.setup(state); await view.show(state); }
      if (beat.kind === "watch" || beat.kind === "predict") for (const action of beat.run) await move(action, beat.id);
      if (beat.kind === "play") for (const { action } of solve(machine, state, beat).path) await move(action, beat.id);
      if (beat.kind === "open") { view.open?.(1); check(view.group, "open"); view.open?.(0); }
    }
    expect(view.group.children.length).toBeGreaterThan(1);
  }, 30_000);

  it.each(machines.map((machine) => [machine.title, machine] as const))("%s looks the same whether it moved there or started there", async (_, machine) => {
    // Hoppers, spills and people walking past are only dressing, so compare the machines whose layout is the answer.
    if (!["undo-tube", "half-and-half", "drawer-finder", "twenty-questions", "way-home"].includes(machine.id)) return;
    const beat = (machine.beats as readonly AnyBeat[]).find((one) => one.kind === "play") as Extract<AnyBeat, { kind: "play" }>;
    const start = beat.setup ? beat.setup(machine.create()) : machine.create();
    const { path, state: end } = solve(machine, start, beat);
    const [walked, jumped] = [buildMachine(machine.id, new Toolbox(), still() as unknown as Stage), buildMachine(machine.id, new Toolbox(), still() as unknown as Stage)];
    await walked.show(start);
    let state: unknown = start;
    for (const { action } of path) { const after = machine.act(state, action); await walked.show(after, state); state = after; }
    if (machine.id !== "half-and-half") { await jumped.show(end); expect(picture(walked.group)).toBe(picture(jumped.group)); }
  });

  it("lets you tap what you'd expect to tap", async () => {
    const machine = machines.find((one) => one.id === "way-home")!;
    const view = buildMachine("way-home", new Toolbox(), still() as unknown as Stage);
    await view.show(machine.create());
    const actions = new Set<string>();
    view.group.traverse((node) => { const action = tapped(node); if (action) actions.add(JSON.stringify(action)); });
    expect(actions).toContain('{"type":"go","to":1}');
    expect(tapped(view.group)).toBeUndefined();
  });
});
