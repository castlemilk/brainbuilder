import { useId } from "react";
import "./brand.css";

export type Mood = "curious" | "pleased" | "puzzled" | "resting";
const says: Record<Mood, string> = { curious: "The apprentice, looking", pleased: "The apprentice, pleased", puzzled: "The apprentice, puzzled", resting: "The apprentice, resting" };

/** The learner's apprentice. It asks and reacts; it never scores anyone. `look` runs from -1 to 1 each way. */
export function Apprentice({ mood = "curious", look = [0, 0], size = 160, casing = "#FFFFFF", decorative = false }: { mood?: Mood; look?: readonly [number, number]; size?: number; casing?: string; decorative?: boolean }) {
  const id = useId();
  const [x, y] = mood === "pleased" ? [0, -0.3] : look;
  const lid = mood === "resting" ? 0 : mood === "puzzled" ? -30 : -62;
  return <svg className="bb-apprentice" data-mood={mood} viewBox="0 0 200 206" width={size} height={size * 1.03} role={decorative ? undefined : "img"} aria-label={decorative ? undefined : says[mood]} aria-hidden={decorative || undefined}>
    <defs><clipPath id={`${id}eye`}><circle cx="100" cy="118" r="34" /></clipPath><clipPath id={`${id}dome`}><path d="M50 60a50 50 0 0 1 100 0z" /></clipPath></defs>
    <rect x="66" y="172" width="68" height="28" rx="10" fill="#FF4B2E" />
    <rect x="58" y="188" width="84" height="16" rx="8" fill="#FF4B2E" />
    <rect x="8" y="98" width="22" height="42" rx="10" fill="#FFC800" /><rect x="170" y="98" width="22" height="42" rx="10" fill="#FFC800" />
    <path d="M50 60a50 50 0 0 1 100 0z" fill="#DDE3FF" />
    <g clipPath={`url(#${id}dome)`}><g className="bb-apprentice-marbles" style={{ transformOrigin: "100px 60px" }}>
      <circle cx="70" cy="50" r="12" fill="#FF4B2E" /><circle cx="95" cy="49" r="13" fill="#FFC800" /><circle cx="121" cy="50" r="12" fill="#2340FF" /><circle cx="83" cy="29" r="11" fill="#FFFFFF" /><circle cx="108" cy="27" r="11.500" fill="#FF4B2E" /><circle cx="137" cy="46" r="8" fill="#FFFFFF" />
    </g></g>
    <path d="M60 47a42 42 0 0 1 24-28" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".85" />
    <rect x="22" y="62" width="156" height="116" rx="36" fill={casing} stroke="#101538" strokeOpacity=".12" strokeWidth="2" />
    <rect x="40" y="54" width="120" height="17" rx="8.500" fill="#FFC800" />
    <circle cx="100" cy="118" r="46" fill="#FF4B2E" /><circle cx="100" cy="118" r="35" fill="#101538" />
    <g className={mood === "resting" ? undefined : "bb-apprentice-blink"}><g clipPath={`url(#${id}eye)`}>
      <g className="bb-apprentice-eye" style={{ transform: `translate(${x * 11}px, ${y * 11}px)` }}>
        <circle cx="100" cy="118" r={mood === "pleased" ? 27 : 24} fill="#8FA2FF" /><circle cx="100" cy="118" r={mood === "pleased" ? 15 : 12} fill="#101538" /><circle cx="108" cy="109" r="6" fill="#fff" />
      </g>
      <g className="bb-apprentice-lid" style={{ transform: `translateY(${lid}px) rotate(${mood === "puzzled" ? -9 : 0}deg)`, transformOrigin: "100px 118px" }}><rect x="60" y="76" width="80" height="50" fill="#FF4B2E" /></g>
      {mood === "resting" && <path d="M80 127h40" stroke="#101538" strokeWidth="4" strokeLinecap="round" />}
    </g></g>
  </svg>;
}
