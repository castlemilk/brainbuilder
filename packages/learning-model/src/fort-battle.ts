// Distances are world units. A tick is a twentieth of a second of game time.
export const fortFactors = [2, 3, 5, 7] as const;
export type FortFactor = typeof fortFactors[number];
export function validFortValue(value: number): boolean {
  return Number.isInteger(value) && value >= 2 && value <= 99 && fortFactors.some(factor => value % factor === 0);
}

export const fortWaves = [
  { name: "First landing", values: [4, 9, 6, 8, 15, 12], gap: 36, speed: 2.3, hp: 2,
    hint: "Tower 2 catches even numbers. Build a 3 near a bend for 9 and 15." },
  { name: "Fives arrive", values: [10, 15, 25, 18, 20, 5, 9, 35], gap: 29, speed: 2.55, hp: 3,
    hint: "25 and 5 share a factor. A tower 5 where the road curves has more time to hit both." },
  { name: "Lucky seven", values: [7, 14, 21, 28, 35, 49, 15, 9, 22], gap: 24, speed: 2.85, hp: 4,
    hint: "Several towers can catch 14. Only 7 can catch 49. Tap 49 with 7 selected for extra damage." },
  { name: "Double trouble", values: [6, 10, 18, 20, 21, 25, 33, 14, 35, 27, 16], gap: 21, speed: 3.05, hp: 5,
    hint: "Tower 2 reaches many targets but misses 21 and 25. Upgrade towers that cover the gaps." },
  { name: "The slime king", values: [9, 35, 8, 20, 7, 25, 14, 15, 16, 21, 27, 105], gap: 22, speed: 3.1, hp: 6,
    hint: "The king carries 105. Towers 3, 5 and 7 all divide it evenly. Upgrade them and cast as it approaches." },
];
export const fortPrice = 60, fortUpgrade = 50, spellTicks = 25;

type Point = { x: number; z: number };
export type FortMap = {
  id: string;
  name: string;
  sites: Point[];
  path: (Point & { distance: number })[];
  gateDistance: number;
};

// Sample a Catmull-Rom spline once so both the mesh and combat use the same road.
function makeMap(id: string, name: string, sites: Point[], bends: [number, number][]): FortMap {
  const knots = [[-9, 2], ...bends, [7.85, -2]];
  const points: (Point & { distance: number })[] = [];
  let distance = 0;
  for (let i = 0; i < knots.length - 1; i++) {
    for (let j = 0; j < 16; j++) {
      const t = j / 16;
      const axis = (k: number) => {
        const a = knots[Math.max(0, i - 1)][k], b = knots[i][k], c = knots[i + 1][k];
        const d = knots[Math.min(knots.length - 1, i + 2)][k];
        return b + .5 * t * (c - a + t * (2*a - 5*b + 4*c - d + t * (3*(b - c) + d - a)));
      };
      const x = axis(0), z = axis(1), prev = points.at(-1);
      if (prev) distance += Math.hypot(x - prev.x, z - prev.z);
      points.push({ x, z, distance });
    }
  }
  const [x, z] = knots.at(-1)!, prev = points.at(-1)!;
  points.push({ x, z, distance: distance + Math.hypot(x - prev.x, z - prev.z) });
  return { id, name, sites, path: points, gateDistance: points.at(-1)!.distance - 1.15 };
}

export const fortMaps = [
  makeMap("tidemark", "Tidemark Isle", [
    { x: -6.55, z: -.4 }, { x: -2.48, z: -1.03 }, { x: -2.6, z: 2.56 },
    { x: 1.98, z: -2.86 }, { x: 1.88, z: .63 }, { x: 6.02, z: .72 },
  ], [
    [-7.25, 2.58], [-5.34, 1.75], [-4.65, -1.72], [-3.28, -3.26], [-1.18, -3.42], [.1, -1.86],
    [-.47, 1.17], [.78, 3.19], [2.94, 3.1], [3.9, 1.06], [3.84, -1.03], [4.97, -2.65],
  ]),
  // Two deep bends put both coasts within reach of the central pair of towers.
  makeMap("foxglove", "Foxglove Bay", [
    { x: -6.24, z: 2.04 }, { x: -2.85, z: -1.4 }, { x: -3.9, z: 3.4 },
    { x: .1, z: 1.46 }, { x: 2.42, z: -1.58 }, { x: 5.6, z: -.15 },
  ], [
    [-7, .3], [-4.9, -.25], [-3, 1.27], [-1.6, 3.35], [.58, 3.6], [2, 2],
    [1.5, 0], [.1, -1.4], [-.3, -2.8], [1.1, -3.72], [3.7, -3.5], [5.6, -2.4],
  ]),
  // Each switchback gives a tower between lanes a second pass at a target.
  makeMap("narrows", "Tern Narrows", [
    { x: -6, z: 1 }, { x: -2.3, z: 1.7 }, { x: -1.6, z: -1.9 },
    { x: 1.18, z: 1.72 }, { x: 1.5, z: -1.9 }, { x: 6.08, z: .42 },
  ], [
    [-6.7, 3.4], [-2.6, 3.55], [2.3, 3.3], [4.5, 2.6], [4.35, 1], [2.5, .2],
    [-1, .1], [-3.4, -.6], [-3.85, -2.2], [-2.3, -3.65], [1, -3.75], [4.15, -2.92],
  ]),
];
export const { sites: fortSites, path: fortPath, gateDistance } = fortMaps[0];

export function fortPoint(distance: number, { path } = fortMaps[0]): Point {
  let lo = 0, hi = path.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >>> 1;
    if (distance < path[mid].distance) hi = mid;
    else lo = mid;
  }
  const a = path[lo], b = path[hi];
  const f = Math.max(0, Math.min(1, (distance - a.distance) / (b.distance - a.distance)));
  return { x: a.x + f * (b.x - a.x), z: a.z + f * (b.z - a.z) };
}

export type FortTower = { site: number; factor: FortFactor; level: 1 | 2; ready: number };
export type FortSlime = { id: number; value: number; hp: number; max: number; distance: number; boss: boolean };
type FortEvent = { type: "hit" | "pop" | "leak"; tick: number; site: number; target: FortSlime; factor?: FortFactor };
type Stock = { gold: number; lives: number; towers: FortTower[]; cleared: number };
type Setup = { map: FortMap; waves: typeof fortWaves; custom: boolean };
export type Battle = Stock & Setup & {
  phase: "build" | "run" | "paused" | "clear" | "lost" | "won";
  wave: number; tick: number; spawned: number; slimes: FortSlime[]; events: FortEvent[];
  selected: FortFactor; inspected: number | null; spellReady: number; message: string;
  checkpoint: Stock; misses: number[]; attempts: number; hinted: boolean;
};
export type FortCommand =
  | { type: "configure"; map: number; values?: number[] }
  | { type: "choose"; factor: FortFactor }
  | { type: "pad"; site: number }
  | { type: "spell"; id: number }
  | { type: "practice"; index: number }
  | { type: "start" | "upgrade" | "sell" | "pause" | "resume" | "step" | "next" | "retry" | "new" | "hint" | "close" };

function prepare({ map, waves, custom }: Setup, stock: Stock = {
  gold: 120, lives: 5, towers: [{ site: 0, factor: 2, level: 1, ready: 0 }], cleared: 0,
}): Battle {
  return { ...stock, map, waves, custom, checkpoint: stock, phase: "build", wave: 0, tick: 0, spawned: 0, slimes: [], events: [],
    selected: 3, inspected: null, spellReady: 0, message: "", misses: [], attempts: 0, hinted: false };
}

export function createBattle(): Battle {
  return prepare({ map: fortMaps[0], waves: fortWaves, custom: false });
}
export const towerRange = (tower: FortTower) => tower.level === 1 ? 3.15 : 4.15;
export const refund = (tower: FortTower, building: boolean) =>
  Math.floor((fortPrice + (tower.level - 1) * fortUpgrade) * (building ? 1 : .75));

function finish(state: Battle): Battle {
  if (state.lives <= 0) return { ...state, phase: "lost", lives: 0, inspected: null };
  if (!state.slimes.length && state.spawned === state.waves[state.wave].values.length) {
    return { ...state, phase: state.wave === state.waves.length - 1 ? "won" : "clear", inspected: null };
  }
  return state;
}

// Mutate only the new tick's private arrays. A defeated target is immediately
// unavailable to other towers during the same tick.
function hit(s: Battle, enemy: FortSlime, damage: number, site: number, factor: FortFactor) {
  const target = { ...enemy, hp: Math.max(0, enemy.hp - damage) };
  s.events.push({ type: target.hp ? "hit" : "pop", site, target, factor, tick: s.tick });
  if (target.hp) {
    s.slimes[s.slimes.indexOf(enemy)] = target;
  } else {
    s.slimes.splice(s.slimes.indexOf(enemy), 1);
    s.gold += enemy.boss ? 30 : 5;
    s.cleared++;
  }
}

export function advanceBattle(state: Battle): Battle {
  if (state.phase !== "run") return state;
  const wave = state.waves[state.wave];
  const s: Battle = { ...state, tick: state.tick + 1, slimes: [],
    events: state.events.filter(e => state.tick - e.tick < 15) };
  for (const enemy of state.slimes) {
    const distance = enemy.distance + wave.speed * (enemy.boss ? .65 : 1) / 20;
    if (distance < s.map.gateDistance) s.slimes.push({ ...enemy, distance });
    else {
      s.lives -= enemy.boss ? 5 : 1;
      s.misses = [...s.misses, enemy.value];
      s.events.push({ type: "leak", tick: s.tick, site: -1, target: enemy });
    }
  }
  if (s.lives <= 0) return finish(s);
  if (s.spawned < wave.values.length && s.tick >= s.spawned * wave.gap + 1) {
    const id = s.spawned++, value = wave.values[id], boss = !s.custom && value === 105;
    const hp = boss ? 52 : wave.hp;
    s.slimes.push({ id, value, hp, max: hp, distance: 0, boss });
  }
  s.towers = state.towers.map(tower => {
    if (tower.ready > s.tick) return tower;
    const site = s.map.sites[tower.site];
    const enemy = s.slimes.find(slime => {
      if (slime.value % tower.factor) return false;
      const p = fortPoint(slime.distance, s.map);
      return Math.hypot(site.x - p.x, site.z - p.z) <= towerRange(tower);
    });
    if (!enemy) return tower;
    hit(s, enemy, tower.level, tower.site, tower.factor);
    return { ...tower, ready: s.tick + (tower.level === 1 ? 16 : 11) };
  });
  return finish(s);
}

export function commandBattle(s: Battle, action: FortCommand): Battle {
  if (action.type === "configure") {
    if (!Number.isInteger(action.map) || !fortMaps[action.map]) return s;
    const map = fortMaps[action.map];
    if (action.values === undefined) return prepare({ map, waves: fortWaves, custom: false });
    if (!Array.isArray(action.values) || action.values.length < 1 || action.values.length > 12) return s;
    const values = [...action.values];
    if (!values.every(validFortValue)) return s;
    const first = values[0], factor = fortFactors.find(n => first % n === 0)!;
    const hint = `${factor} × ${first / factor} = ${first}. Tower ${factor} can stop the first slime. Check which others it covers.`;
    return prepare({ map, waves: [{ ...fortWaves[0], name: "Your wave", values, hint }], custom: true });
  }
  if (action.type === "new") return prepare(s);
  if (action.type === "retry" && s.phase !== "build") {
    return { ...prepare(s, s.checkpoint), wave: s.wave,
      attempts: s.attempts + 1, hinted: s.hinted, selected: s.selected };
  }
  if (action.type === "next" && s.phase === "clear") {
    const stock = { gold: s.gold + 30, lives: s.lives, cleared: s.cleared,
      towers: s.towers.map(t => ({ ...t, ready: 0 })) };
    return { ...prepare(s, stock), wave: s.wave + 1, selected: s.selected,
      hinted: s.hinted, attempts: s.attempts };
  }
  if (s.phase === "won" || s.phase === "lost" || s.phase === "clear") return s;
  const tower = s.towers.find(t => t.site === s.inspected);
  const building = s.phase === "build";
  switch (action.type) {
    case "start":
      return building && s.towers.length ? { ...s, phase: "run", inspected: null, message: "" } : s;
    case "pause": return s.phase === "run" ? { ...s, phase: "paused" } : s;
    case "resume": return s.phase === "paused" ? { ...s, phase: "run" } : s;
    case "step": {
      if (s.phase !== "paused") return s;
      let next: Battle = { ...s, phase: "run" };
      for (let i = 0; i < 10; i++) next = advanceBattle(next);
      return next.phase === "run" ? { ...next, phase: "paused" } : next;
    }
    case "hint": return { ...s, hinted: true, message: s.waves[s.wave].hint, inspected: null };
    case "close": return { ...s, inspected: null, message: "" };
    case "choose":
      return fortFactors.includes(action.factor) ? { ...s, selected: action.factor, inspected: null, message: "" } : s;
    case "pad": {
      if (!Number.isInteger(action.site) || !s.map.sites[action.site]) return s;
      const existing = s.towers.find(t => t.site === action.site);
      if (existing) return { ...s, inspected: s.inspected === action.site ? null : action.site, message: "" };
      if (s.gold < fortPrice) return { ...s, inspected: null, message: "Earn gold by stopping slimes or sell a tower." };
      return { ...s, inspected: action.site, gold: s.gold - fortPrice, message: "",
        towers: [...s.towers, { site: action.site, factor: s.selected, level: 1, ready: s.tick }] };
    }
    case "upgrade":
      if (!tower || tower.level !== 1 || s.gold < fortUpgrade) return s;
      return { ...s, gold: s.gold - fortUpgrade, message: "",
        towers: s.towers.map(t => t === tower ? { ...t, level: 2 } : t) };
    case "sell":
      if (!tower) return s;
      return { ...s, towers: s.towers.filter(t => t !== tower), inspected: null, message: "",
        gold: s.gold + refund(tower, building) };
    case "practice": {
      if (!building || !Number.isInteger(action.index)) return s;
      const n = s.waves[s.wave].values[action.index];
      if (n === undefined) return s;
      const f = s.selected;
      const message = n % f ? `${n} ÷ ${f} leaves ${n % f} over. Try another crystal.`
        : `${f} × ${n / f} = ${n}. A ${f} tower can stop this slime.`;
      return { ...s, inspected: null, message };
    }
    case "spell": {
      const enemy = s.slimes.find(e => e.id === action.id);
      if (!enemy || s.tick < s.spellReady) return s;
      if (enemy.value % s.selected) {
        return { ...s, inspected: null, message: `${enemy.value} isn’t a multiple of ${s.selected}. Try another crystal.` };
      }
      const next = { ...s, slimes: [...s.slimes], events: [...s.events], inspected: null,
        message: `${s.selected} × ${enemy.value / s.selected} = ${enemy.value}`, spellReady: s.tick + spellTicks };
      hit(next, enemy, 3, -1, s.selected);
      return finish(next);
    }
    default: return s;
  }
}
