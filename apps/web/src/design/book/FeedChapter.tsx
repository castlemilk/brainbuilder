import { emptyCourses } from "@brainbuilder/courseware/kit";
import { emptyAdaptiveState, emptyFeedProfile, emptyWorkshop } from "@brainbuilder/learning-model";
import { useMemo, useState } from "react";
import { Clip } from "../../feed/Clip";
import { postSources, type PostContent } from "../../feed/sources";
import { TopicGame } from "../../games/TopicGame";
import { ChoiceGroup } from "../components";
import "../../feed/feed.css";
import { Chapter } from "./Chapter";

/** Every kind of screen, what it's for, and one to look at. */
const screens: readonly { name: string; use: string; care: string; is: (post: PostContent) => boolean }[] = [
  { name: "Film", use: "A diagram or an example that plays itself, with the words on it.", care: "Touch it to hold it still. The marks along the top go back and forth.", is: (post) => post.id.startsWith("kit:finding-things-fast/put-it-in-order") && post.kind === "steps" },
  { name: "Machine", use: "One from the bench, running for real in 3D.", care: "It only runs while it’s the one showing, and it can be turned round.", is: (post) => post.id === "machine:next-please" },
  { name: "Something to move", use: "One or two sliders and a picture that answers.", care: "Three sliders is the most a phone has room for.", is: (post) => post.kind === "model" },
  { name: "Question", use: "Have a guess, and the answer’s right there.", care: "Never two in a row, or it turns into a test.", is: (post) => post.id === "wonder:natural-runoff" },
  { name: "Mistake", use: "Something that’s easy to believe, then what really happens.", care: "It has to be one people really make.", is: (post) => post.kind === "myth" },
  { name: "Word", use: "One word, as big as it’ll go, and what it means.", care: "Its colour is always yellow, so it’s known at a glance.", is: (post) => post.id === "word:where-the-rain-goes/hard-ground" || post.kind === "word" },
  { name: "Idea", use: "A picture and a thought that takes ten seconds.", care: "The first thought only. The rest is in the lesson.", is: (post) => post.kind === "idea" && post.view.show === "idea" && !!post.view.picture },
  { name: "Pick one", use: "Two questions. The one you’d rather know changes what comes next.", care: "This is how it learns what you like. There’s no form.", is: (post) => post.kind === "taste" },
  { name: "Game", use: "An offer, for a topic that has one.", care: "At most one screen in six, and never first.", is: (post) => post.id === "game:coats" },
];
export function ForYou() {
  const all = useMemo(() => postSources({ workshop: emptyWorkshop(), courses: emptyCourses(), progress: emptyAdaptiveState() }), []);
  const [at, setAt] = useState(0), [size, setSize] = useState("phone"), [profile, setProfile] = useState(emptyFeedProfile), one = screens[at], post = all.find(one.is)!;
  const actions = { profile, saveProfile: (edit: (now: typeof profile) => typeof profile) => setProfile(edit), onNavigate: () => {} };
  return <Chapter title="For you" intro="One idea fills the screen, and the next is a swipe away. Each says its thing in a few seconds and leads to its whole lesson.">
    <div className="bk-picker"><div className="bk-pieces" role="group" aria-label="Kinds of screen">{screens.map((screen, i) => <button key={screen.name} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{screen.name}</button>)}</div>
      <div className="bk-piece bk-screen"><div className="bk-piece-words"><div><h3>{one.name}</h3><p>{one.use} <span>{one.care}</span></p></div><ChoiceGroup label="Shown on" choices={[{ value: "phone", label: "A phone" }, { value: "computer", label: "A computer" }]} value={size} onChange={setSize} /></div>
        <div className="feed bk-feed" data-size={size}><div className="feed-clips"><Clip key={post.id + size} post={post} why={post.kind === "game" ? "There’s a game about something you just read" : "Something new"} at={at} now actions={actions} /></div></div></div></div>
    <h3 className="bk-sub">What comes next</h3>
    <ul className="bk-rules"><li><strong>Mostly learning</strong><p>Kinds, subjects and colours take turns, so no two screens in a row feel the same.</p></li><li><strong>One in five is a surprise</strong><p>It comes from outside what you’ve said you like.</p></li><li><strong>A little comes back</strong><p>One thing from before every six screens or so, to see if it stuck. Fewer after a long time away.</p></li><li><strong>It says why</strong><p>The three dots give the reason for every screen, and a way to see less of it.</p></li></ul>
    <h3 className="bk-sub">A topic can have a game</h3>
    <div className="bk-game"><p>Most don’t. When one does, this sits at the end of its lesson, under what matters, and the same game turns up in For you now and then. A topic without one shows nothing at all, so no lesson looks unfinished.</p><TopicGame topic="kit:finding-things-fast/put-it-in-order" onNavigate={() => {}} /></div>
  </Chapter>;
}
