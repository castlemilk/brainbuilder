import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { allowed, chapterOf, finishMachine, machine as findMachine, machineName, nameMind, reachBeat, stateAt, type AnyBeat, type AnyMachine, type CasingName, type MachineId } from "@brainbuilder/learning-model";
import { foundation } from "@brainbuilder/design-system";
import { TextField } from "../design/components";
import { LearningText as Text } from "../components/LearningText";
import { MachineStage } from "./MachineStage";
import { Ask, Controls, Levels, Readouts } from "./Panel";
import { Apprentice, CasingPicker, Heading, Key, StepTube, Words, useTone } from "./parts";
import { changeWorkshop, countToday, getWorkshop, useWorkshop } from "./storage";

type Leave = { onBench: () => void; onShelf: (id: MachineId) => void };
export function useHardwareBack(onBack: () => void) {
  const latest = useRef(onBack); latest.current = onBack;
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => { latest.current(); return true; });
    return () => back.remove();
  }, []);
}

/** The bench above, the words and controls below. On a tablet they sit side by side. */
export function BenchLayout({ stage, top, children, scrollKey }: { stage: React.ReactNode; top?: React.ReactNode; children: React.ReactNode; scrollKey: string | number }) {
  const c = useTone();
  const { width, height } = useWindowDimensions();
  const wide = width >= 768 || width > height;
  const page = useRef<ScrollView>(null);
  useEffect(() => { page.current?.scrollTo?.({ y: 0, animated: false }); }, [scrollKey]);
  return <View style={[styles.layout, wide && styles.layoutWide]}>
    <View style={wide ? styles.benchWide : { height: Math.round(Math.min(height * 0.42, 420)) }}>{stage}{top && <View style={styles.top}>{top}</View>}</View>
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={[styles.panel, { backgroundColor: c.surface }, wide ? styles.panelWide : styles.panelTall]}>
      <ScrollView ref={page} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.words}>{children}</ScrollView>
    </KeyboardAvoidingView>
  </View>;
}
export function CloseKey({ label, onPress, icon = "close" }: { label: string; onPress: () => void; icon?: "close" | "arrow-back" }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} style={({ pressed }) => [styles.close, pressed && { opacity: 0.7 }]}><Ionicons name={icon} size={24} color={foundation.bench.ink} /></Pressable>;
}

export function NativeBuild({ machineId, ...leave }: { machineId: MachineId } & Leave) {
  const { ready } = useWorkshop();
  const machine = findMachine(machineId)!;
  // The saved place has to be known before the lesson starts.
  if (!ready) return <View style={styles.layout} />;
  return <Lesson key={machine.id} machine={machine} {...leave} />;
}

function Lesson({ machine, onBench, onShelf }: { machine: AnyMachine } & Leave) {
  const c = useTone();
  const beats = machine.beats as readonly AnyBeat[];
  const { workshop } = useWorkshop();
  const [again] = useState(() => !!getWorkshop().machines[machine.id]?.builtAt);
  const [at, setAt] = useState(() => { const record = getWorkshop().machines[machine.id]; return record?.builtAt ? 0 : Math.min(record?.beat ?? 0, beats.length); });
  const [state, setState] = useState<unknown>(() => stateAt(machine, Math.min(at, beats.length - 1)));
  const [scene, setScene] = useState(0);
  const [busy, setBusy] = useState(false);
  const [hurry, setHurry] = useState(false);
  const [settled, setSettled] = useState<unknown>(state);
  const [ran, setRan] = useState(false);
  const [solved, setSolved] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const [level, setLevel] = useState(-1);
  const [hint, setHint] = useState(false);
  const queue = useRef<unknown[]>([]);
  const beat = beats[at];
  const finishing = at >= beats.length;
  const leave = () => (again ? onShelf(machine.id) : onBench());
  useHardwareBack(leave);
  useEffect(() => { changeWorkshop((one) => reachBeat(one, machine.id, at)); AccessibilityInfo.announceForAccessibility(beats[at]?.title ?? "It works, and it’s yours"); }, [at, machine, beats]);

  function go(next: number) {
    const following = beats[next];
    setRan(false); setSolved(false); setChosen(null); setLevel(-1); setHint(false); setBusy(false); setHurry(false);
    queue.current = [];
    if (following?.setup || next < at) {
      const fresh = next < at ? stateAt(machine, next) : following!.setup!(state);
      setState(fresh); setSettled(fresh); setScene((one) => one + 1);
    }
    setAt(next);
  }
  function step(action: unknown) {
    const next = machine.act(state, action);
    if (next === state) return;
    setBusy(true);
    setState(next);
  }
  function play([first, ...rest]: readonly unknown[]) { queue.current = [...rest]; step(first); }
  /** Dials and switches follow your hand. They never lock the controls while the machine catches up. */
  function adjust(action: unknown) { const next = machine.act(state, action); setState(next); setSettled(next); }
  function onSettled(shown: unknown) {
    setSettled(shown);
    if (queue.current.length) {
      const next = machine.act(shown, queue.current.shift());
      if (next !== shown) { setState(next); return; }
      queue.current = [];
    }
    setBusy(false); setHurry(false);
    if (beat?.kind === "play" && beat.goal(shown)) setSolved(true);
  }

  const done = !beat || (beat.kind === "watch" ? ran && !busy : beat.kind === "play" ? solved : beat.kind === "predict" ? chosen !== null && !busy : beat.kind === "open" ? level >= 0 : chosen !== null);
  const controls = beat?.kind === "play" ? machine.controls(settled).filter((control) => !beat.controls || beat.controls.includes(control.id)) : [];
  const says = !beat || beat.kind === "open" || beat.kind === "elsewhere" || beat.kind === "predict" || (beat.kind === "watch" && !ran) ? null
    : busy ? "Running…" : beat.kind === "watch" ? beat.after : machine.say(settled);
  useEffect(() => { if (Platform.OS === "ios" && says && !busy) AccessibilityInfo.announceForAccessibility(solved && beat?.kind === "play" ? `${says} ${beat.done}` : says); }, [says, busy, solved]);

  return <BenchLayout scrollKey={at}
    stage={<MachineStage id={machine.id} state={state} scene={scene} casing={workshop.machines[machine.id]?.casing} open={beat?.kind === "open" && level >= 0 ? 1 : 0} hurry={hurry} onSettled={onSettled} style={StyleSheet.absoluteFill}
      onTap={(action) => { if (beat?.kind === "play" && !busy && !solved && allowed(machine, settled, action, beat.controls)) step(action); }} />}
    top={<><CloseKey label="Leave this machine. Your place is kept." onPress={leave} /><StepTube onBench centred steps={beats.length + 1} current={Math.min(at, beats.length)} /></>}>
    {finishing ? <Keep machine={machine} again={again} onBack={() => go(beats.length - 1)} onBench={onBench} onShelf={onShelf} /> : <>
      <Heading level={1} size={24}>{beat.title}</Heading>
      <Words>{beat.text}</Words>
      {beat.kind === "play" && !solved && <Controls controls={controls} disabled={busy} onAct={step} onAdjust={adjust} />}
      {beat.kind === "predict" && <Ask question={beat.question} state={beat.setup ? beat.setup(state) : state} chosen={chosen} settled={!busy} onChoose={(option) => { setChosen(option); play(beat.run); }} />}
      {beat.kind === "elsewhere" && <Ask question={beat.question} state={state} chosen={chosen} onChoose={setChosen} />}
      {beat.kind === "open" && level >= 0 && <Levels levels={beat.levels.slice(0, level + 1)} />}
      {says && <View accessible accessibilityLiveRegion="polite" style={[styles.says, { backgroundColor: c.selection }]}><Words>{solved && beat.kind === "play" ? <><Text style={{ fontSize: 17, lineHeight: 26, fontWeight: "700", color: c.ink }}>{says} </Text>{beat.done}</> : says}</Words></View>}
      {hint && beat.kind === "play" && !solved && <View style={[styles.hint, { backgroundColor: c.warningSurface }]}><Words tone={c.warning}>{beat.hint}</Words></View>}
      <View style={styles.keys}>
        {busy && <Key label="Skip ahead" disabled={hurry} onPress={() => setHurry(true)} />}
        {!busy && beat.kind === "watch" && !ran && <Key kind="go" label={beat.label} onPress={() => { setRan(true); play(beat.run); }} style={styles.main} />}
        {!busy && beat.kind === "open" && level < beat.levels.length - 1 && <Key kind={level < 0 ? "go" : "plain"} label={level < 0 ? "Take the lid off" : "Go deeper"} onPress={() => setLevel(level + 1)} style={styles.main} />}
        {!busy && done && <Key kind="go" icon="arrow-forward" label={at + 1 < beats.length ? "Next" : "Finish it"} onPress={() => go(at + 1)} style={styles.main} />}
        {!busy && beat.kind === "play" && !solved && !hint && <Key kind="quiet" label="Give me a hint" onPress={() => setHint(true)} />}
      </View>
      {beat.kind !== "open" && beat.kind !== "elsewhere" && <Readouts readouts={machine.read(settled)} />}
      {at > 0 && !busy && <Key kind="quiet" label="Back a step" onPress={() => go(at - 1)} style={{ alignSelf: "flex-start" }} />}
    </>}
  </BenchLayout>;
}

/** The machine becomes theirs: a colour, a name and a place on the shelf. */
function Keep({ machine, again, onBack, onBench, onShelf }: { machine: AnyMachine; again: boolean; onBack: () => void } & Leave) {
  const { workshop } = useWorkshop();
  const record = workshop.machines[machine.id];
  const [name, setName] = useState(record?.name ?? "");
  const [mind, setMind] = useState(workshop.mind);
  const [kept, setKept] = useState(false);
  const casing: CasingName = record?.casing ?? "chalk";
  const chapter = useMemo(() => chapterOf(machine.id), [machine]);
  function keep() {
    changeWorkshop((one) => finishMachine(mind.trim() ? nameMind(one, mind) : one, machine.id, { name, casing }));
    if (again) return onShelf(machine.id);
    void countToday();
    setKept(true);
    AccessibilityInfo.announceForAccessibility(machine.ability);
  }
  if (kept) {
    const last = chapter.machines.every((id) => workshop.machines[id]?.builtAt);
    return <View style={styles.keep}>
      <Apprentice mood="pleased" size={130} casing={foundation.casing[casing]} />
      <Heading level={1} size={24}>{last ? `${chapter.title}: finished` : machine.ability}</Heading>
      <Words>{last ? chapter.finished : `${machineName(workshop, machine.id)} is on your shelf. It’ll drift a little in a couple of days, and a quick retune fixes that.`}</Words>
      <View style={styles.keys}><Key kind="go" label="Back to the bench" onPress={onBench} style={styles.main} /><Key kind="quiet" label="See it on the shelf" onPress={() => onShelf(machine.id)} /></View>
    </View>;
  }
  return <View style={styles.keep}>
    <Heading level={1} size={24}>It works, and it’s yours</Heading>
    <Words>{workshop.mind || "Your apprentice"} just got something new: {machine.ability.replace(/^It/, "it")}. Pick a colour and call it what you like.</Words>
    <CasingPicker value={casing} onChange={(next) => changeWorkshop((one) => ({ ...one, machines: { ...one.machines, [machine.id]: { ...one.machines[machine.id]!, casing: next } } }))} />
    <TextField label="Name for this machine" value={name} onChangeText={setName} placeholder={machine.title} maxLength={24} description={`People outside call it: ${machine.known.toLowerCase()}`} />
    {!workshop.mind && <TextField label="Name for your apprentice" value={mind} onChangeText={setMind} placeholder="Pip" maxLength={16} />}
    <View style={styles.keys}><Key kind="go" label={again ? "Save it" : "Put it on the shelf"} onPress={keep} style={styles.main} /><Key kind="quiet" label="Back a step" onPress={onBack} /></View>
  </View>;
}

const styles = StyleSheet.create({
  layout: { flex: 1, backgroundColor: foundation.bench.field },
  layoutWide: { flexDirection: "row-reverse" },
  benchWide: { flex: 1 },
  top: { position: "absolute", top: 12, left: 12, right: 12, flexDirection: "row", alignItems: "center", gap: 12 },
  close: { width: 48, height: 48, borderRadius: 24, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
  panel: { flex: 1, overflow: "hidden" },
  panelTall: { borderTopLeftRadius: 26, borderTopRightRadius: 26 },
  panelWide: { flex: 0, width: 420, maxWidth: "50%", borderTopRightRadius: 26, borderBottomRightRadius: 26 },
  words: { padding: 20, paddingTop: 24, paddingBottom: 40, gap: 16 },
  says: { padding: 14, borderRadius: foundation.radius.control },
  hint: { padding: 14, borderRadius: foundation.radius.control },
  keys: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 },
  main: { flexGrow: 1 },
  keep: { gap: 18 },
});
