import type { Group, Object3D } from "three";
import type { Stage } from "../stage";
import type { Toolbox } from "../materials";

/** A machine on the bench. It never decides anything: it's told the state before and after, and moves between them. */
export type MachineView<S = unknown> = {
  readonly group: Group;
  readonly middle: number;
  /** How far right of the middle the camera should aim. */
  readonly centre?: number;
  /** Height of the space it needs, and how wide that space is compared with its height. */
  readonly size: number;
  readonly ratio: number;
  readonly yaw?: number;
  readonly pitch?: number;
  /** Jumps when there's no `before`, animates when there is. */
  show: (after: S, before?: S) => Promise<void> | void;
  open?: (amount: number) => void;
};
export type BuildMachine<S> = (tools: Toolbox, stage: Stage) => MachineView<S>;

/** Marks something you can tap. The player only acts on it if the same move is on a control. */
export const tappable = (node: Object3D, action: unknown) => { node.userData.action = action; return node; };
export function tapped(node: Object3D | null): unknown {
  for (let at = node; at; at = at.parent) if (at.userData.action !== undefined) return at.userData.action;
  return undefined;
}
/** Small, repeatable scatter so nothing looks stamped out. */
export function scatter(seed: number) {
  let a = seed;
  return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
}
