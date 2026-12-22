import { redKey, redKeyInk } from "../design/learning-theme";
import { Image } from "react-native";
import { AnswerGroup, LessonPosition } from "../design/reference-components";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Linking, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import {
  advanceDPChallenge, createDPWorkshop, dpWorkshopComplete, dpWorkshopSummary,
  dynamicProgrammingLessons, dynamicProgrammingSources, dynamicProgrammingStages,
  revealDPSolution, selectDPChallenge, submitDPChallenge, useDPHint,
  type DPBoard, type DPLesson, type DPWorkshopState
} from "@brainbuilder/courseware";
import { codingProblems } from "@brainbuilder/learning-model";
import { emptyNativeDPState, loadNativeDP, saveNativeDP, type NativeDPState } from "./storage";
import { NativeLessonIntuition } from "../intuition/NativeIntuitionWorkshop";
import { useLabAppearance } from "../design/lab-theme";
import { LearningText as Text } from "../components/LearningText";

function useDPAppearance() {
  const { colors: c, displayFont } = useLabAppearance();
  const { fontScale } = useWindowDimensions();
  const palette = useMemo(() => ({ paper: c.paper, surface: c.surface, ink: c.ink, muted: c.muted,
    line: c.line, boundary: c.boundary, accent: c.action, onAction: c.actionText,
    selected: c.selected, active: c.action, error: c.errorText, errorSurface:c.error, success:c.tealInk, successSurface:c.teal, code: c.surface, codeText: c.ink }), [c]);
  const styles = useMemo(() => makeStyles(palette, displayFont, fontScale), [palette, displayFont, fontScale]);
  return { palette, styles };
}
type Palette = Record<"paper" | "surface" | "ink" | "muted" | "line" | "boundary" | "accent" | "onAction" | "selected" | "active" | "error" | "errorSurface" | "success" | "successSurface" | "code" | "codeText", string>;
type Styles = ReturnType<typeof makeStyles>;

export function NativeDynamicProgrammingLaunch({ onStart }: { onStart: () => void }) {
  const { styles } = useDPAppearance();
  return <Pressable accessibilityRole="button" accessibilityLabel="Open Dynamic programming course" onPress={onStart} style={({ pressed }) => [styles.launch, pressed && styles.pressed]}>
    <Text style={styles.title}>Dynamic programming</Text>
    <Text style={styles.body}>16 lessons · 48 challenges. Name the state, build a table, then solve a fresh variation.</Text>
    <Text style={styles.link}>Explore the path →</Text>
  </Pressable>;
}

export function NativeDynamicProgrammingCourse({ initialLessonId, onClose, onPractice, navigationInset = 0 }: {
  initialLessonId?: string; onClose: () => void; onPractice: (problemId: string, lessonId?: string) => void; navigationInset?: number;
}) {
  const { palette, styles } = useDPAppearance();
  const [data, setData] = useState<NativeDPState>(emptyNativeDPState);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [selectedId, setSelectedId] = useState(initialLessonId);
  const [pane, setPane] = useState<"Explain" | "Challenges">("Explain");
  const [traceIndex, setTraceIndex] = useState(0);
  const [language, setLanguage] = useState<"javascript" | "python">("javascript");
  const latest = useRef(data);
  const hydrated = useRef(false);
  const scroll = useRef<ScrollView>(null);
  latest.current = data;
  const lesson = dynamicProgrammingLessons.find(item => item.id === selectedId);
  const workshop = lesson ? data.workshops[lesson.id] ?? createDPWorkshop(lesson) : undefined;
  const challenge = lesson && workshop ? lesson.challenges[workshop.currentChallenge] : undefined;
  const evidence = challenge && workshop ? workshop.evidence[challenge.id] : undefined;
  const draftKey = lesson && challenge ? `${lesson.id}:${challenge.id}` : "";
  const answer = data.drafts[draftKey] ?? evidence?.answer ?? {};
  const summary = lesson && workshop ? dpWorkshopSummary(lesson, workshop) : undefined;

  useEffect(() => {
    let active = true;
    void loadNativeDP().then(saved => {
      if (!active) return;
      const initial = dynamicProgrammingLessons.find(item => item.id === initialLessonId);
      const loaded = initial ? { ...saved.state, selectedLessonId: initial.id, workshops: { ...saved.state.workshops, [initial.id]: saved.state.workshops[initial.id] ?? createDPWorkshop(initial) } } : saved.state;
      latest.current = loaded;
      if (initial) setTraceIndex(loaded.tracePositions[initial.id] ?? 0);
      setData(loaded); setNotice(saved.notice ?? ""); hydrated.current = true; setReady(true);
    });
    return () => { active = false; if (hydrated.current) void saveNativeDP(latest.current).catch(() => {}); };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      void saveNativeDP(data).catch(() => setNotice("Progress stays available in this visit. Device storage is unavailable; check free space before closing the app."));
    }, 250);
    return () => clearTimeout(timer);
  }, [data, ready]);

  function commit(next: NativeDPState) { latest.current = next; setData(next); }
  function chooseLesson(id?: string) {
    setSelectedId(id); setPane("Explain"); setTraceIndex(id ? latest.current.tracePositions[id] ?? 0 : 0);
    if (id) {
      const selected = dynamicProgrammingLessons.find(item => item.id === id);
      if (selected) commit({ ...latest.current, selectedLessonId: id, workshops: { ...latest.current.workshops, [id]: latest.current.workshops[id] ?? createDPWorkshop(selected) } });
    }
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  function updateWorkshop(change: (item: DPLesson, current: DPWorkshopState) => DPWorkshopState) {
    if (!lesson) return;
    const current = latest.current;
    const next = change(lesson, current.workshops[lesson.id] ?? createDPWorkshop(lesson));
    commit({ ...current, selectedLessonId: lesson.id, workshops: { ...current.workshops, [lesson.id]: next } });
    const activeChallenge = lesson.challenges[next.currentChallenge];
    const message = next.evidence[activeChallenge.id]?.feedback;
    if (message) AccessibilityInfo.announceForAccessibility(message);
  }
  function setAnswer(field: string, value: string) {
    if (!lesson || !challenge || evidence?.passed) return;
    const current = latest.current;
    const saved = current.drafts[draftKey] ?? current.workshops[lesson.id]?.evidence[challenge.id]?.answer ?? {};
    commit({ ...current, selectedLessonId: lesson.id, workshops: { ...current.workshops, [lesson.id]: current.workshops[lesson.id] ?? createDPWorkshop(lesson) }, drafts: { ...current.drafts, [draftKey]: { ...saved, [field]: value } } });
  }
  function checkAnswer() {
    if (!lesson || !challenge) return;
    updateWorkshop((item, current) => submitDPChallenge(item, current, latest.current.drafts[draftKey] ?? current.evidence[challenge.id]?.answer ?? {}));
  }
  function hint() {
    if (!lesson || !challenge || !workshop || evidence?.passed) return;
    const hintIndex = evidence?.hintsUsed ?? 0;
    updateWorkshop(useDPHint);
    if (challenge.hints[hintIndex]) AccessibilityInfo.announceForAccessibility(`Hint ${hintIndex + 1}: ${challenge.hints[hintIndex]}`);
  }
  function reveal() {
    if (!challenge || evidence?.passed || evidence?.revealed) return;
    updateWorkshop(revealDPSolution);
    AccessibilityInfo.announceForAccessibility(`Worked solution revealed. ${challenge.solution.join(" ")}`);
  }
  function moveChallenge(index: number, advance = false) {
    if (!lesson || !workshop) return;
    const before = latest.current.workshops[lesson.id] ?? createDPWorkshop(lesson);
    const next = advance ? advanceDPChallenge(lesson, before) : selectDPChallenge(lesson, before, index);
    updateWorkshop(() => next);
    if (next.currentChallenge !== before.currentChallenge) {
      scroll.current?.scrollTo({ y: 0, animated: false });
      AccessibilityInfo.announceForAccessibility(`Challenge ${index + 1}: ${lesson.challenges[index].title}. ${lesson.challenges[index].prompt}`);
    }
  }
  function stepTrace(index: number) {
    if (!lesson || index < 0 || index >= lesson.trace.length) return;
    setTraceIndex(index);
    AccessibilityInfo.announceForAccessibility(`Worked example step ${index + 1}: ${lesson.trace[index].title}. ${lesson.trace[index].explanation}`);
    const current = latest.current;
    commit({ ...current, selectedLessonId: lesson.id, workshops: { ...current.workshops, [lesson.id]: current.workshops[lesson.id] ?? createDPWorkshop(lesson) }, tracePositions: { ...current.tracePositions, [lesson.id]: index } });
  }
  function openSource(url: string) {
    void Linking.openURL(url).catch(() => {
      const message = "This source could not be opened. The explanation and practice challenges are available here.";
      setNotice(message); AccessibilityInfo.announceForAccessibility(message);
    });
  }
  const button = (label: string, onPress: () => void, options: { disabled?: boolean; selected?: boolean; primary?: boolean; quiet?: boolean; accessibilityLabel?: string } = {}) => <Pressable key={label} accessibilityRole="button" accessibilityLabel={options.accessibilityLabel ?? label} accessibilityState={{ disabled: !!options.disabled, selected: !!options.selected }} disabled={options.disabled} onPress={onPress} style={({ pressed }) => [styles.button, options.quiet && styles.quietButton, options.selected && styles.selectedButton, options.primary && styles.primaryButton, options.disabled && styles.disabled, pressed && styles.pressed]}><Text style={[styles.buttonText, options.primary && { color: redKeyInk }]}>{label}</Text></Pressable>;
  const completed = dynamicProgrammingLessons.filter(item => data.workshops[item.id] && dpWorkshopComplete(item, data.workshops[item.id])).length;
  const nextRecommended = dynamicProgrammingLessons.find(item => !data.workshops[item.id] || !dpWorkshopComplete(item, data.workshops[item.id]));

  return <ScrollView ref={scroll} style={[styles.screen, { marginLeft: navigationInset }]} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
    {button("Close dynamic programming", onClose, { quiet: true })}
    {!ready ? <Text style={styles.body}>Loading your challenge progress…</Text> : lesson && workshop && challenge && summary ? <>
      {button("All DP lessons", () => chooseLesson(), { quiet: true })}
      <Text accessibilityRole="header" style={styles.title}>{lesson.title}</Text>
      <Text style={styles.caption}>Stage {lesson.stage} · Workshop {dynamicProgrammingLessons.indexOf(lesson) + 1} / {dynamicProgrammingLessons.length}</Text>
      <Text style={styles.body}>{lesson.summary}</Text>
      <Text style={styles.caption}>{summary.completed}/{summary.total} challenges passed · {summary.firstAttemptCorrect} first tries without help · {summary.assisted} completed with help</Text>
      {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
      <View style={styles.actions}>{(["Explain", "Challenges"] as const).map(item => button(item, () => { setPane(item); scroll.current?.scrollTo({ y: 0, animated: false }); }, { selected: pane === item }))}</View>
      {pane === "Explain" ? <>
        <View style={styles.panel}><Text accessibilityRole="header" style={styles.heading}>Worked example, one step at a time</Text><LessonPosition steps={lesson.trace.map(item=>item.title)} current={traceIndex} label="Worked example position" compact/><Text style={styles.heading}>{lesson.trace[traceIndex].title}</Text><Text style={styles.body}>{lesson.trace[traceIndex].explanation}</Text><NativeDPBoard board={lesson.trace[traceIndex].board} styles={styles} palette={palette} /><View style={styles.actions}>{button("Previous trace step", () => stepTrace(traceIndex - 1), { disabled: traceIndex === 0 })}{button("Next trace step", () => stepTrace(traceIndex + 1), { disabled: traceIndex === lesson.trace.length - 1 })}</View></View>
        <NativeLessonIntuition lessonId={lesson.id} />
        {lesson.prerequisites.length ? <View style={styles.panel}><Text accessibilityRole="header" style={styles.heading}>Before this lesson</Text>{lesson.prerequisites.map(id => { const prerequisite = dynamicProgrammingLessons.find(item => item.id === id); return prerequisite ? button(prerequisite.title, () => chooseLesson(id), { accessibilityLabel: `Read prerequisite ${prerequisite.title}` }) : null; })}</View> : null}
        <View style={styles.panel}><Text accessibilityRole="header" style={styles.heading}>What you’ll learn</Text>{lesson.objectives.map(objective => <Text key={objective} style={styles.body}>• {objective}</Text>)}</View>
        {[
          ["When to use it", lesson.recognition], ["What the state means", lesson.stateMeaning],
          ["Build the recurrence", lesson.recurrence], ["Seed the base cases", lesson.baseCases],
          ["Choose the evaluation order", lesson.evaluationOrder], ["Why it works", lesson.why], ["What stays true", lesson.invariant]
        ].map(([heading, body]) => <View key={heading} style={styles.panel}><Text accessibilityRole="header" style={styles.heading}>{heading}</Text><Text style={styles.body}>{body}</Text></View>)}

        <View style={styles.panel}><Text accessibilityRole="header" style={styles.heading}>Implement the state transition</Text><Text selectable style={styles.body}>{lesson.example.functionName}({lesson.example.args.map(value => JSON.stringify(value)).join(", ")}) returns {JSON.stringify(lesson.example.expected)}</Text><View style={styles.actions}>{button("JavaScript", () => setLanguage("javascript"), { selected: language === "javascript" })}{button("Python", () => setLanguage("python"), { selected: language === "python" })}</View><ScrollView horizontal accessibilityLabel={`${language === "javascript" ? "JavaScript" : "Python"} implementation`} style={styles.codeViewport}><Text selectable style={styles.code}>{lesson[language]}</Text></ScrollView><Text style={styles.body}>Time: {lesson.complexity.time}</Text><Text style={styles.body}>Space: {lesson.complexity.space}</Text><Text accessibilityRole="header" style={styles.heading}>Common mistakes</Text>{lesson.pitfalls.map(pitfall => <Text key={pitfall} style={styles.body}>• {pitfall}</Text>)}</View>
        {button("Start the incremental challenges", () => { setPane("Challenges"); scroll.current?.scrollTo({ y: 0, animated: false }); }, { primary: true })}
      </> : <>
        <View style={styles.panel}><Text accessibilityRole="header" style={styles.heading}>Your challenge sequence</Text><LessonPosition steps={["Guided decision","Apply the idea","Transfer to a new case"]} current={workshop.currentChallenge} label="Challenge position"/><Text style={styles.body}>Complete each challenge before the next. Hints and worked solutions help you reason; check your answer to continue.</Text><View style={styles.actions}>{lesson.challenges.map((item, index) => button(`${index + 1}. ${item.level}`, () => moveChallenge(index), { selected: index === workshop.currentChallenge, disabled: !lesson.challenges.slice(0, index).every(previous => workshop.evidence[previous.id]?.passed), accessibilityLabel: `Open challenge ${index + 1}: ${item.title}` }))}</View></View>
        <View style={styles.panel}><Text accessibilityRole="header" style={styles.heading}>{challenge.title}</Text><Text style={styles.caption}>Challenge {workshop.currentChallenge + 1} / {lesson.challenges.length} · {challenge.level}</Text><Text style={styles.body}>{challenge.prompt}</Text>{challenge.context.map((context, index) => <Text key={index} style={styles.body}>{context}</Text>)}{challenge.board ? <NativeDPBoard board={challenge.board} styles={styles} palette={palette} /> : null}
          {challenge.kind === "choice" ? <AnswerGroup label="Choose your answer" options={challenge.options.map(option=>({value:option.id,label:option.label}))} value={answer.choice??""} disabled={!!evidence?.passed} onChange={value=>setAnswer("choice",value)}/> : challenge.fields.map(field => <View key={field.id} style={styles.field}><Text style={styles.body}>{field.label}</Text><TextInput accessibilityLabel={field.label} value={answer[field.id] ?? ""} onChangeText={value => setAnswer(field.id, value)} editable={!evidence?.passed} keyboardType={Platform.OS === "ios" ? "numbers-and-punctuation" : "default"} returnKeyType="done" maxLength={100} style={styles.input} placeholder="Enter an integer" placeholderTextColor={palette.muted} /></View>)}
          {button("Check answer", checkAnswer, { primary: true, disabled: !!evidence?.passed })}
          {evidence?.feedback ? <View accessibilityLiveRegion="polite"><Text accessibilityRole="alert" style={[styles.feedback, { padding:16,borderRadius:12,color:evidence.passed?palette.success:palette.error,backgroundColor:evidence.passed?palette.successSurface:palette.errorSurface }]}>{evidence.feedback}</Text></View> : null}
          <Text style={styles.caption}>{evidence?.attempts ?? 0} checked attempts · {evidence?.hintsUsed ?? 0} hints used{evidence?.revealed ? " · solution revealed" : ""}</Text>
          <View style={styles.actions}>{button(`Reveal hint ${(evidence?.hintsUsed ?? 0) + 1}`, hint, { disabled: !!evidence?.passed || (evidence?.hintsUsed ?? 0) >= challenge.hints.length })}{button("Reveal worked solution", reveal, { disabled: !!evidence?.passed || !!evidence?.revealed })}</View>
          {challenge.hints.slice(0, evidence?.hintsUsed ?? 0).map((hint, index) => <Text key={hint} style={styles.body}>Hint {index + 1}: {hint}</Text>)}
          {evidence?.revealed || evidence?.passed ? <View style={styles.solution}><Text accessibilityRole="header" style={styles.heading}>{evidence.passed ? "Why this answer works" : "Reason it through"}</Text>{challenge.solution.map((step, index) => <Text key={index} style={styles.body}>{index + 1}. {step}</Text>)}</View> : null}
          {workshop.currentChallenge < lesson.challenges.length - 1 ? button("Next challenge", () => moveChallenge(workshop.currentChallenge + 1, true), { disabled: !evidence?.passed, primary: true }) : !dpWorkshopComplete(lesson, workshop) ? <Text style={styles.caption}>Check the transfer challenge to complete this lesson.</Text> : <View style={styles.solution}><Text accessibilityRole="header" style={styles.heading}>Lesson challenges complete</Text><Text style={styles.body}>{summary.assisted ? "You completed the challenges with help. Keep the state and transition in mind when you try a fresh coding problem." : "All three challenges passed. Carry the state and transition into a fresh coding problem."}</Text>{dynamicProgrammingLessons[dynamicProgrammingLessons.indexOf(lesson) + 1] ? button("Continue to the next lesson", () => chooseLesson(dynamicProgrammingLessons[dynamicProgrammingLessons.indexOf(lesson) + 1].id), { primary: true }) : <Text style={styles.body}>You’ve reached the end of the path. Revisit a lesson or put the techniques to work in coding practice.</Text>}</View>}
        </View>
      </>}
      {lesson.practiceProblemIds.length ? <View style={styles.panel}><Text accessibilityRole="header" style={styles.heading}>Put it into code</Text><Text style={styles.body}>Open the editor and implement the technique. Coding completion is recorded when your full test submission passes.</Text>{lesson.practiceProblemIds.map(id => button(`Practice ${codingProblems.find(problem => problem.id === id)?.title ?? id}`, () => onPractice(id, lesson.id)))}</View> : null}
      <View style={styles.panel}><Text accessibilityRole="header" style={styles.heading}>Sources and further reading</Text>{lesson.sourceIds.map(id => { const source = dynamicProgrammingSources.find(item => item.id === id); return source ? <View key={id} style={styles.source}><Text style={styles.body}>{source.section}</Text><Text style={styles.caption}>{source.scope}</Text>{button(source.title, () => openSource(source.url), { accessibilityLabel: `Open source ${source.title}` })}</View> : null; })}</View>
    </> : <>
      <View style={styles.introduction}><Text accessibilityRole="header" style={styles.title}>Build the answer from smaller answers</Text><Image source={require("../../../../packages/design-system/assets/reference-v1/connected-study.png")} accessible={false} resizeMode="contain" style={{width:160,height:100,alignSelf:"center"}}/></View><Text style={styles.body}>Learn what to remember, why a recurrence works, and which direction to fill a table. Every lesson moves from a guided decision to a fresh variation.</Text><Text style={styles.caption}>{dynamicProgrammingLessons.length} lessons · {dynamicProgrammingLessons.reduce((total, item) => total + item.challenges.length, 0)} challenges · {completed} lessons completed</Text>
      {notice ? <Text accessibilityRole="alert" style={styles.notice}>{notice}</Text> : null}
      {data.selectedLessonId ? button("Resume your last lesson", () => chooseLesson(data.selectedLessonId), { primary: true }) : nextRecommended ? button("Start the path", () => chooseLesson(nextRecommended.id), { primary: true }) : null}
      {nextRecommended && data.selectedLessonId ? button(`Recommended next: ${nextRecommended.title}`, () => chooseLesson(nextRecommended.id)) : null}
      <Text style={styles.body}>Follow the recommended order, or browse any lesson. Later lessons build on the prerequisites listed inside them.</Text>
      {dynamicProgrammingStages.map(stage => <View key={stage.id} style={styles.panel}><View style={styles.actions}><Text accessibilityRole="header" style={styles.heading}>{stage.title}</Text><Text style={styles.caption}>Stage {stage.id}</Text></View><Text style={styles.body}>{stage.summary}</Text>{dynamicProgrammingLessons.filter(item => item.stage === stage.id).map(item => <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`Open DP lesson ${item.title}`} onPress={()=>chooseLesson(item.id)} style={({pressed})=>[styles.lessonCard,pressed&&styles.pressed]}><Text style={[styles.rowTitle,item.id===nextRecommended?.id&&{color:palette.accent}]}>{item.title}</Text><Text style={styles.body}>{item.summary}</Text><Text style={styles.caption}>{item.id===nextRecommended?.id?"Next lesson · ":""}{data.workshops[item.id] ? dpWorkshopSummary(item, data.workshops[item.id]).completed : 0}/{item.challenges.length} challenges passed</Text></Pressable>)}</View>)}
    </>}
  </ScrollView>;
}

function NativeDPBoard({ board, styles, palette }: { board: DPBoard; styles: Styles; palette: Palette }) {
  return <View style={styles.board}><Text style={styles.body}>{board.caption}</Text><Text style={styles.caption}>Read each value by its row and column. Highlighted cells include a written role.</Text><ScrollView horizontal accessibilityLabel={board.caption} showsHorizontalScrollIndicator><View><View style={styles.boardRow}><Text style={styles.cell}>Row / column</Text>{board.columnLabels.map((column, index) => <Text key={index} style={[styles.cell, styles.cellHeader]}>{column}</Text>)}</View>{board.cells.map((row, rowIndex) => <View key={rowIndex} style={styles.boardRow}><Text style={[styles.cell, styles.cellHeader]}>{board.rowLabels[rowIndex]}</Text>{row.map((value, columnIndex) => { const active = board.activeCells?.some(([r, c]) => r === rowIndex && c === columnIndex); const dependency = board.dependencyCells?.some(([r, c]) => r === rowIndex && c === columnIndex); const role = active ? "current state" : dependency ? "dependency" : ""; return <View key={columnIndex} style={[styles.cellBox, active && { backgroundColor: palette.active }, dependency && { backgroundColor: palette.selected }]}><Text accessibilityLabel={`Row ${board.rowLabels[rowIndex]}, column ${board.columnLabels[columnIndex]}: ${value ?? "unknown"}${role ? `, ${role}` : ""}`} style={[styles.cellValue,active&&{color:palette.onAction}]}>{value ?? "?"}</Text>{role ? <Text style={[styles.cellRole,active&&{color:palette.onAction}]}>{role}</Text> : null}</View>; })}</View>)}</View></ScrollView></View>;
}

function makeStyles(palette: Palette, displayFont?: string, fontScale = 1) {
  const cellWidth = 110 * Math.max(1, fontScale);
  return StyleSheet.create({
    introduction: { gap:16 },
    screen: { flex: 1, backgroundColor: palette.paper }, content: { padding: 20, gap: 20, paddingBottom: fontScale >= 1.3 ? 220 : 118, maxWidth: 920, width: "100%", alignSelf: "center" },
    launch: { minHeight: 120, gap: 8, backgroundColor: palette.surface, borderColor: palette.line, borderWidth: 1, borderRadius: 16, padding: 20, marginBottom: 16 },
    kicker: { color: palette.muted, fontSize: 14, lineHeight: 22, fontWeight: "500" }, title: { color: palette.ink, fontFamily: displayFont, fontSize: fontScale>=1.3?22:32, lineHeight: fontScale>=1.3?30:40, fontWeight: "700" },
    heading: { color: palette.ink, fontFamily: displayFont, fontSize: fontScale>=1.3?20:24, lineHeight: fontScale>=1.3?28:32, fontWeight: "600" }, body: { color: palette.ink, fontSize: 17, lineHeight: 26 }, caption: { color: palette.muted, fontSize: 15, lineHeight: 23 }, link: { color: palette.accent, fontSize: 17, fontWeight: "600", lineHeight: 26 },
    panel: { borderColor: palette.line, borderTopWidth: 1, paddingTop: 24, gap: 14 },
    actions: { flexDirection: "row", flexWrap: "wrap", gap: 10 }, choices: { gap: 10 },
    button: { minHeight: 48, justifyContent: "center", paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: palette.boundary, backgroundColor: palette.surface },
    quietButton: { alignSelf: "flex-start", backgroundColor: "transparent", borderWidth: 0, paddingHorizontal: 0 },
    buttonText: { color: palette.ink, fontSize: 17, lineHeight: 24, fontWeight: "600", flexShrink: 1 }, selectedButton: { backgroundColor: palette.selected, borderColor: palette.accent, borderWidth: 2 }, primaryButton: { minHeight: 52, ...redKey }, disabled: { opacity: 0.5 }, pressed: { opacity: 0.75 },
    notice: { color: palette.error, fontSize: 16, lineHeight: 24 }, feedback: { fontSize: 17, lineHeight: 26, fontWeight: "600" },
    field: { gap: 8 }, input: { minHeight: 48, borderWidth: 1, borderColor: palette.line, borderRadius: 10, padding: 12, backgroundColor: palette.paper, color: palette.ink, fontSize: 18 },
    rowTitle: { color:palette.ink,fontSize:17,lineHeight:26,fontWeight:"600" },
    lessonCard: { minHeight:72,paddingBottom:20,gap:12, borderTopWidth: 1, borderTopColor: palette.line, paddingTop: 14 }, source: { gap: 8 }, solution: { gap: 12, padding: 14, backgroundColor: palette.selected, borderRadius: 12 },
    codeViewport: { backgroundColor: palette.code, borderRadius: 12 }, code: { padding: 16, color: palette.codeText, fontSize: 14, lineHeight: 22, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace" },
    board: { gap: 10 }, boardRow: { flexDirection: "row" }, cell: { width: cellWidth, padding: 10, borderWidth: 1, borderColor: palette.line, color: palette.ink, fontSize: 16, lineHeight: 24 }, cellHeader: { fontWeight: "700", backgroundColor: palette.paper }, cellBox: { width: cellWidth, borderWidth: 1, borderColor: palette.line, padding: 10, justifyContent: "center", gap: 5 }, cellValue: { color: palette.ink, fontSize: 18, lineHeight: 26 }, cellRole: { color: palette.ink, fontSize: 13, lineHeight: 18 }
  });
}
