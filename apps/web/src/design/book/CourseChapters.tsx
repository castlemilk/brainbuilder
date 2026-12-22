import { blockGuide, exampleBlock, exampleFigure, figureGuide, hooks, kitCourses, pictureIds, type BlockKind, type Figure, type KitCourse } from "@brainbuilder/courseware/kit";
import { learningArtworkKeys } from "@brainbuilder/learning-model";
import { useState, type ReactNode } from "react";
import { LearningArtwork } from "../../components/LearningArtwork";
import { ChoiceGroup } from "../components";
import { Blocks, BlockView, CoursePicture, CourseProvider, Rich, termMap } from "../course";
import { StepTube } from "../workshop/Machines";
import { Chapter } from "./Chapter";

const byId = (id: string) => kitCourses.find((course) => course.id === id)!;
const machine = (id: string) => ({ title: { "half-and-half": "Half and half", "big-cabinet": "The big cabinet" }[id] ?? "Half and half", part: "columns" as const, built: true });

/** A piece, a course to show it with, and the piece itself, working. */
function Picker<K extends string>({ label, guides, example }: { label: string; guides: Record<K, { name: string; use: string; care: string }>; example: (course: KitCourse, kind: K) => ReactNode }) {
  const kinds = Object.keys(guides) as K[];
  const [kind, setKind] = useState<K>(kinds[1]), [wanted, setCourse] = useState(kitCourses[0].id);
  const having = kitCourses.filter((one) => example(one, kind)), course = having.find((one) => one.id === wanted) ?? having[0], guide = guides[kind];
  return <div className="bk-picker">
    <div className="bk-pieces" role="group" aria-label={label}>{kinds.map((one) => <button key={one} type="button" aria-pressed={kind === one} onClick={() => setKind(one)}>{guides[one].name}</button>)}</div>
    <div className="bk-piece">
      <div className="bk-piece-words"><div><h3>{guide.name}</h3><p>{guide.use} <span>{guide.care}</span></p></div>
        {having.length > 1 && <ChoiceGroup label="Shown with" choices={having.map((one) => ({ value: one.id, label: one.title }))} value={course.id} onChange={setCourse} />}</div>
      <div className="ck-lesson bk-shown" key={`${kind}${course.id}`}><CourseProvider value={{ terms: termMap(course.terms), machine }}><div className="ck-section">{example(course, kind)}</div></CourseProvider></div>
    </div>
  </div>;
}

export function Courses() {
  const course = byId("finding-things-fast"), first = course.lessons[0];
  return <Chapter title="Courses" intro="A course is written, not designed. Each lesson is put together from fourteen pieces, and the pieces already know how to look, move and read aloud.">
    <div className="bk-anatomy"><ol>
      <li><strong>A promise</strong><p>What you’ll be able to do by the end, in one line.</p></li>
      <li><strong>Three to five parts</strong><p>One opens at a time, and what you’ve read stays. Each has something to do in it, and nothing’s locked.</p></li>
      <li><strong>A question before the answer</strong><p>Guess first, watch it happen, try it, then the proper name for it.</p></li>
      <li><strong>Two or three things to keep</strong><p>They come back the next day as a quick question, then further and further apart.</p></li>
    </ol><div className="bk-anatomy-top"><StepTube steps={first.sections.length + 1} current={2} label="Part" /><div><h3>{first.title}</h3><p>By the end you can {first.promise}.</p></div>{first.picture && <CoursePicture picture={first.picture} size={150} />}</div></div>
    <h3 className="bk-sub">The fourteen pieces</h3>
    <Picker<BlockKind> label="Pieces of a lesson" guides={blockGuide} example={(one, kind) => { const block = exampleBlock(one, kind); return block && <BlockView block={block} />; }} />
    <h3 className="bk-sub">Words with a card behind them</h3>
    <div className="bk-terms"><CourseProvider value={{ terms: termMap(course.terms) }}><p><Rich>{"Hover, tap or press Enter on [[binary-search|binary search]]. The card says what it means first, then one more thing worth knowing. On a phone it comes up from the bottom, and Escape or a tap outside puts it away."}</Rich></p></CourseProvider>
      <ul><li>Mark a word once in a section, where it first matters.</li><li>Any word with a card is in the lesson’s word list too.</li><li>Words you’ve opened come back later as a question.</li></ul></div>
  </Chapter>;
}

export function Diagrams() {
  return <Chapter title="Diagrams" intro="Ten ways to draw an idea. Anything that can be worked out is worked out by the lesson itself, so a drawing can’t disagree with the words.">
    <Picker<Figure["kind"]> label="Kinds of diagram" guides={figureGuide} example={(one, kind) => { const block = exampleFigure(one, kind); return block && <Blocks blocks={[block]} />; }} />
    <h3 className="bk-sub">Pictures set the scene</h3>
    <p className="bk-note">One toy from the workshop for each idea and each subject. If something has to be exact, it’s a diagram and not a picture.</p>
    <div className="bk-toys">{pictureIds.map((id) => <CoursePicture key={id} picture={id} size={150} />)}{learningArtworkKeys.map((key) => <LearningArtwork key={key} art={key} variant="thumbnail" />)}</div>
  </Chapter>;
}

const arrivals = [
  { who: "Somebody new", picture: "apprentice-asleep", see: "An empty head, one machine to build, and one small thing to guess at.", why: "There’s no form. What you like is worked out from what you play." },
  { who: "Later that day", picture: "apprentice-looking", see: "The machine you’re on, today’s five, and the line.", why: "The next step’s always the biggest thing on the screen." },
  { who: "The next day", picture: "tray", see: "One question from last time, then carry on where you stopped.", why: "A day later is when remembering does most good. “Not now” is right there." },
  { who: "After two weeks or more", picture: "apprentice-reading", see: "“Nothing’s been lost.” One easy question, and one machine to retune.", why: "The rest can wait, and it says so. No streak to have lost, and no pile to work through." },
] as const;
const reasons = [["Something new", "“Something from science”"], ["Something you’d like", "“You liked the look of history”"], ["Something to keep", "“From ‘Put it in order’, to see if it stuck”"], ["Something that’s slipped", "“This one’s drifted a little”"], ["Something half done", "“You’re part way through this”"]] as const;
export function Arriving() {
  const course = byId("where-the-rain-goes"), hook = hooks.find((one) => one.id === "natural-runoff")!;
  return <Chapter title="Arriving" intro="The bench meets you where you are. It never counts the days you missed.">
    <ol className="bk-arrivals">{arrivals.map((one) => <li key={one.who}><CoursePicture picture={one.picture} size={150} /><h3>{one.who}</h3><p>{one.see}</p><p>{one.why}</p></li>)}</ol>
    <h3 className="bk-sub">Today’s five</h3>
    <div className="bk-five"><div><p>Five small things a day, each about a minute, and then it’s finished. Every card says why it’s there.</p><dl>{reasons.map(([kind, says]) => <div key={kind}><dt>{kind}</dt><dd>{says}</dd></div>)}</dl><p>One in five comes from outside what you’ve picked. Skipping costs nothing.</p></div>
      <div className="ck-lesson bk-shown"><CourseProvider value={{ terms: termMap(course.terms) }}><BlockView block={hook.block} /></CourseProvider></div></div>
  </Chapter>;
}
