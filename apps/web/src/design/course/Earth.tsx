import { earthRadius, fan, layerAt, layers, shadowEnd, shadowStart, dragged, type EarthFrame, type EdgeKind, type Figure, type GroundFrame, type LayerId, type Ray } from "@brainbuilder/courseware/kit";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Stage } from "../../bench/stage";
import { useReducedMotion } from "../../bench/PartBench";
import type { EarthScene } from "./earth-scene";

type Kind<K extends Figure["kind"]> = { figure: Extract<Figure, { kind: K }>; frame: number };
const n = (value: number) => value.toLocaleString("en-GB");
const edgeNames: Record<EdgeKind, string> = { apart: "Pulling apart", together: "Pushing together", past: "Sliding past" };
/** What the drawing shows, for anyone who can't see it. */
function saying(label: string, { open, lit, depth, edges }: EarthFrame) {
  const what = depth !== undefined ? `The probe is ${n(depth)} km down, in the ${layerAt(depth).name.toLowerCase()}` : lit ? `The ${layers.find((layer) => layer.id === lit)!.name.toLowerCase()} is lit` : open ? `Cut open. From the outside in: ${layers.map((layer) => layer.name.toLowerCase()).join(", ")}` : edges === "all" ? "Lines show where plates meet" : edges ? `The edges that are ${edgeNames[edges].toLowerCase()} are lit` : "Whole";
  return `${label}. ${what}.`;
}

/** The Earth on the bench. It only runs while it's near the screen, and a flat drawing stands in when there's no 3D. */
export function Earth({ figure, frame }: Kind<"earth">) {
  const holder = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), tags = useRef<HTMLDivElement>(null);
  const scene = useRef<{ stage: Stage; earth: EarthScene } | null>(null);
  const [near, setNear] = useState(false), [status, setStatus] = useState<"flat" | "ready">("flat");
  const reducedMotion = useReducedMotion(), now = figure.frames[frame];
  const latest = useRef({ now, reducedMotion }); latest.current = { now, reducedMotion };

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !holder.current) return;
    const watch = new IntersectionObserver((entries) => setNear(entries[entries.length - 1].isIntersecting), { rootMargin: "300px 0px" });
    watch.observe(holder.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    let dropped = false;
    const element = canvas.current!, lost = (event: Event) => { event.preventDefault(); setStatus("flat"); };
    element.addEventListener("webglcontextlost", lost);
    void (async () => {
      try {
        const [{ Stage }, { buildEarth }] = await Promise.all([import("../../bench/stage"), import("./earth-scene")]);
        if (dropped) return;
        const stage = new Stage(element, { reducedMotion: latest.current.reducedMotion, yaw: 0, pitch: 0.12, distance: 15.4, target: [0, 3.4, 0], pitchRange: [-0.02, 0.9], ratio: 0.98 });
        const earth = buildEarth(stage);
        earth.show(latest.current.now, true);
        const move = stage.update;
        stage.update = (seconds) => {
          move(seconds);
          const marks = earth.marks();
          for (const tag of tags.current?.children ?? []) { const one = tag as HTMLElement, at = marks[one.dataset.mark as LayerId | "probe"]; one.hidden = !at; if (at) one.style.translate = `${at.x.toFixed(1)}px ${at.y.toFixed(1)}px`; }
        };
        scene.current = { stage, earth };
        if (import.meta.env.DEV || import.meta.env.MODE === "design") (window as unknown as { __earth?: Stage }).__earth = stage;
        setStatus("ready");
      } catch { if (!dropped) setStatus("flat"); }
    })();
    return () => { dropped = true; element.removeEventListener("webglcontextlost", lost); scene.current?.earth.dispose(); scene.current?.stage.dispose(); scene.current = null; setStatus("flat"); };
  }, [near]);
  useEffect(() => { scene.current?.earth.show(now); }, [now]);
  useEffect(() => { if (scene.current) scene.current.stage.reducedMotion = reducedMotion; }, [reducedMotion, status]);

  return <div className="ck-earth" ref={holder} role="group" aria-label={figure.label} data-status={status}>
    <p className="sr-only">{saying(figure.label, now)}</p>
    {/* A canvas can't be used again once its context has gone, so each visit gets a new one. */}
    {near && <canvas ref={canvas} key="earth" aria-hidden="true" />}
    {status === "flat" ? <FlatEarth now={now} /> : <div className="ck-earth-tags" ref={tags} aria-hidden="true">
      {layers.map((layer) => <span key={layer.id} data-mark={layer.id} data-lit={now.lit === layer.id || undefined} data-quiet={(now.lit && now.lit !== layer.id) || undefined} hidden><b>{layer.name}</b></span>)}
      <span data-mark="probe" data-lit hidden><b>{n(now.depth ?? 0)} km</b></span>
    </div>}
    {now.edges && <ul className="ck-earth-key" aria-hidden="true">{(Object.keys(edgeNames) as EdgeKind[]).filter((kind) => now.edges === kind).map((kind) => <li key={kind} data-edge={kind}><i />{edgeNames[kind]}</li>)}</ul>}
  </div>;
}

/** The same slice, drawn flat. It's what you see before the 3D arrives, and all you see without it. */
function FlatEarth({ now }: { now: EarthFrame }) {
  const r = (depth: number) => 150 * (1 - depth / earthRadius), at = now.depth ?? 0, open = now.open;
  return <svg className="ck-earth-flat" viewBox="0 0 320 320" aria-hidden="true">
    <circle cx="160" cy="160" r="150" fill={open ? "#A9EBCB" : "#5570FF"} />
    {open ? layers.slice(1).map((layer) => <circle key={layer.id} cx="160" cy="160" r={r(layer.id === "mantle" ? 70 : layer.from)} fill={{ mantle: "#FF5A36", outer: "#FFC800", inner: "#FFFFFF", crust: "" }[layer.id]} opacity={now.lit && now.lit !== layer.id ? 0.55 : 1} />)
      : <path d="M70 90q40-34 74-12t30 40-30 44-44-4-30-68zM190 150q50-20 72 12t-14 62-60 2 2-76zM110 214q30-8 40 18t-18 34-30-14 8-38z" fill="#A9EBCB" />}
    {open && now.depth === undefined && <g className="ck-earth-names">{([["Crust", 6], ["Mantle", 58], ["Outer core", 116], ["Inner core", 165]] as const).map(([name, y]) => <text key={name} x="160" y={y}>{name}</text>)}</g>}
    {now.depth !== undefined && <g stroke="#101538" strokeWidth="5" strokeLinecap="round"><path d={`M160 6V${160 - r(at)}`} /><circle cx="160" cy={160 - r(at)} r="8" fill="#101538" stroke="#fff" strokeWidth="4" /></g>}
  </svg>;
}

/* ---------- waves ---------- */
const centre = 200, wide = 168;
const spot = (angle: number, radius: number, turn = 1) => { const a = (angle * Math.PI) / 180, r = (radius / earthRadius) * wide; return [centre + turn * Math.sin(a) * r, centre - Math.cos(a) * r] as const; };
function route(ray: Ray, turn: 1 | -1, minutes = Infinity) {
  let d = "";
  for (let i = 0; i < ray.points.length; i += 1) {
    const [angle, radius, at] = ray.points[i];
    if (at > minutes) { const [a, r, before] = ray.points[i - 1], part = (minutes - before) / (at - before), [x, y] = spot(a + (angle - a) * part, r + (radius - r) * part, turn); return `${d}L${x.toFixed(1)} ${y.toFixed(1)}`; }
    const [x, y] = spot(angle, radius, turn);
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}
const arc = (from: number, to: number, turn: 1 | -1, out: number) => { const [ax, ay] = spot(from, earthRadius + out, turn), [bx, by] = spot(to, earthRadius + out, turn), r = ((earthRadius + out) / earthRadius) * wide; return `M${ax.toFixed(1)} ${ay.toFixed(1)}A${r} ${r} 0 0 ${turn === 1 ? 1 : 0} ${bx.toFixed(1)} ${by.toFixed(1)}`; };
const machines = Array.from({ length: 11 }, (_, i) => 15 + i * 15);

/** One earthquake at the top. Every path is worked out from how fast waves really go at each depth. */
export function Waves({ figure, frame }: Kind<"waves">) {
  const now = figure.frames[frame], inside = { core: now.core, inner: !now.plain };
  const kinds = now.waves.join("");
  const rays = useMemo(() => now.waves.flatMap((kind) => fan(kind, inside, 26).map((ray) => ({ kind, ray }))), [kinds, now.core, now.plain]);
  const core = now.core ?? earthRadius - layers[1].to, quiet = now.shadow ? [shadowStart(core), Math.max(shadowStart(core), shadowEnd(core))] as const : undefined;
  const heard = (angle: number) => rays.some(({ ray }) => !ray.stopped && Math.abs((ray.angle > 180 ? 360 - ray.angle : ray.angle) - angle) < 7.5 && ray.minutes <= (now.minutes ?? Infinity));
  const S = kinds.includes("s"), P = kinds.includes("p");
  return <div className="ck-waves" role="group" aria-label={figure.label}>
    <p className="sr-only">{figure.label}. {now.minutes ? `${now.minutes} minutes after it started.` : "The whole journey."} {quiet ? `Nothing comes straight through from ${Math.round(quiet[0])} to ${Math.round(quiet[1])} degrees round.` : S && !now.minutes ? `Nothing arrives beyond about ${Math.round(shadowStart(core))} degrees round.` : ""}</p>
    <svg viewBox="0 0 400 400" aria-hidden="true">
      <circle className="ck-waves-rock" cx={centre} cy={centre} r={wide} />
      <circle className="ck-waves-core" data-on={now.inside || undefined} cx={centre} cy={centre} r={(core / earthRadius) * wide} />
      {rays.map(({ kind, ray }, i) => ([1, -1] as const).map((turn) => <path key={`${i}${turn}`} className="ck-wave" data-wave={kind} data-stopped={ray.stopped || undefined} d={route(ray, turn, now.minutes)} />))}
      {S && !now.minutes && rays.filter(({ ray }) => ray.stopped).map(({ ray }, i) => ([1, -1] as const).map((turn) => { const [angle, radius] = ray.points[ray.points.length - 1], [x, y] = spot(angle, radius, turn); return <circle key={`${i}${turn}`} className="ck-wave-stop" cx={x} cy={y} r="4.5" />; }))}
      {quiet && ([1, -1] as const).map((turn) => <path key={turn} className="ck-waves-quiet" d={arc(quiet[0], quiet[1], turn, 520)} />)}
      {machines.map((angle) => ([1, -1] as const).map((turn) => { const [x, y] = spot(angle, earthRadius + 90, turn); return <circle key={`${angle}${turn}`} className="ck-waves-ear" data-heard={heard(angle) || undefined} cx={x} cy={y} r={heard(angle) ? 7.5 : 6} />; }))}
      <path className="ck-waves-quake" transform={`translate(${centre} ${centre - wide - 4})`} d="M0-21L6-7 21-9 11 2 17 16 2 10-9 20-9 5-22-1-8-7z" />
    </svg>
    <ul className="ck-waves-key" aria-hidden="true">
      {now.minutes !== undefined && <li><b>{now.minutes} min</b></li>}
      {P && <li data-wave="p"><i />P waves</li>}{S && <li data-wave="s"><i />S waves</li>}
      <li data-wave="ear"><i />Heard it</li>{quiet && <li data-wave="quiet"><i />Quiet</li>}
    </ul>
  </div>;
}

/* ---------- moving ground ---------- */
type Tag = { x: number; y: number; text: string; tone?: "hot" | "dark" };
type Drawn = { art: ReactNode; tags: readonly Tag[] };
const mix = (from: number, to: number, t: number) => from + (to - from) * Math.max(0, Math.min(1, t));
const after = (at: number, start: number, end = 1) => Math.max(0, Math.min(1, (at - start) / (end - start)));
const Arrow = ({ x, y, turn = 0, on = 1 }: { x: number; y: number; turn?: number; on?: number }) => <g transform={`translate(${x} ${y}) rotate(${turn})`} opacity={on}><path className="ck-ground-arrow" d="M-26 0H16M4-13L18 0 4 13" /></g>;
const moved = (x: number, y = 0): CSSProperties => ({ transform: `translate(${x}px, ${y}px)` });

const scenes: Record<Extract<Figure, { kind: "ground" }>["scene"], (frame: GroundFrame) => Drawn> = {
  ridge: ({ at }) => {
    const gap = at * 150, strips = 5;
    return { art: <>
      <rect className="g-sea" x="-400" y="58" width="1440" height="66" /><rect className="g-hot" x="-400" y="110" width="1440" height="250" />
      <path className="g-melt" d={`M320 118C${300 - at * 14} 190 ${282 - at * 20} 250 262 360H378C${358 + at * 20} 250 ${340 + at * 14} 190 320 118Z`} />
      {[-1, 1].map((side) => <g key={side} className="g-move" style={moved(side * gap)}>
        <rect className="g-plate" x={side < 0 ? -700 : 320} y="112" width="1020" height="62" />
        {Array.from({ length: strips }, (_, i) => <rect key={i} className="g-strip" data-odd={i % 2 || undefined} x={side < 0 ? 320 + (i * 150) / strips - 0.5 : 320 - ((i + 1) * 150) / strips - 0.5} y="112" width={150 / strips + 1} height="62" style={{ opacity: at * strips > i ? 1 : 0 }} />)}
      </g>)}
      <rect className="g-lava" x="311" y="106" width="18" height="70" rx="9" />
      <Arrow x={120} y={143} turn={180} on={at ? 1 : 0.35} /><Arrow x={520} y={143} on={at ? 1 : 0.35} />
    </>, tags: [{ x: 14, y: 17, text: "Sea" }, { x: 50, y: 81, text: "Hot rock rising", tone: "hot" }, ...(at > 0.2 ? [{ x: 50, y: 9, text: "New sea floor" }] : [])] };
  },
  trench: ({ at }) => {
    const slab = "M-440 143H236Q300 143 344 186L560 400", wet = after(at, 0.36, 0.7), fire = after(at, 0.72, 0.95);
    return { art: <>
      <rect className="g-hot" x="-400" y="126" width="1440" height="240" /><rect className="g-sea" x="-400" y="72" width="730" height="60" />
      <path className="g-land" d="M300 122Q322 92 352 92H1040V176H372Q330 160 300 122Z" />
      <path className="g-slab" d={slab} style={{ strokeDasharray: 100, strokeDashoffset: (1 - Math.min(1, at / 0.6)) * 21 }} pathLength={100} />
      {[[446, 226], [470, 214], [458, 196], [486, 236], [436, 204]].map(([x, y], i) => <circle key={i} className="g-drop" cx={x} cy={y} r="7" style={{ opacity: wet * (i / 5 < wet ? 1 : 0), ...moved(0, -wet * 12) }} />)}
      <path className="g-melt" d="M462 188C446 172 452 160 468 156 486 160 490 174 474 190Z" style={{ opacity: fire }} />
      <path className="g-pipe" d="M468 162V64" style={{ strokeDasharray: 100, strokeDashoffset: 100 - fire * 100 }} pathLength={100} />
      <path className="g-cone" d="M420 94L456 48H480L516 94Z" style={{ opacity: Math.min(1, fire * 1.6), transform: `scaleY(${0.3 + 0.7 * fire})`, transformOrigin: "468px 94px" }} /><path className="g-lava" d="M454 50Q468 38 482 50L488 60Q480 56 476 66 470 54 464 64 458 54 448 60Z" style={{ opacity: after(at, 0.85) }} />
      <Arrow x={96} y={143} /><Arrow x={410} y={252} turn={45} on={after(at, 0.2, 0.5)} />
    </>, tags: [{ x: 12, y: 21, text: "Sea" }, { x: 86, y: 38, text: "Land" }, ...(at > 0.2 ? [{ x: 44, y: 14, text: "Trench" }] : []), ...(at > 0.5 ? [{ x: 87, y: 62, text: "Water comes out" }] : [])] };
  },
  crash: ({ at }) => {
    const push = Math.min(1, at * 2) * 70, high = Math.max(0, at - 0.3) * 86;
    return { art: <>
      <rect className="g-hot" x="-400" y="180" width="1440" height="190" />
      <rect className="g-sea" x="240" y="118" width="160" height="64" />
      {[-1, 1].map((side) => { const edge = 320, x = (value: number) => 320 + side * value; return <g key={side} className="g-move" style={moved(side * (70 - push))}>
        <path className="g-land" data-side={side < 0 ? "a" : "b"} d={`M${x(740)} 104H${x(230)}C${x(200)} 104 ${x(190)} ${104 - high * 0.5} ${x(165)} ${104 - high * 0.45}S${x(125)} ${104 - high * 0.3} ${x(105)} ${104 - high * 0.7}S${x(50)} ${104 - high * 0.8} ${edge} ${104 - high * 1.4}V${196 + high * 0.9}Q${x(120)} ${196 + high * 0.9} ${x(220)} 196H${x(740)}Z`} />
        <path className="g-fold" style={{ opacity: Math.min(1, high / 30) }} d={`M${x(215)} 150C${x(190)} 150 ${x(180)} ${150 - high * 0.45} ${x(155)} ${150 - high * 0.35}S${x(115)} ${150 - high * 0.1} ${x(95)} ${150 - high * 0.55}S${x(45)} ${150 - high * 0.4} ${x(8)} ${150 - high * 0.9}`} />
      </g>; })}
      {at > 0.7 && <path className="g-snow" d={`M320 ${104 - high * 1.4 - 3}L343 ${104 - high * 1.4 + 22}Q334 ${104 - high * 1.4 + 16} 328 ${104 - high * 1.4 + 26} 320 ${104 - high * 1.4 + 14} 312 ${104 - high * 1.4 + 26} 306 ${104 - high * 1.4 + 16} 297 ${104 - high * 1.4 + 22}Z`} />}
      <Arrow x={70} y={150} /><Arrow x={570} y={150} turn={180} />
    </>, tags: [{ x: 12, y: 21, text: "India" }, { x: 88, y: 21, text: "Asia" }, ...(at > 0.7 ? [{ x: 66, y: 7, text: "Himalayas" }] : [])] };
  },
  slide: ({ pulled = 0, slipped = 0 }) => {
    // Seen from above. Metres are drawn 26 across, and the bend is worked out from the distance to the stuck part.
    const metre = 26, rows = Array.from({ length: 85 }, (_, i) => (i - 26) * 11.25);
    const x = (y: number) => { const away = (180 - y) / 6, side = away >= 0 ? 1 : -1; return 320 + metre * (dragged(away, pulled) + (side * slipped) / 2); };
    const fence = (from: number, to: number) => rows.filter((y) => y >= from && y <= to).map((y, i) => `${i ? "L" : "M"}${x(y).toFixed(1)} ${y}`).join("");
    return { art: <>
      <rect className="g-grass" x="-400" y="-500" width="1440" height="1400" /><rect className="g-grass" data-far x="-400" y="-500" width="1440" height="680" />
      <path className="g-crack" d="M-400 182L-180 177 60 176 130 184 210 177 290 183 360 177 440 184 520 176 590 183 760 178 1040 182" />
      <path className="g-was" d="M320 -400V760" />
      <path className="g-fence" d={`${fence(-300, 169)}${slipped ? "" : `L${x(180).toFixed(1)} 180`}`} /><path className="g-fence" d={`M${x(slipped ? 191.25 : 180).toFixed(1)} ${slipped ? 191.25 : 180}${fence(191.25, 660).replace("M", "L")}`} />
      {rows.filter((_, i) => i % 3 === 0).map((y) => <circle key={y} className="g-post" cx={x(y)} cy={y} r="8" />)}
      <Arrow x={540} y={62} /><Arrow x={100} y={300} turn={180} />
    </>, tags: [{ x: 14, y: 43, text: "The fault" }, ...(pulled ? [{ x: 80, y: 61, text: `Bent by ${pulled.toFixed(1)} m` }] : []), ...(slipped && !pulled ? [{ x: 80, y: 61, text: `Jumped ${slipped.toFixed(1)} m`, tone: "hot" as const }] : [])] };
  },
  turning: ({ at }) => {
    // One patch of rock, followed once round the right-hand loop.
    const lap = at * 4, [x, y] = lap <= 1 ? [mix(420, 338, lap), 292] : lap <= 2 ? [338, mix(292, 108, lap - 1)] : lap <= 3 ? [mix(338, 520, lap - 2), 108] : [mix(520, 530, lap - 3), mix(108, 292, lap - 3)];
    const loop = (side: 1 | -1) => `M${320 + side * 34} 270C${320 + side * 30} 220 ${320 + side * 30} 170 ${320 + side * 34} 130Q${320 + side * 40} 106 ${320 + side * 70} 106H${320 + side * 176}Q${320 + side * 210} 106 ${320 + side * 210} 134V264Q${320 + side * 210} 294 ${320 + side * 178} 294H${320 + side * 66}Q${320 + side * 36} 294 ${320 + side * 34} 270Z`;
    return { art: <>
      <rect className="g-hot" x="-400" y="80" width="1440" height="236" /><rect className="g-warm" x="270" y="80" width="100" height="236" /><rect className="g-cool" x="-400" y="80" width="540" height="236" /><rect className="g-cool" x="500" y="80" width="540" height="236" />
      <rect className="g-plate" x="-400" y="48" width="1440" height="34" /><rect className="g-metal" x="-400" y="314" width="1440" height="50" />
      <path className="g-loop" d={loop(1)} /><path className="g-loop" data-back d={loop(-1)} />
      <circle className="g-patch" r="17" style={moved(x, y)} />
    </>, tags: [{ x: 11, y: 18, text: "Cold sea floor", tone: "dark" }, { x: 13, y: 86, text: "Hot core", tone: "dark" }, { x: 90, y: 50, text: "Sinking" }, { x: 50, y: 50, text: "Rising", tone: "hot" }] };
  },
  hotspot: ({ at }) => {
    const step = 128, islands = [0, 1, 2, 3], along = at * 3, hot = 516;
    return { art: <>
      <rect className="g-sea" x="-400" y="86" width="1440" height="54" /><rect className="g-hot" x="-400" y="136" width="1440" height="230" />
      <path className="g-melt" d={`M${hot - 20} 186Q${hot - 30} 260 ${hot - 46} 366H${hot + 46}Q${hot + 30} 260 ${hot + 20} 186Q${hot} 168 ${hot - 20} 186Z`} />
      <rect className="g-plate" x="-400" y="138" width="1440" height="46" />
      <g className="g-move" style={moved(-along * step)}>{Array.from({ length: 12 }, (_, i) => <path key={i} className="g-tick" d={`M${i * 90 + 40} 152V170`} />)}
        {islands.map((i) => { const age = along - i, there = age > -0.05, tall = there ? Math.max(0.26, 1 - age * 0.25) : 0, live = age < 0.4; return <g key={i} style={{ transform: `translate(${hot + i * step}px, 140px) scale(${there ? 1 : 0.6}, ${tall})`, opacity: there ? 1 : 0 }} className="g-island"><path className="g-cone" d="M-52 0L-17-86H17L52 0Z" /><path className="g-green" d="M-52 0Q-40-20-24-10T4-14 30-8 52 0Z" />{live && <path className="g-lava" d="M-18-85Q0-98 18-85L25-68Q14-76 8-62 0-78-8-64-15-74-25-68Z" />}</g>; })}
      </g>
      <path className="g-pipe" d={`M${hot} 190V78`} />
      <Arrow x={110} y={161} turn={180} />
    </>, tags: [{ x: 81, y: 80, text: "Hot spot, staying put", tone: "hot" }, { x: 34, y: 55, text: "The plate moves this way" }, ...(at > 0.9 ? [{ x: 21, y: 13, text: "Oldest" }, { x: 77, y: 2, text: "Newest" }] : [])] };
  },
};
/** A slice of ground, moved along by the frame. It shows what happens, not how big anything is. */
export function Ground({ figure, frame }: Kind<"ground">) {
  const now = figure.frames[frame], { art, tags } = scenes[figure.scene](now);
  return <div className="ck-ground" role="group" aria-label={figure.label} data-scene={figure.scene}><p className="sr-only">{figure.label}. {tags.map((tag) => tag.text).join(". ")}.</p>
    <svg viewBox="0 0 640 360" aria-hidden="true">{art}</svg>
    {tags.map((tag) => <span key={tag.text.replace(/[\d.]+/, "")} aria-hidden="true" data-tone={tag.tone} data-edge={tag.x < 22 ? "start" : tag.x > 78 ? "end" : undefined} style={{ left: `${tag.x}%`, top: `${tag.y}%` }}>{tag.text}</span>)}
  </div>;
}
