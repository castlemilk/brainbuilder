import { nextCard, type FeedProfile, type TrayResult } from "@brainbuilder/learning-model";
import type { Taste } from "@brainbuilder/courseware/kit";
import { ArrowRight, Check } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { RouteLink } from "../components/RouteLink";
import { ActionLink, Button } from "../design/components";
import { BlockView, CourseProvider, termMap } from "../design/course";
import { StepTube } from "../design/workshop/Machines";
import type { Navigate } from "../lib/navigation";
import { lessOf, likeSubject, type TrayContent } from "./sources";
import { TrayPicture } from "./TrayPicture";
import { useTray } from "./store";
import type { useFeedProfile } from "../discovery/ForYouPreferences";
import "./tray.css";

/** For you: five things, one at a time, and then it's finished. */
export function TrayPage({ feed, onNavigate }: { feed: ReturnType<typeof useFeedProfile>; onNavigate: Navigate }) {
  const { profile, save: saveProfile } = feed, { tray, content, finish, refill } = useTray(feed);
  const [at, setAt] = useState<number>(), [said, setSaid] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const next = nextCard(tray), showing = at ?? next;
  const pick = showing < 0 ? undefined : tray.cards[showing], card = pick && content.get(pick.id);
  const result = pick && tray.done[pick.id];
  // A card stays up after it's answered, because what comes after the answer is the point of it.
  function move(from = showing) {
    const after = tray.cards.findIndex((one, i) => i !== from && !(one.id in tray.done));
    setAt(after < 0 ? -1 : after);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }
  function done(id: string, how: TrayResult) { setAt(showing); finish(id, how); }
  function leave(id: string) { finish(id, "skipped"); move(); }
  if (!pick || !card) return <TrayDone tray={tray.cards.map(({ id }) => ({ card: content.get(id), result: tray.done[id] }))} heading={heading} said={said} onNavigate={onNavigate}
    onAgain={() => { setSaid(""); refill(); setAt(undefined); requestAnimationFrame(() => heading.current?.focus({ preventScroll: true })); }} />;
  const played = result === "right" || result === "tried";
  const left = tray.cards.filter((one, i) => i !== showing && !(one.id in tray.done)).length;
  return <section className="tray" aria-label="Today’s five">
    <div className="tray-top bb-on-surface"><StepTube steps={tray.cards.length} current={showing} label="Card" /><p>{pick.why}</p></div>
    <article key={pick.id} className="tray-card">
      <div className="tray-picture" aria-hidden="true"><TrayPicture picture={card.picture} size={300} /></div>
      <div className="tray-play">
        <h2 ref={heading} tabIndex={-1}>{card.title}</h2>
        <CourseProvider value={{ terms: termMap(card.terms ?? []), onNavigate, onAnswer: (_, right) => done(card.id, right ? "right" : "tried") }}>
          {card.block && <BlockView block={card.block} />}
        </CourseProvider>
        {card.go && <div className="tray-go"><p>{card.go.text}</p><ActionLink href={card.go.href} onNavigate={onNavigate} onClick={() => finish(card.id, "opened")}>{card.go.label}</ActionLink></div>}
        {card.taste && <TastePair taste={card.taste} profile={profile} onPick={(subject) => { saveProfile((one) => likeSubject(one, subject)); setSaid(`More ${subject.toLowerCase()} from tomorrow.`); done(card.id, "opened"); }} />}
        <div className="tray-keys">
          {played || (card.taste && result) ? <><Button onClick={() => { setSaid(""); move(); }}>{left ? "Next card" : "That’s all five"}<ArrowRight size={20} aria-hidden="true" /></Button>{card.more && <RouteLink to={card.more.href} onNavigate={onNavigate} className="tray-more">{card.more.label}</RouteLink>}</>
            : <><button type="button" className="ck-link-key" onClick={() => { setSaid(""); leave(card.id); }}>{card.kind === "carry" || card.kind === "retune" ? "Not today" : "Skip this one"}</button>
              {card.subject && !card.taste && (card.kind === "hook" || card.kind === "quick") && <button type="button" className="ck-link-key" onClick={() => { const subject = card.subject!; saveProfile((one) => lessOf(one, subject)); setSaid(`Less ${subject.toLowerCase()} from now on. You can change that in Interests.`); leave(card.id); }}>Less like this</button>}</>}
        </div>
        <p className="tray-said" role="status">{said}</p>
      </div>
    </article>
  </section>;
}

function TastePair({ taste, profile, onPick }: { taste: Taste; profile: FeedProfile; onPick: (subject: string) => void }) {
  const [picked, setPicked] = useState<string>();
  return <div className="tray-taste" role="group" aria-label="Which would you rather know?">{taste.options.map((option) => <button key={option.question} type="button" aria-pressed={picked === option.question} disabled={picked !== undefined} data-known={profile.interests.includes(`subject:${option.subject}`) || undefined} onClick={() => { setPicked(option.question); onPick(option.subject); }}>{option.question}{picked === option.question && <Check size={22} aria-hidden="true" />}</button>)}</div>;
}

const told: Record<TrayResult, string> = { right: "Got it", tried: "Now you know", opened: "Done", skipped: "Skipped" };
function TrayDone({ tray, heading, said, onAgain, onNavigate }: { tray: { card?: TrayContent; result?: TrayResult }[]; heading: React.RefObject<HTMLHeadingElement | null>; said: string; onAgain: () => void; onNavigate: Navigate }) {
  const played = tray.filter((one) => one.card && one.result && one.result !== "skipped"), sure = played.filter((one) => one.result === "right").length;
  const title = useMemo(() => (!tray.length ? "The tray’s empty" : played.length ? "That’s your five" : "Nothing took your fancy"), [tray.length, played.length]);
  return <section className="tray tray-over" aria-label="Today’s five">
    <h2 ref={heading} tabIndex={-1}>{title}</h2>
    <p>{!tray.length ? "There’s nothing left to put on it today." : !played.length ? "Tell us what you’d rather have, or fill it again." : sure === played.length && sure > 1 ? "And you got every one. There’ll be five more tomorrow." : "There’ll be five more tomorrow."}</p>
    {played.length > 0 && <ul>{played.map(({ card, result }) => card && <li key={card.id}><TrayPicture picture={card.picture} size={76} /><span><strong>{card.title}</strong><small>{told[result!]}</small></span>{card.more && <RouteLink to={card.more.href} onNavigate={onNavigate} aria-label={`${card.more.label}: ${card.title}`}>{card.more.label}</RouteLink>}</li>)}</ul>}
    <div className="tray-keys"><ActionLink href="/" onNavigate={onNavigate}>Back to the bench</ActionLink><Button variant="secondary" onClick={onAgain}>Fill it again</Button><RouteLink to="/feed?view=more" onNavigate={onNavigate} className="tray-more">Keep browsing</RouteLink></div>
    <p className="tray-said" role="status">{said}</p>
  </section>;
}
