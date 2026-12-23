/**
 * The inside of the Earth, as numbers. Every drawing in "Inside the Earth" is worked out from these, so a picture, a
 * dial and a sentence can't disagree.
 *
 * Speeds and pressures are the Preliminary Reference Earth Model (Dziewonski and Anderson, 1981), with the ocean and
 * crust left off for tracing waves. Temperatures are rounded and join up published estimates. Nobody has measured them.
 */
export type LayerId = "crust" | "mantle" | "outer" | "inner";
export type Layer = { id: LayerId; name: string; from: number; to: number; is: string };
export const earthRadius = 6371;
export const layers: readonly Layer[] = [
  { id: "crust", name: "Crust", from: 0, to: 30, is: "cool, brittle rock" },
  { id: "mantle", name: "Mantle", from: 30, to: 2891, is: "hot, solid rock that creeps" },
  { id: "outer", name: "Outer core", from: 2891, to: 5150, is: "liquid iron and nickel" },
  { id: "inner", name: "Inner core", from: 5150, to: 6371, is: "solid iron and nickel" },
];
export const layerAt = (depth: number) => layers.find((layer) => depth < layer.to) ?? layers[3];

/** Depth in km, then P speed, S speed (km a second) and pressure (GPa). A depth that turns up twice is a boundary. */
const prem: readonly (readonly [number, number, number, number])[] = [
  [0, 8.11, 4.49, 0], [24.4, 8.11, 4.49, 0.6], [80, 8.08, 4.47, 2.5], [220, 7.99, 4.42, 7.1], [220, 8.56, 4.64, 7.1], [400, 8.91, 4.77, 13.4], [400, 9.13, 4.93, 13.4], [500, 9.65, 5.22, 17.1], [600, 10.16, 5.52, 21], [670, 10.27, 5.57, 23.8], [670, 10.75, 5.95, 23.8], [771, 11.07, 6.24, 28.3],
  [971, 11.42, 6.38, 37.3], [1171, 11.73, 6.5, 46.5], [1371, 12.02, 6.62, 55.9], [1571, 12.29, 6.73, 65.5], [1771, 12.54, 6.83, 75.4], [1971, 12.78, 6.92, 85.5], [2171, 13.02, 7.01, 95.8], [2371, 13.25, 7.1, 106.4], [2571, 13.48, 7.19, 117.4], [2741, 13.68, 7.27, 127], [2891, 13.72, 7.26, 135.8],
  [2891, 8.06, 0, 135.8], [3071, 8.36, 0, 154.8], [3271, 8.66, 0, 175.5], [3471, 8.93, 0, 195.8], [3671, 9.17, 0, 215.4], [3871, 9.38, 0, 234.2], [4071, 9.58, 0, 252.2], [4271, 9.75, 0, 269.1], [4471, 9.91, 0, 284.9], [4671, 10.06, 0, 299.5], [4871, 10.19, 0, 312.7], [5071, 10.31, 0, 324.7], [5149.5, 10.36, 0, 329],
  [5149.5, 11.03, 3.5, 329], [5371, 11.11, 3.56, 340.4], [5671, 11.19, 3.61, 352.3], [5971, 11.24, 3.65, 360.2], [6371, 11.26, 3.67, 364],
];
/** Rounded guide temperatures in °C. The top ones are the deepest hole ever drilled and the base of a plate. */
const heat: readonly (readonly [number, number])[] = [[0, 15], [12.26, 180], [100, 1250], [670, 1600], [2600, 2900], [2891, 3700], [2990, 4400], [5150, 5200], [6371, 5400]];
function between(table: readonly (readonly number[])[], depth: number, column: number) {
  const next = table.findIndex((row) => row[0] >= depth);
  if (next <= 0) return table[next < 0 ? table.length - 1 : 0][column];
  const a = table[next - 1], b = table[next];
  return b[0] === a[0] ? b[column] : a[column] + ((depth - a[0]) / (b[0] - a[0])) * (b[column] - a[column]);
}
export const pressureAt = (depth: number) => between(prem, depth, 3);
export const temperatureAt = (depth: number) => between(heat, depth, 1);
/** One gigapascal is about 9,870 times the air pressing on you now. */
export const airs = (gigapascals: number) => gigapascals * 9869;

/**
 * When dry mantle rock starts to melt, in °C (Hirschmann, 2000). It holds down to about 300 km. Being squeezed keeps rock
 * solid, so the melting point climbs with depth.
 */
export const meltsAt = (depth: number) => { const p = pressureAt(depth); return 1120.7 + 132.9 * p - 5.1 * p * p; };

/* ---------- Waves through the Earth ---------- */
export type WaveKind = "p" | "s";
/** `angle` is how far round the Earth it comes up, in degrees. `reach` is the deepest layer it went through. */
export type Ray = { points: readonly (readonly [number, number, number])[]; angle: number; minutes: number; reach: "mantle" | "outer" | "inner"; stopped: boolean };
export type Inside = { /** Radius of the core in km. */ core?: number; /** Leave the inner core out, as people did until 1936. */ inner?: boolean };
const coreTop = 2891, innerTop = 5149.5;
/** Speed at a radius. A core of another size has the real core's speeds stretched to fit, and the mantle carries on down to it. */
function speed(radius: number, kind: WaveKind, core: number, inner: boolean) {
  const column = kind === "p" ? 1 : 2;
  if (radius > core) { const depth = earthRadius - radius; return depth < coreTop ? between(prem, Math.min(depth, coreTop - 0.01), column) : kind === "p" ? 13.72 : 7.26; }
  const depth = earthRadius - (radius / core) * (earthRadius - coreTop);
  if (kind === "s") return 0;
  return !inner && depth > innerTop ? 10.36 : depth <= coreTop ? 8.06 : between(prem, depth + 0.001, column);
}
/** Where to look at the speed: every 40 km, and just either side of every boundary, so nothing is stepped over. */
const shellsFor = (core: number) => [...new Set([...Array.from({ length: 159 }, (_, i) => earthRadius - i * 40), earthRadius - 220, earthRadius - 400, earthRadius - 670, core, core * (1221.5 / 3480), 20, 5, 1, 0.1])].sort((a, b) => b - a);
/** Follows one wave down and back up, bending it at every shell the way light bends going into water. */
export function trace(slowness: number, kind: WaveKind, { core = earthRadius - coreTop, inner = true }: Inside = {}): Ray {
  const down: [number, number, number][] = [[0, earthRadius, 0]], shells = shellsFor(core);
  let angle = 0, seconds = 0, reach: Ray["reach"] = "mantle", stopped = false;
  for (let i = 0; i < shells.length - 1; i += 1) {
    const top = shells[i], bottom = shells[i + 1];
    if (kind === "s" && top <= core) { stopped = true; break; }
    // Inside a shell the speed is a power of the radius, which has an exact answer. It stays steady where a wave turns.
    const u = top / speed(top - 0.01, kind, core, inner), v = bottom / speed(bottom + 0.01, kind, core, inner);
    if (u <= slowness) break;
    if (top <= core) reach = inner && top <= core * (1221.5 / 3480) + 0.01 ? "inner" : "outer";
    const bend = Math.log(top / bottom) / Math.log(u / v), turns = v <= slowness;
    const step = bend * (Math.acos(slowness / u) - (turns ? 0 : Math.acos(slowness / v)));
    angle += step;
    seconds += bend * (Math.sqrt(u * u - slowness * slowness) - (turns ? 0 : Math.sqrt(v * v - slowness * slowness)));
    down.push([(angle * 180) / Math.PI, turns ? top * (slowness / u) ** bend : bottom, seconds / 60]);
    if (turns) break;
  }
  const [turn, , half] = down[down.length - 1];
  return { points: stopped ? down : [...down, ...down.slice(0, -1).reverse().map(([a, r, m]) => [2 * turn - a, r, 2 * half - m] as const)], angle: stopped ? turn : 2 * turn, minutes: stopped ? half : 2 * half, reach, stopped };
}
const known = new Map<string, readonly Ray[]>();
/** A fan of waves from one earthquake, spread evenly by the angle they set off at. */
export function fan(kind: WaveKind, inside: Inside = {}, count = 22): readonly Ray[] {
  const key = `${kind}${inside.core ?? ""}${inside.inner ?? ""}${count}`;
  const seen = known.get(key);
  if (seen) return seen;
  const top = earthRadius / (kind === "p" ? 8.11 : 4.49);
  const rays = Array.from({ length: count }, (_, i) => trace(top * Math.sin(((3 + (i / (count - 1)) * 76) * Math.PI) / 180), kind, inside));
  if (known.size > 60) known.clear();
  known.set(key, rays);
  return rays;
}
/** Where the straight-through waves stop: the last one to slip past a core this big, in degrees round from the earthquake. */
export function shadowStart(core = earthRadius - coreTop): number {
  const bottom = core / speed(core + 1, "p", core, false);
  return trace(bottom * 1.0005, "p", { core, inner: false }).angle;
}
/** Where waves that did go through the core come up again, at the nearest. */
export function shadowEnd(core = earthRadius - coreTop): number {
  const edge = core / speed(core + 1, "p", core, false);
  return Math.min(...Array.from({ length: 60 }, (_, i) => trace(edge * (0.995 - i * 0.012), "p", { core, inner: false })).filter((ray) => ray.reach === "outer").map((ray) => (ray.angle > 180 ? 360 - ray.angle : ray.angle)));
}
export const kmRound = (degrees: number) => (degrees / 360) * 2 * Math.PI * earthRadius;

/* ---------- Things that move slowly ---------- */
/** Centimetres a year for so many years, in km. */
export const drift = (centimetres: number, years: number) => (centimetres * years) / 100_000;
/** How much more energy one earthquake lets go than another. Two whole steps are a thousand times. */
export const energyRatio = (bigger: number, smaller: number) => 10 ** (1.5 * (bigger - smaller));
/**
 * How far the ground has been dragged beside a stuck fault. It's stuck at the fault and moves freely well away from it.
 * `pulled` is what the two sides should have moved past each other since the last slip, in metres.
 */
export const dragged = (kilometres: number, pulled: number, stuckTo = 12) => (pulled / Math.PI) * Math.atan(kilometres / stuckTo);
