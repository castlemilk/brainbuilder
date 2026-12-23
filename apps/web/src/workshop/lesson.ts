import type { AnyMachine, Beat } from "@brainbuilder/learning-model";

export type AnyBeat = Beat<unknown, unknown>;
/** The machine as it stands when a beat begins, so a lesson can be picked up in the middle. */
export function stateAt(machine: AnyMachine, beat: number): unknown {
  let state = machine.create();
  for (const [i, one] of (machine.beats as readonly AnyBeat[]).entries()) {
    if (one.setup) state = one.setup(state);
    if (i === beat) break;
    if (i < beat && (one.kind === "watch" || one.kind === "predict")) for (const action of one.run) state = machine.act(state, action);
  }
  return state;
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** Taps on the machine only count when the same move is on a control that's switched on. */
export function allowed(machine: AnyMachine, state: unknown, action: unknown, only?: readonly string[]) {
  return machine.controls(state).some((control) => (!only || only.includes(control.id)) && control.kind === "button" && !control.disabled && same(control.action, action));
}
