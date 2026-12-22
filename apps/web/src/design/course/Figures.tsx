import { plain, type Figure, type Mark } from "@brainbuilder/courseware/kit";
import { Check, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CoursePicture } from "./Picture";
import { Rich } from "./Rich";
import { Tip } from "./Tip";

type Kind<K extends Figure["kind"]> = { figure: Extract<Figure, { kind: K }>; frame: number };
const said: Record<Mark, string> = { plain: "", now: "looking here", keep: "kept", gone: "ruled out", good: "yes", bad: "no" };

/** Real pixels, so lines stay thin and words stay readable at any width. */
function useSize(fallback: [number, number]) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    if (!ref.current || typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(([entry]) => { const { width, height } = entry.contentRect; if (width && height) setSize([width, height]); });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return [ref, size] as const;
}

/** One drawing at one of its frames. The drawing is described in words for anyone who can't see it. */
export function FigureView({ figure, frame = 0, bare = false }: { figure: Figure; frame?: number; bare?: boolean }) {
  const at = Math.max(0, Math.min(frame, figure.frames.length - 1));
  const drawing = draw(figure, at);
  const flat = ["compare", "table"].includes(figure.kind);
  if (bare || figure.kind === "pair") return <div className="ck-figure" data-kind={figure.kind}>{drawing}</div>;
  return <div className="ck-figure" data-kind={figure.kind} data-on={flat ? "page" : figure.kind === "code" ? "night" : "bench"}>{drawing}</div>;
}
function draw(figure: Figure, frame: number): ReactNode {
  switch (figure.kind) {
    case "cells": return <Cells figure={figure} frame={frame} />;
    case "chart": return <Chart figure={figure} frame={frame} />;
    case "flow": return <Flow figure={figure} frame={frame} />;
    case "picture": return <Spots figure={figure} frame={frame} />;
    case "compare": return <Compare figure={figure} frame={frame} />;
    case "bars": return <Bars figure={figure} frame={frame} />;
    case "code": return <Code figure={figure} frame={frame} />;
    case "timeline": return <Timeline figure={figure} frame={frame} />;
    case "table": return <Table figure={figure} frame={frame} />;
    case "pair": return <div className="ck-pair">{figure.figures.map((one, i) => <FigureView key={i} figure={one} frame={frame} />)}</div>;
  }
}

function Cells({ figure, frame }: Kind<"cells">) {
  const now = figure.frames[frame];
  const pointers = figure.frames.some((one) => one.pointers), under = figure.frames.some((one) => one.cells.some((cell) => cell.under !== undefined));
  return <>
    {now.count && <p className="ck-count"><strong key={String(now.count.value)}>{now.count.value}</strong> {now.count.label}</p>}
    <ol className="ck-cells" aria-label={figure.label} data-many={now.cells.length > 10 || undefined} style={{ "--cells": now.cells.length } as CSSProperties}>
      {now.cells.map((cell, i) => {
        const labels = now.pointers?.filter((one) => one.at === i).map((one) => one.label) ?? [];
        return <li key={i} data-mark={cell.mark ?? "plain"}>
          {under && <small>{cell.under}</small>}
          <span className="ck-cell"><b>{cell.text}</b>{cell.mark === "good" && <Check size={13} strokeWidth={4} aria-hidden="true" />}{cell.mark === "bad" && <X size={13} strokeWidth={4} aria-hidden="true" />}</span>
          {cell.mark && said[cell.mark] && <span className="sr-only">, {said[cell.mark]}</span>}
          {pointers && <span className="ck-pointers">{labels.map((label) => <i key={label}>{label}</i>)}</span>}
        </li>;
      })}
    </ol>
  </>;
}

function Bars({ figure, frame }: Kind<"bars">) {
  const { bars } = figure.frames[frame];
  const max = figure.max ?? Math.max(...bars.map((bar) => bar.value));
  return <dl className="ck-bars" aria-label={figure.label}>{bars.map((bar) => <div key={bar.label} data-mark={bar.mark ?? "plain"}>
    <dt>{bar.label}</dt><dd><i aria-hidden="true"><i style={{ width: `${Math.max(1.5, Math.min(100, (bar.value / max) * 100))}%` }} /></i><b>{bar.shown ?? bar.value.toLocaleString()}</b></dd>
  </div>)}</dl>;
}

const round = (value: number) => (Math.abs(value) >= 100 ? Math.round(value) : Math.round(value * 10) / 10).toLocaleString();
function valueAt(points: readonly (readonly [number, number])[], x: number) {
  const next = points.findIndex(([px]) => px >= x);
  if (next <= 0) return points[next < 0 ? points.length - 1 : 0][1];
  const [ax, ay] = points[next - 1], [bx, by] = points[next];
  return ay + ((x - ax) / (bx - ax)) * (by - ay);
}
function Chart({ figure, frame }: Kind<"chart">) {
  const [ref, [width, height]] = useSize([600, 300]);
  const { show, at } = figure.frames[frame];
  const left = 40, right = 14, top = 14, bottom = 28;
  const x = (value: number) => left + (value / figure.x.max) * (width - left - right), y = (value: number) => height - bottom - (value / figure.y.max) * (height - top - bottom);
  const lines = figure.lines.filter((line) => show.includes(line.id));
  const tone = (id: string) => figure.lines.findIndex((line) => line.id === id) % 3;
  return <figure className="ck-chart">
    <ul className="ck-key">{lines.map((line) => <li key={line.id} data-tone={tone(line.id)}><i aria-hidden="true" />{line.label}{at !== undefined && <b>{round(valueAt(line.points, at))}</b>}</li>)}</ul>
    <div ref={ref} className="ck-plot"><svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={`${figure.label}. ${figure.y.label} against ${figure.x.label.toLowerCase()}.${at === undefined ? "" : ` At ${round(at)}: ${lines.map((line) => `${line.label.toLowerCase()} ${round(valueAt(line.points, at))}`).join(", ")}.`}`}>
      {[0, 0.5, 1].map((part) => <g key={part}><path className="ck-rule" d={`M${left} ${y(figure.y.max * part)}H${width - right}`} /><text x={left - 9} y={y(figure.y.max * part) + 5} textAnchor="end">{round(figure.y.max * part)}</text><text x={x(figure.x.max * part)} y={height - 6} textAnchor={part === 0 ? "start" : part === 1 ? "end" : "middle"}>{round(figure.x.max * part)}</text></g>)}
      {at !== undefined && <path className="ck-at" d={`M${x(at)} ${top}V${height - bottom}`} />}
      {lines.map((line) => <path key={line.id} className="ck-line" data-tone={tone(line.id)} d={line.points.map(([px, py], i) => `${i ? "L" : "M"}${x(px).toFixed(1)} ${y(py).toFixed(1)}`).join("")} />)}
      {at !== undefined && lines.map((line) => <circle key={line.id} className="ck-dot" data-tone={tone(line.id)} cx={x(at)} cy={y(valueAt(line.points, at))} r="8" />)}
    </svg></div>
    <p className="ck-axes"><span>Up: {figure.y.label.toLowerCase()}</span><span>Across: {figure.x.label.toLowerCase()}</span></p>
  </figure>;
}

function Flow({ figure, frame }: Kind<"flow">) {
  const [ref, [width, height]] = useSize([640, 400]);
  const { lit } = figure.frames[frame];
  const node = Object.fromEntries(figure.nodes.map((one) => [one.id, one]));
  return <div ref={ref} className="ck-flow" role="group" aria-label={figure.label}>
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">{figure.links.map((link) => {
      const from = node[link.from], to = node[link.to];
      const ax = (from.x / 100) * width, ay = (from.y / 100) * height, bx = (to.x / 100) * width, by = (to.y / 100) * height;
      const on = lit.includes(link.from) && lit.includes(link.to);
      const mx = (ax + bx) / 2, my = (ay + by) / 2, turn = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
      return <g key={link.from + link.to} data-on={on || undefined}><path d={`M${ax} ${ay}L${bx} ${by}`} /><path className="ck-arrow" d="M-7 -8L6 0L-7 8" transform={`translate(${mx} ${my}) rotate(${turn})`} /></g>;
    })}</svg>
    {figure.links.map((link) => link.label && <span key={link.from + link.to} className="ck-link" data-on={(lit.includes(link.from) && lit.includes(link.to)) || undefined} style={{ left: `${(node[link.from].x + node[link.to].x) / 2}%`, top: `${(node[link.from].y + node[link.to].y) / 2}%` }}>{link.label}</span>)}
    {figure.nodes.map((one) => <div key={one.id} className="ck-node" data-lit={lit.includes(one.id) || undefined} data-picture={one.picture ? true : undefined} style={{ left: `${one.x}%`, top: `${one.y}%` }}>{one.picture && <CoursePicture picture={one.picture} size={120} />}<strong>{one.label}</strong>{one.detail && <small>{one.detail}</small>}{lit.includes(one.id) && <span className="sr-only">, lit</span>}</div>)}
  </div>;
}

function Spots({ figure, frame }: Kind<"picture">) {
  const lit = figure.frames[frame].spots;
  const all = figure.frames.length === 1;
  return <div className="ck-spots" role="group" aria-label={figure.label}><CoursePicture picture={figure.picture} size={520} />
    {figure.spots.map((spot, i) => <Tip key={spot.id} className="ck-spot" style={{ left: `${spot.x}%`, top: `${spot.y}%`, "--turn": i } as CSSProperties} label={spot.label} title={spot.label} text={<Rich flat>{spot.body}</Rich>}><span data-lit={(!all && lit.includes(spot.id)) || undefined} data-quiet={(!all && !lit.includes(spot.id)) || undefined}><i />{!all && lit.includes(spot.id) && <b>{spot.label}</b>}</span></Tip>)}
  </div>;
}

function Compare({ figure, frame }: Kind<"compare">) {
  const { points } = figure.frames[frame];
  return <div className="ck-compare" role="group" aria-label={figure.label}>{figure.sides.map((side) => <section key={side.title}>
    {side.picture && <CoursePicture picture={side.picture} size={220} />}<h4>{side.title}</h4><ul>{side.points.slice(0, points).map((point, i) => <li key={i}><Rich>{point}</Rich></li>)}</ul>
  </section>)}</div>;
}

const token = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(function|return|while|for|if|else|let|const|of|in|new|def|and|or|not|None|True|False|import|from|class|elif)\b|(\b\d+(?:\.\d+)?\b)/gm;
function coloured(line: string) {
  const out: ReactNode[] = [];
  let from = 0;
  for (const match of line.matchAll(token)) {
    if (match.index > from) out.push(line.slice(from, match.index));
    out.push(<span key={match.index} data-token={match[1] ? "note" : match[2] ? "text" : match[3] ? "word" : "number"}>{match[0]}</span>);
    from = match.index + match[0].length;
  }
  return [...out, line.slice(from)];
}
function Code({ figure, frame }: Kind<"code">) {
  const { lines } = figure.frames[frame];
  return <pre className="ck-code" aria-label={figure.label} tabIndex={0}><code>{figure.code.split("\n").map((line, i) => <span key={i} className="ck-code-line" data-lit={lines.includes(i + 1) || undefined}><i aria-hidden="true">{i + 1}</i><span>{coloured(line)}{"\n"}</span></span>)}</code></pre>;
}

function Timeline({ figure, frame }: Kind<"timeline">) {
  const walking = figure.frames.length > 1, { at } = figure.frames[frame];
  return <ol className="ck-timeline" aria-label={figure.label}>{figure.events.map((event, i) => <li key={event.when} data-place={!walking ? "all" : i < at ? "done" : i === at ? "now" : "ahead"}><time>{event.when}</time><div><strong>{event.title}</strong><p><Rich>{event.body}</Rich></p></div></li>)}</ol>;
}

function Table({ figure, frame }: Kind<"table">) {
  const { row } = figure.frames[frame];
  return <table className="ck-table"><caption className="sr-only">{figure.label}</caption><thead><tr>{figure.head.map((head, i) => <th key={i} scope="col">{head || <span className="sr-only">What to compare</span>}</th>)}</tr></thead>
    <tbody>{figure.rows.map((cells, i) => <tr key={i} data-lit={row === i || undefined}>{cells.map((cell, j) => (j ? <td key={j} data-label={figure.head[j]}><Rich>{cell}</Rich></td> : <th key={j} scope="row"><Rich>{cell}</Rich></th>))}</tr>)}</tbody></table>;
}
export const figureLabel = (figure: Figure) => plain(figure.label);
