import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { AccessibilityInfo, ActivityIndicator, Alert, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text as RNText, TextInput, View, useWindowDimensions } from "react-native";
import { codingCategories, codingProblems, codingVideoForProblem, findCodingProblem, runCodingProblem, type CodingLanguage, type CodingRunResult } from "@brainbuilder/learning-model";
import { dpLearningPathForProblem, getProblemTechniqueIds, getTechniqueLesson, techniqueLearningPlan, techniqueLessons } from "@brainbuilder/courseware";
import { indentCode, insertCode, type CodeSnapshot } from "./editor";
import { emptyNativeCodingState, loadNativeCoding, saveNativeCoding, type NativeCodingState } from "./storage";
import { LearningArtwork } from "../components/LearningArtwork";
import { learningLight, learningDark, useLearningAppearance, type LearningTheme } from "../design/learning-theme";
import { NativeVideoWalkthrough } from "./NativeVideoWalkthrough";

function practicePalette(theme: LearningTheme) {
  const dark = theme === learningDark;
  return { paper: theme.canvas, surface: theme.surface, ink: theme.ink, muted: theme.muted, line: theme.divider, boundary: theme.boundary, accent: theme.action, selected: theme.selection, onSelected: theme.ink, onAction: theme.onAction, error: dark ? "#FFD4C8" : "#8C2F1D", errorSurface: dark ? "#512B25" : "#FAE3DB", code: "#192824", codeText: "#ECF5EF" };
}
const light = practicePalette(learningLight);
function Text(props: ComponentProps<typeof RNText>) {
  const { fontScale } = useWindowDimensions();
  return <RNText key={fontScale} {...props} />;
}
type Palette = typeof light;
type Pane = "Problem" | "Editor" | "Learn";

export function NativeCodingLaunch({ onStart }: { onStart: () => void }) {
  const { theme, displayFont } = useLearningAppearance();
  const { width, fontScale } = useWindowDimensions();
  return <Pressable accessibilityRole="button" accessibilityLabel="Open coding practice" onPress={onStart} style={({ pressed }) => ({ borderWidth: 1, borderRadius: 18, borderColor: theme.divider, padding: 18, gap: 18, backgroundColor: theme.surface, opacity: pressed ? 0.75 : 1 })}>
    <View style={{ flexDirection: width < 360 || fontScale >= 1.3 ? "column" : "row", alignItems: "center", gap: 16 }}>
      <LearningArtwork art="play-workbench" thumbnail style={{ width: 88, height: 88, borderRadius: 12 }} />
      <View style={{ flex: 1, gap: 8 }}><Text style={{ fontFamily: displayFont, fontSize: fontScale >= 1.3 ? 23 : 28, lineHeight: 34, fontWeight: "700", color: theme.ink }}>Coding practice</Text><Text style={{ fontSize: 17, lineHeight: 25, color: theme.muted }}>{codingProblems.length} exercises. JavaScript or Python, tests and worked explanations.</Text></View>
    </View>
    <View style={{ minHeight: 52, padding: 14, borderRadius: 12, backgroundColor: theme.action, flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 12 }}><Text style={{ fontSize: 17, lineHeight: 24, fontWeight: "600", color: theme.onAction }}>Open coding practice</Text><Ionicons name="arrow-forward" size={20} color={theme.onAction} /></View>
  </Pressable>;
}

export function NativeCodingPractice({ apiUrl, onClose, onLesson, onCourse, onDynamicProgramming, lessons = [], initialProblemId, navigationInset = 0 }: { apiUrl?: string; onClose: () => void; onLesson?: (id: string) => void; onCourse?: () => void; onDynamicProgramming?: (lessonId?: string) => void; lessons?: { id: string; title: string }[]; initialProblemId?: string; navigationInset?: number }) {
  const { theme, displayFont } = useLearningAppearance();
  const { fontScale } = useWindowDimensions();
  const palette = useMemo(() => practicePalette(theme), [theme]);
  const styles = useMemo(() => makeStyles(palette, displayFont, fontScale >= 1.3), [palette, displayFont, fontScale]);
  const [state, setState] = useState<NativeCodingState>(emptyNativeCodingState);
  const [ready, setReady] = useState(false);
  const [storageNotice, setStorageNotice] = useState("");
  const [selectedId, setSelectedId] = useState(initialProblemId);
  const [pane, setPane] = useState<Pane>("Problem");
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [category, setCategory] = useState("All topics");
  const [difficulty, setDifficulty] = useState("All levels");
  const [progress, setProgress] = useState("All problems");
  const [hints, setHints] = useState(0);
  const [solutionVisible, setSolutionVisible] = useState(false);
  const [result, setResult] = useState<CodingRunResult>();
  const [runError, setRunError] = useState("");
  const [stale, setStale] = useState(false);
  const [busy, setBusy] = useState<"sample" | "submit">();
  const run = useRef<AbortController | null>(null);
  const runTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const runVersion = useRef(0);
  const latest = useRef(state);
  const hydrated = useRef(false);
  const scroll = useRef<ScrollView>(null);
  const problem = selectedId ? findCodingProblem(selectedId) : undefined;
  const learningPlan = useMemo(() => problem ? techniqueLearningPlan(problem.id) : [], [problem?.id]);
  const primaryTechniqueIds = useMemo(() => problem ? getProblemTechniqueIds(problem.id) : [], [problem?.id]);
  const dpPlan = useMemo(() => problem ? dpLearningPathForProblem(problem.id) : [], [problem?.id]);
  const language = state.language;
  const video = problem ? codingVideoForProblem(problem.id, language) ?? codingVideoForProblem(problem.id) : undefined;
  const code = problem ? state.drafts[problem.id]?.[language] ?? problem.starterCode[language] : "";
  latest.current = state;

  useEffect(() => {
    let active = true;
    void loadNativeCoding().then(data => {
      if (active) { setState(data.state); setStorageNotice(data.notice ?? ""); hydrated.current = true; setReady(true); }
    });
    return () => {
      active = false;
      run.current?.abort();
      clearTimeout(runTimeout.current);
      if (hydrated.current) void saveNativeCoding(latest.current).catch(() => {});
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => { void saveNativeCoding(state).catch(() => setStorageNotice("Your draft is available in this visit. Device storage is unavailable; check free space and reopen practice to try again.")); }, 350);
    return () => clearTimeout(timer);
  }, [ready, state]);

  function cancel(message = "Run cancelled. Your code is still here.") {
    runVersion.current++;
    run.current?.abort();
    clearTimeout(runTimeout.current);
    run.current = null;
    setBusy(undefined);
    if (message) setRunError(message);
  }
  function selectProblem(id?: string) {
    cancel(""); setSelectedId(id); setPane("Problem"); setHints(0); setSolutionVisible(false); setResult(undefined); setRunError(""); setStale(false);
    Keyboard.dismiss(); scroll.current?.scrollTo({ y: 0, animated: false });
  }
  function setCode(next: string) {
    if (!problem) return;
    if (busy) cancel("Run cancelled because code changed. Run again to check your edits.");
    setState(current => ({ ...current, drafts: { ...current.drafts, [problem.id]: { ...current.drafts[problem.id], [current.language]: next } } }));
    setStale(true);
  }
  function bookmark(id: string) {
    setState(current => {
      const bookmarks = { ...current.bookmarks };
      if (bookmarks[id]) delete bookmarks[id]; else bookmarks[id] = true;
      return { ...current, bookmarks };
    });
  }
  async function execute(mode: "sample" | "submit") {
    if (!problem || busy) return;
    Keyboard.dismiss();
    if (Platform.OS !== "web" && !apiUrl?.trim()) { setRunError("The code runner is not connected in this app build. Connect to a Brainbuilder server and reopen practice to run your saved code."); return; }
    const controller = new AbortController();
    run.current = controller;
    const version = ++runVersion.current;
    const submitted = { problemId: problem.id, language, code, mode };
    setBusy(mode); setResult(undefined); setRunError(""); setStale(false);
    const timeout = setTimeout(() => {
      if (version !== runVersion.current) return;
      runVersion.current++; controller.abort(); run.current = null; setBusy(undefined);
      setRunError("The runner took too long to respond. Your code is saved; check your connection and run again.");
    }, 65000);
    runTimeout.current = timeout;
    try {
      const response = await runCodingProblem(apiUrl, submitted, { signal: controller.signal });
      if (controller.signal.aborted || version !== runVersion.current || latest.current.language !== submitted.language || (latest.current.drafts[problem.id]?.[submitted.language] ?? problem.starterCode[submitted.language]) !== submitted.code) return;
      setResult(response);
      if (mode === "submit" && response.status === "passed" && response.total !== problem.testCount) setRunError("The runner returned a different test suite. Completion was not recorded. Reopen practice and try again.");
      if (mode === "submit" && response.status === "passed" && response.total === problem.testCount && response.total > 0 && response.passed === response.total && response.results.length === response.total && response.results.every(test => test.passed)) {
        setState(current => ({ ...current, completed: { ...current.completed, [submitted.problemId]: { language: submitted.language, completedAt: new Date().toISOString() } } }));
        AccessibilityInfo.announceForAccessibility("All tests passed. Problem completed.");
      } else AccessibilityInfo.announceForAccessibility(`${response.passed} of ${response.total} tests passed.`);
    } catch (error) {
      if (!controller.signal.aborted && version === runVersion.current) setRunError(error instanceof Error ? error.message : "The runner could not finish. Check your connection and try again.");
    } finally {
      clearTimeout(timeout);
      if (version === runVersion.current) { setBusy(undefined); run.current = null; }
    }
  }
  const matches = codingProblems.filter(item => {
    const search = `${item.title} ${item.category} ${item.summary} ${item.objectives.join(" ")}`.toLowerCase();
    return search.includes(query.trim().toLowerCase()) && (category === "All topics" || item.category === category) && (difficulty === "All levels" || item.difficulty === difficulty) && (progress === "All problems" || (progress === "Solved" ? !!state.completed[item.id] : progress === "To practice" ? !state.completed[item.id] : !!state.bookmarks[item.id]));
  });
  const nextProblem = codingProblems.find(item => !state.completed[item.id]);
  const filterSummary = [category === "All topics" ? "" : category, difficulty === "All levels" ? "" : difficulty, progress === "All problems" ? "" : progress].filter(Boolean).join(" · ");
  function button(label: string, onPress: () => void, selected = false, disabled = false, primary = false) {
    return <Pressable key={label} onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ selected, disabled }} style={({ pressed }) => [styles.button, selected && styles.selectedButton, primary && styles.primaryButton, disabled && styles.disabled, pressed && styles.pressed]}><Text style={[styles.buttonText, selected && styles.selectedText, primary && styles.primaryText]}>{label}</Text></Pressable>;
  }
  return <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={[styles.root, { marginLeft: navigationInset }]}>
    <View style={styles.nav}>
      <Pressable accessibilityRole="button" accessibilityLabel={problem ? "Back to coding problems" : "Close coding practice"} onPress={() => { if (problem) selectProblem(); else onClose(); }} style={styles.back}><Ionicons name="chevron-back" size={24} color={palette.accent} /><Text style={styles.link}>{problem ? "Problems" : "Back"}</Text></Pressable>
      <Text style={styles.navTitle} >Coding practice</Text>
    </View>
    {!ready ? <View style={styles.loading}><ActivityIndicator color={palette.accent} /><Text style={styles.body}>Loading your saved code…</Text></View> : <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" contentContainerStyle={styles.content}>
      {storageNotice ? <Text accessibilityRole="alert" style={styles.notice}>{storageNotice}</Text> : null}
      {!problem ? <>
        <Text accessibilityRole="header" style={styles.title}>Coding problems</Text>
        <Text style={styles.body}>{codingProblems.length} problems, {codingCategories.length} topics. Write JavaScript or Python, run tests, and study the approach.</Text>
        <Text style={styles.progress}>{Object.keys(state.completed).length} solved · {Object.keys(state.bookmarks).length} saved for later</Text>
        {nextProblem ? button("Continue practice", () => selectProblem(nextProblem.id), false, false, true) : null}
        <TextInput accessibilityLabel="Search coding problems" placeholder="Search problems and concepts" placeholderTextColor={palette.muted} value={query} onChangeText={setQuery} maxLength={120} autoCorrect={false} returnKeyType="search" style={styles.search} />
        <View style={styles.chips}><Pressable accessibilityRole="button" accessibilityLabel="Filters" accessibilityState={{ expanded: filtersOpen }} onPress={() => setFiltersOpen(value => !value)} style={({ pressed }) => [styles.button, filtersOpen && styles.selectedButton, pressed && styles.pressed]}><Text style={[styles.buttonText, filtersOpen && styles.selectedText]}>{filtersOpen ? "Hide filters" : "Filters"}</Text></Pressable></View>
        {filtersOpen ? <>
          <Text style={styles.label}>Topics</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>{["All topics", ...codingCategories].map(item => button(item, () => setCategory(item), category === item))}</ScrollView>
          <Text style={styles.label}>Difficulty</Text><View style={styles.chips}>{["All levels", "Easy", "Medium", "Hard"].map(item => button(item, () => setDifficulty(item), difficulty === item))}</View>
          <Text style={styles.label}>Progress</Text><View style={styles.chips}>{["All problems", "To practice", "Solved", "Bookmarked"].map(item => button(item, () => setProgress(item), progress === item))}</View>
        </> : null}
        <Text accessibilityLiveRegion="polite" style={styles.caption}>{matches.length} {matches.length === 1 ? "problem" : "problems"}{filterSummary ? ` · ${filterSummary}` : ""}</Text>
        {matches.map(item => <View key={item.id} style={styles.problemRow}>
          <Pressable onPress={() => selectProblem(item.id)} accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} style={({ pressed }) => [styles.problemMain, pressed && styles.pressed]}>
            <Text style={styles.problemTitle}>{item.title}</Text><Text style={styles.meta}>{item.category} · {item.difficulty}{state.completed[item.id] ? " · Solved" : ""}</Text><Text style={styles.body}>{item.summary}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`${state.bookmarks[item.id] ? "Unbookmark" : "Bookmark"} ${item.title}`} accessibilityState={{ selected: !!state.bookmarks[item.id] }} onPress={() => bookmark(item.id)} style={styles.bookmark}><Ionicons name={state.bookmarks[item.id] ? "bookmark" : "bookmark-outline"} size={23} color={palette.accent} /></Pressable>
        </View>)}
        {matches.length === 0 ? <View style={styles.empty}><Text style={styles.heading}>No problems match</Text><Text style={styles.body}>Try a different search, topic, or difficulty.</Text>{button("Clear filters", () => { setQuery(""); setCategory("All topics"); setDifficulty("All levels"); setProgress("All problems"); })}</View> : null}
        {onCourse ? <View style={styles.example}><Text style={styles.heading}>Learn the techniques</Text><Text style={styles.body}>{techniqueLessons.length} lessons teach the foundations and patterns behind the exercises, with worked examples, JavaScript and Python, and checks for understanding.</Text>{button("Explore the learning path", onCourse)}</View> : null}
      </> : <>
        <View style={styles.problemHeading}><View style={{ flex: 1, gap: 8 }}><Text accessibilityRole="header" style={styles.title}>{problem.title}</Text><Text style={styles.meta}>{problem.category} · {problem.difficulty}{state.completed[problem.id] ? " · Solved" : ""}</Text></View><Pressable accessibilityRole="button" accessibilityLabel={`${state.bookmarks[problem.id] ? "Unbookmark" : "Bookmark"} ${problem.title}`} accessibilityState={{ selected: !!state.bookmarks[problem.id] }} onPress={() => bookmark(problem.id)} style={styles.bookmark}><Ionicons name={state.bookmarks[problem.id] ? "bookmark" : "bookmark-outline"} size={23} color={palette.accent} /></Pressable></View>
        <View style={styles.chips}>{(["Problem", "Editor", "Learn"] as const).map(item => button(item, () => { setPane(item); Keyboard.dismiss(); }, pane === item))}</View>
        {pane === "Problem" ? <>
          <Text style={styles.body}>{problem.prompt}</Text>
          <Text style={styles.heading}>What you’ll practice</Text>{problem.objectives.map((objective, index) => <Text key={index} style={styles.body}>• {objective}</Text>)}
          <Text style={styles.heading}>Examples</Text>{problem.examples.map((example, index) => <View key={index} style={styles.example}><Text style={styles.label}>Example {index + 1}</Text><Text selectable style={styles.inlineCode}>{problem.functionName}({example.input.map(value => JSON.stringify(value)).join(", ")})</Text><Text selectable style={styles.inlineCode}>Returns {JSON.stringify(example.output)}</Text><Text style={styles.body}>{example.explanation}</Text></View>)}
          <Text style={styles.heading}>Constraints</Text>{problem.constraints.map((constraint, index) => <Text key={index} style={styles.body}>• {constraint}</Text>)}
          <View style={styles.primaryRow}>{button("Write your solution", () => setPane("Editor"), false, false, true)}</View>
        </> : null}
        {pane === "Editor" ? <>
          <View style={styles.chips}>{(["javascript", "python"] as const).map(item => button(item === "javascript" ? "JavaScript" : "Python", () => { cancel(""); setState(current => ({ ...current, language: item })); setRunError(""); setResult(undefined); setStale(false); }, language === item, !!busy))}</View>
          <NativeCodeEditor key={`${problem.id}:${language}`} code={code} language={language} onChange={setCode} disabled={!!busy} starter={problem.starterCode[language]} palette={palette} />
          <Text style={styles.caption}>Keep the function name {problem.functionName}. Return your answer; console output does not count as a result. Drafts save on this device.</Text>
          <View style={styles.chips}>{button("Run examples", () => { void execute("sample"); }, false, !!busy || !code.trim())}{button("Submit all tests", () => { void execute("submit"); }, false, !!busy || !code.trim(), true)}</View>
          {busy ? <View accessibilityLiveRegion="polite" style={styles.runStatus}><ActivityIndicator color={palette.accent} /><Text style={styles.body}>{busy === "submit" ? "Checking all tests…" : "Running examples…"}</Text>{button("Cancel run", () => cancel())}</View> : null}
          {runError ? <Text accessibilityRole="alert" style={styles.notice}>{runError}</Text> : null}
          {result ? <NativeRunResults result={result} stale={stale} styles={styles} /> : null}
          <Text style={styles.caption}>Run examples checks {problem.tests.length} visible cases. Submit checks all {problem.testCount} tests, including {problem.hiddenTestCount} hidden cases, and records completion when every test passes.</Text>
          {button("Explore hints and approach", () => setPane("Learn"))}
        </> : null}
        {pane === "Learn" ? <>
          {onDynamicProgramming && dpPlan.length ? <View style={styles.example}><Text style={styles.heading}>Dynamic programming, step by step</Text><Text style={styles.body}>Build up from the state and recurrence to guided, application, and transfer challenges before implementing this exercise.</Text>{button("Open the DP challenge path", () => onDynamicProgramming(dpPlan[0].id))}</View> : null}
          <Text style={styles.heading}>Learn the techniques</Text><Text style={styles.body}>Build the foundations, then apply them in your editor. This sequence puts prerequisites first; open any lesson you need.</Text>
          {primaryTechniqueIds.map(id => { const technique = getTechniqueLesson(id); return technique ? <View key={id} style={styles.example}><Text style={styles.label}>{technique.title}</Text><Text style={styles.body}>{technique.recognition}</Text></View> : null; })}
          {onLesson && learningPlan.length ? <><Text style={styles.heading}>Your learning sequence</Text>{learningPlan.map((lesson, index) => <View key={lesson.id} style={styles.example}><Text style={styles.caption}>{index + 1}. {primaryTechniqueIds.includes(lesson.id) ? "Technique for this exercise" : "Foundation"} · {lesson.estimatedMinutes} min</Text><Text style={styles.body}>{lesson.summary}</Text>{button(`Read ${lesson.title}`, () => onLesson(lesson.id))}</View>)}</> : null}
          <Text style={styles.caption}>Lesson checks track understanding. This problem is solved after your submitted code passes every test.</Text>
          {onCourse ? button("Browse all techniques", onCourse) : null}
          <Text style={styles.heading}>Hints, one step at a time</Text><Text style={styles.body}>Try the problem first. Reveal the next hint when you need a nudge.</Text>
          {problem.hints.slice(0, hints).map((hint, index) => <Text key={index} style={styles.hint}>Hint {index + 1}: {hint}</Text>)}
          {button(hints < problem.hints.length ? `Reveal hint ${hints + 1}` : "All hints revealed", () => setHints(value => value + 1), false, hints >= problem.hints.length)}
          <Text style={styles.heading}>Understand the approach</Text>{button(solutionVisible ? "Hide worked solution" : "Reveal worked solution", () => setSolutionVisible(value => !value))}
          {solutionVisible ? <>
            {video ? <NativeVideoWalkthrough key={`${problem.id}:${language}`} video={video} palette={palette} /> : null}
            <Text style={styles.body}>{problem.explanation}</Text><Text style={styles.heading}>Walk through it</Text>{problem.walkthrough.map((step, index) => <Text key={index} style={styles.body}>{index + 1}. {step}</Text>)}
            <Text style={styles.heading}>Time and space</Text><Text style={styles.body}>Time: {problem.complexity.time}{"\n"}Space: {problem.complexity.space}</Text>
            <Text style={styles.heading}>Reference solution</Text><View style={styles.chips}>{(["javascript", "python"] as const).map(item => button(item === "javascript" ? "JavaScript" : "Python", () => { cancel(""); setState(current => ({ ...current, language: item })); setResult(undefined); setRunError(""); }, language === item, !!busy))}</View><ScrollView horizontal contentContainerStyle={styles.solution}><Text selectable style={styles.solutionCode}>{problem.solutions[language]}</Text></ScrollView>
          </> : null}
          {onLesson && !learningPlan.length && problem.lessonIds.some(id => lessons.some(lesson => lesson.id === id)) ? <><Text style={styles.heading}>Go deeper with a lesson</Text>{problem.lessonIds.map(id => { const lesson = lessons.find(item => item.id === id); return lesson ? button(`Read ${lesson.title}`, () => onLesson(id)) : null; })}</> : null}
          <View style={styles.primaryRow}>{button("Back to your code", () => setPane("Editor"), false, false, true)}</View>
        </> : null}
      </>}
    </ScrollView>}
  </KeyboardAvoidingView>;
}

function NativeRunResults({ result, stale, styles }: { result: CodingRunResult; stale: boolean; styles: ReturnType<typeof makeStyles> }) {
  return <View accessibilityLiveRegion="polite" style={styles.results}>
    <Text style={styles.heading}>{result.status === "passed" ? "Tests passed" : result.status === "timeout" ? "Time limit reached" : result.status === "error" ? "Execution error" : "Some tests failed"}</Text>
    <Text style={styles.body}>{result.passed}/{result.total} passed · {result.durationMs} ms</Text>
    {stale ? <Text style={styles.notice}>Code changed since this run. Run again to check your changes.</Text> : null}
    {result.error ? <Text style={styles.notice}>{result.error}</Text> : null}
    {result.results.map(test => <View key={test.id} style={styles.testRow}><Text style={styles.label}>{test.passed ? "PASS" : "FAIL"} · {test.hidden ? "Hidden test" : test.label}</Text>{!test.hidden && !test.passed ? <><Text selectable style={styles.inlineCode}>Expected: {JSON.stringify(test.expected)}</Text><Text selectable style={styles.inlineCode}>Received: {JSON.stringify(test.actual)}</Text></> : null}{test.error ? <Text style={styles.notice}>{test.error}</Text> : null}</View>)}
    {result.stdout ? <><Text style={styles.heading}>Console output</Text><Text selectable style={styles.inlineCode}>{result.stdout}</Text></> : null}
  </View>;
}

export function NativeCodeEditor({ code, starter, language, onChange, disabled, palette = light }: { code: string; starter: string; language: CodingLanguage; onChange: (code: string) => void; disabled?: boolean; palette?: Palette }) {
  const styles = useMemo(() => makeStyles(palette), [palette]);
  const input = useRef<TextInput>(null);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const undo = useRef<CodeSnapshot[]>([]);
  const redo = useRef<CodeSnapshot[]>([]);
  const [, setHistoryVersion] = useState(0);
  function apply(next: CodeSnapshot, remember = true) {
    if (disabled) return;
    if (remember && next.code !== code) { undo.current.push({ code, selection }); if (undo.current.length > 100) undo.current.shift(); redo.current = []; }
    onChange(next.code); setSelection(next.selection); setHistoryVersion(value => value + 1);
  }
  function history(forward: boolean) {
    const source = forward ? redo.current : undo.current;
    const target = forward ? undo.current : redo.current;
    const next = source.pop();
    if (next) { target.push({ code, selection }); apply(next, false); }
  }
  function insert(token: string, closing = "") { apply(insertCode({ code, selection }, token, closing)); input.current?.focus(); }
  const keys = [{ label: "Indent", action: () => apply(indentCode({ code, selection })) }, { label: "Outdent", action: () => apply(indentCode({ code, selection }, true)) }, ...[{ label: "{}", open: "{", close: "}" }, { label: "()", open: "(", close: ")" }, { label: "[]", open: "[", close: "]" }, { label: '""', open: '"', close: '"' }, { label: ":", open: ":", close: "" }, { label: ";", open: ";", close: "" }, { label: "=", open: "=", close: "" }].map(key => ({ label: key.label, action: () => insert(key.open, key.close) }))];
  function tool(label: string, action: () => void, inactive = false) {
    return <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} disabled={disabled || inactive} accessibilityState={{ disabled: !!disabled || inactive }} onPress={action} style={({ pressed }) => [styles.editorKey, (disabled || inactive) && styles.disabled, pressed && styles.pressed]}><Text style={styles.editorKeyText}>{label}</Text></Pressable>;
  }
  return <View style={styles.editor} testID="native-code-editor">
    <View style={styles.editorHeader}><Text style={styles.codeMeta}>{language === "python" ? "solution.py" : "solution.js"} · {code.split("\n").length} lines</Text>{tool("Done", () => Keyboard.dismiss())}</View>
    <TextInput ref={input} accessibilityLabel={`${language === "python" ? "Python" : "JavaScript"} code editor`} accessibilityHint="Multiline code editor. Use the editing toolbar to insert brackets, indent, undo, or reset." value={code} onChangeText={next => { const cursor = Math.max(0, Math.min(selection.end + next.length - code.length, next.length)); apply({ code: next, selection: { start: cursor, end: cursor } }); }} selection={selection} onSelectionChange={event => setSelection(event.nativeEvent.selection)} multiline editable={!disabled} maxLength={30000} autoCorrect={false} autoCapitalize="none" spellCheck={false} smartInsertDelete={false} textAlignVertical="top" keyboardAppearance={palette.paper === learningDark.canvas ? "dark" : "light"} maxFontSizeMultiplier={1.5} style={styles.codeInput} scrollEnabled />
    <ScrollView horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} contentContainerStyle={styles.editorTools}>{keys.map(key => tool(key.label, key.action))}</ScrollView>
    <View style={styles.editorTools}>{tool("Undo", () => history(false), undo.current.length === 0)}{tool("Redo", () => history(true), redo.current.length === 0)}{tool("Reset", () => { if (Platform.OS === "web") { if (globalThis.confirm?.("Reset to starter code? Your current draft can be restored with Undo.")) apply({ code: starter, selection: { start: 0, end: 0 } }); } else Alert.alert("Reset your code?", "Replace the current draft with starter code. You can restore it with Undo.", [{ text: "Keep draft", style: "cancel" }, { text: "Reset", onPress: () => apply({ code: starter, selection: { start: 0, end: 0 } }) }]); }, code === starter)}</View>
  </View>;
}

function makeStyles(palette: Palette, displayFont?: string, large = false) {
  const touchTarget = Platform.OS === "android" ? 48 : 44;
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: palette.paper }, nav: { flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1, borderColor: palette.line }, back: { minHeight: touchTarget, minWidth: touchTarget, flexDirection: "row", alignItems: "center", paddingRight: 12 }, link: { color: palette.accent, fontSize: 17, fontWeight: "600" }, navTitle: { flex: 1, color: palette.ink, fontSize: 18, fontWeight: "600" }, content: { padding: 20, gap: 16, width: "100%", maxWidth: 900, alignSelf: "center", paddingBottom: 36 }, loading: { padding: 30, alignItems: "center", gap: 12 }, title: { fontFamily: displayFont, fontSize: large ? 24 : 34, lineHeight: large ? 32 : 41, fontWeight: "700", color: palette.ink }, heading: { fontFamily: displayFont, fontSize: large ? 22 : 26, lineHeight: large ? 30 : 33, fontWeight: "600", color: palette.ink, marginTop: 12 }, body: { fontSize: 17, lineHeight: 25, color: palette.ink }, caption: { fontSize: 14, lineHeight: 21, color: palette.muted }, label: { fontSize: 15, lineHeight: 22, fontWeight: "600", color: palette.ink }, progress: { fontSize: 16, lineHeight: 24, color: palette.accent, fontWeight: "600" }, search: { fontSize: 17, color: palette.ink, borderWidth: 1, borderColor: palette.boundary, borderRadius: 12, minHeight: 52, padding: 14, backgroundColor: palette.surface }, chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, button: { minHeight: touchTarget, paddingVertical: 11, paddingHorizontal: 15, borderRadius: 12, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.boundary, justifyContent: "center" }, buttonText: { fontSize: 16, lineHeight: 22, color: palette.ink, fontWeight: "600" }, selectedButton: { borderColor: palette.accent, backgroundColor: palette.selected }, selectedText: { color: palette.onSelected }, primaryButton: { backgroundColor: palette.accent, borderColor: palette.accent, minHeight: 52, alignItems: "center" }, primaryText: { color: palette.onAction }, disabled: { opacity: 0.45 }, pressed: { opacity: 0.72 }, problemRow: { flexDirection: "row", borderTopWidth: 1, borderColor: palette.line, paddingTop: 18, gap: 8 }, problemMain: { minHeight: touchTarget, flex: 1, gap: 6, paddingBottom: 8 }, problemTitle: { fontSize: 21, lineHeight: 28, fontWeight: "600", color: palette.ink }, meta: { fontSize: 14, lineHeight: 21, color: palette.muted }, bookmark: { minWidth: touchTarget, minHeight: touchTarget, alignItems: "center", justifyContent: "center", alignSelf: "flex-start" }, problemHeading: { flexDirection: "row", gap: 8 }, empty: { paddingVertical: 20, gap: 12 }, example: { padding: 16, borderRadius: 12, backgroundColor: palette.surface, gap: 10 }, inlineCode: { fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontSize: 14, lineHeight: 22, color: palette.ink }, notice: { fontSize: 16, lineHeight: 24, color: palette.error, backgroundColor: palette.errorSurface, padding: 14, borderRadius: 10 }, primaryRow: { marginTop: 12, alignItems: "flex-start" }, runStatus: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 12 }, results: { gap: 12, borderTopWidth: 1, borderColor: palette.line, paddingTop: 12 }, testRow: { paddingVertical: 12, borderBottomWidth: 1, borderColor: palette.line, gap: 6 }, hint: { paddingVertical: 12, fontSize: 17, lineHeight: 25, color: palette.ink }, solution: { backgroundColor: palette.code, padding: 18, minWidth: "100%" }, solutionCode: { color: palette.codeText, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontSize: 14, lineHeight: 22 }, editor: { borderRadius: 12, overflow: "hidden", backgroundColor: palette.code }, editorHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: 16, paddingRight: 8, paddingVertical: 6, gap: 8 }, codeMeta: { color: palette.codeText, fontSize: 13, flex: 1 }, codeInput: { minHeight: 320, maxHeight: 440, paddingHorizontal: 16, paddingVertical: 12, color: palette.codeText, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontSize: 15, lineHeight: 23 }, editorTools: { flexDirection: "row", gap: 6, padding: 8 }, editorKey: { minWidth: touchTarget, minHeight: touchTarget, paddingHorizontal: 12, justifyContent: "center", alignItems: "center", backgroundColor: "#2b4038", borderRadius: 8 }, editorKeyText: { color: palette.codeText, fontSize: 15, fontWeight: "500" },
  });
}
