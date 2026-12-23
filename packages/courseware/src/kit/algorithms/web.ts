import type { Cell, Count, GridFrame, Mark, NetFrame, NetLink } from "../types";

/** Places, the ways between them, and what searching them really does, a step at a time. */
export type Way = readonly [string, string, number?];
export type Web = { at: Readonly<Record<string, readonly [number, number]>>; ways: readonly Way[]; oneWay?: boolean };
export type WebLook = { mark?: (id: string) => Mark | undefined; note?: (id: string) => string | number | undefined; way?: (from: string, to: string) => Mark | undefined; label?: (from: string, to: string, cost?: number) => string | undefined; kept?: NetFrame["kept"]; count?: Count; bend?: Readonly<Record<string, number>> };
export function mapped(web: Web, { mark, note, way, label = (_, __, cost) => (cost === undefined ? undefined : String(cost)), kept, count, bend = {} }: WebLook = {}): NetFrame {
  return {
    nodes: Object.entries(web.at).map(([id, [x, y]]) => { const said = note?.(id); return { id, text: id, x, y, mark: mark?.(id) ?? "plain", ...(said !== undefined && { note: String(said) }) }; }),
    links: web.ways.map(([from, to, cost]): NetLink => { const said = label(from, to, cost), curve = bend[from + to]; return { from, to, ...(way && { mark: way(from, to) ?? "plain" }), ...(said !== undefined && { label: said }), ...(curve !== undefined && { bend: curve }) }; }),
    ...(kept && { kept }), ...(count && { count }),
  };
}
export const nextTo = ({ ways, oneWay }: Web, id: string) => ways.flatMap(([from, to, cost = 1]) => (from === id ? [{ to, cost }] : !oneWay && to === id ? [{ to: from, cost }] : []));

/** Nearest first. Each step is one place coming off the front, and what it put on the back. */
export function ripple(web: Web, start: string) {
  const far: Record<string, number> = { [start]: 0 }, from: Record<string, string> = {}; let queue = [start]; const out: string[] = [];
  const steps: { at?: string; added: string[]; skipped: string[]; queue: string[]; out: string[]; far: Record<string, number>; from: Record<string, string> }[] = [{ added: [start], skipped: [], queue, out: [], far: { ...far }, from: {} }];
  while (queue.length) {
    const [at, ...rest] = queue, added: string[] = [], skipped: string[] = [];
    for (const { to } of nextTo(web, at)) if (to in far) skipped.push(to); else { far[to] = far[at] + 1; from[to] = at; added.push(to); }
    queue = [...rest, ...added]; out.push(at); steps.push({ at, added, skipped, queue, out: [...out], far: { ...far }, from: { ...from } });
  }
  return steps;
}
/** One way till it runs out, then back. Each step is a place being gone into, or left. */
export function delve(web: Web, start: string) {
  const seen = new Set<string>(), path: string[] = [], out: string[] = [], from: Record<string, string> = {}, steps: { at: string; back: boolean; path: string[]; out: string[]; from: Record<string, string> }[] = [];
  const go = (at: string) => { seen.add(at); path.push(at); out.push(at); steps.push({ at, back: false, path: [...path], out: [...out], from: { ...from } }); for (const { to } of nextTo(web, at)) if (!seen.has(to)) { from[to] = at; go(to); } path.pop(); if (path.length) steps.push({ at: path.at(-1)!, back: true, path: [...path], out: [...out], from: { ...from } }); };
  go(start); return steps;
}
export function route(from: Readonly<Record<string, string>>, start: string, end: string) { const out = [end]; while (out[0] !== start) { const before = from[out[0]]; if (!before) return undefined; out.unshift(before); } return out; }
export const along = (path: readonly string[] | undefined) => (from: string, to: string) => !!path?.some((one, i) => i > 0 && ((path[i - 1] === from && one === to) || (path[i - 1] === to && one === from)));

/** Everything that isn't waiting for anything goes in the line. Taking one out lets others in. */
export function ready(web: Web) {
  const waits = Object.fromEntries(Object.keys(web.at).map((id) => [id, web.ways.filter(([, to]) => to === id).length])); let line = Object.keys(web.at).filter((id) => !waits[id]); const out: string[] = [];
  const steps: { at?: string; freed: string[]; line: string[]; out: string[]; waits: Record<string, number> }[] = [{ freed: line, line, out: [], waits: { ...waits } }];
  while (line.length) { const [at, ...rest] = line, freed: string[] = []; for (const [from, to] of web.ways) if (from === at) { waits[to] -= 1; if (!waits[to]) freed.push(to); } line = [...rest, ...freed]; out.push(at); steps.push({ at, freed, line, out: [...out], waits: { ...waits } }); }
  return steps;
}
/** The nearest unfinished place is finished, and everything past it might get cheaper. */
export function settle(web: Web, start: string) {
  const far: Record<string, number> = Object.fromEntries(Object.keys(web.at).map((id) => [id, id === start ? 0 : Infinity])), done: string[] = [], from: Record<string, string> = {};
  const steps: { at?: string; better: { to: string; was: number; now: number }[]; far: Record<string, number>; done: string[]; from: Record<string, string> }[] = [{ better: [], far: { ...far }, done: [], from: {} }];
  for (;;) {
    const at = Object.keys(far).filter((id) => !done.includes(id) && far[id] < Infinity).reduce<string | undefined>((best, id) => (best === undefined || far[id] < far[best] ? id : best), undefined); if (at === undefined) return steps;
    done.push(at); const better: { to: string; was: number; now: number }[] = [];
    for (const { to, cost } of nextTo(web, at)) if (!done.includes(to) && far[at] + cost < far[to]) { better.push({ to, was: far[to], now: far[at] + cost }); far[to] = far[at] + cost; from[to] = at; }
    steps.push({ at, better, far: { ...far }, done: [...done], from: { ...from } });
  }
}

/** Who everybody points at. The top of each group points at itself. */
export type Groups = { up: Record<string, string>; size: Record<string, number> };
export const alone = (ids: readonly string[]): Groups => ({ up: Object.fromEntries(ids.map((id) => [id, id])), size: Object.fromEntries(ids.map((id) => [id, 1])) });
export const topOf = ({ up }: Groups, id: string): string => (up[id] === id ? id : topOf({ up, size: {} }, up[id]));
export const climb = ({ up }: Groups, id: string): string[] => (up[id] === id ? [id] : [id, ...climb({ up, size: {} }, up[id])]);
export function joined(groups: Groups, a: string, b: string): { groups: Groups; joined: boolean } {
  const x = topOf(groups, a), y = topOf(groups, b); if (x === y) return { groups, joined: false };
  const [big, small] = groups.size[x] >= groups.size[y] ? [x, y] : [y, x]; return { groups: { up: { ...groups.up, [small]: big }, size: { ...groups.size, [big]: groups.size[x] + groups.size[y] } }, joined: true };
}
export const flatter = (groups: Groups, id: string): Groups => { const path = climb(groups, id), top = path.at(-1)!; return { ...groups, up: { ...groups.up, ...Object.fromEntries(path.map((one) => [one, top])) } }; };
export const countGroups = ({ up }: Groups) => Object.entries(up).filter(([id, to]) => id === to).length;
/** Drawn as little trees side by side, so a group is something you can see. */
export function camps(groups: Groups, { mark, note, kept, deep = 3 }: { mark?: (id: string) => Mark | undefined; note?: (id: string) => string | undefined; kept?: NetFrame["kept"]; deep?: number } = {}): NetFrame {
  const ids = Object.keys(groups.up), under = (id: string) => ids.filter((one) => one !== id && groups.up[one] === id), wide = (id: string): number => Math.max(1, under(id).reduce((sum, one) => sum + wide(one), 0));
  const tops = ids.filter((id) => groups.up[id] === id), all = tops.reduce((sum, id) => sum + wide(id), 0), nodes: NetFrame["nodes"][number][] = [], links: NetLink[] = [];
  const put = (id: string, from: number, depth: number) => { const said = note?.(id); nodes.push({ id, text: id, x: ((from + wide(id) / 2) / all) * 100, y: 14 + (70 * depth) / (deep - 1), mark: mark?.(id) ?? "plain", ...(said !== undefined && { note: said }) }); let left = from; for (const one of under(id)) { links.push({ from: one, to: id }); put(one, left, depth + 1); left += wide(one); } };
  let left = 0; for (const id of tops) { put(id, left, 0); left += wide(id); }
  return { nodes: nodes.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)), links, ...(kept && { kept }) };
}

/** Land and water. Walks the map square by square, and floods each new island it runs into. */
export function islands(map: readonly string[]) {
  const seen = new Map<string, number>(), steps: { at: [number, number]; count: number; what: "water" | "new" | "seen"; seen: Map<string, number> }[] = []; let count = 0;
  const land = (r: number, c: number) => map[r]?.[c] === "#";
  map.forEach((row, r) => [...row].forEach((_, c) => {
    let what: "water" | "new" | "seen" = "water";
    if (land(r, c)) { if (seen.has(`${r},${c}`)) what = "seen"; else { what = "new"; count += 1; const todo: [number, number][] = [[r, c]]; seen.set(`${r},${c}`, count); while (todo.length) { const [y, x] = todo.pop()!; for (const [b, a] of [[y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]] as const) if (land(b, a) && !seen.has(`${b},${a}`)) { seen.set(`${b},${a}`, count); todo.push([b, a]); } } } }
    steps.push({ at: [r, c], count, what, seen: new Map(seen) });
  }));
  return steps;
}
export const sea = (map: readonly string[], look: (r: number, c: number, land: boolean) => Partial<Cell>, count?: Count): GridFrame => ({ rows: map.map((row, r) => ({ cells: [...row].map((one, c) => ({ text: "", ...look(r, c, one === "#") })) })), ...(count && { count }) });
