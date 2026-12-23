import type { Cell, Figure, GridFrame, Mark, NetFrame, NetLink, NetNode, Pointer, RowFrame } from "../kit/types";
import type { Step, Thing, Touch, Trace, Value } from "./record";

/**
 * Turns one step of a run into pictures. Nothing here knows which algorithm it's looking at: lists become rows, lists
 * of lists become boards, things that point at each other become chains and trees, and a number used as a place becomes
 * a finger under the row.
 */
export type Look = {
  /** The list that matters most, drawn as tall as its numbers. */
  tall?: string;
  /** What to say about one place in a list, on top of what was just read or changed. */
  mark?: (name: string, at: number, vars: Record<string, Value>) => Mark | undefined;
  /** Not worth drawing. */
  hide?: readonly string[];
};
export type Small = { name: string; text: string; fresh: boolean };
export type Piece = { name: string; figure: Figure };
export type Picture = { pieces: readonly Piece[]; small: readonly Small[] };

const isRef = (value: Value): value is { ref: number } => typeof value === "object" && value !== null && "ref" in value;
export function brief(value: Value, heap: ReadonlyMap<number, Thing>, room = 5, deep = 0): string {
  if (value === null || value === undefined) return "none";
  if (value === true) return "yes";
  if (value === false) return "no";
  if (typeof value === "number") return value === Infinity ? "∞" : value === -Infinity ? "−∞" : String(Number.isInteger(value) ? value : Math.round(value * 100) / 100).replace("-", "−");
  if (typeof value === "string") return value;
  if (!isRef(value)) return "a function";
  const thing = heap.get(value.ref);
  if (!thing || deep > 2) return "…";
  const some = (all: readonly string[], size: number) => [...all.slice(0, room), ...(size > room ? ["…"] : [])].join(", ");
  if (thing.kind === "list") return thing.fixed ? `(${some(thing.items.map((one) => brief(one, heap, room, deep + 1)), thing.items.length)})` : `[${some(thing.items.map((one) => brief(one, heap, room, deep + 1)), thing.items.length)}]`;
  if (thing.kind === "set") return thing.items.length ? some(thing.items.map((one) => brief(one, heap, room, deep + 1)), thing.items.length) : "empty";
  if (thing.kind === "map") return thing.entries.length ? some(thing.entries.map(([key, one]) => `${brief(key, heap, room, deep + 1)}: ${brief(one, heap, room, deep + 1)}`), thing.entries.length) : "empty";
  const label = labelOf(thing, heap);
  return label ?? thing.name ?? "{…}";
}

/* ---------- Things that point at each other ---------- */
const fieldsOf = (thing: Thing | undefined): readonly (readonly [string, Value])[] => (thing?.kind === "object" ? thing.fields : thing?.kind === "map" ? thing.entries.flatMap(([key, one]) => (typeof key === "string" ? [[key, one] as const] : [])) : []);
const forward = ["next", "left", "right"], names = ["value", "val", "data", "key", "name", "v"];
const isNode = (thing: Thing | undefined) => fieldsOf(thing).some(([name]) => forward.includes(name));
function labelOf(thing: Thing, heap: ReadonlyMap<number, Thing>): string | undefined {
  const fields = fieldsOf(thing), found = names.flatMap((name) => fields.filter(([one]) => one === name))[0] ?? fields.find(([, value]) => !isRef(value) && value !== null && value !== undefined);
  return found && !isRef(found[1]) ? brief(found[1], heap) : undefined;
}
type Named = readonly [string, Value];
function net(starts: readonly Named[], step: Step): Figure {
  const { heap } = step, found: number[] = [], waiting = starts.flatMap(([, value]) => (isRef(value) ? [value.ref] : []));
  while (waiting.length && found.length < 24) { const id = waiting.shift()!; if (found.includes(id) || !isNode(heap.get(id))) continue; found.push(id); for (const [name, value] of fieldsOf(heap.get(id))) if (forward.includes(name) && isRef(value)) waiting.push(value.ref); }
  const links = found.flatMap((id) => fieldsOf(heap.get(id)).flatMap(([name, value]) => (forward.includes(name) && isRef(value) && found.includes(value.ref) ? [{ from: id, to: value.ref, name }] : [])));
  const touched = (id: number, list: readonly Touch[]) => list.some((one) => one.ref === id), branching = links.some((one) => one.name !== "next") || found.some((id) => fieldsOf(heap.get(id)).some(([name]) => name === "left"));
  const spot = new Map<number, [number, number]>();
  let tall = 0.26;
  if (branching) {
    const roots = found.filter((id) => !links.some((one) => one.to === id)), side = (id: number, name: string) => links.find((one) => one.from === id && one.name === name)?.to;
    let across = 0, deepest = 0; const done = new Set<number>();
    const visit = (id: number | undefined, deep: number) => { if (id === undefined || done.has(id)) return; done.add(id); visit(side(id, "left"), deep + 1); spot.set(id, [across++, deep]); deepest = Math.max(deepest, deep); visit(side(id, "right"), deep + 1); };
    (roots.length ? roots : found.slice(0, 1)).forEach((id) => visit(id, 0));
    for (const [id, [x, y]] of spot) spot.set(id, [across === 1 ? 50 : 8 + (84 * x) / (across - 1), 14 + (72 * y) / Math.max(1, deepest)]);
    tall = Math.min(0.62, 0.2 + deepest * 0.14);
  } else {
    // First come, first drawn, so a chain that's being relinked keeps its places and only the arrows turn.
    const order = [...found].sort((a, b) => a - b);
    order.forEach((id, i) => spot.set(id, [order.length === 1 ? 50 : 8 + (84 * i) / (order.length - 1), 46]));
  }
  const at = new Map([...spot].map(([id, [x]]) => [id, x])), steps = [...at.values()].sort((a, b) => a - b), gap = steps.length > 1 ? steps[1] - steps[0] : 100;
  const nodes: NetNode[] = found.map((id) => ({ id: `n${id}`, text: labelOf(heap.get(id)!, heap) ?? "·", x: spot.get(id)?.[0] ?? 50, y: spot.get(id)?.[1] ?? 50, mark: touched(id, step.changed) ? "keep" : touched(id, step.looked) ? "now" : "plain" }));
  const lines: NetLink[] = links.map(({ from, to, name }) => { const far = branching ? 0 : Math.abs(at.get(to)! - at.get(from)!); return { from: `n${from}`, to: `n${to}`, ...(name === "next" && far > gap * 1.4 && { bend: 0.24 }) }; });
  const frame: NetFrame = { nodes, links: lines, pointers: starts.flatMap(([name, value]) => (isRef(value) && found.includes(value.ref) ? [{ at: `n${value.ref}`, label: name }] : [])) };
  return { kind: "net", label: branching ? "The tree now" : "The chain now", arrows: !branching, tall, frames: [frame] };
}
/** A chain kept as two lists: what's in each place, and which place comes next. */
function listedChain(values: readonly Value[], next: readonly Value[], pointers: readonly { label: string; at: number }[], step: Step, moved: readonly Touch[]): Figure {
  const count = Math.min(values.length, next.length, 14), x = (i: number) => (count === 1 ? 50 : 8 + (84 * i) / (count - 1));
  return { kind: "net", label: "The chain now", arrows: true, tall: 0.26, frames: [{
    nodes: values.slice(0, count).map((value, i) => ({ id: `n${i}`, text: brief(value, step.heap), x: x(i), y: 46, mark: moved.some((one) => one.at === i) ? "keep" as const : "plain" as const })),
    links: next.slice(0, count).flatMap((to, i) => (typeof to === "number" && to >= 0 && to < count ? [{ from: `n${i}`, to: `n${to}`, ...(Math.abs(to - i) !== 1 && { bend: 0.24 }), ...(moved.some((one) => one.at === i) && { mark: "now" as const }) }] : [])),
    pointers: pointers.filter((one) => one.at >= 0 && one.at < count).map((one) => ({ at: `n${one.at}`, label: one.label })),
  }] };
}

/* ---------- Which numbers are places ---------- */
/** Reads the code for `list[i]`, so `i` can be drawn as a finger under `list`. The second set is for `board[row][column]`. */
export function placesIn(code: string): ReadonlyMap<string, { row: ReadonlySet<string>; column: ReadonlySet<string> }> {
  const found = new Map<string, { row: Set<string>; column: Set<string> }>();
  const add = (list: string, inside: string, side: "row" | "column") => { const one = found.get(list) ?? { row: new Set(), column: new Set() }; found.set(list, one); for (const [name] of inside.replace(/["'`][^"'`]*["'`]/g, "").replace(/[\w.]+\s*[([][^\])]*[\])]/g, "").matchAll(/[A-Za-z_]\w*/g)) if (!["and", "or", "not", "len", "length", "size", "count", "int", "Math", "floor"].includes(name)) { one[side].add(name); return; } };
  const bare = code.replace(/(\/\/|#).*$/gm, "");
  for (const [, list, first, second] of bare.matchAll(/([A-Za-z_][\w.]*)\[([^[\]]+)\](?:\[([^[\]]+)\])?/g)) { if (first.includes(":")) continue; add(list, first, "row"); if (second) add(list, second, "column"); }
  for (const [, list, inside] of bare.matchAll(/([A-Za-z_]\w*)\.(?:charAt|charCodeAt|at|get)\(([^()]+)\)/g)) add(list, inside, "row");
  for (const [, i, list] of bare.matchAll(/for\s+(\w+)\s*,.*?\bin\s+enumerate\((\w+)/g)) add(list, i, "row");
  for (const [, i, list] of bare.matchAll(/for\s+(\w+)(?:\s*,\s*\w+)?\s*:=\s*range\s+(\w+)/g)) add(list, i, "row");
  for (const [, i, list] of bare.matchAll(/\[\s*(\w+)\s*,[^\]]*\]\s+of\s+(\w+)\.entries\(\)/g)) add(list, i, "row");
  return found;
}

/* ---------- Keeping things themselves from step to step ---------- */
const same = (a: Value, b: Value) => a === b || (isRef(a) && isRef(b) && a.ref === b.ref);
/** Gives everything in every list a name that stays with it, so a swap is seen as two things changing places. */
export function follow(trace: Pick<Trace, "steps">): WeakMap<Thing, readonly string[]> {
  const ids = new WeakMap<Thing, readonly string[]>(), last = new Map<number, Thing & { kind: "list" }>();
  let next = 0; const fresh = () => `i${next++}`;
  for (const step of trace.steps) for (const [ref, thing] of step.heap) {
    if (thing.kind !== "list" || ids.has(thing)) continue;
    const before = last.get(ref), had = before && ids.get(before);
    last.set(ref, thing);
    if (!before || !had) { ids.set(thing, thing.items.map(fresh)); continue; }
    const now: (string | undefined)[] = thing.items.map(() => undefined), left = new Set(had.map((_, i) => i));
    let front = 0; while (front < Math.min(before.items.length, thing.items.length) && same(before.items[front], thing.items[front])) { now[front] = had[front]; left.delete(front); front += 1; }
    let back = 1; while (back <= Math.min(before.items.length, thing.items.length) - front && same(before.items[before.items.length - back], thing.items[thing.items.length - back])) { now[thing.items.length - back] = had[before.items.length - back]; left.delete(before.items.length - back); back += 1; }
    if (before.items.length === thing.items.length) thing.items.forEach((item, i) => { if (now[i] === undefined && left.has(i) && same(before.items[i], item)) { now[i] = had[i]; left.delete(i); } });
    thing.items.forEach((item, i) => { if (now[i] !== undefined) return; for (const one of left) if (same(before.items[one], item)) { now[i] = had[one]; left.delete(one); return; } });
    // Written over: whatever's there now takes the old one's place.
    ids.set(thing, now.map((id, i) => id ?? (before.items.length === thing.items.length && left.has(i) ? had[i] : fresh())));
  }
  return ids;
}

/* ---------- One step, drawn ---------- */
const most = 24;
/** Gets a whole run ready to be drawn, so nothing jumps about from one step to the next. */
export function drawer(trace: Trace, code: string, look: Look = {}): (step: number) => Picture {
  const places = placesIn(code), ids = follow(trace), rooms = new Map<string, number>();
  for (const step of trace.steps) { const now = new Map(step.vars); for (const [list, { row }] of places) { const at = [...row].flatMap((name) => { const value = now.get(name); return typeof value === "number" && Number.isInteger(value) && value >= -1 ? [value] : []; }); rooms.set(list, Math.max(rooms.get(list) ?? 0, ...at.map((one) => at.filter((other) => other === one).length))); } }
  return (step) => picture(trace, step, places, ids, rooms, look);
}
function picture(trace: Trace, at: number, places: ReturnType<typeof placesIn>, ids: WeakMap<Thing, readonly string[]>, rooms: ReadonlyMap<string, number>, look: Look): Picture {
  const step = trace.steps[at], before = trace.steps[at - 1];
  if (!step) return { pieces: [], small: [] };
  const { heap } = step, was = new Map(before && before.calls.length === step.calls.length ? before.vars : []);
  const pieces: Piece[] = [], small: Small[] = [], rows: (RowFrame & { name: string })[] = [], nodes: Named[] = [];
  const values = Object.fromEntries(step.vars), drawn = new Map<number, number>();
  const pointers = (name: string, size: number, side: "row" | "column" = "row"): Pointer[] => [...(places.get(name)?.[side] ?? [])].flatMap((one) => { const value = values[one]; return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < size ? [{ at: value, label: one }] : []; });
  const mark = (name: string, ref: number | undefined, i: number, text = false): Mark => {
    const hit = (list: readonly Touch[]) => list.some((one) => one.at === i && (text ? one.name === name : one.ref === ref));
    return hit(step.changed) ? "keep" : hit(step.looked) ? "now" : look.mark?.(name, i, values) ?? "plain";
  };
  const queue: Named[] = step.vars.filter(([name]) => !look.hide?.includes(name));
  const lists = new Map(queue.flatMap(([name, value]) => { const thing = isRef(value) ? heap.get(value.ref) : undefined; return thing?.kind === "list" ? [[name, { ref: (value as { ref: number }).ref, items: thing.items }] as const] : []; }));
  const chainValues = lists.get("values"), chainNext = lists.get("next") ?? lists.get("links"), paired = chainValues && chainNext && chainValues.items.length === chainNext.items.length;
  if (paired) { const nextName = lists.has("next") ? "next" : "links"; pieces.push({ name: "chain", figure: listedChain(chainValues.items, chainNext.items, [...pointers(nextName, chainNext.items.length), ...pointers("values", chainValues.items.length).filter((one) => !places.get(nextName)?.row.has(one.label))], step, step.changed.filter((one) => one.ref === chainNext.ref)) }); }
  for (let turn = 0; turn < queue.length && turn < 60; turn += 1) {
    const [name, value] = queue[turn];
    if (!isRef(value)) {
      if (typeof value === "string" && value.length > 1 && value.length <= most && (places.has(name) || trace.steps.some((one) => one.looked.some((touch) => touch.name === name)))) rows.push({ name, cells: [...value].map((letter, i) => ({ text: letter === " " ? "␣" : letter, mark: mark(name, undefined, i, true), under: String(i) })), pointers: pointers(name, value.length) });
      else if (!(typeof value === "object" && value !== null)) small.push({ name, text: brief(value, heap), fresh: before !== undefined && was.get(name) !== value });
      continue;
    }
    const thing = heap.get(value.ref);
    if (!thing) continue;
    if (thing.kind === "object" && (!thing.name || thing.name === "Links") && thing.fields.some(([one]) => one === "next") && thing.fields.some(([one]) => one === "values")) { const part = (one: string) => { const inner = thing.fields.find(([key]) => key === one)?.[1], list = isRef(inner as Value) ? heap.get((inner as { ref: number }).ref) : undefined; return list?.kind === "list" ? list.items : []; }; if (!paired) { const head = thing.fields.find(([one]) => one === "head")?.[1]; pieces.push({ name, figure: listedChain(part("values"), part("next"), [...(typeof head === "number" ? [{ label: "head", at: head }] : []), ...pointers(`${name}.next`, part("next").length)], step, step.changed.filter((one) => { const inner = thing.fields.find(([key]) => key === "next")?.[1]; return isRef(inner as Value) && one.ref === (inner as { ref: number }).ref; })) }); } continue; }
    if (isNode(thing)) { nodes.push([name, value]); continue; }
    if (paired && (thing === heap.get(chainValues.ref) || thing === heap.get(chainNext.ref))) continue;
    if (thing.kind === "object") { queue.push(...thing.fields.map(([field, inner]) => [`${name}.${field}`, inner] as const).filter(([field]) => field.split(".").length < 4)); continue; }
    const seen = drawn.get(value.ref);
    if (seen !== undefined) { rows[seen] = { ...rows[seen], name: `${rows[seen].name} and ${name}`, pointers: [...(rows[seen].pointers ?? []), ...pointers(name, rows[seen].cells.length).filter((one) => !rows[seen].pointers?.some((other) => other.label === one.label))] }; continue; }
    if (thing.kind === "list") {
      const inner = thing.items.map((one) => (isRef(one) ? heap.get(one.ref) : undefined));
      if (inner.some(isNode)) { rows.push({ name, cells: inner.slice(0, most).map((one, i) => ({ text: one ? labelOf(one, heap) ?? "·" : "none", mark: mark(name, value.ref, i) })) }); continue; }
      const board = inner.length > 0 && inner.every((one) => one?.kind === "list" && !one.fixed && one.items.length > 0 && one.items.length === (inner[0] as { items: readonly Value[] }).items.length && one.items.every((cell) => !isRef(cell)));
      if (board && (inner.length > 1 || places.get(name)?.column.size)) {
        const side = pointers(name, inner.length), top = pointers(name, 99, "column"), wide = Math.min(most, (inner[0] as { items: readonly Value[] }).items.length);
        const frame: GridFrame = { head: Array.from({ length: wide }, (_, i) => top.filter((one) => one.at === i).map((one) => one.label).join(" ") || String(i)), rows: inner.slice(0, most).map((row, i) => ({ name: side.filter((one) => one.at === i).map((one) => one.label).join(" ") || String(i), cells: (row as { items: readonly Value[] }).items.slice(0, wide).map((cell, j): Cell => ({ text: cell === null || cell === undefined ? "" : brief(cell, heap), mark: mark(name, (thing.items[i] as { ref: number }).ref, j) })) })) };
        pieces.push({ name, figure: { kind: "grid", label: name, frames: [frame] } }); continue;
      }
      const named = ids.get(thing);
      drawn.set(value.ref, rows.length);
      rows.push({ name, cells: thing.items.slice(0, most).map((one, i) => ({ text: one === null || one === undefined ? "" : brief(one, heap, 4), mark: mark(name, value.ref, i), under: String(i), ...(named && { id: named[i] }) })), pointers: pointers(name, thing.items.length) });
      continue;
    }
    const key = (one: Value) => (isRef(one) ? false : step.changed.some((touch) => touch.ref === value.ref && same(touch.at, one)) ? "keep" as const : step.looked.some((touch) => touch.ref === value.ref && same(touch.at, one)) ? "now" as const : undefined);
    drawn.set(value.ref, rows.length);
    if (thing.kind === "map") rows.push({ name, cells: thing.entries.slice(0, most).map(([one, inner]) => ({ text: brief(inner, heap, 4), under: brief(one, heap, 4), mark: key(one) || "plain" })) });
    else rows.push({ name, cells: thing.items.slice(0, most).map((one) => ({ text: brief(one, heap, 4), mark: key(one) || "plain" })) });
  }
  if (nodes.length) pieces.unshift({ name: "links", figure: net(nodes, step) });
  const tall = look.tall === undefined ? -1 : rows.findIndex((row) => row.name.split(" and ").includes(look.tall!));
  if (tall >= 0 && rows[tall].cells.length > 1) { const { name, ...row } = rows[tall]; rows.splice(tall, 1); pieces.unshift({ name, figure: { kind: "cells", label: name, tall: true, frames: [{ ...row, room: Math.max(0, ...name.split(" and ").map((one) => rooms.get(one) ?? 0)), cells: row.cells.map(({ under: _, ...cell }) => cell) }] } }); }
  const room = (name: string) => Math.max(0, ...name.split(" and ").map((one) => rooms.get(one) ?? 0));
  if (rows.length) pieces.push({ name: "rows", figure: { kind: "rows", label: rows.map((row) => row.name).join(", "), frames: [{ rows: rows.map((row) => (row.cells.length ? { ...row, room: room(row.name) } : { ...row, cells: [{ text: "" }], pointers: [], room: room(row.name) })) }] } });
  return { pieces, small };
}
