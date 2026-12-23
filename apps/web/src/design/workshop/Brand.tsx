import { logo, foundation } from "@brainbuilder/design-system";
import "./brand.css";

type Ink = "colour" | "reversed" | "current";
const inks: Record<Ink, { peg: string; ring: string; ball: string }> = {
  // On a dark page the blue peg would sink, so the token turns it white.
  colour: { peg: "var(--bb-logo-peg)", ring: foundation.bench.flow, ball: foundation.bench.go },
  reversed: { peg: foundation.bench.onField, ring: foundation.bench.flow, ball: foundation.bench.go },
  current: { peg: "currentColor", ring: "currentColor", ball: "currentColor" },
};

function Pieces({ ink }: { ink: Ink }) {
  const colours = inks[ink];
  const { peg, ring, ball } = logo;
  return <>
    <rect className="bb-mark-peg" x={peg.x} y={peg.y} width={peg.width} height={peg.height} rx={peg.radius} fill={colours.peg} />
    <path className="bb-mark-ring" d={ring.path} fill={colours.ring} fillRule="evenodd" stroke={colours.ring} strokeWidth={ring.join} strokeLinejoin="round" />
    <circle className="bb-mark-ball" cx={ball.cx} cy={ball.cy} r={ball.r} fill={colours.ball} />
  </>;
}

/** The mark on its own. Pass a title only when nothing beside it says Brainbuilder. */
export function BrandMark({ ink = "colour", size = 40, title }: { ink?: Ink; size?: number; title?: string }) {
  return <svg className="bb-mark" viewBox="0 0 96 96" width={size} height={size} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}><Pieces ink={ink} /></svg>;
}

/** Mark and name together, drawn from outlines so no font has to load first. */
export function BrandLockup({ ink = "colour", height = 32 }: { ink?: Ink; height?: number }) {
  const scale = 0.86;
  const width = Math.ceil(112 + logo.wordmark.width * scale + 4);
  const word = ink === "colour" ? "var(--bb-ink)" : ink === "reversed" ? foundation.bench.onField : "currentColor";
  return <svg className="bb-mark" viewBox={`0 0 ${width} 96`} height={height} width={(width * height) / 96} role="img" aria-label="Brainbuilder">
    <Pieces ink={ink === "colour" ? "colour" : ink} />
    <path transform={`translate(112 ${83 - logo.wordmark.baseline * scale}) scale(${scale})`} fill={word} d={logo.wordmark.path} />
  </svg>;
}

/** The mark puts itself together while something loads. Still under reduced motion. */
export function MarkLoader({ label = "Loading", ink = "colour", size = 72 }: { label?: string; ink?: Ink; size?: number }) {
  return <div className="bb-mark-loader" role="status"><svg viewBox="0 -14 96 110" width={size} height={size * 1.15} aria-hidden="true"><Pieces ink={ink} /></svg><span>{label}</span></div>;
}
