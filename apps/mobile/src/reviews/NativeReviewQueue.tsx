import { Button, ChoiceGroup, SearchField, learningStyles } from "../design/components";
import { useEffect, useMemo, useState } from "react";
import { AppState, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { reflectionChoices, reviewQueue, reviewQueueCopy as copy, type AdaptiveState, type MicroLesson, type ReviewQueueLocation } from "@brainbuilder/learning-model";
import { LearningText as Text } from "../components/LearningText";
import { useLearningAppearance, type LearningTheme } from "../design/learning-theme";
import { NativeScreenState } from "../states/NativeScreenState";

type Props = { state: AdaptiveState; lessons: MicroLesson[]; ready: boolean; unavailable: boolean; initialLocation?: ReviewQueueLocation; onStart: (ids: string[], location: ReviewQueueLocation) => void; onBack: () => void; onLearn: () => void; onMaterial: () => void; onHelp?: () => void; onTop?: () => void };
export function NativeReviewQueue({ state, lessons, ready, unavailable, initialLocation, onStart, onBack, onLearn, onMaterial, onHelp, onTop }: Props) {
  const { theme, displayFont } = useLearningAppearance(), { fontScale } = useWindowDimensions();
  const s = useMemo(() => styles(theme, displayFont, fontScale), [theme, displayFont, fontScale]);
  const [location, setLocation] = useState<ReviewQueueLocation>(initialLocation ?? { view: "queue", filter: "due", size: 2, subject: "All subjects", limit: 6 });
  const [showSubjects, setShowSubjects] = useState(false), [query, setQuery] = useState(""), [now, setNow] = useState(Date.now);
  const snapshot = reviewQueue(state, lessons, location, now), detail = snapshot.detail, filter = location.filter ?? "due", limit = location.limit ?? 6;
  const change = (next: Partial<ReviewQueueLocation>) => setLocation(current => ({ ...current, ...next }));
  const date = (value: number) => new Date(value).toLocaleString(undefined, { year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  useEffect(() => { const refresh = () => setNow(Date.now()), timer = setInterval(refresh, 30000), listener = AppState.addEventListener("change", value => { if (value === "active") refresh(); }); return () => { clearInterval(timer); listener.remove(); }; }, []);
  useEffect(() => { if (onTop) { const frame = requestAnimationFrame(onTop); return () => cancelAnimationFrame(frame); } }, [location.view, location.idea, location.filter, location.subject, location.size, showSubjects]);
  function action(label: string, onPress: () => void, quiet = false) { return <Button label={label} onPress={onPress} variant={quiet ? "quiet" : "primary"} direction={quiet ? label.startsWith("Back") ? "back" : "forward" : undefined} />; }
  const emptySubject = snapshot.subject !== "All subjects" && !snapshot.due.length && !snapshot.upcoming.length;
  const choices = [...new Set(["All subjects", ...snapshot.subjects])].filter(subject => subject.toLocaleLowerCase().includes(query.toLocaleLowerCase().trim()));
  return <View style={s.screen}>
    {action(location.idea ? "Back to review queue" : "Back to progress", () => location.idea ? change({ idea: undefined }) : onBack(), true)}
    <Text accessibilityRole="header" style={s.title}>{location.idea ? detail?.lesson.title ?? "Review unavailable" : location.view === "spacing" ? "How spacing works" : "Review queue"}</Text>
    {!location.idea && <><Text style={s.body}>{location.view === "spacing" ? "Practice, then return." : copy.intro}</Text><View accessibilityRole="tablist" accessibilityLabel="Review learning" style={s.tabs}>{(["queue", "spacing"] as const).map(view => <Pressable key={view} accessibilityRole="tab" accessibilityLabel={view === "queue" ? "Review queue" : "How spacing works"} accessibilityState={{ selected: location.view === view }} onPress={() => { change({ view }); setShowSubjects(false); }} style={[s.tab, location.view === view && s.selectedTab]}><Text style={[s.tabText, location.view === view && s.selectedTabText]}>{view === "queue" ? "Review queue" : "How spacing works"}</Text></Pressable>)}</View></>}
    {location.view === "spacing" && !location.idea ? <>
      {copy.spacing.map((section, index) => <View style={s.section} key={section.title}><Text accessibilityRole="header" style={s.heading}>{section.title}</Text><Text style={s.body}>{section.body}</Text>{index === 1 && reflectionChoices.map(choice => <View key={choice.id} style={s.choice}><Text style={s.strong}>{choice.title}</Text><Text style={s.body}>{choice.detail}</Text></View>)}</View>)}
      {action("Open review queue", () => change({ view: "queue" }))}
    </> : !ready ? <NativeScreenState kind="loading" title="Loading review queue…" description="Reading learning records from this device." /> : unavailable ? <NativeScreenState kind="error" title="Reviews unavailable" description="Some learning records could not be read. Existing data is preserved. Open Help for next steps." action={onHelp ? { label: "Open Help", onPress: onHelp } : undefined} /> : location.idea ? detail ? <>
      <Text style={s.link}>{detail.dueAt! <= now ? "Ready for review" : "Upcoming review"}</Text>
      <View style={s.section}><Text accessibilityRole="header" style={s.heading}>Your review record</Text><Text style={s.body}>{detail.attempts} {detail.attempts === 1 ? "practice" : "practices"} recorded</Text>{detail.lastAt !== undefined && <Text style={s.body}>Last practiced: {date(detail.lastAt)}</Text>}<Text style={s.body}>Suggested review: {date(detail.dueAt!)}</Text></View>
      <Text style={s.body}>{detail.dueAt! <= now ? "Your saved review date has arrived." : "You can practice early. Successful early practice keeps the existing review date; a difficult attempt can move it sooner."} {copy.scope}</Text>
      {action(detail.dueAt! <= now ? "Review this idea" : "Practice early", () => onStart([detail.lesson.id], location))}
      {action("How spacing works", () => change({ view: "spacing", idea: undefined }), true)}
    </> : <NativeScreenState kind="empty" title="This review is unavailable" description="It may be outside this subject or no longer in this library. Existing learning records are preserved." action={{ label: "Open review queue", onPress: () => change({ view: "queue", idea: undefined }) }} /> : <>
      <ChoiceGroup label="Review timing" choices={[{value:"due",label:"Due now"},{value:"upcoming",label:"Upcoming"}]} value={filter} onChange={filter=>change({filter,limit:6})}/>
      <View style={s.subject}><Text style={s.strong}>Subject</Text><Pressable accessibilityRole="button" accessibilityLabel={`Choose subject: ${snapshot.subject}`} accessibilityState={{ expanded: showSubjects }} onPress={() => setShowSubjects(value => !value)} style={s.control}><Text style={s.link}>{snapshot.subject}</Text></Pressable></View>
      {showSubjects && <View style={s.subjects}><SearchField label="Find a subject" value={query} onChange={setQuery} />{choices.slice(0, 20).map(subject => <Pressable key={subject} accessibilityRole="button" accessibilityLabel={`Select ${subject}`} accessibilityState={{ selected: snapshot.subject === subject }} onPress={() => { change({ subject, limit: 6 }); setShowSubjects(false); setQuery(""); }} style={[s.control, subject === snapshot.subject && s.selected]}><Text style={s.link}>{subject}</Text></Pressable>)}{!choices.length && <Text style={s.body}>No matching subjects. Try another word.</Text>}{choices.length > 20 && <Text style={s.body}>Type more to narrow the subject list.</Text>}{action("Close subjects", () => setShowSubjects(false), true)}</View>}
      {snapshot.rows.length ? <>
        <Text accessibilityRole="header" style={s.heading}>{snapshot.rows.length} {filter === "due" ? snapshot.rows.length === 1 ? "idea due now" : "ideas due now" : snapshot.rows.length === 1 ? "upcoming review" : "upcoming reviews"}</Text>
        {filter === "due" && <View style={s.summary}><View accessibilityRole="toolbar" accessibilityLabel="Review session size" style={s.wrap}>{([1, 2, 4] as const).map(size => <Pressable key={size} accessibilityRole="button" accessibilityLabel={`Up to ${size}`} accessibilityState={{ selected: snapshot.size === size }} onPress={() => change({ size })} style={[s.control, snapshot.size === size && s.selected]}><Text style={s.link}>Up to {size}</Text></Pressable>)}</View><Text accessibilityRole="header" style={s.heading}>Next review session</Text>{action(`Start ${snapshot.batch.length} ${snapshot.batch.length === 1 ? "review" : "reviews"}`, () => onStart(snapshot.batch.map(item => item.lesson.id), location))}{snapshot.batch.map((item, index) => <View key={item.lesson.id} style={s.preview}><Text style={s.number}>{index + 1}</Text><Text style={[s.strong, { flex: 1 }]}>{item.lesson.title}</Text></View>)}</View>}
        <View>{snapshot.rows.slice(0, limit).map(item => <View key={item.lesson.id} style={s.row}><View style={s.rowCopy}><Text accessibilityRole="header" style={s.rowTitle}>{item.lesson.title}</Text><Text style={s.body}>{item.lesson.subject}</Text><Text style={s.body}>Suggested review: {date(item.dueAt!)}</Text><Pressable accessibilityRole="button" accessibilityLabel={`Review details: ${item.lesson.title}`} onPress={() => change({ idea: item.lesson.id })} style={s.quiet}><Text style={s.link}>Review details</Text><Ionicons name="arrow-forward" size={18} color={theme.action} /></Pressable></View></View>)}</View>
        {limit < snapshot.rows.length && <Pressable accessibilityRole="button" accessibilityLabel="Show more reviews" onPress={() => change({ limit: limit + 6 })} style={s.control}><Text style={s.link}>Show more reviews</Text></Pressable>}
      </> : <NativeScreenState kind="empty" title={!snapshot.hasPractice ? "No reviews to show yet" : emptySubject ? "No reviews in this subject" : filter === "due" ? "No reviews due right now" : "No upcoming reviews"} description={!snapshot.hasPractice ? "Finish an idea’s checks and confidence choice to create its review record." : emptySubject ? "Choose another subject to see its available review records." : filter === "due" ? "You can explore another idea or return to an upcoming review." : "Available review dates appear here when they are still ahead."} action={emptySubject ? { label: "Show all subjects", onPress: () => change({ subject: "All subjects" }) } : filter === "due" && snapshot.upcoming.length ? { label: "See upcoming reviews", onPress: () => change({ filter: "upcoming" }) } : { label: "Choose an idea", onPress: onLearn }} />}
      {snapshot.unavailable > 0 && <View style={s.section}><Text accessibilityRole="header" style={s.heading}>Unavailable learning material</Text><Text style={s.body}>{snapshot.unavailable} practiced {snapshot.unavailable === 1 ? "idea is" : "ideas are"} unavailable in this library. Their records are preserved.</Text>{action("Open My material", onMaterial, true)}</View>}
      <Text style={s.body}>{copy.order} {copy.scope}</Text>
    </>}
    <Text style={s.note}>{copy.local}</Text>
  </View>;
}
function styles(t: LearningTheme, font?: string, scale = 1) { return StyleSheet.create({
  ...learningStyles(t, font, scale),
  choice: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: t.divider, gap: 6 }, preview: { flexDirection: "row", gap: 12 },     
      
     subject: { gap: 10, maxWidth: 520 }, subjects: { gap: 8 }, input: { borderWidth: 1, borderColor: t.boundary, borderRadius: 12, minHeight: 48, color: t.ink, backgroundColor: t.surface, padding: 12, fontSize: 17, lineHeight: 26 },
      summary: { gap: 12 },     number: { color: t.ink, fontSize: 20, lineHeight: 28, fontWeight: "600", minWidth: 24 },  
}); }
