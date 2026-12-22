import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { casings, designPrinciples, foundation, machineStates, machineStateText, partIds, parts, vocabulary, type CasingId, type PartId } from "@brainbuilder/design-system";
import { PartBench, useReducedMotion } from "../../bench/PartBench";
import { ScreenState, StateNotice } from "../../states/ScreenState";
import { AnswerGroup, Button, ChoiceGroup, HintDisclosure, SearchField, TaskCheck, TextField } from "../components";
import { Apprentice, type Mood } from "../workshop/Apprentice";
import { BrandLockup, BrandMark, MarkLoader } from "../workshop/Brand";
import { BenchCard, CasingPicker, Dial, Lamp, PartBox, PartImage, ShelfTile, StepTube } from "../workshop/Machines";
import "./book.css";

const chapters = ["Logo", "Colour", "Type", "Controls", "Machines", "Lessons", "Motion", "Apprentice", "Screens", "Words"] as const;

/** The design system, shown with the components the product uses. Example data only; nothing here is saved. */
export function DesignBook() {
  const [part, setPart] = useState<PartId>("scale");
  const [casing, setCasing] = useState<CasingId>("chalk");
  const [theme, setTheme] = useState<"system" | "light" | "dark">("system");
  return <div className="bb-system bk" data-bb-theme={theme === "system" ? undefined : theme}>
    <header className="bk-hero">
      <PartBench part={part} casing={casing} insets={(width, height) => (width > 900 ? { left: width * 0.36, right: 24, top: 70, bottom: 150 } : { top: 150, bottom: Math.min(330, height * 0.44) })}>
        <div className="bk-top"><BrandLockup ink="reversed" height={34} /><nav aria-label="Chapters">{chapters.map((chapter) => <a key={chapter} href={`#${chapter.toLowerCase()}`}>{chapter}</a>)}</nav></div>
        <h1>Everything is built from twelve parts</h1>
        <div className="bk-rail" role="group" aria-label="Pick a part">{partIds.map((id) => <button key={id} type="button" aria-pressed={part === id} aria-label={parts[id].name} title={parts[id].name} onClick={() => setPart(id)}><PartImage part={id} size={72} /></button>)}</div>
      </PartBench>
    </header>
    <main>
      <section className="bk-lead"><ul>{designPrinciples.map((rule) => <li key={rule.title}><h2>{rule.title}</h2><p>{rule.detail}</p></li>)}</ul></section>
      <Logo />
      <Colour />
      <Type />
      <Controls theme={theme} setTheme={setTheme} />
      <Machines casing={casing} setCasing={setCasing} />
      <Lessons />
      <Motion />
      <Workmate casing={casing} />
      <Screens casing={casing} />
      <Words />
    </main>
  </div>;
}

function Chapter({ title, intro, children, className = "" }: { title: (typeof chapters)[number]; intro: string; children: ReactNode; className?: string }) {
  return <section id={title.toLowerCase()} className={`bk-chapter ${className}`}><div className="bk-intro"><h2>{title}</h2><p>{intro}</p></div>{children}</section>;
}

function Logo() {
  const [replay, setReplay] = useState(0);
  return <Chapter title="Logo" intro="A peg, a ring and a ball snap together into a b. The same three pieces can load, count and celebrate, so the logo is also a part.">
    <div className="bk-logos">
      <div className="bk-logo-main"><div key={replay}><MarkLoader size={230} label="" /></div><Button variant="secondary" onClick={() => setReplay(replay + 1)}>Build it again</Button></div>
      <div className="bk-on-white" data-bb-theme="light"><BrandLockup height={62} /></div>
      <div className="bk-on-field"><BrandLockup ink="reversed" height={62} /></div>
      <div className="bk-on-flow"><BrandLockup ink="current" height={42} /></div>
      <div className="bk-icons">{[96, 56, 32, 18].map((size) => <span key={size} style={{ width: size, height: size, borderRadius: size * 0.23 }}><BrandMark ink="reversed" size={size * 0.74} /></span>)}</div>
    </div>
    <p className="bk-note">Keep half a ball’s width clear on every side. Under 24 pixels, use the mark without the name. The one-colour version is for stamps, engraving and single-ink print.</p>
  </Chapter>;
}

function Colour() {
  const [pressed, setPressed] = useState(0);
  const roles = ["canvas", "surface", "ink", "muted", "boundary", "selection", "action", "danger", "success", "warning"] as const;
  return <Chapter title="Colour" intro="Each colour has one job. Anyone can work out how a new machine behaves before they read a word.">
    <div className="bk-colours">
      <div className="bk-colour-field"><h3>Bench</h3><code>{foundation.bench.field}</code><p>The ground everything stands on, and links.</p></div>
      <div className="bk-colour-casing"><h3>Casing</h3><code>{foundation.bench.casing}</code><p>The machine itself. Learners can swap it for their own.</p></div>
      <button type="button" className="bk-colour-go" onClick={() => setPressed(pressed + 1)}><strong>Go</strong><code>{foundation.bench.go}</code><span>You press it or turn it.</span></button>
      <div className="bk-colour-flow"><h3>Flow</h3><code>{foundation.bench.flow}</code><p>It moves, lights up or is finished.</p><i key={pressed} data-run={pressed > 0 || undefined} aria-hidden="true" /></div>
      <div className="bk-colour-ink"><h3>Ink</h3><code>{foundation.bench.ink}</code><p>Words, pointers and small detail.</p></div>
    </div>
    <h3 className="bk-sub">Roles by day and by night</h3>
    <div className="bk-roles">{(["light", "dark"] as const).map((mode) => <div key={mode} data-bb-theme={mode}><strong>{mode === "light" ? "Day" : "Night"}</strong><ul>{roles.map((role) => <li key={role}><i style={{ background: foundation.color[mode][role] }} /><span>{role[0].toUpperCase() + role.slice(1)}</span><code>{foundation.color[mode][role]}</code></li>)}</ul></div>)}</div>
    <p className="bk-note">Red never means danger here, because it means go. Trouble is told in words on its own pale surface, with a way to fix it. Every text pair is checked at 4.5 to 1 whenever the tokens are built.</p>
  </Chapter>;
}

function Type() {
  return <Chapter title="Type" intro="Unbounded looks moulded, so it’s for names and headings. Onest is easy to read for a long time, so it does everything else.">
    <div className="bk-type"><p className="bk-type-big">What if it’s<br />not that hard?</p>
      <dl>
        <div><dt>Display <span>34 on 42, 700</span></dt><dd style={{ font: "700 34px/42px var(--bb-font-display)", letterSpacing: "-.035em" }}>Teach it to choose</dd></div>
        <div><dt>Heading <span>23 on 31, 700</span></dt><dd style={{ font: "700 23px/31px var(--bb-font-display)", letterSpacing: "-.03em" }}>Two scales beat one</dd></div>
        <div><dt>Body <span>17 on 27, 400</span></dt><dd>One line can’t separate ripe peaches from rotten ones, because rotten ones are soft too. Add a second scale and give each a job.</dd></div>
        <div><dt>Label <span>17 on 25, 700</span></dt><dd style={{ fontWeight: 700 }}>Turn the red dial up</dd></div>
        <div><dt>Caption <span>15 on 23, 400</span></dt><dd style={{ fontSize: 15, lineHeight: "23px" }}>Last retuned on Tuesday</dd></div>
      </dl></div>
  </Chapter>;
}

function Controls({ theme, setTheme }: { theme: "system" | "light" | "dark"; setTheme: (theme: "system" | "light" | "dark") => void }) {
  const [weight, setWeight] = useState(7);
  const [soft, setSoft] = useState(3);
  const [query, setQuery] = useState("");
  const [done, setDone] = useState(false);
  const [broken, setBroken] = useState(true);
  return <Chapter title="Controls" intro="Controls feel like the things on the bench. They have an edge, they travel, and they stay where you put them.">
    <div className="bk-controls">
      <div className="bk-panel"><h3>Keys</h3><p>One red key on a screen.</p><div className="bk-row"><Button>Start the machine</Button><Button variant="secondary">Try it slower</Button><Button variant="quiet">Skip this part</Button></div><div className="bk-row"><Button loading>Saving</Button><Button disabled>Not ready yet</Button></div></div>
      <div className="bk-panel"><h3>Dials</h3><p>Drag, tap or use the arrow keys.</p><div className="bk-row"><Dial label="Redness counts" value={weight} onChange={setWeight} /><Dial label="Softness counts" value={soft} onChange={setSoft} tone="flow" /></div></div>
      <div className="bk-panel"><h3>Choices</h3><p>This one changes the page.</p><ChoiceGroup label="Appearance" choices={[{ value: "system", label: "Match my device" }, { value: "light", label: "Day" }, { value: "dark", label: "Night" }]} value={theme} onChange={setTheme} /><TaskCheck label="Remind me when a dial slips" detail="A short note, once." checked={done} onCheckedChange={setDone} /></div>
      <div className="bk-panel"><h3>Fields</h3><div className="bk-stack"><SearchField label="Find a machine" value={query} onChange={setQuery} /><TextField label="Name this machine" placeholder="Peach sorter" description="It goes on the base plate." /></div></div>
      <div className="bk-panel bk-wide"><h3>When something goes wrong</h3><div className="bk-stack"><StateNotice title={broken ? "Couldn’t save this machine" : "Saved"} error={broken} action={{ label: broken ? "Try again" : "Show the problem again", onAction: () => setBroken(!broken) }}>{broken ? "It’s still on your bench. Nothing was lost." : "It’s on your shelf."}</StateNotice><ScreenState kind="empty" title="Nothing is drifting" description="Every machine you’ve built is still running true." /></div></div>
    </div>
  </Chapter>;
}

function Machines({ casing, setCasing }: { casing: CasingId; setCasing: (casing: CasingId) => void }) {
  return <Chapter title="Machines" intro="What you’ve learned is a thing you built, in a colour you chose, on a shelf that’s yours. Its state always comes from what you actually did.">
    <div className="bk-machine-tools"><CasingPicker value={casing} onChange={setCasing} legend="Your colour" /><p>Pick one, then look at the base plates here and at the machine at the top.</p></div>
    <div className="bb-shelf">
      <ShelfTile part="scale" title="Peach sorter" state="running" casing={casing} />
      <ShelfTile part="columns" title="Half and half" state="running" casing={casing} />
      <ShelfTile part="stack" title="Undo tube" state="drifting" casing={casing} />
      <ShelfTile part="tree" title="Twenty questions" state="building" casing={casing} />
      <ShelfTile part="network" title="Shortest way home" state="boxed" casing={casing} />
    </div>
    <dl className="bk-states">{machineStates.map((state) => <div key={state}><dt><Lamp state={state} /></dt><dd>{machineStateText[state].means}</dd></div>)}</dl>
  </Chapter>;
}

function Lessons() {
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [box, setBox] = useState(false);
  return <Chapter title="Lessons" intro="Every lesson follows the same order: watch it work, take the controls, break it, open it up, use it somewhere else.">
    <div className="bk-lesson">
      <div className="bk-lesson-panel bb-on-surface"><StepTube steps={7} current={3} />
        <AnswerGroup label="The scale is level. What decides now?" options={[{ value: "a", label: "The side with bigger marbles" }, { value: "b", label: "Nothing, until you move a dial" }, { value: "c", label: "Whichever side was heavier before" }]} value={answer} onChange={(value) => { setAnswer(value); setChecked(false); }} />
        {checked && <StateNotice title={answer === "b" ? "Yes. Level means no answer." : "Not quite. Run the scale at four against four."}>{answer === "b" ? "The machine needs a tie-breaker, and that is what the blocks are for." : "Marbles are counted here, and all of them weigh the same."}</StateNotice>}
        <Button disabled={!answer} onClick={() => setChecked(true)}>Check it</Button>
      </div>
      <div className="bk-lesson-side"><h3>Go one level down</h3><HintDisclosure items={[{ id: "1", title: "What the dial really does", content: "It multiplies. Turning redness from 1 to 2 makes every red marble count twice." }, { id: "2", title: "The same thing as a sum", content: "Redness times its dial, plus softness times its dial. If that beats the blocks, the lamp lights." }, { id: "3", title: "What people call it", content: "A neuron. Real ones in software work exactly like this, with more hoppers." }]} />
        <h3>One-minute parts</h3><div className="bk-stack"><PartBox part="queue" title={box ? "First in, first out. Got it." : "Who gets served next?"} minutes={1} onOpen={() => setBox(!box)} /><PartBox part="drawers" title="Find it without looking" minutes={2} onOpen={() => {}} /></div></div>
    </div>
  </Chapter>;
}

const motions = [
  { id: "press", name: "Press", text: "90 ms. Keys go down with the finger." },
  { id: "snap", name: "Snap", text: "260 ms with a small overshoot. Parts joining, dials landing." },
  { id: "drop", name: "Drop", text: "420 ms, speeding up. Marbles falling." },
  { id: "settle", name: "Settle", text: "260 ms, slowing down. Panels and pages." },
] as const;
function Motion() {
  const [runs, setRuns] = useState<Record<string, number>>({});
  const reduced = useReducedMotion();
  return <Chapter title="Motion" intro="Things on the bench have weight. If a movement doesn’t show weight, joining or cause, it isn’t there.">
    <div className="bk-motions">{motions.map((motion) => <button type="button" key={motion.id} onClick={() => setRuns({ ...runs, [motion.id]: (runs[motion.id] ?? 0) + 1 })}><span className="bk-motion-stage"><i key={runs[motion.id] ?? 0} data-motion={motion.id} data-run={Boolean(runs[motion.id])} /></span><strong>{motion.name}</strong><span>{motion.text}</span></button>)}</div>
    <p className="bk-note">{reduced ? "Your device asks for less motion, so each of these jumps to its end." : "When a device asks for less motion, each of these jumps to its end. Nobody has to wait for a movement before they can act."}</p>
  </Chapter>;
}

function Workmate({ casing }: { casing: CasingId }) {
  const [mood, setMood] = useState<Mood>("curious");
  const [look, setLook] = useState<[number, number]>([0, 0]);
  const area = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      const box = area.current?.getBoundingClientRect();
      if (!box) return;
      const x = (event.clientX - box.left - box.width / 2) / 300;
      const y = (event.clientY - box.top - box.height / 2) / 300;
      const far = Math.max(1, Math.hypot(x, y));
      setLook([x / far, y / far]);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  const lines: Record<Mood, string> = { curious: "“What happens if I turn this one right down?”", pleased: "“It sorted all nine. You built that.”", puzzled: "“It threw out a good one. Which dial would you check?”", resting: "“Everything’s running. See you when something slips.”" };
  return <Chapter title="Apprentice" intro="A workmate who is learning too. It asks the question you’re half thinking, notices what you did, and never gives a score." className="bk-apprentice">
    <div className="bk-mate"><div ref={area}><Apprentice mood={mood} look={look} size={260} casing={foundation.casing[casing]} /></div><div><p className="bk-says" aria-live="polite">{lines[mood]}</p><ChoiceGroup label="Mood" choices={[{ value: "curious", label: "Curious" }, { value: "pleased", label: "Pleased" }, { value: "puzzled", label: "Puzzled" }, { value: "resting", label: "Resting" }]} value={mood} onChange={setMood} /></div></div>
  </Chapter>;
}

function Screens({ casing }: { casing: CasingId }) {
  return <Chapter title="Screens" intro="Three screens put together from the pieces above. The rebuild starts from these.">
    <div className="bk-screens">
      <figure><div className="bk-phone"><div className="bk-phone-bar"><BrandMark size={30} /><Apprentice size={38} decorative casing={foundation.casing[casing]} /></div>
        <BenchCard part="scale" title="Teach it to choose" steps={7} current={3} action={{ label: "Carry on" }}>Your sorter still throws out soft ones. One dial fixes it.</BenchCard>
        <h3>Got a minute?</h3><PartBox part="queue" title="Who gets served next?" minutes={1} onOpen={() => {}} /></div><figcaption><strong>Bench</strong>One thing to carry on with, and one small thing for a spare minute.</figcaption></figure>
      <figure><div className="bk-phone bk-phone-field"><div className="bk-phone-scene"><StepTube steps={7} current={3} /><PartImage part="scale" size={300} /></div><div className="bk-phone-sheet"><h3>Turn softness up until it keeps the soft one</h3><div className="bk-row"><Dial label="Softness counts" value={4} onChange={() => {}} /><Button>Run a peach</Button></div></div></div><figcaption><strong>Lesson</strong>The machine gets the space. Controls sit under the thumb.</figcaption></figure>
      <figure><div className="bk-phone"><h3 className="bk-phone-title">Your shelf</h3><p>Five machines. One needs a retune.</p><div className="bb-shelf"><ShelfTile part="stack" title="Undo tube" state="drifting" casing={casing} /><ShelfTile part="scale" title="Peach sorter" state="running" casing={casing} /><ShelfTile part="columns" title="Half and half" state="running" casing={casing} /><ShelfTile part="tree" title="Twenty questions" state="building" casing={casing} /></div></div><figcaption><strong>Shelf</strong>What you’ve built, in your colour. The drifting one comes first.</figcaption></figure>
    </div>
  </Chapter>;
}

function Words() {
  return <Chapter title="Words" intro="The same few words everywhere, so nobody has to learn the app before they learn the idea.">
    <div className="bk-words" role="table" aria-label="Words we use"><div role="row"><span role="columnheader">We say</span><span role="columnheader">It means</span><span role="columnheader">Instead of</span></div>{vocabulary.map((word) => <div role="row" key={word.say}><strong role="cell">{word.say}</strong><span role="cell">{word.meaning}</span><span role="cell">{word.avoid}</span></div>)}</div>
    <div className="bk-casings" aria-hidden="true">{casings.map(({ id }) => <i key={id} style={{ "--casing": foundation.casing[id] } as CSSProperties} />)}</div>
  </Chapter>;
}
