import { hooks, keepAnswered } from "@brainbuilder/courseware/kit";
import { foundation } from "@brainbuilder/design-system";
import { benchPlan, chapters, dayOf, emptyFeedProfile, feedProfileKey, machine as findMachine, machineName, machines, machineState, nameMind, readFeedProfile, readLearnerProfile, type MachineId, type Workshop } from "@brainbuilder/learning-model";
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { getLessons, loadValue, saveValue } from "../../../web/src/adaptive/store";
import { changeCourses, getCourses } from "../../../web/src/courses/store";
import { peek } from "../../../web/src/feed/session";
import { warmUp } from "../../../web/src/feed/sources";
import { getVisit } from "../../../web/src/feed/visit";
import { countDone, useHistory, type Picture, type Underway } from "../../../web/src/records/history";
import { changeWorkshop, countToday, useWorkshop } from "../../../web/src/workshop/store";
import { Apprentice, bench, Choices, CoursePicture, Guess, Icon, Key, Lamp, Panel, PartPicture, Pressed, SquareKey, StepTube, TextKey, useColours, Words } from "./kit";

type Go = (url: string) => void;
const and = (words: readonly string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);
const savedName = () => { try { return readLearnerProfile(loadValue("brainbuilder.learner-session")).name; } catch { return undefined; } };
const savedTastes = () => { try { return readFeedProfile(loadValue(feedProfileKey)); } catch { return emptyFeedProfile(); } };

/** The first thing anybody sees. It meets somebody new, somebody back the next day and somebody who's been away. */
export function Bench({ now, onGo }: { now: number; onGo: Go }) {
  const [visit] = useState(getVisit);
  return <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 40, gap: 32, width: "100%", maxWidth: 680, alignSelf: "center" }} automaticallyAdjustKeyboardInsets contentInsetAdjustmentBehavior="never" keyboardShouldPersistTaps="handled">
    {visit === "new" ? <FirstVisit onGo={onGo} /> : <Back now={now} visit={visit} onGo={onGo} />}
  </ScrollView>;
}

/** One thing to make and one thing to play. No forms, and nothing to pick. */
function FirstVisit({ onGo }: { onGo: Go }) {
  const [first] = machines, [taste] = hooks, [played, setPlayed] = useState(false);
  const colours = useColours();
  return <>
    <View style={{ flexDirection: "row", justifyContent: "flex-end", marginBottom: -52, zIndex: 1 }}><SquareKey icon="settings" label="Settings" onPress={() => onGo("/settings")} /></View>
    <View style={{ alignItems: "center", gap: 14 }}>
      <Apprentice mood="resting" size={176} />
      <Words as="display" style={{ textAlign: "center" }}>There’s an empty head on the bench</Words>
      <Words style={{ textAlign: "center", maxWidth: 340 }}>You’re going to build its mind, one small machine at a time. The first one learns to pick a ripe peach.</Words>
      <Key icon="bench" wide onPress={() => onGo(`/build/${first.id}`)}>Build the first machine</Key>
      <Words as="caption" colour={colours.muted} style={{ textAlign: "center" }}>About six minutes. Nothing to sign up for.</Words>
    </View>
    <Panel>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><Words as="heading" style={{ flex: 1 }}>Or have a go at this</Words><CoursePicture picture={taste.picture} size={84} /></View>
      {taste.block.kind === "guess" && <Guess block={taste.block} onAnswer={() => setPlayed(true)} />}
      {played && "course" in taste.more && <View style={{ gap: 4 }}><Key kind="secondary" wide onPress={() => "course" in taste.more && onGo(`/courses/${taste.more.course}/lessons/${taste.more.lesson}`)}>{taste.more.label}</Key><TextKey onPress={() => onGo("/feed")}>Give me another like that</TextKey></View>}
    </Panel>
  </>;
}

function Back({ now, visit, onGo }: { now: number; visit: "today" | "back" | "away"; onGo: Go }) {
  const workshop = useWorkshop(), plan = benchPlan(workshop, now), colours = useColours(), away = visit === "away", [name] = useState(savedName);
  // Whatever they touched last is what they're most likely to want, a lesson or a machine.
  const history = useHistory(now), [on, ...others] = history.underway, learnt = history.done.filter((one) => one.kind !== "machine");
  const course = on?.kind === "course" ? on : undefined, box = on && !course ? machines.find((one) => `machine:${one.id}` === on.id) : plan.next, record = box && workshop.machines[box.id];
  // One drifting machine is plenty to come back to. The rest can wait, and it says so.
  const drifting = plan.drifting.slice(0, away ? 1 : 2), waiting = plan.drifting.length - drifting.length;
  return <>
    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: -12 }}>
      <View style={{ flex: 1, gap: 6 }}><Words as="display" style={{ paddingTop: 7 }}>{away ? "Good to see you again" : name ? `${name}’s bench` : "Your bench"}</Words>
        {away && <Words>Nothing’s been lost. {plan.built.length ? `${plan.built.length === 1 ? "Your machine is" : `All ${plan.built.length} machines are`} right where you left ${plan.built.length === 1 ? "it" : "them"}.` : "Everything’s right where you left it."}</Words>}</View>
      <SquareKey icon="settings" label="Settings" onPress={() => onGo("/settings")} />
    </View>
    {visit !== "today" && <WarmUp workshop={workshop} now={now} gentle={away} />}
    {course ? <NextThing picture={<HistoryPicture picture={course.picture} size={168} />} title={course.title} steps={course.total <= 12 ? course.total : undefined} current={course.done} action={course.resuming ? "Carry on" : "Next one"} onPress={() => onGo(course.href)}>{`${course.resuming ? "You’re part way through" : "Next is"} “${course.next}”. ${soFar(course)}.`}</NextThing>
      : box ? <NextThing picture={<PartPicture part={box.part} size={176} />} title={box.title} steps={on && record ? box.beats.length + 1 : undefined} current={record ? Math.min(record.beat, box.beats.length) : 0} action={on ? "Carry on" : "Open the box"} onPress={() => onGo(`/build/${box.id}`)}>{box.promise}</NextThing>
        : <NextThing picture={<PartPicture part="gears" size={176} />} title="The line’s finished" action="Run your machines" onPress={() => onGo("/shelf")}>Twelve machines, all built by you. Keep them in tune, or take one further in the courses.</NextThing>}
    <Mind workshop={workshop} abilities={plan.abilities} learnt={learnt.length ? countDone(learnt) : undefined} />
    {others.length > 0 && <Part title="Also part way through">{others.slice(0, 3).map((one) => <Pressed key={one.id} role="link" label={`Carry on with ${one.title}`} onPress={() => onGo(one.href)} face={colours.surface} edge={colours.casingEdge} round={22} inside={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 12 }}><HistoryPicture picture={one.picture} size={68} /><View style={{ flex: 1, gap: 2 }}><Words as="row">{one.title}</Words><Words as="caption" colour={colours.muted}>{one.kind === "machine" ? soFar(one) : `“${one.next}” · ${soFar(one)}`}</Words></View></Pressed>)}</Part>}
    <Feed onGo={onGo} />
    {drifting.length > 0 && <Part title="Something’s drifting">{drifting.map((one) => <Pressed key={one.id} role="link" onPress={() => onGo(`/shelf/${one.id}/retune`)} face={colours.surface} edge={colours.casingEdge} round={22} inside={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 12 }}><PartPicture part={one.part} size={68} /><View style={{ flex: 1 }}><Words as="row">{`Retune ${machineName(workshop, one.id)}`}</Words><Words as="caption" colour={colours.muted}>1 minute</Words></View></Pressed>)}
      {waiting > 0 && <Words as="caption" colour={colours.muted}>{waiting === 1 ? "One more has drifted too. It can wait." : `${waiting} more have drifted too. They can wait.`}</Words>}</Part>}
    <Line workshop={workshop} now={now} next={plan.next?.id} onGo={onGo} />
    {history.done.length > 0 && <View><Words>Last finished: <Words style={{ fontFamily: "Onest-Bold" }}>{history.done[0].title}</Words></Words><TextKey role="link" onPress={() => onGo("/progress")}>See everything you’ve finished</TextKey></View>}
  </>;
}
const soFar = (one: Underway) => `${one.done} of ${one.total} ${one.unit}s done`;
const HistoryPicture = ({ picture, size }: { picture: Picture; size: number }) => ("course" in picture ? <CoursePicture picture={picture.course} size={size} /> : <PartPicture part={"part" in picture ? picture.part : "drawers"} size={size} />);
const Part = ({ title, children }: { title: string; children: ReactNode }) => <View style={{ gap: 14 }}><Words as="heading">{title}</Words>{children}</View>;

/** The one thing to do next. There's only ever one of these on a screen. */
function NextThing({ picture, title, children, steps, current, action, onPress }: { picture: ReactNode; title: string; children: string; steps?: number; current?: number; action: string; onPress: () => void }) {
  return <View style={{ borderRadius: 30, backgroundColor: bench.field, padding: 22, gap: 14, overflow: "hidden" }}>
    <View style={{ alignItems: "center", marginTop: -4 }}>{picture}</View>
    <Words as="heading" colour="#fff" style={{ fontSize: 24, lineHeight: 30 }}>{title}</Words>
    <Words colour="#fff">{children}</Words>
    {steps !== undefined && current !== undefined && <StepTube steps={steps} current={current} onField />}
    <Key wide onPress={onPress}>{action}</Key>
  </View>;
}

const warmedKey = "brainbuilder.warm-up.v1";
/** One question from last time, before anything new. It can be waved away. */
function WarmUp({ workshop, now, gentle }: { workshop: Workshop; now: number; gentle: boolean }) {
  const [question] = useState(() => (loadValue(warmedKey) === dayOf(now) ? undefined : warmUp(workshop, getCourses(), now))), [open, setOpen] = useState(true), colours = useColours();
  if (!question || !open) return null;
  const over = () => saveValue(warmedKey, dayOf(now));
  return <Panel>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><View style={{ flex: 1 }}><Words as="heading">{gentle ? "One to get you going" : "Still got it?"}</Words><Words as="caption" colour={colours.muted}>From {question.from}</Words></View><TextKey onPress={() => { over(); setOpen(false); }}>Not now</TextKey></View>
    <Choices ask={question.ask} choices={question.choices} onFirst={(right) => { over(); countToday(); if (question.id.startsWith("keep:")) changeCourses((all) => keepAnswered(all, question.id.slice(5), right)); }} />
  </Panel>;
}

function Mind({ workshop, abilities, learnt }: { workshop: Workshop; abilities: string[]; learnt?: string }) {
  const [draft, setDraft] = useState(""), colours = useColours();
  const latest = [...chapters.flatMap((chapter) => chapter.machines)].reverse().find((id) => workshop.machines[id]?.builtAt), can = abilities.map((ability) => ability.replace(/^It can /, ""));
  const save = () => { if (draft.trim()) changeWorkshop((one) => nameMind(one, draft)); };
  return <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
    <Apprentice mood={can.length || learnt ? "curious" : "resting"} casing={latest && workshop.machines[latest]!.casing} size={104} />
    <View style={{ flex: 1, gap: 4 }}>
      <Words as="heading">{workshop.mind || "Your apprentice"}</Words>
      <Words>{can.length ? `Can ${and(can)}.` : learnt ? `No machines in it yet, but you’ve finished ${learnt} together.` : "Can’t do a thing yet."}</Words>
      {can.length > 0 && !workshop.mind && <View style={{ gap: 10, marginTop: 6 }}><TextInput accessibilityLabel="Give it a name" placeholder="Give it a name" placeholderTextColor={colours.muted} value={draft} onChangeText={setDraft} maxLength={16} returnKeyType="done" onSubmitEditing={save} style={{ minHeight: 50, borderRadius: 14, borderWidth: 2, borderColor: colours.boundary, backgroundColor: colours.surface, color: colours.ink, paddingHorizontal: 14, fontFamily: "Onest-SemiBold", fontSize: 17 }} />{draft.trim() !== "" && <Key kind="secondary" onPress={save}>Save</Key>}</View>}
    </View>
  </View>;
}

/** What's next in the feed, as it looks from here. */
function Feed({ onGo }: { onGo: Go }) {
  const [next] = useState(() => peek(savedTastes(), getLessons()));
  if (!next.length) return null;
  return <Pressed role="link" label={`For you. ${next.map((post) => post.title).join(". ")}`} onPress={() => onGo("/feed")} face={bench.flow} edge={bench.flowEdge} round={24} deep={6} inside={{ flexDirection: "row", alignItems: "center", gap: 14, padding: 18 }}>
    <View style={{ flex: 1, gap: 5 }}><Words as="heading" colour={bench.onFlow}>For you</Words>{next.map((post) => <Words key={post.id} as="strong" colour={bench.onFlow} numberOfLines={2}>{post.title}</Words>)}</View><Icon id="next" size={26} colour={bench.onFlow} lamp="#fff" />
  </Pressed>;
}

/** The whole line, a chapter at a time, with one marble tube running through each. Nothing's locked. */
function Line({ workshop, now, next, onGo }: { workshop: Workshop; now: number; next?: MachineId; onGo: Go }) {
  const colours = useColours(), dark = colours.canvas !== foundation.color.light.canvas;
  return <View style={{ gap: 26 }}>
    <View style={{ gap: 6 }}><Words as="heading">The line</Words><Words colour={colours.muted}>Twelve machines that add up to a mind. Go left to right, or open whichever box you like.</Words></View>
    {chapters.map((chapter) => {
      const done = chapter.machines.every((id) => workshop.machines[id]?.builtAt);
      return <View key={chapter.id} style={{ gap: 8 }}>
        <Words as="row" style={{ fontSize: 19 }}>{chapter.title}</Words><Words>{done ? chapter.finished : chapter.story}</Words>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 6 }}>
          {chapter.machines.map((id, i) => {
            const one = findMachine(id)!, state = machineState(workshop, id, now), built = state === "running" || state === "drifting", up = id === next, asleep = state === "boxed" && !up;
            return <Pressable key={id} accessibilityRole="link" accessibilityLabel={`${built ? machineName(workshop, id) : one.title}. ${state === "boxed" ? (up ? "Up next" : `${one.minutes} minutes`) : state}`} onPress={() => onGo(built ? `/shelf/${id}` : `/build/${id}`)} style={({ pressed }) => ({ width: 142, opacity: pressed ? 0.7 : 1 })}>
              <PartPicture part={one.part} size={112} style={{ alignSelf: "center", opacity: asleep ? (dark ? 0.55 : 0.5) : 1 }} />
              <View style={{ height: 30, justifyContent: "center", marginTop: 6 }}>
                <View style={{ height: 16, backgroundColor: built ? bench.flow : colours.surface, borderColor: built ? bench.flowEdge : colours.boundary, borderTopWidth: 2, borderBottomWidth: 2, borderLeftWidth: i ? 0 : 2, borderRightWidth: i === chapter.machines.length - 1 ? 2 : 0, borderTopLeftRadius: i ? 0 : 9, borderBottomLeftRadius: i ? 0 : 9, borderTopRightRadius: i === chapter.machines.length - 1 ? 9 : 0, borderBottomRightRadius: i === chapter.machines.length - 1 ? 9 : 0 }} />
                <View style={{ position: "absolute", alignSelf: "center", width: 24, height: 24, borderRadius: 12, borderWidth: 3, borderColor: built ? bench.flowEdge : up || state === "building" ? bench.goEdge : colours.boundary, backgroundColor: built ? "#fff" : up || state === "building" ? bench.go : colours.canvas }} />
              </View>
              <View style={{ alignItems: "center", gap: 4, paddingHorizontal: 6, paddingTop: 8 }}><Words as="row" style={{ textAlign: "center", fontSize: 16, lineHeight: 21 }}>{built ? machineName(workshop, id) : one.title}</Words><Lamp state={state}>{state === "boxed" ? (up ? "Up next" : `${one.minutes} minutes`) : undefined}</Lamp></View>
            </Pressable>;
          })}
        </ScrollView>
      </View>;
    })}
  </View>;
}
