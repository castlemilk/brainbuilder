import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { artworkForLesson, benchPlan, chapters, emptyAdaptiveState, machine as findMachine, machineName, machineState, microLessons, nameMind, studyPlan, type MachineId, type Workshop } from "@brainbuilder/learning-model";
import { foundation } from "@brainbuilder/design-system";
import { loadNativeLearning, type NativeLearningData } from "../adaptive/storage";
import { LearningArtwork } from "../components/LearningArtwork";
import { TextField } from "../design/components";
import { NativeStateNotice } from "../states/NativeScreenState";
import { changeWorkshop, useWorkshop } from "./storage";
import { Apprentice, Heading, Key, Lamp, Lockup, PartPicture, StepTube, Words, useTone } from "./parts";

const { bench, casing: colours, radius } = foundation;
export type GoTo = { build: (id: MachineId) => void; machine: (id: MachineId) => void; retune: (id: MachineId) => void; shelf: () => void; lesson: (id: string) => void };
/** The clock moves on while the app stays open, so a machine can start drifting in front of you. */
export function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 60_000); return () => clearInterval(timer); }, []);
  return now;
}
const joined = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`);

export function NativeBench({ name, go, onProfile, onSettings }: { name?: string; go: GoTo; onProfile: () => void; onSettings: () => void }) {
  const c = useTone();
  const { width, fontScale } = useWindowDimensions();
  const { workshop, ready, notice } = useWorkshop();
  const now = useNow();
  const [learning, setLearning] = useState<NativeLearningData>({ state: emptyAdaptiveState(), custom: [] });
  useEffect(() => { let live = true; void loadNativeLearning().then((data) => { if (live) setLearning(data); }).catch(() => {}); return () => { live = false; }; }, []);
  const plan = benchPlan(workshop, now);
  // Never more than two things to pick from.
  const quick = studyPlan(learning.state, [...microLessons, ...learning.custom], { view: "plan" }, now).recommendations.slice(0, Math.max(1, 2 - plan.drifting.length));
  const first = plan.built.length === 0;
  const { next } = plan;
  const record = next && workshop.machines[next.id];
  const wide = width >= 768 && fontScale < 1.3;
  if (!ready) return <View style={{ minHeight: 500 }} />;
  return <View style={styles.page}>
    <View style={styles.head}><Lockup height={28} /><View style={styles.round}>
      <Round icon="person-outline" label="Open profile" onPress={onProfile} /><Round icon="settings-outline" label="Open settings" onPress={onSettings} />
    </View></View>
    <Heading level={1} size={fontScale >= 1.3 ? 22 : 27}>{first ? "There’s an empty head on the bench" : name ? `${name}’s bench` : "Your bench"}</Heading>
    {!!notice && <NativeStateNotice title="Your machines" error>{notice}</NativeStateNotice>}
    <View style={[styles.main, wide && styles.row]}>
      <View style={[styles.next, wide && { flex: 1.5 }]}>
        <View style={styles.nextArt}><PartPicture part={next?.part ?? "gears"} size={wide ? 240 : 190} /></View>
        <Heading size={22} tone={bench.onField}>{next?.title ?? "The line’s finished"}</Heading>
        <Words tone={bench.onField}>{!next ? "Twelve machines, all built by you. Keep them in tune, or take one further in the courses." : first ? "Build its mind one machine at a time. The first one learns to pick a ripe peach, and it takes about six minutes." : next.promise}</Words>
        {plan.resuming && next && record && <StepTube onBench steps={next.beats.length + 1} current={Math.min(record.beat, next.beats.length)} />}
        <Key kind="go" label={!next ? "Run your machines" : plan.resuming ? "Carry on" : first ? "Open the first box" : "Open the box"} onPress={() => (next ? go.build(next.id) : go.shelf())} style={{ alignSelf: "stretch" }} />
      </View>
      <Mind workshop={workshop} abilities={plan.abilities} wide={wide} />
    </View>
    <View style={styles.section}>
      <Heading>{plan.drifting.length ? "Something’s drifting" : "Got a minute?"}</Heading>
      <View style={[styles.boxes, wide && styles.row]}>
        {plan.drifting.slice(0, 2).map((one) => <Box key={one.id} title={`Retune ${machineName(workshop, one.id)}`} detail="1 minute" onPress={() => go.retune(one.id)}><PartPicture part={one.part} size={76} /></Box>)}
        {quick.map(({ lesson, kind }) => <Box key={lesson.id} title={lesson.title} detail={kind === "due" ? "Ready to go over again" : `${lesson.subject}, 2 minutes`} onPress={() => go.lesson(lesson.id)}><LearningArtwork art={artworkForLesson(lesson)} thumbnail /></Box>)}
      </View>
    </View>
    <View style={styles.section}>
      <Heading>The line</Heading>
      <Words quiet>Twelve machines that add up to a mind. They build on each other, so go from the top, or open whichever box you like.</Words>
      {chapters.map((chapter) => {
        const done = chapter.machines.every((id) => workshop.machines[id]?.builtAt);
        return <View key={chapter.id} style={[styles.chapter, { backgroundColor: c.surface, borderColor: c.casingEdge }]}>
          <Heading size={19} level={3}>{chapter.title}</Heading><Words quiet>{done ? chapter.finished : chapter.story}</Words>
          <View style={styles.tiles}>{chapter.machines.map((id) => {
            const one = findMachine(id)!, state = machineState(workshop, id, now), built = state === "running" || state === "drifting";
            const title = built ? machineName(workshop, id) : one.title;
            return <Pressable key={id} accessibilityRole="button" accessibilityLabel={`${built ? "See" : "Build"} ${title}`} accessibilityHint={state === "boxed" ? `${one.minutes} minutes` : undefined} onPress={() => (built ? go.machine(id) : go.build(id))}
              style={({ pressed }) => [styles.tile, wide && { flexBasis: "22%" }, fontScale >= 1.3 && { flexBasis: "100%" }, { backgroundColor: built ? colours[workshop.machines[id]!.casing] : c.canvas, borderColor: id === next?.id ? bench.go : "transparent" }, pressed && { opacity: 0.7 }]}>
              <PartPicture part={one.part} size={88} />
              <TileWords title={title} state={state} note={state === "boxed" ? (id === next?.id ? "Up next" : `${one.minutes} minutes`) : undefined} />
            </Pressable>;
          })}</View>
        </View>;
      })}
    </View>
  </View>;
}
/** Words sit on a plate of their own, so they read the same on every casing colour. */
export function TileWords({ title, state, note, detail }: { title: string; state: ReturnType<typeof machineState>; note?: string; detail?: string }) {
  const c = useTone();
  return <View style={[styles.plate, { backgroundColor: c.surface }]}><Words style={{ fontWeight: "700", lineHeight: 23 }}>{title}</Words><Lamp state={state}>{note}</Lamp>{detail && <Words small quiet>{detail}</Words>}</View>;
}
function Round({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  const c = useTone();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.icon, { backgroundColor: c.surface, borderColor: c.casingEdge }, pressed && { opacity: 0.6 }]}><Ionicons name={icon} size={22} color={c.ink} /></Pressable>;
}
export function Box({ title, detail, onPress, children, label = title }: { title: string; detail: string; onPress: () => void; children?: React.ReactNode; label?: string }) {
  const c = useTone();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={detail} onPress={onPress} style={({ pressed }) => [styles.box, { backgroundColor: c.surface, borderColor: c.casingEdge }, pressed && { opacity: 0.7 }]}>
    {children}<View style={{ flex: 1, gap: 2 }}><Words style={{ fontWeight: "700", lineHeight: 23 }}>{title}</Words><Words small quiet>{detail}</Words></View><Ionicons name="chevron-forward" size={20} color={c.muted} />
  </Pressable>;
}
function Mind({ workshop, abilities, wide }: { workshop: Workshop; abilities: string[]; wide: boolean }) {
  const c = useTone();
  const [draft, setDraft] = useState("");
  const latest = [...chapters.flatMap((chapter) => chapter.machines)].reverse().find((id) => workshop.machines[id]?.builtAt);
  const can = abilities.map((ability) => ability.replace(/^It can /, ""));
  return <View style={[styles.mind, { backgroundColor: c.surface, borderColor: c.casingEdge }, wide && { flex: 1, flexDirection: "column", alignItems: "flex-start" }]}>
    <Apprentice size={wide ? 150 : 104} casing={latest && colours[workshop.machines[latest]!.casing]} mood={can.length ? "curious" : "resting"} look={[0.5, 0.2]} />
    <View style={{ flex: wide ? 0 : 1, gap: 6 }}>
      <Heading size={19}>{workshop.mind || "Your apprentice"}</Heading>
      <Words quiet>{can.length ? `Can ${joined(can)}.` : "Can’t do a thing yet."}</Words>
      {can.length > 0 && !workshop.mind && <View style={{ gap: 8 }}><TextField label="Give it a name" value={draft} maxLength={16} onChangeText={setDraft} /><Key label="Save" disabled={!draft.trim()} onPress={() => changeWorkshop((one) => nameMind(one, draft))} style={{ alignSelf: "flex-start" }} /></View>}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  page: { width: "100%", maxWidth: 1080, alignSelf: "center", gap: 20 },
  row: { flexDirection: "row", alignItems: "stretch" },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  round: { flexDirection: "row", gap: 8 },
  icon: { width: 48, height: 48, borderRadius: 16, borderWidth: 1, borderBottomWidth: 4, alignItems: "center", justifyContent: "center" },
  main: { gap: 14 },
  next: { backgroundColor: bench.field, borderRadius: radius.machine, padding: 20, gap: 12 },
  nextArt: { alignItems: "center" },
  mind: { flexDirection: "row", alignItems: "center", gap: 16, padding: 18, borderRadius: radius.panel, borderWidth: 1, borderBottomWidth: 5 },
  section: { gap: 12, marginTop: 8 },
  boxes: { gap: 10 },
  box: { flexGrow: 1, flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 12, minHeight: 96, padding: 12, borderRadius: radius.panel, borderWidth: 1, borderBottomWidth: 5 },
  chapter: { padding: 16, gap: 10, borderRadius: radius.panel, borderWidth: 1, borderBottomWidth: 5 },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { flexBasis: "46%", flexGrow: 1, alignItems: "center", gap: 8, padding: 8, paddingTop: 12, borderRadius: radius.panel, borderWidth: 3 },
  plate: { alignSelf: "stretch", flexGrow: 1, gap: 4, padding: 10, borderRadius: radius.control },
});
