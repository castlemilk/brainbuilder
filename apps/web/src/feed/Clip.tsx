import type { FeedProfile } from "@brainbuilder/learning-model";
import { gameArt } from "../games/art";
import { ArrowRight, Check, Ellipsis, Heart, Pause, Play, RotateCcw } from "../design/icons/glyphs";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "../bench/PartBench";
import { RouteLink } from "../components/RouteLink";
import { ActionLink, Button } from "../design/components";
import { BlockView, CourseProvider, FigureView, Rich, termMap, words } from "../design/course";
import { feedLessonPath } from "../discovery/lesson-origin";
import type { Navigate } from "../lib/navigation";
import { MachineClip } from "./MachineClip";
import { PostPicture } from "./PostPicture";
import { forgetSubject, lessOf, likeSubject, tastesFrom, type PostContent, type PostView } from "./sources";

type Of<S extends PostView["show"]> = Extract<PostView, { show: S }>;
export type PostActions = {
  profile: FeedProfile;
  saveProfile: (edit: (profile: FeedProfile) => FeedProfile) => void;
  onAnswer?: (id: string, right: boolean) => void;
  onGames?: (show: boolean) => void;
  onNavigate: Navigate;
};
const casings = ["butter", "sky", "mint", "rose"] as const;
/** The colour of the whole screen. It goes by what sort of thing this is, and casing colours take turns so two in a row never match. */
function groundFor({ kind, view }: PostContent, at: number) {
  if (view.show === "game" || view.show === "taste") return "none";
  if (view.show === "machine") return "bench";
  if (view.show === "block" && (view.block.kind === "walk" || view.block.kind === "figure" || view.block.kind === "model")) return "bench";
  if (kind === "word") return "flow";
  if (kind === "keep" || kind === "retune" || kind === "carry") return "casing";
  return casings[at % 4];
}

/** One screen of the feed. It says or does its thing right here, and the link underneath goes to the whole lesson. */
export function Clip({ post, why, at, now, actions }: { post: PostContent; why: string; at: number; now: boolean; actions: PostActions }) {
  const heading = useId(), { view, more } = post, { onNavigate, onAnswer } = actions;
  const surroundings = useMemo(() => ({ terms: termMap(post.terms ?? []), onNavigate, onAnswer: (id: string, right: boolean) => onAnswer?.(id, right) }), [post, onNavigate, onAnswer]);
  const title = <h2 id={heading}>{post.title}</h2>, returning = post.kind === "keep" || post.kind === "retune" || post.kind === "carry";
  return <article className="clip" data-kind={post.kind} data-show={view.show === "block" ? view.block.kind : view.show} data-knobs={view.show === "block" && view.block.kind === "model" ? view.block.knobs.length : undefined} data-ground={groundFor(post, at)} data-now={now || undefined} aria-labelledby={heading} tabIndex={-1}>
    <CourseProvider value={surroundings}><div className="clip-body">
      {view.show === "block" ? view.block.kind === "walk" ? <Playing title={title} now={now} steps={[...(view.lead ? [{ text: view.lead }] : []), ...view.block.steps]} figure={(step) => <FigureView figure={(view.block as { figure: Parameters<typeof FigureView>[0]["figure"] }).figure} frame={Math.max(0, step - (view.lead ? 1 : 0))} />} />
        : view.block.kind === "figure" ? <><FigureView figure={view.block.figure} /><div className="clip-words">{title}<p><Rich>{view.lead ?? view.block.caption}</Rich></p></div></>
          : view.block.kind === "trap" ? <Myth block={view.block} heading={heading} />
            : view.block.kind === "depth" ? <Deeper block={view.block} title={title} />
              : <div className="clip-model">{title}<BlockView block={view.block} /></div>
        : view.show === "steps" ? <Playing title={title} now={now} steps={[{ text: view.lead }, ...view.steps.map((one) => ({ title: one.title, text: one.body })), { title: "So the answer is", text: view.answer }]} />
          : view.show === "idea" ? <Idea view={view} title={title} />
            : view.show === "word" ? <div className="clip-words"><h2 id={heading} style={{ "--letters": Math.max(...post.title.split(/[\s-]/).map((part) => part.length)) } as CSSProperties}>{post.title}</h2><p className="clip-means"><Rich>{view.means}</Rich></p>{view.more && <p><Rich>{view.more}</Rich></p>}</div>
              : view.show === "wonder" ? <><PostPicture picture={view.picture} size={300} /><div className="clip-words">{title}<BlockView block={view.block} /></div></>
                : view.show === "machine" ? <MachineClip {...view} title={title} now={now} />
                : view.show === "check" ? <div className="clip-words">{title}<BlockView block={view.block} /></div>
                  : view.show === "go" ? <><PostPicture picture={view.picture} size={300} /><div className="clip-words">{title}<p>{view.text}</p>{more && <ActionLink href={feedLessonPath(more.href)} onNavigate={onNavigate}>{more.label}<ArrowRight size={20} aria-hidden="true" /></ActionLink>}</div></>
                    : view.show === "taste" ? <Pair view={view} title={title} actions={actions} />
                      : <><img className="clip-shot" src={gameArt(view.game.id)} alt="" width={960} height={600} loading="lazy" decoding="async" /><div className="clip-words">{title}<p>{view.game.play}</p><ActionLink href={view.game.href} onNavigate={onNavigate} aria-label={`Play ${view.game.title}`}><Play size={20} fill="currentColor" aria-hidden="true" />Play</ActionLink></div></>}
    </div></CourseProvider>
    <footer>{view.show !== "taste" && <p>{returning || view.show === "game" ? why : post.subject}</p>}{more && view.show !== "go" && <RouteLink to={feedLessonPath(more.href)} onNavigate={onNavigate}>{more.label}<ArrowRight size={20} aria-hidden="true" /></RouteLink>}</footer>
    {view.show !== "taste" && <Rail post={post} why={why} actions={actions} />}
  </article>;
}

/** How long somebody needs to read this much. */
const readingTime = (text: string) => 1700 + words(text).length * 52;
/** Plays itself, like a short film with the words on it. Touch it to hold it still, and the marks along the top go back and forth. */
function Playing({ title, steps, figure, now }: { title: ReactNode; steps: readonly { title?: string; text: string }[]; figure?: (step: number) => ReactNode; now: boolean }) {
  const reduced = useReducedMotion(), [at, setAt] = useState(0), [held, setHeld] = useState(reduced), last = at === steps.length - 1, playing = now && !held;
  useEffect(() => { if (!playing || last) return; const timer = setTimeout(() => setAt(at + 1), readingTime((steps[at].title ?? "") + steps[at].text)); return () => clearTimeout(timer); }, [playing, at, last, steps]);
  const press = () => { if (last) { setAt(0); setHeld(false); } else setHeld(!held); };
  return <div className="clip-playing" data-playing={playing || undefined} data-words={figure ? undefined : true} style={{ "--reading": `${readingTime((steps[at].title ?? "") + steps[at].text)}ms` } as CSSProperties} onClick={(event) => { if (!(event.target as Element).closest("button, a, input, [role=dialog]") && !getSelection()?.toString()) press(); }}>
    <div className="clip-marks"><div role="group" aria-label="Steps">{steps.map((_, i) => <button key={i} type="button" aria-label={`Step ${i + 1} of ${steps.length}`} aria-current={i === at ? "step" : undefined} data-done={i < at || undefined} onClick={() => { setAt(i); if (reduced) setHeld(true); }}><i /></button>)}</div>
      <button type="button" className="clip-hold" onClick={press} aria-label={last ? "Watch it again" : held ? "Play" : "Hold it still"}>{last ? <RotateCcw size={22} strokeWidth={2.6} aria-hidden="true" /> : held ? <Play size={22} fill="currentColor" aria-hidden="true" /> : <Pause size={22} fill="currentColor" aria-hidden="true" />}</button></div>
    {title}{figure?.(at)}
    <div className="clip-caption" aria-live={held ? "polite" : "off"} key={at}>{steps[at].title && <h3>{steps[at].title}</h3>}<p><Rich>{steps[at].text}</Rich></p></div>
  </div>;
}
function Idea({ view, title }: { view: Of<"idea">; title: ReactNode }) {
  const [turned, setTurned] = useState(false);
  return <>{view.picture && <PostPicture picture={view.picture} size={300} />}<div className="clip-words">{title}<div className="clip-turn" key={String(turned)}>{turned ? <><h3>For example</h3>{view.example!.split(/\n\n+/).slice(0, 1).map((one) => <p key={one}><Rich>{one}</Rich></p>)}</> : <p><Rich>{view.lead}</Rich></p>}</div>
    {view.example && <button type="button" className="clip-key" onClick={() => setTurned(!turned)}>{turned ? "Back to the idea" : "Show me an example"}</button>}</div></>;
}
/** The whole screen is the wrong idea until it's pressed. */
function Myth({ block, heading }: { block: Extract<Of<"block">["block"], { kind: "trap" }>; heading: string }) {
  const [turned, setTurned] = useState(false), truth = useRef<HTMLDivElement>(null);
  return <div className="clip-myth" data-turned={turned || undefined}><div><h3>It’s easy to think</h3><h2 id={heading}><Rich>{block.think}</Rich></h2></div>
    {turned ? <div ref={truth} tabIndex={-1}><h3>What really happens</h3><p className="clip-means"><Rich>{block.really}</Rich></p><p><Rich>{block.why}</Rich></p></div> : <Button onClick={() => { setTurned(true); requestAnimationFrame(() => truth.current?.focus({ preventScroll: true })); }}>Is that right?</Button>}</div>;
}
function Deeper({ block, title }: { block: Extract<Of<"block">["block"], { kind: "depth" }>; title: ReactNode }) {
  const [level, setLevel] = useState(0);
  return <div className="clip-words">{title}<div className="clip-turn" key={level} aria-live="polite"><p><Rich>{block.levels[level]}</Rich></p></div>{level === 0 && <button type="button" className="clip-key" onClick={() => setLevel(1)}>Say a bit more</button>}</div>;
}
/** Two halves of the screen. Picking one changes what comes next. */
function Pair({ view, title, actions }: { view: Of<"taste">; title: ReactNode; actions: PostActions }) {
  const [picked, setPicked] = useState<number>();
  return <div className="clip-pair" role="group" aria-label="Pick one">{title}{view.taste.options.map((one, i) => <button key={one.question} type="button" aria-pressed={picked === i} disabled={picked !== undefined && picked !== i} onClick={() => { setPicked(i); actions.saveProfile((profile) => likeSubject(profile, one.subject)); }}><span>{one.question}</span>{picked === i && <small role="status"><Check size={20} strokeWidth={3} aria-hidden="true" />More {one.subject.toLowerCase()}, coming up</small>}</button>)}</div>;
}

function Rail({ post, why, actions: { profile, saveProfile, onGames } }: { post: PostContent; why: string; actions: PostActions }) {
  const [open, setOpen] = useState(false), root = useRef<HTMLDivElement>(null), key = useRef<HTMLButtonElement>(null), { subject } = post, { likes, less } = tastesFrom(profile);
  useEffect(() => {
    if (!open) return;
    const leave = (event: Event) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", leave); document.addEventListener("focusin", leave);
    return () => { document.removeEventListener("pointerdown", leave); document.removeEventListener("focusin", leave); };
  }, [open]);
  const liked = !!subject && likes.includes(subject), lessened = !!subject && less.includes(subject);
  return <div className="clip-rail" ref={root} onKeyDown={(event) => { if (event.key === "Escape" && open) { event.stopPropagation(); setOpen(false); key.current?.focus(); } }}>
    {subject && <button type="button" aria-pressed={liked} aria-label={`More ${subject.toLowerCase()}`} onClick={() => saveProfile((one) => (liked ? forgetSubject(one, subject) : likeSubject(one, subject)))}><Heart size={27} strokeWidth={2.4} fill={liked ? "currentColor" : "none"} aria-hidden="true" /></button>}
    <button ref={key} type="button" aria-label="Why this, and other options" aria-expanded={open} onClick={() => setOpen(!open)}><Ellipsis size={27} strokeWidth={2.6} aria-hidden="true" /></button>
    {open && <div className="clip-menu"><p>{why}</p>
      {subject && <button type="button" aria-pressed={lessened} onClick={() => saveProfile((one) => (lessened ? forgetSubject(one, subject) : lessOf(one, subject)))}>Less {subject.toLowerCase()}{lessened && <Check size={18} strokeWidth={3} aria-hidden="true" />}</button>}
      {post.kind === "game" && onGames && <button type="button" onClick={() => { setOpen(false); onGames(false); }}>Leave games out</button>}
    </div>}
  </div>;
}
