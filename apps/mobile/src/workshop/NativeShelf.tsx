import { useMemo, useState } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { allowed, benchPlan, chapterOf, codingProblems, deeper, dressMachine, machine as findMachine, machineName, machines, machineState, retuneMachine, type AnyBeat, type MachineId } from "@brainbuilder/learning-model";
import { buildAlgorithmsDataStructuresCourse, findLesson } from "@brainbuilder/courseware";
import { foundation } from "@brainbuilder/design-system";
import { TextField } from "../design/components";
import { MachineStage } from "./MachineStage";
import { Box, TileWords, useNow, type GoTo } from "./NativeBench";
import { BenchLayout, CloseKey, useHardwareBack } from "./NativeBuild";
import { Ask, Controls, Levels, Readouts } from "./Panel";
import { Apprentice, CasingPicker, Heading, Key, Lamp, PartPicture, StepTube, Words, useTone } from "./parts";
import { changeWorkshop, countToday, useWorkshop } from "./storage";

const day = 86_400_000;
const { casing: colours, radius } = foundation;
const date = (time: number) => new Date(time).toLocaleDateString(undefined, { day: "numeric", month: "long" });

export function NativeShelf({ go }: { go: GoTo }) {
  const c = useTone();
  const { width, fontScale } = useWindowDimensions();
  const { workshop, ready } = useWorkshop();
  const now = useNow();
  const plan = benchPlan(workshop, now);
  if (!ready) return <View style={{ minHeight: 500 }} />;
  return <View style={styles.page}>
    <Heading level={1} size={27}>Your shelf</Heading>
    {plan.built.length === 0 ? <View style={[styles.card, { alignItems: "center", backgroundColor: c.surface, borderColor: c.casingEdge }]}><Apprentice mood="resting" size={130} /><Heading>Nothing on it yet</Heading><Words quiet style={{ textAlign: "center" }}>Every machine you finish goes here, in the colour you pick. You can run it, open it up and give it a name.</Words><Key kind="go" label={plan.resuming ? "Carry on building" : "Build the first one"} onPress={() => go.build(plan.next!.id)} style={{ alignSelf: "stretch" }} /></View> : <>
      {plan.drifting.length > 0 && <View style={{ gap: 10 }}><Heading>{plan.drifting.length === 1 ? "One machine’s drifting" : `${plan.drifting.length} machines are drifting`}</Heading>{plan.drifting.map((one) => <Box key={one.id} title={`Retune ${machineName(workshop, one.id)}`} detail="1 minute" onPress={() => go.retune(one.id)}><PartPicture part={one.part} size={76} /></Box>)}</View>}
      <View style={styles.tiles}>{machines.map((one) => {
        const state = machineState(workshop, one.id, now), built = state === "running" || state === "drifting";
        const title = built ? machineName(workshop, one.id) : one.title;
        return <Pressable key={one.id} accessibilityRole="button" accessibilityLabel={`${built ? "Run" : "Build"} ${title}`} onPress={() => (built ? go.machine(one.id) : go.build(one.id))}
          style={({ pressed }) => [styles.tile, { flexBasis: fontScale >= 1.3 ? "100%" : width >= 768 ? "30%" : "46%", backgroundColor: built ? colours[workshop.machines[one.id]!.casing] : c.selection }, !built && { opacity: 0.8 }, pressed && { opacity: 0.6 }]}>
          <PartPicture part={one.part} size={112} /><TileWords title={title} state={state} detail={built ? one.known : undefined} />
        </Pressable>;
      })}</View></>}
  </View>;
}

export function NativeShelfMachine({ machineId, go, onClose, onLesson, onPractice }: { machineId: MachineId; go: GoTo; onClose: () => void; onLesson: (id: string) => void; onPractice: (id: string) => void }) {
  const machine = findMachine(machineId)!;
  const { workshop } = useWorkshop();
  const now = useNow();
  const record = workshop.machines[machine.id]!;
  const state = machineState(workshop, machine.id, now);
  const [run, setRun] = useState<unknown>(() => machine.create());
  const [settled, setSettled] = useState<unknown>(run);
  const [scene, setScene] = useState(0);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(record.name ?? "");
  const course = useMemo(() => buildAlgorithmsDataStructuresCourse(), []);
  const lid = (machine.beats as readonly AnyBeat[]).find((beat) => beat.kind === "open") as Extract<AnyBeat, { kind: "open" }>;
  const lessons = deeper[machine.id].lessons.map((id) => ({ id, title: findLesson(course, id)?.title })).filter((one) => one.title);
  const problems = deeper[machine.id].practice.map((id) => ({ id, title: codingProblems.find((problem) => problem.id === id)?.title })).filter((one) => one.title);
  const step = (action: unknown, adjust = false) => { const next = machine.act(run, action); if (next === run) return; setRun(next); if (adjust) setSettled(next); else setBusy(true); };
  const due = record.dueAt ? Math.ceil((record.dueAt - now) / day) : 0;
  useHardwareBack(onClose);
  return <BenchLayout scrollKey={machine.id}
    stage={<MachineStage id={machine.id} state={run} scene={scene} casing={record.casing} open={open ? 1 : 0} style={StyleSheet.absoluteFill} onTap={(action) => { if (!busy && !open && allowed(machine, settled, action)) step(action); }} onSettled={(shown) => { setSettled(shown); setBusy(false); }} />}
    top={<CloseKey icon="arrow-back" label="Back to the shelf" onPress={onClose} />}>
    <View style={{ gap: 6 }}><Heading level={1}>{machineName(workshop, machine.id)}</Heading><Lamp state={state} /></View>
    <View style={styles.keys}><Key label={open ? "Close it" : "Open it up"} disabled={busy} onPress={() => setOpen(!open)} style={{ flexGrow: 1 }} /><Key label="Start over" disabled={busy || open} onPress={() => { const fresh = machine.create(); setRun(fresh); setSettled(fresh); setScene(scene + 1); }} style={{ flexGrow: 1 }} /></View>
    {open ? <Levels levels={lid.levels} /> : <><View accessible accessibilityLiveRegion="polite"><Words>{busy ? "Running…" : machine.say(settled)}</Words></View><Controls controls={machine.controls(settled)} disabled={busy} onAct={(action) => step(action)} onAdjust={(action) => step(action, true)} /><Readouts readouts={machine.read(settled)} /></>}
    <Part title={state === "drifting" ? "It’s drifting" : "In tune"}><Words quiet>{state === "drifting" ? "Three quick questions put it right, and it’ll hold for longer next time." : `Holding well. It’ll want a retune ${due <= 1 ? "tomorrow" : `in ${due} days`}.`}</Words><Key kind={state === "drifting" ? "go" : "plain"} label="Retune it" onPress={() => go.retune(machine.id)} /></Part>
    <Part title="Make it yours"><CasingPicker value={record.casing} onChange={(casing) => changeWorkshop((one) => dressMachine(one, machine.id, { casing }))} /><TextField label="Name" value={name} maxLength={24} placeholder={machine.title} onChangeText={(next) => { setName(next); changeWorkshop((one) => dressMachine(one, machine.id, { name: next })); }} /></Part>
    <Part title="Go further">
      {lessons.map((one) => <Box key={one.id} title={one.title!} detail="Lesson" onPress={() => onLesson(one.id)} />)}
      {problems.map((one) => <Box key={one.id} title={one.title!} detail="Coding" onPress={() => onPractice(one.id)} />)}
      {!lessons.length && !problems.length && <Words quiet>This one feeds the machines after it on the line.</Words>}
      <Key kind="quiet" label="Do the build again" onPress={() => go.build(machine.id)} style={{ alignSelf: "flex-start" }} />
    </Part>
    <Part title="Its story"><Words>People call it {machine.known.charAt(0).toLowerCase() + machine.known.slice(1)}. You built it on {date(record.builtAt!)}, in {chapterOf(machine.id).title}. {record.retunes === 0 ? "It hasn’t been retuned yet." : record.retunes === 1 ? "It’s been retuned once." : `It’s been retuned ${record.retunes} times.`}</Words></Part>
  </BenchLayout>;
}
function Part({ title, children }: { title: string; children: React.ReactNode }) {
  const c = useTone();
  return <View style={[styles.part, { borderColor: c.divider }]}><Heading size={19}>{title}</Heading>{children}</View>;
}

export function NativeRetune({ machineId, onBench, onMachine }: { machineId: MachineId; onBench: () => void; onMachine: () => void }) {
  const machine = findMachine(machineId)!;
  const { workshop } = useWorkshop();
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const questions = machine.retune;
  const title = machineName(workshop, machine.id);
  const over = at >= questions.length;
  const clean = right === questions.length;
  function next() {
    setChosen(null); setAt(at + 1);
    if (at + 1 < questions.length) return;
    changeWorkshop((one) => retuneMachine(one, machine.id, right, questions.length));
    void countToday();
    AccessibilityInfo.announceForAccessibility(right === questions.length ? "Back in tune" : `${right} of ${questions.length}. It’s close.`);
  }
  useHardwareBack(onMachine);
  if (over) {
    const days = Math.max(2, Math.round((workshop.machines[machine.id]!.dueAt! - Date.now()) / day));
    return <View style={styles.page}><Apprentice mood={clean ? "pleased" : "curious"} size={130} /><Heading level={1}>{clean ? "Back in tune" : `${right} of ${questions.length}. It’s close.`}</Heading><Words>{clean ? `${title} should hold for about ${days} days.` : "It’ll come back tomorrow for another go. Running it for a minute helps more than reading about it."}</Words><Key kind="go" label="Back to the bench" onPress={onBench} /><Key kind="quiet" label={`Run ${title}`} onPress={onMachine} /></View>;
  }
  return <View style={styles.page}>
    <Key kind="quiet" label="Leave it for now" onPress={onMachine} style={{ alignSelf: "flex-start" }} />
    <StepTube label="Question" steps={questions.length} current={at} />
    <Heading level={1}>Retune {title}</Heading>
    <Ask key={at} question={questions[at]} state={null} chosen={chosen} onChoose={(option) => { setChosen(option); if (option === questions[at].answer(null)) setRight(right + 1); }} />
    {chosen !== null && <Key kind="go" icon="arrow-forward" label={at + 1 < questions.length ? "Next" : "Finish"} onPress={next} />}
  </View>;
}

const styles = StyleSheet.create({
  page: { width: "100%", maxWidth: 1080, alignSelf: "center", gap: 20 },
  card: { padding: 24, gap: 14, borderRadius: radius.panel, borderWidth: 1, borderBottomWidth: 5 },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tile: { flexGrow: 1, alignItems: "center", gap: 8, padding: 10, paddingTop: 14, borderRadius: radius.panel },
  keys: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  part: { gap: 12, paddingTop: 20, borderTopWidth: 1 },
});
