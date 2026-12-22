import { LearningText as Text } from "../components/LearningText";
import { redKey, redKeyInk } from "../design/learning-theme";
import { resolvePlanIdeas } from "@brainbuilder/learning-model";
import { NativeSessionCompletion, NativeSessionReflection } from "./NativeSessionReview";
import { reviewStatus, sessionReviewCopy, type SessionResult } from "@brainbuilder/learning-model";
import { useLearningAppearance } from "../design/learning-theme";
import { NativeInteractiveLab } from "./games/NativeInteractiveLab";
import { NativeProbabilityLab } from "./games/NativeProbabilityLab";
import { labForLesson, labDetails } from "@brainbuilder/learning-model";
import { LearningArtwork } from "../components/LearningArtwork";
import { artworkForLesson } from "@brainbuilder/learning-model";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Linking, Pressable, ScrollView, Share, StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import { buildMaterialPrompt, emptyAdaptiveState, gameLabel, isGameCorrect, microLessons, parseLearningMaterial, recommendLessons, recordMicroLesson, sessionLength, shuffled, type Confidence, type MicroGame, type MicroLesson } from "@brainbuilder/learning-model";
import { loadNativeLearning, saveNativeLearning, type NativeLearningData } from "./storage";

type Theme = { paper: string; surface: string; ink: string; muted: string; line: string; divider: string; action: string; soft: string; example: string; onAction: string };
function useTheme() {
  const { theme, displayFont } = useLearningAppearance();
  const { fontScale } = useWindowDimensions();
  const color = useMemo(() => ({ paper: theme.canvas, surface: theme.surface, ink: theme.ink, muted: theme.muted, line: theme.boundary, divider: theme.divider, action: theme.action, soft: theme.selection, example: theme.selection, onAction: theme.onAction }), [theme]);
  return { color, styles: useMemo(() => makeStyles(color, displayFont, fontScale), [color, displayFont, fontScale]) };
}
function Action({ label, onPress, disabled = false, primary = false, quiet = false }: { label: string; onPress: () => void; disabled?: boolean; primary?: boolean; quiet?: boolean }) { const { styles } = useTheme(); return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.action, quiet && styles.quietAction, primary && styles.primary, (disabled || pressed) && { opacity: .6 }]}><Text style={[styles.actionText, primary && styles.primaryText]}>{label}</Text></Pressable>; }

export function NativeMicroLaunch({ onStart }: { onStart: () => void }) {
  const { styles, color } = useTheme();
  return <View style={styles.panel}><LearningArtwork art="discovery-atlas" /><View style={styles.inline}><Ionicons name="sparkles-outline" size={24} color={color.action} /><Text style={styles.heading}>Make an idea stick.</Text></View><Text style={styles.body}>A short explanation, three ways to play, and a review when you need it.</Text><Action label="Start a micro session" primary onPress={onStart} /><Text style={styles.meta}>Software engineering · Science · Design · History</Text></View>;
}

export function NativeMicroLearning({ initialView = "learn", initialLessonId, initialLessonIds, onBack, backLabel = "Back to Explore", onTop }: { initialView?: "learn" | "games" | "material"; initialLessonId?: string; initialLessonIds?: string[]; onBack?: () => void; backLabel?: string; onTop?:()=>void }) {
  const { styles, color } = useTheme(); const { width, fontScale } = useWindowDimensions();
  const [data, setData] = useState<NativeLearningData>({ state: emptyAdaptiveState(), custom: [] });
  const [ready, setReady] = useState(false); const [storageError, setStorageError] = useState("");
  const [view, setView] = useState(initialView); const [minutes, setMinutes] = useState(5); const [subject, setSubject] = useState("All subjects");
  const [queue, setQueue] = useState<MicroLesson[]>([]); const [index, setIndex] = useState(0); const [finished, setFinished] = useState(false);
  const [results, setResults] = useState<SessionResult[]>([]);
  const dataRef = useRef(data);
  const saveAttempt=useRef(0);
  const [saveStatus,setSaveStatus]=useState<"saving"|"saved"|"failed">("saved");
  useEffect(()=>{requestAnimationFrame(()=>onTop?.());},[index,finished,queue.length]);
  useEffect(() => { let active = true; loadNativeLearning().then(value => { if (active) { setData(value); dataRef.current = value; if (value.recoveryNotice) setStorageError(value.recoveryNotice); } }).catch(() => { if (active) setStorageError("Saved learning could not be loaded. You can still practice this visit."); }).finally(() => { if (active) setReady(true); }); return () => { active = false; }; }, []);
  function persist(value: NativeLearningData) { const attempt=++saveAttempt.current; dataRef.current = value; setData(value); setSaveStatus("saving"); void saveNativeLearning(value).then(() => {if(attempt!==saveAttempt.current)return;setStorageError("");setSaveStatus("saved");}).catch(() => {if(attempt!==saveAttempt.current)return;setStorageError("Your progress is available this visit, but could not be saved on this device.");setSaveStatus("failed");}); }
  const lessons = [...microLessons, ...data.custom];
  const recommendations = recommendLessons(lessons, data.state, subject);
  const initialStarted = useRef(false);
  useEffect(() => { if (ready && (initialLessonId || initialLessonIds?.length) && !initialStarted.current) { initialStarted.current = true; const planned = resolvePlanIdeas(initialLessonId ? [initialLessonId] : initialLessonIds ?? [], lessons); if (planned.length) setQueue(planned); } }, [ready, initialLessonId, initialLessonIds, lessons]);
  function start(lesson?: MicroLesson) { setQueue(lesson ? [lesson] : recommendations.slice(0, sessionLength(minutes)).map(r => r.lesson)); setIndex(0); setResults([]); setFinished(false); }
  function complete(score: number, confidence: Confidence) {
    const lesson = queue[index]; const next = recordMicroLesson(dataRef.current.state, lesson.id, score, confidence);
    if (index + 1 === queue.length) next.completedSessions += 1;
    persist({ ...dataRef.current, state: next });
    setResults(r => [...r, { lessonId: lesson.id, title: lesson.title, score, checks: lesson.games.length, confidence, dueAt: next.concepts[lesson.id].dueAt }]);
    if (index + 1 < queue.length) setIndex(i => i + 1); else { setQueue([]); setFinished(true); }
  }
  if (!ready) return <View style={styles.panel}><Text style={styles.body} accessibilityRole="alert">Loading your learning…</Text></View>;
  return <View style={[styles.panel, (queue.length > 0 || finished || view === "learn") && styles.lessonPanel]}>
    {onBack && <Action quiet label={backLabel} onPress={onBack} />}
    {storageError && !finished ? <Text style={styles.notice} accessibilityRole="alert">{storageError}</Text> : null}
    {queue.length ? <><View style={styles.between}><Text style={styles.meta}>Idea {index + 1} of {queue.length}</Text><Action quiet label="Leave session" onPress={() => setQueue([])} /></View><View style={styles.track} accessible accessibilityRole="progressbar" accessibilityLabel="Session progress" accessibilityValue={{ min: 0, max: queue.length, now: index }}><View style={[styles.fill, { width: `${index / queue.length * 100}%` }]} /></View><Text style={styles.title} accessibilityRole="header">{queue[index].title}</Text><Action quiet label={data.savedLessonIds?.includes(queue[index].id) ? "Remove from Saved" : "Save for later"} onPress={() => { const ids = dataRef.current.savedLessonIds ?? []; const id = queue[index].id; persist({ ...dataRef.current, savedLessonIds: ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id] }); }} /><NativeSession key={queue[index].id} lesson={queue[index]} onComplete={complete} onTop={onTop} /></> : finished ? <NativeSessionCompletion results={results} saveStatus={saveStatus} onNext={()=>{setFinished(false);setView("learn");}}/> : <>
      <View style={styles.inline}>{view !== "learn" && <LearningArtwork art={view === "games" ? "play-workbench" : "material-workshop"} thumbnail />}<Text style={[styles.title, { flex: 1 }]} accessibilityRole="header">{view === "learn" ? "Next steps" : "Make an idea stick."}</Text></View>
      <View style={styles.wrap}>{([{ id: "learn", label: "Next steps" }, { id: "games", label: "Games" }, { id: "material", label: "My material" }] as const).map(t => <Pressable key={t.id} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: view === t.id }} onPress={() => setView(t.id)} style={[styles.chip, view === t.id && styles.selected]}><Text style={[styles.chipText, view === t.id && styles.selectedText]}>{t.label}</Text></Pressable>)}</View>
      {view === "material" ? <NativeMaterial custom={data.custom} onImport={incoming => persist({ ...dataRef.current, custom: [...dataRef.current.custom, ...incoming] })} /> : <>
        <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.subjects} accessibilityLabel="Subject filters">{["All subjects", ...new Set(lessons.map(l => l.subject))].map(s => <Pressable key={s} accessibilityRole="button" accessibilityState={{ selected: s === subject }} onPress={() => setSubject(s)} style={[styles.chip, s === subject && styles.selected]}><Text style={[styles.chipText, s === subject && styles.selectedText]}>{s}</Text></Pressable>)}</ScrollView>
        {view === "learn" ? <><View style={styles.wrap}>{[2, 5, 10].map(m => <Pressable key={m} accessibilityRole="button" accessibilityLabel={`${m} minute session`} accessibilityState={{ selected: minutes === m }} onPress={() => setMinutes(m)} style={[styles.chip, minutes === m && styles.selected]}><Text style={[styles.chipText, minutes === m && styles.selectedText]}>{m} min</Text></Pressable>)}</View><Text style={styles.body}>{sessionReviewCopy.next}</Text><Action label="Begin session" primary onPress={() => start()} /><View>{recommendations.map(r => <Pressable key={r.lesson.id} accessibilityRole="button" accessibilityLabel={`Practice ${r.lesson.title}. ${reviewStatus(data.state.concepts[r.lesson.id])}. ${r.reason}`} style={[styles.row, styles.inline]} onPress={() => start(r.lesson)}><LearningArtwork art={artworkForLesson(r.lesson)} thumbnail /><View style={{ flex: 1, gap: 4 }}><Text style={styles.meta}>{r.lesson.subject}</Text><Text style={styles.strong}>{r.lesson.title}</Text><Text style={styles.meta}>{reviewStatus(data.state.concepts[r.lesson.id])}{" · "}{r.reason}</Text></View></Pressable>)}</View></> : <View style={width >= 700 && fontScale < 1.3 ? styles.catalogWide : undefined}>{recommendations.map(({ lesson }) => <View key={lesson.id} style={[styles.row, width >= 700 && fontScale < 1.3 && { width: "47%" }]}><LearningArtwork art={artworkForLesson(lesson)} /><Text style={styles.meta}>{lesson.subject}</Text><Text style={styles.heading}>{lesson.title}</Text><Text style={styles.body}>{lesson.takeaway}</Text>{lesson.games.map(g => <Action key={g.kind} label={`${labForLesson(lesson.id, g.kind) ? labDetails[labForLesson(lesson.id, g.kind)!].title : gameLabel(g)}: ${lesson.title}`} onPress={() => start({ ...lesson, games: [g] })} />)}</View>)}</View>}
      </>}
      <View style={styles.footnote}><Text style={styles.meta}>{data.state.completedSessions} sessions · {data.state.xp} earned XP · Practice records on this device</Text></View>
    </>}
  </View>;
}

function NativeSession({ lesson, onComplete, onTop }: { lesson: MicroLesson; onComplete: (score: number, confidence: Confidence) => void; onTop?:()=>void }) {
  const { styles } = useTheme(); const [stage, setStage] = useState(-1); const [scores, setScores] = useState<boolean[]>([]); const committed = useRef(false);
  useEffect(() => { AccessibilityInfo.announceForAccessibility(stage === -1 ? `${lesson.title}. The idea.` : stage < lesson.games.length ? gameLabel(lesson.games[stage]) : "Reflect on what you learned."); }, [stage, lesson]);
  useEffect(()=>{requestAnimationFrame(()=>onTop?.());},[stage]);
  const finish = (confidence: Confidence) => { if (committed.current) return; committed.current = true; onComplete(scores.filter(Boolean).length / lesson.games.length, confidence); };
  return <View style={styles.stack}><View style={styles.stageRow}>{["Understand", "Play", "Remember"].map((label, position) => { const current = stage === -1 ? 0 : stage < lesson.games.length ? 1 : 2; return <View key={label} accessible accessibilityLabel={`${label}${position === current ? ", current step" : position < current ? ", completed" : ""}`} style={[styles.stageItem, position === current && styles.stageActive]}><Text style={[styles.stageText, position === current && styles.selectedText]}>{label}</Text></View>; })}</View>{stage === -1 ? <><Text style={styles.heading} accessibilityRole="header">The idea</Text><Text style={styles.body}>{lesson.idea}</Text><View style={styles.example}><Text style={styles.heading} accessibilityRole="header">Make it concrete</Text><Text style={styles.body}>{lesson.example}</Text></View><Action label="Try it in a game" primary onPress={() => setStage(0)} /></> : stage < lesson.games.length ? <NativeGame key={`${lesson.id}-${stage}`} game={lesson.games[stage]} lessonId={lesson.id} onNext={score => { setScores(s => [...s, score]); setStage(s => s + 1); }} /> : <NativeSessionReflection takeaway={lesson.takeaway} onChoose={finish}/>}</View>;
}

export function NativeGame(props: { game: MicroGame; lessonId?: string; onNext: (correct: boolean) => void }) {
  const lab = labForLesson(props.lessonId, props.game.kind);
  if (lab === "probability")
    return <NativeProbabilityLab onNext={props.onNext} />;
  return lab ? <NativeInteractiveLab key={lab} id={lab} onNext={props.onNext} /> : <NativeStandardGame {...props} />;
}
function NativeStandardGame({ game, onNext }: { game: MicroGame; onNext: (correct: boolean) => void }) {
  const { styles } = useTheme(); const { width, fontScale } = useWindowDimensions();
  const [choice, setChoice] = useState<number | null>(null); const [order, setOrder] = useState<string[]>([]); const [pairs, setPairs] = useState<Record<string, string>>({}); const [term, setTerm] = useState<string | null>(null); const [result, setResult] = useState<boolean | null>(null); const [hint, setHint] = useState(false); const continued = useRef(false);
  const items = useMemo(() => game.kind === "order" ? shuffled(game.items) : game.kind === "match" ? shuffled(game.pairs.map(p => p.meaning)) : [], [game]);
  const complete = game.kind === "choice" ? choice !== null : game.kind === "order" ? order.length === game.items.length : Object.keys(pairs).length === game.pairs.length;
  function check() { if (result !== null) return; const correct = isGameCorrect(game, game.kind === "choice" ? choice! : game.kind === "order" ? order : pairs); setResult(correct); AccessibilityInfo.announceForAccessibility(`${correct ? "Correct." : "Not quite."} ${game.explanation}`); }
  return <View style={styles.stack}><Text style={styles.meta}>{gameLabel(game)}</Text><Text style={styles.heading} accessibilityRole="header">{game.prompt}</Text>
    {game.kind === "choice" && game.options.map((o, i) => <Pressable key={o} accessibilityRole="button" accessibilityLabel={`${o}${result !== null && i === game.answer ? ", correct answer" : ""}`} accessibilityState={{ selected: choice === i, disabled: result !== null }} disabled={result !== null} onPress={() => setChoice(i)} style={[styles.option, choice === i && styles.selected]}><Text style={[styles.body, choice === i && styles.selectedText]}>{String.fromCharCode(65 + i)}. {o}{result !== null && i === game.answer ? " — correct answer" : ""}</Text></Pressable>)}
    {game.kind === "order" && <><Text style={styles.body}>Tap steps in order. Tap a placed step to return it.</Text>{Array.from({ length: game.items.length }, (_, i) => <Pressable key={i} accessibilityRole="button" accessibilityLabel={order[i] ? `Remove step ${i + 1}: ${order[i]}` : `Step ${i + 1}, empty`} disabled={!order[i] || result !== null} onPress={() => setOrder(o => o.filter((_, n) => n !== i))} style={styles.orderSlot}><Text style={styles.body}>{i + 1}. {order[i] ?? "Choose the next step"}</Text></Pressable>)}{items.filter(item => !order.includes(item)).map(item => <Action key={item} label={item} disabled={result !== null} onPress={() => setOrder(o => [...o, item])} />)}</>}
    {game.kind === "match" && <><Text style={styles.body}>Choose a concept, then its meaning. Choose a paired concept again to change it.</Text><View style={width < 380 || fontScale >= 1.3 ? styles.stack : styles.match}><View style={styles.matchColumn}>{game.pairs.map((p, i) => <Pressable key={p.term} accessibilityRole="button" accessibilityLabel={`${p.term}${Object.hasOwn(pairs, p.term) ? `, paired with ${pairs[p.term]}` : ""}`} accessibilityState={{ selected: term === p.term, disabled: result !== null }} disabled={result !== null} onPress={() => { setTerm(p.term); setPairs(current => { const next = { ...current }; delete next[p.term]; return next; }); }} style={[styles.option, term === p.term && styles.selected]}><Text style={[styles.body, term === p.term && styles.selectedText]}>{i + 1}. {p.term}{Object.hasOwn(pairs, p.term) ? " ✓" : ""}</Text></Pressable>)}</View><View style={styles.matchColumn}>{items.map(meaning => { const matched = Object.entries(pairs).find(([, value]) => value === meaning)?.[0]; return <Pressable key={meaning} accessibilityRole="button" accessibilityLabel={`${meaning}${matched ? `, paired with ${matched}` : ""}`} accessibilityState={{ disabled: !term || result !== null || !!matched }} disabled={!term || result !== null || !!matched} onPress={() => { if (term) setPairs(p => ({ ...p, [term]: meaning })); setTerm(null); }} style={[styles.option, !!matched && styles.example]}><Text style={styles.body}>{matched ? `${game.pairs.findIndex(p => p.term === matched) + 1}. ` : ""}{meaning}</Text></Pressable>; })}</View></View></>}
    {result === null ? <><Action label="Show explanation" disabled={hint} onPress={() => setHint(true)} />{hint && <Text style={styles.notice}>{game.explanation} This will count as guided practice.</Text>}<Action label="Check my answer" primary disabled={!complete} onPress={check} /></> : <View style={styles.example}><Text style={styles.heading} accessibilityRole="header">{result ? "You made the connection." : "A useful mistake. Here’s why."}</Text><Text style={styles.body}>{game.explanation}</Text>{!result && game.kind === "order" && game.items.map((item, i) => <Text key={item} style={styles.body}>{i + 1}. {item}</Text>)}{!result && game.kind === "match" && game.pairs.map(p => <Text key={p.term} style={styles.body}>{p.term}: {p.meaning}</Text>)}<Action label="Continue" primary onPress={() => { if (continued.current) return; continued.current = true; onNext(result && !hint); }} /></View>}
  </View>;
}

function NativeMaterial({ custom, onImport }: { custom: MicroLesson[]; onImport: (lessons: MicroLesson[]) => void }) {
  const { styles, color } = useTheme(); const [topic, setTopic] = useState(""); const [input, setInput] = useState(""); const [preview, setPreview] = useState<MicroLesson[]>([]); const [message, setMessage] = useState(""); const [showPrompt, setShowPrompt] = useState(false);
  async function sharePrompt() { try { await Share.share({ message: buildMaterialPrompt(topic) }); } catch { setShowPrompt(true); setMessage("Select and copy the prompt below into ChatGPT."); } }
  function review() { try { const lessons = parseLearningMaterial(input); if (lessons.some(l => [...microLessons, ...custom].some(e => e.id === l.id))) throw new Error("A lesson with this ID already exists. Use a new ID."); if (custom.length + lessons.length > 20) throw new Error("Your library can hold up to 20 custom lessons."); parseLearningMaterial(JSON.stringify({ lessons: [...custom, ...lessons] })); setPreview(lessons); setMessage(""); } catch (e) { setPreview([]); setMessage((e as Error).message); } }
  return <View style={styles.stack}><Text style={styles.heading} accessibilityRole="header">Your material, made playable.</Text><Text style={styles.body}>Use your own ChatGPT plan to turn notes or a topic into lessons. Review the result here before importing it.</Text><Text style={styles.strong}>What would you like to learn?</Text><TextInput accessibilityLabel="Topic to learn" style={styles.input} value={topic} onChangeText={setTopic} maxLength={200} placeholder="A topic, chapter or skill" placeholderTextColor={color.muted} /><Action label="Share learning prompt" primary onPress={sharePrompt} /><Action label="Open ChatGPT" onPress={() => { void Linking.openURL("https://chatgpt.com/").catch(() => setMessage("Open chatgpt.com in your browser to use the prompt.")); }} />{showPrompt && <Text selectable style={styles.body}>{buildMaterialPrompt(topic)}</Text>}<Text style={styles.meta}>This app does not make paid API calls. Paste your notes into ChatGPT only when you want to share them there.</Text><Text style={styles.strong}>Paste lesson JSON from ChatGPT</Text><TextInput accessibilityLabel="Lesson JSON" multiline textAlignVertical="top" style={[styles.input, { minHeight: 160 }]} value={input} onChangeText={value => { setInput(value); setPreview([]); }} maxLength={100000} placeholder={'{"lessons": [...]}'} placeholderTextColor={color.muted} autoCorrect={false} /><Action label="Review material" disabled={!input.trim()} onPress={review} />{message ? <Text style={styles.notice} accessibilityRole="alert">{message}</Text> : null}{preview.length ? <><Text style={styles.heading}>Check before you learn</Text><Text style={styles.body}>Review these explanations and answers against your source. Generated material can contain mistakes.</Text>{preview.map(l => <View key={l.id} style={styles.row}><Text style={styles.strong}>{l.title}</Text>{l.course && <Text style={styles.meta}>{l.course.title} · Lesson {l.course.position}</Text>}<Text style={styles.body}>{l.idea}</Text>{l.presentation?.slides?.map((slide,i) => <View key={i}><Text style={styles.strong}>{slide.title}</Text><Text style={styles.body}>{slide.body}</Text></View>)}{l.presentation?.story?.scenes.map(scene => <View key={scene.id}><Text style={styles.strong}>{scene.title}</Text>{scene.kind === "explain" ? scene.beats.map(beat => <Text key={beat.atMs} style={styles.body}>{beat.caption}</Text>) : <><Text style={styles.body}>{scene.prompt}</Text>{scene.options.map(option => <Text key={option.id} style={styles.body}>{option.label}{option.correct ? " — Correct" : ""}: {option.feedback}</Text>)}</>}</View>)}<Text style={styles.body}>Example: {l.example}</Text>{l.games.map(g => <View style={styles.stack} key={g.kind}><Text style={styles.strong}>{g.prompt}</Text><Text style={styles.body}>{g.explanation}</Text><Text style={styles.meta}>{g.kind === "choice" ? `Answer: ${g.options[g.answer]}` : g.kind === "order" ? g.items.join(" → ") : g.pairs.map(p => `${p.term}: ${p.meaning}`).join("; ")}</Text></View>)}</View>)}<Action label={`Import ${preview.length} lessons`} primary onPress={() => { onImport(preview); setInput(""); setPreview([]); setMessage("Lessons added. Find them in Discover, Next steps and Games."); }} /></> : null}{custom.length > 0 && <Action label="Share my learning material" onPress={() => { void Share.share({ message: JSON.stringify({ lessons: custom }, null, 2) }).catch(() => setMessage("Sharing is unavailable on this device.")); }} />}</View>;
}

function makeStyles(c: Theme, displayFont?: string, fontScale = 1) { return StyleSheet.create({
  lessonPanel: { backgroundColor: c.paper, borderWidth: 0, padding: 0 },
  quietAction: { borderWidth: 0, minHeight: 44, paddingVertical: 8, alignItems: "flex-start", paddingHorizontal: 0 },
  stageRow: { flexDirection: "row", flexWrap: "wrap", gap: 4, borderBottomWidth: 1, borderBottomColor: c.divider, paddingBottom: 16 },
  stageItem: { minHeight: 44, paddingVertical: 12, paddingHorizontal: 10, borderRadius: 10, flexGrow: 1, alignItems: "center" },
  stageActive: { backgroundColor: c.soft },
  stageText: { color: c.muted, fontSize: 14, lineHeight: 21 },
  panel: { backgroundColor: c.surface, borderColor: c.line, borderWidth: 1, borderRadius: 18, padding: 20, gap: 16 },
  title: { fontFamily: displayFont, color: c.ink, fontWeight: "700", fontSize: fontScale >= 1.3 ? 24 : 32, lineHeight: fontScale >= 1.3 ? 32 : 39 },
  heading: { fontFamily: displayFont, color: c.ink, fontWeight: "600", fontSize: 24, lineHeight: 32, flexShrink: 1 },
  body: { color: c.ink, fontSize: 17, lineHeight: 27, flexShrink: 1 },
  strong: { color: c.ink, fontWeight: "700", fontSize: 16, lineHeight: 24 },
  meta: { color: c.muted, fontSize: 14, lineHeight: 22 },
  action: { minHeight: 52, paddingVertical: 13, paddingHorizontal: 16, borderWidth: 1, borderColor: c.line, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  primary: { ...redKey }, primaryText: { color: redKeyInk }, actionText: { color: c.ink, fontSize: 16, fontWeight: "600", textAlign: "center", lineHeight: 23 },
  inline: { flexDirection: "row", alignItems: "center", gap: 10 }, between: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 },
  stack: { gap: 16 }, wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, subjects: { gap: 8, paddingBottom: 10 },
  chip: { minHeight: 44, paddingVertical: 11, paddingHorizontal: 13, borderRadius: 12, borderWidth: 1, borderColor: c.line, justifyContent: "center" },
  chipText: { color: c.ink, fontSize: 14, fontWeight: "600" }, selected: { backgroundColor: c.soft, borderColor: c.action }, selectedText: { color: c.action },
  row: { paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: c.line, gap: 8 },
  option: { minHeight: 56, borderWidth: 1, borderColor: c.line, borderRadius: 12, padding: 14, justifyContent: "center" },
  example: { backgroundColor: c.example, padding: 16, borderRadius: 12, gap: 12 }, notice: { color: c.ink, backgroundColor: c.example, borderRadius: 12, padding: 16, fontSize: 15, lineHeight: 24 },
  orderSlot: { minHeight: 58, borderWidth: 1, borderStyle: "dashed", borderColor: c.line, borderRadius: 12, padding: 14, backgroundColor: c.paper },
  match: { flexDirection: "row", gap: 10 }, matchColumn: { flex: 1, gap: 10 }, catalogWide: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 20 },
  takeaway: { fontFamily: "Georgia", color: c.action, fontSize: 24, lineHeight: 34, paddingVertical: 12 },
  input: { backgroundColor: c.paper, color: c.ink, fontSize: 16, lineHeight: 25, padding: 14, borderWidth: 1, borderColor: c.line, borderRadius: 12, minHeight: 48 },
  track: { height: 6, backgroundColor: c.line, borderRadius: 4, overflow: "hidden" }, fill: { height: 6, backgroundColor: c.action },
  footnote: { paddingTop: 14, borderTopWidth: 1, borderColor: c.line }
}); }
