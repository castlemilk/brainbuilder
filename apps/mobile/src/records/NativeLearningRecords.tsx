import { redKey, redKeyInk } from "../design/learning-theme";
import { NativeReviewQueue } from "../reviews/NativeReviewQueue";
import type { ReviewQueueLocation } from "@brainbuilder/learning-model";
import { NativeStudyPlans } from "../plans/NativeStudyPlans";
import type { StudyPlanLocation } from "@brainbuilder/learning-model";
import { NativeInsights } from "../insights/NativeInsights";
import { NativeActivity } from "../activity/NativeActivity";
import { NativeDailyGoals } from "../goals/NativeDailyGoals";
import { NativeAchievements } from "../achievements/NativeAchievements";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { emptyAdaptiveState, learningRecord, microLessons } from "@brainbuilder/learning-model";
import { loadNativeLearning, saveNativeLearning, type NativeLearningData } from "../adaptive/storage";
import { useLearningAppearance, type LearningTheme } from "../design/learning-theme";
import { LearningText as Text } from "../components/LearningText";
import { NativeScreenState,NativeStateNotice } from "../states/NativeScreenState";
import { screenStates } from "@brainbuilder/learning-model";
import { ConceptArtwork } from "../components/ConceptArtwork";

type Props = {
  initialReviewLocation?: ReviewQueueLocation;
  onStartReview?: (ids: string[], location: ReviewQueueLocation) => void;
  onCloseReviews?: () => void;
  initialPlanLocation?: StudyPlanLocation;
  onStartPlan?: (ids: string[], location: StudyPlanLocation) => void;
  onClosePlans?: () => void;
  courseNotice?: string;
  onHelp?:()=>void;
  onTop?:()=>void;
  course: { title: string; total: number; completed: number };
  onCourse: () => void;
  onLesson: (id?: string) => void;
  onMaterial: () => void;
};
export function NativeLearningRecords({ course, courseNotice, onCourse, onLesson, onMaterial, onHelp, onTop, initialPlanLocation, onStartPlan, onClosePlans, initialReviewLocation, onStartReview, onCloseReviews }: Props) {
  const { theme, displayFont } = useLearningAppearance();
  const { width, fontScale } = useWindowDimensions();
  const styles = useMemo(() => makeStyles(theme, displayFont, fontScale), [theme, displayFont, fontScale]);
  const [showAchievements,setShowAchievements]=useState(false);
  const [showGoals,setShowGoals]=useState(false);
  const [showActivity,setShowActivity]=useState(false);
  const [showReviews,setShowReviews]=useState(!!initialReviewLocation);
  const [showPlans,setShowPlans]=useState(!!initialPlanLocation);
  const [showInsights,setShowInsights]=useState(false);
  const [activityView,setActivityView]=useState<"calendar"|"history">("calendar");
  useEffect(()=>{if(onTop){const frame=requestAnimationFrame(onTop);return()=>cancelAnimationFrame(frame);}},[showAchievements,showGoals,showActivity,showInsights,showPlans,showReviews]);
  const [view, setView] = useState<"progress" | "saved">("progress");
  const [data, setData] = useState<NativeLearningData>({ state: emptyAdaptiveState(), custom: [] });
  const current = useRef(data);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [unavailable,setUnavailable]=useState(false);
  useEffect(() => { let active = true; loadNativeLearning().then(value => { if (active) { current.current = value; setData(value); setNotice(value.recoveryNotice ?? "");setUnavailable(!!value.recoveryNotice); } }).catch(() => { if (active) {setNotice("Learning records could not be loaded. Open Help for next steps.");setUnavailable(true);} }).finally(() => { if (active) setReady(true); }); return () => { active = false; }; }, []);
  const lessons = [...microLessons, ...data.custom];
  const record = learningRecord(lessons, data.state);
  const savedLessons = lessons.filter(lesson => data.savedLessonIds?.includes(lesson.id));
  async function remove(id: string) {
    const next = { ...current.current, savedLessonIds: (current.current.savedLessonIds ?? []).filter(value => value !== id) };
    current.current = next; setData(next);
    try { await saveNativeLearning(next); setNotice("Removed from Saved learning."); }
    catch { setNotice("Removed for this visit. This device could not save the change."); }
  }
  function action(label: string, onPress: () => void) { return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.action, pressed && styles.pressed]}><Text style={styles.actionText}>{label}</Text><Ionicons name="arrow-forward" size={20} color={theme.onAction} /></Pressable>; }
  function row(title: string, meta: string | undefined, onPress: () => void, icon?: "layers-outline" | "add-outline" | "bookmark-outline") {
    return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {icon && <View style={styles.icon}><Ionicons name={icon} size={24} color={theme.action} /></View>}
      <View style={styles.rowCopy}><Text style={styles.strong}>{title}</Text>{meta && <Text style={styles.meta}>{meta}</Text>}</View><Ionicons name="chevron-forward" size={20} color={theme.action} />
    </Pressable>;
  }
  if(showReviews) return <NativeReviewQueue initialLocation={initialReviewLocation} state={data.state} lessons={lessons} ready={ready} unavailable={unavailable} onBack={()=>{setShowReviews(false);onCloseReviews?.();}} onStart={(ids,location)=>onStartReview?.(ids,location)} onLearn={()=>onLesson()} onMaterial={onMaterial} onHelp={onHelp} onTop={onTop}/>;
  if(showPlans) return <NativeStudyPlans initialLocation={initialPlanLocation} state={data.state} lessons={lessons} ready={ready} unavailable={unavailable} onBack={()=>{setShowPlans(false);onClosePlans?.();}} onStart={(ids,location)=>onStartPlan?.(ids,location)} onHelp={onHelp} onTop={onTop}/>;
  if(showInsights) return <NativeInsights state={data.state} lessons={lessons} ready={ready} unavailable={unavailable} onBack={()=>setShowInsights(false)} onLearn={()=>onLesson()} onActivity={()=>{setShowInsights(false);setActivityView("history");setShowActivity(true);}} onHelp={onHelp} onTop={onTop}/>;
  if(showActivity) return <NativeActivity initialView={activityView} state={data.state} ready={ready} unavailable={unavailable} onBack={()=>setShowActivity(false)} onLearn={()=>onLesson()} onGoals={()=>{setShowActivity(false);setShowGoals(true);}} onHelp={onHelp} onTop={onTop}/>;
  if(showGoals) return <NativeDailyGoals state={data.state} ready={ready} unavailable={unavailable} onBack={()=>setShowGoals(false)} onLearn={()=>onLesson()} onHelp={onHelp} onTop={onTop}/>;
  if(showAchievements) return <NativeAchievements state={data.state} ready={ready} unavailable={unavailable} onBack={()=>setShowAchievements(false)} onLearn={()=>onLesson()} onHelp={onHelp} onTop={onTop}/>;
  return <View style={styles.screen}>
    <Text style={styles.title} accessibilityRole="header">Your learning</Text>
    <View style={styles.tabs} accessibilityRole="tablist">{(["progress", "saved"] as const).map(item => <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: view === item }} onPress={() => setView(item)} style={({ pressed }) => [styles.tab, view === item && styles.selectedTab, pressed && styles.pressed]}><Text style={[styles.tabText, view === item && styles.selectedTabText]}>{item === "progress" ? "Progress" : "Saved"}</Text></Pressable>)}</View>
    {view === "progress" && <Pressable accessibilityRole="button" accessibilityLabel="Review queue and spaced repetition" onPress={()=>setShowReviews(true)} style={{minHeight:48,paddingVertical:8,flexDirection:"row",alignItems:"center",gap:12}}><Text style={{flex:1,color:theme.action,fontSize:17,lineHeight:26}}>Review queue and spaced repetition</Text><Ionicons name="arrow-forward" size={20} color={theme.action}/></Pressable>}
    {view === "progress" && <Pressable accessibilityRole="button" accessibilityLabel="Study plans and recommendations" onPress={()=>setShowPlans(true)} style={{minHeight:48,paddingVertical:8,flexDirection:"row",alignItems:"center",gap:12}}><Text style={{flex:1,color:theme.action,fontSize:17,lineHeight:26}}>Study plans and recommendations</Text><Ionicons name="arrow-forward" size={20} color={theme.action}/></Pressable>}
    {view === "progress" && <Pressable accessibilityRole="button" accessibilityLabel="Learning insights and statistics" onPress={()=>setShowInsights(true)} style={{minHeight:48,paddingVertical:8,flexDirection:"row",alignItems:"center",gap:12}}><Text style={{flex:1,color:theme.action,fontSize:17,lineHeight:26}}>Learning insights and statistics</Text><Ionicons name="arrow-forward" size={20} color={theme.action}/></Pressable>}
    {view === "progress" && <Pressable accessibilityRole="button" accessibilityLabel="Learning calendar and activity history" onPress={()=>{setActivityView("calendar");setShowActivity(true);}} style={{minHeight:48,paddingVertical:8,flexDirection:"row",alignItems:"center",gap:12}}><Text style={{flex:1,color:theme.action,fontSize:17,lineHeight:26}}>Learning calendar and activity history</Text><Ionicons name="arrow-forward" size={20} color={theme.action}/></Pressable>}
    {view === "progress" && <Pressable accessibilityRole="button" accessibilityLabel="Daily goals and streaks" onPress={()=>setShowGoals(true)} style={{minHeight:48,paddingVertical:8,flexDirection:"row",alignItems:"center",gap:12}}><Text style={{flex:1,color:theme.action,fontSize:17,lineHeight:26}}>Daily goals and streaks</Text><Ionicons name="arrow-forward" size={20} color={theme.action}/></Pressable>}
    {view === "progress" && <Pressable accessibilityRole="button" accessibilityLabel="Achievements and milestones" onPress={()=>setShowAchievements(true)} style={{minHeight:48,paddingVertical:8,flexDirection:"row",alignItems:"center",gap:12}}><Text style={{flex:1,color:theme.action,fontSize:17,lineHeight:26}}>Achievements and milestones</Text><Ionicons name="arrow-forward" size={20} color={theme.action}/></Pressable>}
    {ready&&(view==="progress"?record.practiced.length>0:savedLessons.length>0)&&<Text accessibilityRole="header" style={styles.heading}>{view === "progress" ? "A record of your practice." : "Keep a good idea close."}</Text>}
    {!ready ? <NativeScreenState kind="loading" {...screenStates.recordsLoading}/> : <View style={[styles.layout, width >= 760 && fontScale < 1.3 && styles.wide]}>
      <View style={styles.main}>
        {view === "progress" ? record.practiced.length ? <>
          <Text style={styles.summary}>{record.completedSessions} {record.completedSessions === 1 ? "session" : "sessions"} finished · {record.practiced.length} {record.practiced.length === 1 ? "idea" : "ideas"} practiced · {record.dueCount} ready to review</Text>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Practice &amp; review</Text>
          <Text style={styles.note}>Review dates help you return after a gap. Practice records are not a measure of lasting understanding.</Text>
          {record.practiced.map(({ lesson, progress, due }) => <View key={lesson.id} style={styles.divided}>{row(lesson.title, `${progress.attempts} ${progress.attempts === 1 ? "practice" : "practices"} · ${due ? "Review ready" : `Review ${new Date(progress.dueAt).toLocaleDateString()}`}`, () => onLesson(lesson.id))}</View>)}
        </> : unavailable ? <NativeScreenState kind="error" {...screenStates.recordsUnavailable} action={onHelp?{label:"Open Help",onPress:onHelp}:undefined}/> : <NativeScreenState kind="empty" {...screenStates.progressEmpty} action={{label:"Start a session",onPress:()=>onLesson()}}><ConceptArtwork art="bookmark" style={styles.art}/></NativeScreenState> : savedLessons.length ? <>
          <Text style={styles.summary}>{savedLessons.length} saved {savedLessons.length === 1 ? "idea" : "ideas"}</Text>
          {savedLessons.map(lesson => <View key={lesson.id} style={styles.divided}>
            {row(lesson.title, `${lesson.subject} · Open session`, () => onLesson(lesson.id), "bookmark-outline")}
            <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${lesson.title} from Saved`} onPress={() => void remove(lesson.id)} style={({ pressed }) => [styles.remove, pressed && styles.pressed]}><Text style={styles.removeText}>Remove</Text></Pressable>
          </View>)}
        </> : unavailable ? <NativeScreenState kind="error" {...screenStates.recordsUnavailable} action={onHelp?{label:"Open Help",onPress:onHelp}:undefined}/> : <NativeScreenState kind="empty" {...screenStates.savedEmpty} action={{label:"Explore lessons",onPress:()=>onLesson()}}><ConceptArtwork art="bookmark" style={styles.art}/></NativeScreenState>}
        {notice && (!unavailable || record.practiced.length>0 || savedLessons.length>0) ? <NativeStateNotice error={unavailable||notice.includes("could not")} action={unavailable&&onHelp?{label:"Open Help",onPress:onHelp}:undefined}>{notice}</NativeStateNotice> : null}
      </View>
      <View style={[styles.support, width >= 760 && fontScale < 1.3 && styles.supportWide]}>
        {view === "progress" ? <>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Course progress</Text>
          {row(course.title, unavailable?"Open your course outline":`${course.completed} of ${course.total} lessons complete`, onCourse, "layers-outline")}
          {!unavailable && <View accessibilityRole="progressbar" accessibilityLabel={`${course.title} lessons complete`} accessibilityValue={{ min: 0, max: course.total, now: course.completed }} style={styles.track}><View style={[styles.fill, { width: `${course.completed / course.total * 100}%` }]} /></View>}
          <Text style={styles.note}>{course.completed === course.total ? "Course complete. Revisit a lesson whenever you need it." : "Open your course outline to pick up the next lesson."}</Text>
        </> : <>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Your material</Text>
          {data.custom.map(lesson => <View key={lesson.id} style={styles.divided}>{row(lesson.title, `${lesson.subject} · Imported material`, () => onLesson(lesson.id))}</View>)}
          {row("Add your own learning material", undefined, onMaterial, "add-outline")}
        </>}
        {courseNotice && <NativeStateNotice error>{courseNotice}</NativeStateNotice>}
        <Text style={styles.deviceNote}>Learning records and saved ideas stay on this device. They do not sync between devices.</Text>
      </View>
    </View>}
  </View>;
}
function makeStyles(t: LearningTheme, font?: string, fontScale = 1) { return StyleSheet.create({
  screen: { gap: 24 }, title: { color: t.ink, fontFamily: font, fontSize: fontScale >= 1.3 ? 24 : 34, lineHeight: fontScale >= 1.3 ? 32 : 42 }, heading: { color: t.ink, fontFamily: font, fontSize: fontScale >= 1.3 ? 22 : 29, lineHeight: fontScale >= 1.3 ? 30 : 36 },
  tabs: { flexDirection: fontScale>=1.3?"column":"row", padding: 4, gap: 4, borderRadius: 12, backgroundColor: t.selection, maxWidth: 480 }, tab: { minHeight: 48, flex: fontScale>=1.3?0:1, alignItems: "center", justifyContent: "center", padding: 10, borderRadius: 9 }, tabText: { color: t.ink, fontSize: 17, lineHeight: 25 }, selectedTab: { backgroundColor: t.action }, selectedTabText: { color: t.onAction, fontWeight: "600" },
  layout: { gap: 32 }, wide: { flexDirection: "row", gap: 40 }, main: { flex: 1 }, support: { flex: 1, paddingTop: 24, borderTopWidth: 1, borderTopColor: t.divider }, supportWide: { paddingTop: 0, borderTopWidth: 0, paddingLeft: 32, borderLeftWidth: 1, borderLeftColor: t.divider },
  empty: { alignItems: "center", gap: 16 }, art: { width:180, height:100, aspectRatio: undefined,alignSelf:"flex-start" }, emptyTitle: { color: t.ink, fontSize: 20, lineHeight: 28, fontWeight: "600", textAlign: "center" }, emptyCopy: { color: t.muted, fontSize: 17, lineHeight: 26, textAlign: "center", marginBottom: 8 },
  action: { minHeight: 52, width: "100%", paddingHorizontal: 18, paddingVertical: 14, ...redKey, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12 }, actionText: { fontSize: 17, lineHeight: 25, fontWeight: "600", color: redKeyInk, flexShrink: 1 },
  sectionTitle: { fontFamily: font, fontSize: 25, lineHeight: 33, color: t.ink }, row: { flexDirection: "row", gap: 14, alignItems: "center", minHeight: 72, paddingVertical: 16 }, rowCopy: { flex: 1, gap: 6 }, strong: { color: t.ink, fontSize: 17, lineHeight: 25, fontWeight: "600" }, meta: { color: t.muted, fontSize: 14, lineHeight: 22 }, icon: { width: 48, height: 48, borderRadius: 12, backgroundColor: t.selection, alignItems: "center", justifyContent: "center" },
  note: { color: t.muted, fontSize: 15, lineHeight: 24, marginTop: 12 }, body: { color: t.ink, fontSize: 17, lineHeight: 26 }, deviceNote: { color: t.muted, fontSize: 13, lineHeight: 21, marginTop: 24 }, summary: { color: t.action, fontSize: 16, lineHeight: 25, marginBottom: 24 },
  divided: { borderBottomWidth: 1, borderBottomColor: t.divider }, remove: { minHeight: 44, alignSelf: "flex-start", justifyContent: "center", paddingHorizontal: 4, marginBottom: 6 }, removeText: { color: t.action, fontSize: 14, lineHeight: 22, textDecorationLine: "underline" }, track: { height: 5, backgroundColor: t.divider, borderRadius: 3, overflow: "hidden" }, fill: { height: "100%", backgroundColor: t.action }, loading: { gap: 16, alignItems: "center", padding: 24 }, pressed: { opacity: 0.65 }
}); }
