import { Button, SearchField, learningStyles } from "../design/components";
import { useEffect, useMemo, useState } from "react";
import { AppState, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { LearningText as Text } from "../components/LearningText";
import { Ionicons } from "@expo/vector-icons";
import { planCopy as copy, studyPlan, type AdaptiveState, type MicroLesson, type StudyPlanLocation } from "@brainbuilder/learning-model";
import { useLearningAppearance, type LearningTheme } from "../design/learning-theme";
import { NativeScreenState } from "../states/NativeScreenState";

type Props = { state: AdaptiveState; lessons: MicroLesson[]; ready: boolean; unavailable: boolean; initialLocation?: StudyPlanLocation; onStart: (ids: string[], location: StudyPlanLocation) => void; onBack: () => void; onHelp?: () => void; onTop?: () => void };
export function NativeStudyPlans({ state, lessons, ready, unavailable, initialLocation, onStart, onBack, onHelp, onTop }: Props) {
  const { theme, displayFont } = useLearningAppearance(), { fontScale } = useWindowDimensions();
  const s = useMemo(() => styles(theme, displayFont, fontScale), [theme, displayFont, fontScale]);
  const [location, setLocation] = useState<StudyPlanLocation>(initialLocation ?? { view: "plan", minutes: 5, subject: "All subjects", limit: 6 });
  const [showSubjects, setShowSubjects] = useState(false), [query, setQuery] = useState("");
  const [now, setNow] = useState(Date.now), snapshot = studyPlan(state, lessons, location, now), detail = snapshot.detail, limit = location.limit ?? 6;
  const change = (next: Partial<StudyPlanLocation>) => setLocation(current => ({ ...current, ...next }));
  useEffect(() => { const refresh = () => setNow(Date.now()), timer = setInterval(refresh, 30000), listener = AppState.addEventListener("change", value => { if (value === "active") refresh(); }); return () => { clearInterval(timer); listener.remove(); }; }, []);
  useEffect(() => { if (onTop) { const frame = requestAnimationFrame(onTop); return () => cancelAnimationFrame(frame); } }, [location.view, location.idea, location.subject, location.minutes, location.anchor, showSubjects]);
  function action(label: string, onPress: () => void, quiet = false) { return <Button label={label} onPress={onPress} variant={quiet ? "quiet" : "primary"} direction={quiet ? label.startsWith("Back") ? "back" : "forward" : undefined} />; }
  const choices = ["All subjects", ...snapshot.subjects].filter(subject => subject.toLocaleLowerCase().includes(query.toLocaleLowerCase().trim()));
  return <View style={s.screen}>
    {action(location.idea ? location.view === "plan" ? "Back to study plan" : "Back to recommendations" : "Back to progress", () => location.idea ? change({ idea: undefined }) : onBack(), true)}
    <Text accessibilityRole="header" style={s.title}>{location.idea ? detail?.lesson.title ?? "Idea unavailable" : location.view === "plan" ? "Study plan" : "Recommendations"}</Text>
    {!location.idea && <><Text style={s.body}>{location.view === "plan" ? copy.intro : copy.recommendations}</Text><View accessibilityRole="tablist" accessibilityLabel="Study planning" style={s.tabs}>{(["plan", "recommendations"] as const).map(view => <Pressable key={view} accessibilityRole="tab" accessibilityLabel={view === "plan" ? "Study plan" : "Recommendations"} accessibilityState={{ selected: location.view === view }} onPress={() => { change({ view }); setShowSubjects(false); }} style={[s.tab, location.view === view && s.selectedTab]}><Text style={[s.tabText, location.view === view && s.selectedTabText]}>{view === "plan" ? "Study plan" : "Recommendations"}</Text></Pressable>)}</View></>}
    {!ready ? <NativeScreenState kind="loading" title="Preparing recommendations…" description="Reading learning records from this device." /> : unavailable ? <NativeScreenState kind="error" title="Recommendations unavailable" description="Some learning records could not be read. Existing data is preserved. Open Help for next steps." action={onHelp ? { label: "Open Help", onPress: onHelp } : undefined} /> : location.idea ? detail ? <>
      <View style={s.section}><Text accessibilityRole="header" style={s.heading}>Why this idea</Text><Text style={s.strong}>{detail.label}</Text><Text style={s.body}>{detail.reason}</Text></View>
      <View style={s.section}><Text accessibilityRole="header" style={s.heading}>Your record</Text><Text style={s.body}>{detail.attempts ? `${detail.attempts} ${detail.attempts === 1 ? "practice" : "practices"} recorded` : "No practice recorded for this idea."}</Text>{detail.dueAt !== undefined && <Text style={s.body}>Suggested review date: {new Date(detail.dueAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</Text>}<Text style={s.body}>{copy.scope}</Text></View>
      {action("Practice this idea", () => onStart([detail.lesson.id], location))}
      {action("Use in a study plan", () => change({ view: "plan", idea: undefined, anchor: detail.lesson.id }), true)}
    </> : <NativeScreenState kind="empty" title="This idea is unavailable" description="It may be outside the selected subject or no longer in this library. Return to choose an available idea." action={{ label: "View recommendations", onPress: () => change({ view: "recommendations", idea: undefined }) }} /> : <>
      {location.view === "plan" && <View accessibilityRole="toolbar" accessibilityLabel="Session time budget" style={s.wrap}>{([2, 5, 10] as const).map(minutes => <Pressable key={minutes} accessibilityRole="button" accessibilityLabel={`${minutes} min`} accessibilityState={{ selected: snapshot.minutes === minutes }} onPress={() => change({ minutes })} style={[s.control, snapshot.minutes === minutes && s.selected]}><Text style={s.link}>{minutes} min</Text></Pressable>)}</View>}
      <View style={s.subject}><Text style={s.strong}>Subject</Text><Pressable accessibilityRole="button" accessibilityLabel={`Choose subject: ${snapshot.subject}`} accessibilityState={{ expanded: showSubjects }} onPress={() => setShowSubjects(value => !value)} style={s.control}><Text style={s.link}>{snapshot.subject}</Text></Pressable></View>
      {showSubjects && <View style={s.subjects}><SearchField label="Find a subject" value={query} onChange={setQuery} />{choices.slice(0, 20).map(subject => <Pressable key={subject} accessibilityRole="button" accessibilityLabel={`Select ${subject}`} accessibilityState={{ selected: snapshot.subject === subject }} onPress={() => { change({ subject, anchor: undefined, limit: 6 }); setShowSubjects(false); setQuery(""); }} style={[s.control, subject === snapshot.subject && s.selected]}><Text style={s.link}>{subject}</Text></Pressable>)}{!choices.length && <Text style={s.body}>No matching subjects. Try another word.</Text>}{choices.length > 20 && <Text style={s.body}>Type more to narrow the subject list.</Text>}{action("Close subjects", () => setShowSubjects(false), true)}</View>}
      {snapshot.missingAnchor && <Text accessibilityRole="alert" style={s.body}>The chosen first idea is unavailable in this subject. The plan uses the available recommendations.</Text>}
      {!snapshot.recommendations.length ? <NativeScreenState kind="empty" title="No ideas in this subject" description="Choose another subject to prepare a session from the available library." action={{ label: "Show all subjects", onPress: () => change({ subject: "All subjects", anchor: undefined }) }} /> : <>
        {location.view === "plan" && <View style={s.summary}><Text accessibilityRole="header" style={s.heading}>{snapshot.queue.length} {snapshot.queue.length === 1 ? "idea" : "ideas"} in this session</Text><Text style={s.body}>{copy.budget}</Text>{snapshot.anchor && <Text style={s.body}>{snapshot.anchor.lesson.title} is first because you chose it. Other ideas follow the recommendation order.</Text>}{action("Start this plan", () => onStart(snapshot.queue.map(item => item.lesson.id), location))}</View>}
        <View>{(location.view === "plan" ? snapshot.queue : snapshot.recommendations.slice(0, limit)).map((item, index) => <View key={item.lesson.id} style={s.row}>{location.view === "plan" && <Text style={s.number}>{index + 1}</Text>}<View style={s.rowCopy}><Text accessibilityRole="header" style={s.rowTitle}>{item.lesson.title}</Text><Text style={s.body}>{item.lesson.subject} · {item.label}</Text><Pressable accessibilityRole="button" accessibilityLabel={`Why this idea: ${item.lesson.title}`} onPress={() => { change({ idea: item.lesson.id }); setShowSubjects(false); }} style={s.quiet}><Text style={s.link}>Why this idea</Text><Ionicons name="arrow-forward" size={18} color={theme.action} /></Pressable></View></View>)}</View>
        {location.view === "recommendations" && limit < snapshot.recommendations.length && <Pressable accessibilityRole="button" accessibilityLabel="Show more ideas" onPress={() => change({ limit: limit + 6 })} style={s.control}><Text style={s.link}>Show more ideas</Text></Pressable>}
      </>}
      <View style={s.section}><Text accessibilityRole="header" style={s.heading}>How choices are ordered</Text><Text style={s.body}>{copy.order}</Text><Text style={s.body}>{copy.scope}</Text></View>
    </>}
    <Text style={s.note}>{copy.local}</Text>
  </View>;
}
function styles(t: LearningTheme, font?: string, scale = 1) { return StyleSheet.create({
  ...learningStyles(t, font, scale),
      
      
     subject: { gap: 10, maxWidth: 520 }, subjects: { gap: 8 }, input: { borderWidth: 1, borderColor: t.boundary, borderRadius: 12, minHeight: 48, color: t.ink, backgroundColor: t.surface, padding: 12, fontSize: 17, lineHeight: 26 },
      summary: { gap: 12 },     number: { color: t.ink, fontSize: 20, lineHeight: 28, fontWeight: "600", minWidth: 24 },  
}); }
