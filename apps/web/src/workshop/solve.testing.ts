import type { AnyMachine, Control } from "@brainbuilder/learning-model";
import type { AnyBeat } from "@brainbuilder/learning-model";

/** Used by the tests: finds a way through a step using only the controls a person has. */
export type Move = { control: Control<unknown>; option?: string; value?: number; action: unknown };
const moves = (controls: Control<unknown>[], only?: readonly string[]): Move[] => controls.filter((control) => !only || only.includes(control.id)).flatMap((control): Move[] => {
  if (control.kind === "button") return control.disabled ? [] : [{ control, action: control.action }];
  if (control.kind === "pick") return control.options.filter((option) => !option.chosen).map((option) => ({ control, option: option.label, action: option.action }));
  return Array.from({ length: Math.round((control.max - control.min) / control.step) + 1 }, (_, i) => control.min + i * control.step).map((value) => ({ control, value, action: control.set(value) }));
});
export function solve(machine: AnyMachine, start: unknown, beat: Extract<AnyBeat, { kind: "play" }>) {
  const seen = new Set([JSON.stringify(start)]);
  let edge: { state: unknown; path: Move[] }[] = [{ state: start, path: [] }];
  while (edge.length) {
    const next: typeof edge = [];
    for (const { state, path } of edge) for (const move of moves(machine.controls(state), beat.controls)) {
      const after = machine.act(state, move.action);
      const step = { state: after, path: [...path, move] };
      if (beat.goal(after)) return step;
      const key = JSON.stringify(after);
      if (!seen.has(key)) { seen.add(key); next.push(step); }
    }
    edge = next;
  }
  throw new Error("No way through");
}
