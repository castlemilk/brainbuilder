import { aboutYou, nextAbout, stories, storiesReady, storyParts, storyPoints, type AboutYou, type Story, type StoryId, type StoryPart, type Whole } from "@brainbuilder/courseware/kit";
import { useEffect, useRef, useState } from "react";
import { RouteLink } from "../components/RouteLink";
import { Button } from "../design/components";
import { Rich } from "../design/course";
import { ArrowRight, Check } from "../design/icons/glyphs";
import type { Navigate } from "../lib/navigation";
import { countToday } from "../workshop/store";
import { Sheet } from "./Sheet";
import { changeInterviews, getInterviews, interviewsHref, useInterviews } from "./store";

/** Your own stories on one side, and a question to try them on. */
export function AboutYouPage({ onNavigate }: { onNavigate: Navigate }) {
  const state = useInterviews(), [asking, setAsking] = useState<AboutYou>(), page = useRef<HTMLElement>(null), ready = storiesReady(state.stories).length, begun = useRef(false);
  useEffect(() => { document.title = "Questions about you — Brainbuilder"; }, []);
  useEffect(() => { if (!begun.current) { begun.current = true; return; } page.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true }); window.scrollTo?.({ top: 0 }); }, [asking]);
  const told = (id: string) => { changeInterviews((kept) => ({ ...kept, told: { ...kept.told, [id]: Date.now() } })); countToday(); };
  return <Sheet ref={page} back={{ href: interviewsHref, label: "Back to the interview course" }} steps={2} current={asking ? 1 : 0} label="Part" onNavigate={onNavigate}>
    {asking ? <SayIt key={asking.id} one={asking} kept={state.stories} next="Ask me another" onDone={() => { told(asking.id); setAsking(nextAbout(getInterviews().told, asking.id)); }} onStop={() => setAsking(undefined)} onTold={() => told(asking.id)} />
      : <div className="iv-ask"><div><h1 tabIndex={-1}>Questions about you</h1><p>Five true stories will answer nearly anything they ask. Write a few words for each, so you can find them when you’re nervous. They stay on this device.</p></div>
          <div className="ck-keys"><Button onClick={() => setAsking(nextAbout(state.told))}>{Object.keys(state.told ?? {}).length ? "Ask me another" : "Ask me one"}<ArrowRight size={20} aria-hidden="true" /></Button><RouteLink className="iv-aside-link" to={`${interviewsHref}/lessons/tell-it-as-a-story`} onNavigate={onNavigate}>How to tell one</RouteLink></div>
          <section aria-labelledby="iv-stories"><h2 id="iv-stories">Your stories</h2><p role="status">{ready ? `${ready} of ${stories.length} written.` : "Start with whichever comes to mind first."}</p>
            <div className="iv-stories">{stories.map((one) => <StoryCard key={one.id} id={one.id} name={one.name} about={one.about} story={state.stories?.[one.id]} />)}</div></section></div>}
  </Sheet>;
}
function StoryCard({ id, name, about, story }: { id: StoryId; name: string; about: string; story?: Story }) {
  const [words, setWords] = useState<Story>(story ?? {}), [saved, setSaved] = useState(true), done = !!story?.did?.trim();
  const keep = (part: StoryPart, text: string) => { const next = { ...words, [part]: text }; setWords(next); setSaved(changeInterviews((kept) => ({ ...kept, stories: { ...kept.stories, [id]: { ...kept.stories?.[id], [part]: text } } })) !== false); };
  return <details className="iv-story" data-done={done || undefined}><summary><i aria-hidden="true">{done && <Check size={18} strokeWidth={3.5} />}</i><span><strong>{name}</strong><span>{about}</span></span></summary>
    <div>{storyParts.map(([part, ask, how]) => <label key={part}><strong>{ask}</strong><small>{how}</small><textarea rows={part === "did" ? 5 : 2} maxLength={2000} value={words[part] ?? ""} onChange={(event) => keep(part, event.target.value)} /></label>)}{!saved && <p role="alert">This device isn’t letting us keep it, so take a copy.</p>}</div></details>;
}

/** Say one out loud, then look at how it went. */
export function SayIt({ one, kept = {}, next, onDone, onStop, onTold }: { one: AboutYou; kept?: Whole["stories"]; next: string; onDone: () => void; onStop?: () => void; onTold?: () => void }) {
  const [saidIt, setSaidIt] = useState(false), [ticked, setTicked] = useState<number[]>([]), [look, setLook] = useState<StoryId>(), mine = one.fits.filter((id) => kept?.[id]?.did?.trim()), looking = look && kept?.[look];
  return <div className="iv-ask"><h1 tabIndex={-1}>“{one.ask}”</h1>
    <section className="ck-task"><h3>Say it out loud. Two minutes at most.</h3>
      {one.fits.length === 0 ? <p>This one doesn’t want a story, only a straight answer.</p>
        : mine.length ? <><p>Which of yours would do?</p><div className="iv-picks" role="group" aria-label="Your stories">{mine.map((id) => <button key={id} type="button" aria-pressed={look === id} onClick={() => setLook(look === id ? undefined : id)}>{stories.find((story) => story.id === id)!.name}</button>)}</div>{looking && <dl className="iv-notes">{storyParts.map(([part, ask]) => looking[part]?.trim() && <div key={part}><dt>{ask}</dt><dd>{looking[part]}</dd></div>)}</dl>}</>
        : <p>{stories.find((story) => story.id === one.fits[0])!.name} would do. Think of a real one.</p>}
      {!saidIt && <div className="ck-keys"><Button onClick={() => setSaidIt(true)}>I’ve said it</Button></div>}</section>
    {saidIt && <section className="ck-task"><h3>How was that?</h3>
      {one.fits.length > 0 && <fieldset className="iv-ticks"><legend>Which of these did you do?</legend>{storyPoints.map((point, i) => <label key={point}><input type="checkbox" checked={ticked.includes(i)} onChange={() => setTicked((all) => (all.includes(i) ? all.filter((at) => at !== i) : [...all, i]))} /><span>{point}</span></label>)}</fieldset>}
      <p><strong>What they want to know.</strong> <Rich>{one.really}</Rich></p><p><strong>Careful.</strong> <Rich>{one.careful}</Rich></p>
      <div className="ck-ours"><strong>Here’s somebody else’s</strong><p><Rich>{one.ours}</Rich></p></div>
      <div className="ck-keys"><Button onClick={onDone}>{next}<ArrowRight size={20} aria-hidden="true" /></Button>{onStop && <Button variant="secondary" onClick={() => { onTold?.(); onStop(); }}>That’s enough for now</Button>}</div></section>}
  </div>;
}
export const aboutCount = aboutYou.length;
