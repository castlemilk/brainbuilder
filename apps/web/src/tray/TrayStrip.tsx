import { trayLeft } from "@brainbuilder/learning-model";
import { ArrowRight, Check } from "lucide-react";
import { RouteLink } from "../components/RouteLink";
import type { Navigate } from "../lib/navigation";
import { TrayPicture } from "./TrayPicture";
import { useTray } from "./store";
import { useFeedProfile } from "../discovery/ForYouPreferences";
import "./tray.css";

/** The tray as it sits on the bench: what's on it, what's been played, and one way in. */
export function TrayStrip({ onNavigate }: { onNavigate: Navigate }) {
  const { tray, content } = useTray(useFeedProfile());
  const left = trayLeft(tray), begun = left < tray.cards.length;
  if (!tray.cards.length) return null;
  return <RouteLink to="/feed" onNavigate={onNavigate} className="tray-strip" data-done={left === 0 || undefined}>
    <span className="tray-strip-words"><strong>Today’s five</strong><span>{left === 0 ? "All done. Five more tomorrow." : begun ? `${left} left` : "Small things to play, about a minute each."}</span></span>
    <span className="tray-strip-cards" aria-hidden="true">{tray.cards.map(({ id }) => { const card = content.get(id); return <span key={id} data-done={id in tray.done || undefined}>{card && <TrayPicture picture={card.picture} size={84} />}{id in tray.done && <i><Check size={16} strokeWidth={3.5} /></i>}</span>; })}</span>
    <ArrowRight size={24} aria-hidden="true" />
  </RouteLink>;
}
