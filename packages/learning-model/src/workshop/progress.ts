import type { MachineId } from "./types";
import { chapters, machine, machines } from "./line";

export const workshopStorageKey = "brainbuilder.workshop.v1";
export const casingNames = ["chalk", "butter", "mint", "sky", "rose", "night"] as const;
export type CasingName = (typeof casingNames)[number];
export type MachineRecord = {
  startedAt: number;
  /** When a new beat was last reached. Older saves only have the start. */
  at?: number;
  /** Furthest beat reached, so a lesson picks up where it stopped. */
  beat: number;
  builtAt?: number;
  name?: string;
  casing: CasingName;
  tunedAt?: number;
  /** Days until it drifts. Grows each time a retune goes well. */
  intervalDays?: number;
  dueAt?: number;
  retunes: number;
};
export type Workshop = { version: 1; mind: string; machines: Partial<Record<MachineId, MachineRecord>> };
export type MachineState = "boxed" | "building" | "running" | "drifting";
const day = 86_400_000;
export const emptyWorkshop = (): Workshop => ({ version: 1, mind: "", machines: {} });
export const cleanName = (value: string, longest = 24) => value.replace(/\s+/g, " ").trim().slice(0, longest);

const time = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;
const optionalTime = (value: unknown) => value === undefined || time(value);
export function workshopIsReadable(value: unknown): value is Workshop {
  if (!value || typeof value !== "object") return false;
  const v = value as Workshop;
  return v.version === 1 && typeof v.mind === "string" && !!v.machines && typeof v.machines === "object" && !Array.isArray(v.machines)
    && Object.values(v.machines).every((one) => !!one && time(one.startedAt) && Number.isInteger(one.beat) && one.beat >= 0 && casingNames.includes(one.casing) && time(one.retunes)
      && optionalTime(one.at) && optionalTime(one.builtAt) && optionalTime(one.tunedAt) && optionalTime(one.dueAt) && optionalTime(one.intervalDays) && (one.name === undefined || typeof one.name === "string"));
}
export const readWorkshop = (value: unknown): Workshop => (workshopIsReadable(value) ? value : emptyWorkshop());

export function machineState(workshop: Workshop, id: MachineId, now = Date.now()): MachineState {
  const record = workshop.machines[id];
  if (!record) return "boxed";
  if (!record.builtAt) return "building";
  return record.dueAt !== undefined && record.dueAt <= now ? "drifting" : "running";
}
const change = (workshop: Workshop, id: MachineId, record: MachineRecord): Workshop => ({ ...workshop, machines: { ...workshop.machines, [id]: record } });
const startingCasing = (id: MachineId): CasingName => casingNames[machines.findIndex((one) => one.id === id) % 5];
export function reachBeat(workshop: Workshop, id: MachineId, beat: number, now = Date.now()): Workshop {
  const old = workshop.machines[id];
  const furthest = Math.min(Math.max(old?.beat ?? 0, beat), machine(id)!.beats.length);
  return old && old.beat === furthest ? workshop : change(workshop, id, { startedAt: now, casing: startingCasing(id), retunes: 0, ...old, at: now, beat: furthest });
}
export function finishMachine(workshop: Workshop, id: MachineId, choices: { name?: string; casing?: CasingName }, now = Date.now()): Workshop {
  const at = reachBeat(workshop, id, machine(id)!.beats.length, now).machines[id]!;
  const name = cleanName(choices.name ?? at.name ?? "");
  return change(workshop, id, { ...at, casing: choices.casing ?? at.casing, name: name || undefined, ...(at.builtAt ? {} : { builtAt: now, tunedAt: now, intervalDays: 2, dueAt: now + 2 * day }) });
}
export function dressMachine(workshop: Workshop, id: MachineId, choices: { name?: string; casing?: CasingName }): Workshop {
  const at = workshop.machines[id];
  if (!at?.builtAt) return workshop;
  return change(workshop, id, { ...at, casing: choices.casing ?? at.casing, name: choices.name === undefined ? at.name : cleanName(choices.name) || undefined });
}
/** A clean retune holds two and a half times as long, up to two months. A shaky one comes back tomorrow. */
export function retuneMachine(workshop: Workshop, id: MachineId, right: number, asked: number, now = Date.now()): Workshop {
  const at = workshop.machines[id];
  if (!at?.builtAt || asked <= 0) return workshop;
  const clean = right === asked;
  const early = at.dueAt !== undefined && at.dueAt > now;
  // Retuning early is practice. It can't stretch the gap, though a mistake can still shorten it.
  if (early && clean) return change(workshop, id, { ...at, retunes: at.retunes + 1 });
  const intervalDays = clean ? Math.min(60, Math.max(3, Math.round((at.intervalDays ?? 1) * 2.5))) : 1;
  return change(workshop, id, { ...at, retunes: at.retunes + 1, tunedAt: now, intervalDays, dueAt: Math.min(now + intervalDays * day, early ? at.dueAt! : Infinity) });
}
export const nameMind = (workshop: Workshop, name: string): Workshop => ({ ...workshop, mind: cleanName(name, 16) });

/** What the bench shows: the one thing to do next, and where the story has got to. */
export function benchPlan(workshop: Workshop, now = Date.now()) {
  const state = (id: MachineId) => machineState(workshop, id, now);
  const built = machines.filter((one) => ["running", "drifting"].includes(state(one.id)));
  const drifting = built.filter((one) => state(one.id) === "drifting").sort((x, y) => workshop.machines[x.id]!.dueAt! - workshop.machines[y.id]!.dueAt!);
  // Half-built first, most recently started, then the next box along the line.
  const building = machines.filter((one) => state(one.id) === "building").sort((x, y) => workshop.machines[y.id]!.startedAt - workshop.machines[x.id]!.startedAt);
  const next = building[0] ?? machines.find((one) => state(one.id) === "boxed");
  const chapter = chapters.find((one) => one.machines.some((id) => !workshop.machines[id]?.builtAt));
  return { built, drifting, next, resuming: !!building[0], chapter, finished: built.length === machines.length, abilities: built.map((one) => one.ability) };
}
/** What to call a machine: the learner's name for it, or the title it came with. */
export const machineName = (workshop: Workshop, id: MachineId) => workshop.machines[id]?.name ?? machine(id)!.title;
