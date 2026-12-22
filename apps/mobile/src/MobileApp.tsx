import { LearningText as Text } from "./components/LearningText";
import { headingFont } from "./design/fonts";
import { foundation } from "@brainbuilder/design-system";
import type { LearningTheme } from "./design/learning-theme";
import { redKey, redKeyInk } from "./design/learning-theme";
import { Image } from "react-native";
import { CourseCheck } from "./design/CourseCheck";
import { LessonPosition } from "./design/reference-components";
import type { StudyPlanLocation, ReviewQueueLocation } from "@brainbuilder/learning-model";
import { NativeBrowse } from "./browse/NativeBrowse";
import { emptyBrowseState, type BrowseItem } from "@brainbuilder/learning-model";
import { NativeRecoveryBoundary } from "./states/NativeRecoveryBoundary";
import { NativeScreenState } from "./states/NativeScreenState";
import { screenStates } from "@brainbuilder/learning-model";
import { NativeHelp } from "./help/NativeHelp";
import { NativeNotifications } from "./notifications/NativeNotifications";
import { NativeSettings } from "./settings/NativeSettings";
import { PreferencesProvider, useReducedMotion } from "./settings/Preferences";
import { NativeProfile } from "./profile/NativeProfile";
import { loadNativeProfile, saveNativeProfile } from "./profile/storage";
import type { LearnerProfile as LearnerSession } from "@brainbuilder/learning-model";
import { loadNativeLearning, saveNativeLearning } from "./adaptive/storage";
import { NativeLearningRecords } from "./records/NativeLearningRecords";
import { useLearningAppearance, learningLight, learningDark } from "./design/learning-theme";
import { makeCourseStyles } from "./design/course-styles";
import { ConceptArtwork } from "./components/ConceptArtwork";
import { NativeBench, type GoTo } from "./workshop/NativeBench";
import { NativeBuild } from "./workshop/NativeBuild";
import { NativeExplore, type ExplorePlace } from "./workshop/NativeExplore";
import { NativeRetune, NativeShelf, NativeShelfMachine } from "./workshop/NativeShelf";
import { Key } from "./workshop/parts";
import type { MachineId } from "@brainbuilder/learning-model";
import { todaySession } from "@brainbuilder/learning-model";
import { LearningArtwork } from "./components/LearningArtwork";
import { artworkForSubject, codingProblems, codingProblemForLab, type QuickGameId, type WorldId } from "@brainbuilder/learning-model";
import { NativeQuickGame } from "./games/NativeQuickGame";
import { NativeFort } from "./games/NativeFort";
import { NativeExplorationWorld } from "./worlds";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { AccessibilityInfo, Animated, Linking, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, useColorScheme, useWindowDimensions } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { buildBinarySearchTrace, buildLearningHome, quizForBite, scoreQuizAnswer, type LearningHome, type Quiz, type QuizResult } from "@brainbuilder/learning-model";
import {
  buildAlgorithmsDataStructuresCourse,
  createCourseEnrollment,
  completeEnrollmentLesson,
  restoreCourseEnrollment,
  getCourseProgressNotice,
  type CourseEnrollment,
  computeCourseCoverage,
  findLesson,
  getLessonLearningGuide,
  getTechniqueLesson,
  scoreCourseCheck,
  techniqueLessons,
  techniqueProblemIds,
  type Course,
  type CourseBlock,
  type CourseCheckResult,
  type CourseLesson,
  type DiagramBlock,
  type LabBlock,
  type QuizBlock,
  type SimulationBlock
} from "@brainbuilder/courseware";

import { NativeDiscovery, type NativeDiscoveryLocation } from "./discovery/NativeDiscovery";
import { NativeMicroLearning } from "./adaptive/NativeMicroLearning";
import { NativeCodingLaunch, NativeCodingPractice } from "./practice/NativeCodingPractice";
import { NativePlayHub, NativeLabPicker } from "./practice/NativePlayHub";
import { NativeDynamicProgrammingCourse, NativeDynamicProgrammingLaunch } from "./dp/NativeDynamicProgrammingCourse";
import { NativeLessonIntuition } from "./intuition/NativeIntuitionWorkshop";

/** Older names for the shared colours, so every screen in this file follows the design system. */
const paint = (theme: LearningTheme, dark: boolean) => ({
  paper: theme.canvas,
  paperDeep: theme.selection,
  ink: theme.ink,
  muted: theme.muted,
  line: theme.divider,
  surface: theme.surface,
  ember: foundation.bench.go,
  emberDeep: theme.danger,
  teal: theme.action,
  tealDeep: theme.action,
  violet: dark ? "#C9B8FF" : "#6A3DE8",
  violetDeep: dark ? "#C9B8FF" : "#5228C4",
  white: theme.onAction,
  emberSoft: theme.dangerSurface,
  tealSoft: theme.selection,
  violetSoft: dark ? "#352A66" : "#EBE4FF",
  sun: foundation.bench.flow
});
const lightColors = paint(learningLight, false);
type ThemeColors = typeof lightColors;
const darkColors: ThemeColors = paint(learningDark, true);

let colors: ThemeColors = lightColors;
let styles: ReturnType<typeof createStyles>;

type ApiState = "local" | "loading" | "synced" | "offline";
/** The three tabs, then the places that live inside Explore. */
type TabLabel = "Bench" | "Shelf" | "Explore" | "For you" | "Learn" | "Browse" | "Play" | "Progress";
type MachineScreen = { view: "build" | "machine" | "retune"; id: MachineId };
type PlayDestination = { game: QuickGameId } | { world: WorldId };
type CourseRoute = "catalog" | "overview" | "lesson" | "deepDive";
const learningHomePath = "/brainbuilder.learning.v1.LearningService/GetLearningHome";


function MobileAppContent() {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  const { width, fontScale } = useWindowDimensions();
  const largeText = fontScale >= 1.3;
  const colorScheme = useColorScheme();
  colors = colorScheme === "dark" ? darkColors : lightColors;
  const { displayFont } = useLearningAppearance();
  const initialMetrics = process.env.NODE_ENV === "test"
    ? {
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 }
      }
    : undefined;
  const [home, setHome] = useState(() => buildLearningHome("alex"));
  const [quizResults, setQuizResults] = useState<Record<string, QuizResult>>({});
  const [discoveryLocation, setDiscoveryLocation] = useState<NativeDiscoveryLocation>({ mode: "for-you" });
  const [lessonFromFeed, setLessonFromFeed] = useState(false);
  const [plannedSession,setPlannedSession]=useState<{ids:string[];location:StudyPlanLocation;reviewLocation?:ReviewQueueLocation}>();
  const [discoverLessonId, setDiscoverLessonId] = useState<string>();
  const [learningView, setLearningView] = useState<"learn" | "games" | "material">("learn");
  const [selectedTab, setSelectedTab] = useState<TabLabel>("Bench");
  const [machineScreen, setMachineScreen] = useState<MachineScreen>();
  const [lessonFromBench, setLessonFromBench] = useState(false);
  const [codingPracticeOpen, setCodingPracticeOpen] = useState(false);
  const [codingProblemId, setCodingProblemId] = useState<string>();
  const [codingReturnToDP, setCodingReturnToDP] = useState(false);
  const [dynamicProgrammingOpen, setDynamicProgrammingOpen] = useState(false);
  const [dynamicProgrammingLessonId, setDynamicProgrammingLessonId] = useState<string>();
  const [apiState, setApiState] = useState<ApiState>(() => (apiUrl ? "loading" : "local"));
  const [liked, setLiked] = useState(false);
  const [savedBites, setSavedBites] = useState<Record<string, boolean>>({});
  const [selectedFeedBiteId, setSelectedFeedBiteId] = useState("binary-search-bite");
  const [selectedPlaygroundId, setSelectedPlaygroundId] = useState("bubble-sort-lab");
  const [playDestination, setPlayDestination] = useState<PlayDestination>();
  const course = useMemo(() => buildAlgorithmsDataStructuresCourse(), []);
  const courseLessons = useMemo(() => course.units.flatMap((unit) => unit.lessons), [course]);
  const [session, setSession] = useState<LearnerSession | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsView, setSettingsView] = useState<"settings" | "preferences" | "notifications" | "reminders" | "help" | null>(null);
  function openSettings(view: "settings" | "preferences" | "notifications" | "reminders" | "help" = "settings") { setSettingsView(view); setProfileOpen(false); requestAnimationFrame(() => scrollViewRef.current?.scrollTo({ y: 0, animated: false })); }
  const [profileReady, setProfileReady] = useState(false);
  const profileVisible = useRef(false);
  profileVisible.current = profileOpen && selectedTab === "Bench";
  const [profileNotice, setProfileNotice] = useState("");
  useEffect(() => { let active = true; void loadNativeProfile().then(({ profile, notice }) => { if (active) { setSession(profile); setProfileNotice(notice); setProfileReady(true); } }); return () => { active = false; }; }, []);
  const [courseEnrollment, setCourseEnrollment] = useState<CourseEnrollment | undefined>(undefined);
  const [courseRecordLoaded, setCourseRecordLoaded] = useState(false);
  const [courseStorageNotice, setCourseStorageNotice] = useState("");
  useEffect(() => {
    let active = true;
    loadNativeLearning().then(({ courseProgress }) => {
      if (!active || !courseProgress?.started) return;
      const saved = courseProgress.enrollment ?? {
        status: "active",
        completedLessons: Object.fromEntries(courseProgress.completedLessonIds.map(id => [id, true])),
      };
      const restored = restoreCourseEnrollment(course, saved);
      setCourseEnrollment(current => current ?? restored);
    }).catch(() => {
      if (active) setCourseStorageNotice("Course progress could not be loaded. New progress will stay in this visit.");
    }).finally(() => { if (active) setCourseRecordLoaded(true); });
    return () => { active = false; };
  }, [course]);
  useEffect(() => {
    if (!courseRecordLoaded || !courseEnrollment) return;
    const courseProgress = {
      started: true,
      completedLessonIds: Object.keys(courseEnrollment.completedLessons),
      enrollment: courseEnrollment,
    };
    void loadNativeLearning().then(data => saveNativeLearning({ ...data, courseProgress }))
      .then(() => setCourseStorageNotice(""))
      .catch(() => setCourseStorageNotice("Course progress is available for this visit. This device could not save the change."));
  }, [courseRecordLoaded, courseEnrollment]);
  const [selectedCourseLessonId, setSelectedCourseLessonId] = useState("big-o-as-shape");
  const [courseRoute, setCourseRoute] = useState<CourseRoute>("catalog");
  const [browseState, setBrowseState] = useState(emptyBrowseState);
  const [browsePathId, setBrowsePathId] = useState<string>();
  const [lessonFromBrowse, setLessonFromBrowse] = useState(false);
  function openBrowseItem(item: BrowseItem) {
    if (item.kind === "course") { if (item.id === "dynamic-programming") openDynamicProgramming(); else openCourse(); }
    else if (item.kind === "path") { setBrowsePathId(item.id); requestAnimationFrame(() => scrollViewRef.current?.scrollTo({ y: 0, animated: false })); }
    else if (item.kind === "lesson") { if (item.courseId === "dynamic-programming") openDynamicProgramming(item.id); else if (item.courseId) openCourseLesson(item.id); else { selectTab("Learn"); setDiscoverLessonId(item.id); setLessonFromBrowse(true); } }
    else if (item.id === "coding-practice") openCodingPractice();
    else { selectTab("Play"); setSelectedPlaygroundId(item.id); }
  }
  styles = getStyles(colors, fontScale, displayFont, !dynamicProgrammingOpen && (courseRoute === "lesson" || courseRoute === "deepDive") && (selectedTab === "Browse" || selectedTab === "Learn"));
  const [courseResults, setCourseResults] = useState<Record<string, CourseCheckResult>>({});
  const scrollViewRef = useRef<ScrollView | null>(null);

  const selectedBite = home.feed.find((bite) => bite.id === selectedFeedBiteId) ?? home.feed[0];
  const quiz = quizForBite(home, selectedBite?.id);
  const quizResult = quiz ? quizResults[quiz.id] ?? null : null;
  const selectedBiteSaved = selectedBite ? (savedBites[selectedBite.id] ?? selectedBite.saved) : false;

  useEffect(() => {
    if (!apiUrl) {
      return;
    }

    let cancelled = false;
    setApiState("loading");
    fetch(`${apiUrl.replace(/\/$/, "")}${learningHomePath}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Connect-Protocol-Version": "1"
      },
      body: JSON.stringify({ userId: "alex" })
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Learning API returned ${response.status}`);
        }
        return response.json() as Promise<LearningHome>;
      })
      .then((nextHome) => {
        if (!cancelled) {
          setHome(nextHome);
          setSavedBites({});
          setSelectedFeedBiteId(nextHome.feed[0]?.id ?? "binary-search-bite");
          setApiState("synced");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setApiState("offline");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [apiUrl]);

  function answerQuiz(optionId: string) {
    if (!quiz) {
      return;
    }
    setQuizResults((current) => ({
      ...current,
      [quiz.id]: scoreQuizAnswer(quiz.id, optionId)
    }));
  }

  function answerCourseQuiz(quizId: string, optionId: string) {
    setCourseResults((current) => ({
      ...current,
      [quizId]: scoreCourseCheck(course, quizId, optionId)
    }));
  }

  async function completeSignIn(nextSession: LearnerSession) {
    const creating = !session;
    setSession(nextSession);
    setHome(current => ({ ...current, user: { ...current.user, name: nextSession.name } }));
    try {
      await saveNativeProfile(nextSession);
      setProfileNotice("Profile saved on this device.");
      if (creating && profileVisible.current) { setProfileOpen(false); setSelectedTab("Browse"); setCourseRoute("catalog"); }
    } catch {
      setProfileNotice("Your changes are available for this visit, but could not be saved. Check device storage before closing the app. Existing saved data is preserved.");
    }
    requestAnimationFrame(() => scrollViewRef.current?.scrollTo({ y: 0, animated: false }));
  }

  function openProfile() {
    setProfileOpen(true);
    requestAnimationFrame(() => scrollViewRef.current?.scrollTo({ y: 0, animated: false }));
  }

  function selectTab(tab: TabLabel) {
    setPlayDestination(undefined);
    setPlannedSession(undefined);
    setLessonFromBrowse(false);
    setSettingsView(null);
    setProfileOpen(false);
    setCodingPracticeOpen(false);
    setCodingReturnToDP(false);
    setDynamicProgrammingOpen(false);
    if (tab !== "Learn") { setLessonFromFeed(false); setDiscoverLessonId(undefined); setLearningView("learn"); }
    setLessonFromBench(false);
    setMachineScreen(undefined);
    setSelectedTab(tab);
    if (tab === "Browse") {
      setCourseRoute("catalog");
    }
    requestAnimationFrame(() => scrollViewRef.current?.scrollTo({ y: 0, animated: false }));
  }

  function openCodingPractice(problemId?: string) {
    setCodingReturnToDP(dynamicProgrammingOpen);
    setDynamicProgrammingOpen(false);
    setCodingProblemId(problemId);
    setCodingPracticeOpen(true);
  }

  function openDynamicProgramming(lessonId?: string) {
    setCodingPracticeOpen(false);
    setCodingReturnToDP(false);
    setDynamicProgrammingLessonId(lessonId);
    setDynamicProgrammingOpen(true);
  }

  function closeCodingPractice() {
    setCodingPracticeOpen(false);
    if (codingReturnToDP) setDynamicProgrammingOpen(true);
    setCodingReturnToDP(false);
  }

  function scrollToTop() {
    requestAnimationFrame(() => scrollViewRef.current?.scrollTo({ y: 0, animated: false }));
  }

  function selectPlay(destination?: PlayDestination) {
    setPlayDestination(destination);
    scrollToTop();
  }

  function openCourse() {
    setSelectedTab("Browse");
    setCourseRoute("overview");
    requestAnimationFrame(() => scrollViewRef.current?.scrollTo({ y: 0, animated: false }));
  }

  function openCourseLesson(lessonId: string, route: CourseRoute = "lesson") {
    setSelectedTab("Browse");
    setSelectedCourseLessonId(lessonId);
    setCourseRoute(route);
    requestAnimationFrame(() => scrollViewRef.current?.scrollTo({ y: 0, animated: false }));
  }

  function enrollCourse() {
    setCourseEnrollment((current) => current ?? createCourseEnrollment(course));
  }

  function completeCourseLesson(lessonId: string) {
    const lesson = findLesson(course, lessonId);
    if (!lesson || lesson.blocks.some(block => block.kind === "quiz" && !courseResults[block.id]?.correct)) return;
    setCourseEnrollment(current => completeEnrollmentLesson(course, current, lessonId).enrollment);
  }

  function openMachine(screen: MachineScreen) {
    selectTab("Shelf");
    setMachineScreen(screen);
  }
  const go: GoTo = {
    build: (id) => { const from = selectedTab; openMachine({ view: "build", id }); if (from === "Bench") setSelectedTab("Bench"); },
    machine: (id) => openMachine({ view: "machine", id }),
    retune: (id) => openMachine({ view: "retune", id }),
    shelf: () => selectTab("Shelf"),
    lesson: (id) => { setDiscoverLessonId(id); selectTab("Learn"); setLessonFromBench(true); },
  };
  function openPlace(place: ExplorePlace) {
    if (place === "course") openCourse();
    else if (place === "dynamic-programming") openDynamicProgramming();
    else if (place === "coding") openCodingPractice();
    else selectTab(place);
  }

  const insideExplore = (selectedTab === "Browse" && courseRoute === "catalog" && !browsePathId) || (selectedTab === "Play" && !playDestination) || (selectedTab === "Progress" && !plannedSession);
  const gameId = playDestination && "game" in playDestination ? playDestination.game : undefined;
  const worldId = playDestination && "world" in playDestination ? playDestination.world : undefined;

  return (
    <SafeAreaProvider initialMetrics={initialMetrics}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
        {/* Keep the scene outside the scroll view so it owns the entire safe area and touch gestures. */}
        {gameId === "fort" ? <NativeFort onBack={() => selectPlay()} />
          : machineScreen?.view === "build" ? <NativeBuild key={machineScreen.id} machineId={machineScreen.id} onBench={() => selectTab("Bench")} onShelf={(id) => openMachine({ view: "machine", id })} />
          : machineScreen?.view === "machine" && !codingPracticeOpen ? <NativeShelfMachine key={machineScreen.id} machineId={machineScreen.id} go={go} onClose={() => selectTab("Shelf")} onLesson={(id) => { selectTab("Browse"); openCourseLesson(id); }} onPractice={openCodingPractice} />
          : <>
        {dynamicProgrammingOpen ? <NativeDynamicProgrammingCourse initialLessonId={dynamicProgrammingLessonId} navigationInset={width >= 768 ? 112 : 0} onClose={() => setDynamicProgrammingOpen(false)} onPractice={(problemId, lessonId) => { setDynamicProgrammingLessonId(lessonId); openCodingPractice(problemId); }} /> : codingPracticeOpen ? <NativeCodingPractice apiUrl={apiUrl || "https://brainbuilder.apps.deephost.benebsworth.com"} navigationInset={width >= 768 ? 112 : 0} initialProblemId={codingProblemId} lessons={courseLessons} onClose={closeCodingPractice} onCourse={() => { setCodingPracticeOpen(false); openCourse(); }} onDynamicProgramming={openDynamicProgramming} onLesson={lessonId => { setCodingPracticeOpen(false); openCourseLesson(lessonId); }} /> : selectedTab === "For you" ? <NativeDiscovery initialLocation={discoveryLocation} onLocationChange={setDiscoveryLocation} onCourses={openCourse} onLesson={lesson => { if (lesson.lessonId) { setLessonFromFeed(true); setDiscoverLessonId(lesson.lessonId); selectTab("Learn"); } else { openCourseLesson(lesson.id); } }} /> : <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={[styles.content, width >= 768 && styles.contentExpanded]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={largeText}
        >
          {selectedTab === "Bench" ? settingsView ? settingsView === "help" ? <NativeHelp onSettings={()=>openSettings()} onTop={()=>requestAnimationFrame(()=>scrollViewRef.current?.scrollTo({y:0,animated:false}))} onDestination={target=>{if(target==="reminders")openSettings("reminders");else if(target==="motion")openSettings("preferences");else if(target==="settings")openSettings();else selectTab(target==="browse"?"Browse":"Progress");}} /> : settingsView === "notifications" || settingsView === "reminders" ? <NativeNotifications reminders={settingsView === "reminders"} onView={openSettings} onSettings={()=>openSettings()} onLearn={()=>{setDiscoverLessonId(todaySession.lessonId);selectTab("Learn");}} /> : <NativeSettings view={settingsView} onHelp={()=>openSettings("help")} onNotifications={()=>openSettings("notifications")} onView={openSettings} onHome={() => setSettingsView(null)} onProfile={() => { setSettingsView(null); openProfile(); }} onInterests={() => { setDiscoveryLocation({ mode: "for-you", interests: true }); selectTab("For you"); }} /> : profileOpen ? profileReady ? <NativeProfile onSettings={() => openSettings()} profile={session} notice={profileNotice} onSave={completeSignIn} onTop={() => requestAnimationFrame(() => scrollViewRef.current?.scrollTo({ y: 0, animated: false }))} onHome={() => { setProfileOpen(false); scrollViewRef.current?.scrollTo({ y: 0, animated: false }); }} onLearn={() => { setDiscoverLessonId(todaySession.lessonId); selectTab("Learn"); }} onProgress={() => selectTab("Progress")} /> : <NativeScreenState kind="loading" {...screenStates.profileLoading}/> : <>
            <NativeBench name={session?.name ?? (apiState === "synced" ? home.user.name : undefined)} go={go} onProfile={openProfile} onSettings={() => openSettings()} />
            {apiState !== "local" ? <Text accessibilityRole="text" accessibilityLiveRegion="polite" style={styles.mutedText}>{mobileStatusLabel(apiState)}</Text> : null}
          </> : null}
          {selectedTab === "Shelf" ? machineScreen?.view === "retune" ? <NativeRetune key={machineScreen.id} machineId={machineScreen.id} onBench={() => selectTab("Bench")} onMachine={() => openMachine({ view: "machine", id: machineScreen.id })} /> : <NativeShelf go={go} /> : null}
          {selectedTab === "Explore" ? <NativeExplore course={course} onOpen={openPlace} /> : null}
          {insideExplore ? <Key kind="quiet" label="Back to Explore" onPress={() => selectTab("Explore")} style={{ alignSelf: "flex-start" }} /> : null}
          {selectedTab === "Learn" ? <NativeMicroLearning onTop={()=>scrollViewRef.current?.scrollTo({y:0,animated:false})} key={discoverLessonId ?? learningView} initialView={learningView} initialLessonId={discoverLessonId} initialLessonIds={plannedSession?.ids} onBack={() => { if(plannedSession){const previous=plannedSession;selectTab("Progress");setPlannedSession({...previous,ids:[]});}else selectTab(lessonFromBrowse ? "Browse" : lessonFromFeed ? "For you" : lessonFromBench ? "Bench" : "Explore");}} backLabel={plannedSession?.reviewLocation?"Back to review queue":plannedSession?"Back to study plans":lessonFromBrowse ? "Back to browse" : lessonFromFeed ? discoveryLocation.mode === "for-you" ? "Back to For you" : "Back to feed" : lessonFromBench ? "Back to the bench" : "Back to Explore"} /> : null}
          {selectedTab === "Learn" && !discoverLessonId && !plannedSession ? <><NativeCodingLaunch onStart={() => openCodingPractice()} /><NativeDynamicProgrammingLaunch onStart={() => openDynamicProgramming()} /></> : null}
          {selectedTab === "Browse" ? <>
            {courseRoute === "catalog" ? <NativeBrowse profile={session} home={home} course={course} state={browseState} onChange={setBrowseState} onOpen={openBrowseItem} path={home.paths.find(path => path.id === browsePathId)} onBack={() => { setBrowsePathId(undefined); requestAnimationFrame(() => scrollViewRef.current?.scrollTo({ y: 0, animated: false })); }} /> : <NativeCourse
              course={course}
              route={courseRoute}
              selectedLessonId={selectedCourseLessonId}
              enrollment={courseEnrollment}
              results={courseResults}
              onOpenCourse={openCourse}
              onSelectLesson={(lessonId) => openCourseLesson(lessonId)}
              onOpenDeepDive={(lessonId) => openCourseLesson(lessonId, "deepDive")}
              onBack={() => { setCourseRoute(courseRoute === "deepDive" || courseRoute === "lesson" ? "overview" : "catalog"); requestAnimationFrame(() => scrollViewRef.current?.scrollTo({ y: 0, animated: false })); }}
              onEnroll={enrollCourse}
              onCompleteLesson={completeCourseLesson}
              onAnswer={answerCourseQuiz}
              onPractice={(lessonId, problemId) => openCodingPractice(problemId ?? codingProblems.find(problem => problem.lessonIds.includes(lessonId))?.id)}
            />}

          </> : null}
          {selectedTab === "Play" ? gameId ? (
            <NativeQuickGame game={gameId} onBack={() => selectPlay()} onTop={scrollToTop} />
          ) : worldId ? (
            <NativeExplorationWorld key={worldId} worldId={worldId} onBack={() => selectPlay()} />
          ) : (
            <>
              <NativePlayHub onPractice={() => openCodingPractice()} onWorld={world => selectPlay({ world })} onQuickGame={game => selectPlay({ game })} onGames={() => { setDiscoverLessonId(undefined); setLearningView("games"); selectTab("Learn"); }} />
              <NativePlayground home={home} selectedPlaygroundId={selectedPlaygroundId} onSelectPlayground={setSelectedPlaygroundId} />
            </>
          ) : null}
          {selectedTab === "Progress" ? <NativeLearningRecords initialReviewLocation={plannedSession?.reviewLocation} onCloseReviews={()=>setPlannedSession(undefined)} onStartReview={(ids,reviewLocation)=>{selectTab("Learn");setDiscoverLessonId(undefined);setLearningView("learn");setLessonFromFeed(false);setPlannedSession({ids,location:{view:"plan"},reviewLocation});}} initialPlanLocation={plannedSession?.reviewLocation?undefined:plannedSession?.location} onClosePlans={()=>setPlannedSession(undefined)} onStartPlan={(ids,location)=>{selectTab("Learn");setDiscoverLessonId(undefined);setLearningView("learn");setLessonFromFeed(false);setPlannedSession({ids,location});}} onTop={()=>scrollViewRef.current?.scrollTo({y:0,animated:false})} onHelp={()=>{selectTab("Bench");openSettings("help");}} courseNotice={courseStorageNotice || getCourseProgressNotice(courseEnrollment) || ""} course={{ title: course.title, total: courseLessons.length, completed: courseLessons.filter(lesson => courseEnrollment?.completedLessons[lesson.id]).length }} onCourse={openCourse} onLesson={id => { setDiscoverLessonId(id); setLearningView("learn"); selectTab("Learn"); }} onMaterial={() => { setDiscoverLessonId(undefined); setLearningView("material"); selectTab("Learn"); }} /> : null}
        </ScrollView>}
        <BottomTabs key={`${fontScale}:${selectedTab === "For you" ? "discovery" : "page"}`} largeText={largeText} selected={selectedTab} onSelect={selectTab} />
        </>}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function mobileStatusLabel(apiState: ApiState) {
  if (apiState === "synced") {
    return "Synced to API";
  }
  if (apiState === "loading") {
    return "Syncing live learning data";
  }
  if (apiState === "offline") {
    return "Using local cache";
  }
  return "Ready offline";
}

function FeedCard({
  home,
  bite,
  quiz,
  quizResult,
  selectedBiteId,
  liked,
  saved,
  onSelectBite,
  onAnswer,
  onToggleLike,
  onToggleSave
}: {
  home: LearningHome;
  bite: LearningHome["feed"][number] | undefined;
  quiz: Quiz | undefined;
  quizResult: QuizResult | null;
  selectedBiteId: string | undefined;
  liked: boolean;
  saved: boolean;
  onSelectBite: (biteId: string) => void;
  onAnswer: (id: string) => void;
  onToggleLike: () => void;
  onToggleSave: () => void;
}) {
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  useEffect(() => {
    setAudioPlaying(false);
    setSelectedOptionId(null);
  }, [bite?.id, quiz?.id]);

  useEffect(() => {
    if (quizResult) {
      AccessibilityInfo.announceForAccessibility(quizResult.correct ? `Correct. ${quizResult.xpAwarded} XP awarded.` : quizResult.feedback);
    }
  }, [quizResult]);

  if (!bite || !quiz) {
    return null;
  }

  return (
    <View style={[styles.card, styles.emberCard]}>
      <View style={styles.rowBetween}>
        <Text style={styles.eyebrowEmber}>Feed</Text>
        <View style={styles.iconRow}>
          <IconButton name={liked ? "heart" : "heart-outline"} label="Like bite" active={liked} onPress={onToggleLike} />
          <IconButton name={saved ? "bookmark" : "bookmark-outline"} label="Save bite" active={saved} onPress={onToggleSave} />
        </View>
      </View>
      <View style={styles.feedQueue}>
        {home.feed.map((item) => {
          const active = item.id === selectedBiteId;
          return (
            <Pressable key={item.id} onPress={() => onSelectBite(item.id)} accessibilityRole="button" accessibilityState={{ selected: active }} style={({ pressed }) => [styles.feedQueueButton, active && styles.feedQueueButtonActive, pressed && styles.pressed]}>
              <Text style={[styles.feedQueueText, active && styles.feedQueueTextActive]}>{item.title}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}><LearningArtwork art={artworkForSubject(bite.topic)} thumbnail /><Text style={[styles.cardTitle, { flex: 1 }]}>{bite.title}</Text></View>
      <View style={styles.visual} accessibilityLabel="Binary search split diagram">
        <View style={styles.binaryRow}>
          {[4, 8, 12, 16, 20, 24, 28].map((value, index) => (
            <View key={value} style={[styles.numberCell, index === 3 && styles.numberCellActive]}>
              <Text style={styles.numberText}>{value}</Text>
            </View>
          ))}
        </View>
        <View style={styles.splitLine} />
        <Text style={styles.visualCaption}>split, compare, halve</Text>
      </View>
      <View style={styles.audioRow}>
        <IconButton name={audioPlaying ? "pause-circle" : "play-circle-outline"} label="Play audio lesson" active={audioPlaying} onPress={() => setAudioPlaying((value) => !value)} />
        <View style={styles.audioTrack}>
          <View style={[styles.audioFill, { width: audioPlaying ? "72%" : "18%" }]} />
        </View>
        <Text style={styles.mutedText}>0:{String(bite.durationSeconds).padStart(2, "0")}</Text>
      </View>
      <Text style={styles.prompt}>{bite.prompt}</Text>
      <Text style={styles.actionStatus}>
        {audioPlaying ? "Audio playing" : "Audio ready"} · {liked ? "Liked" : "Tap heart to like"} · {saved ? "Saved for later" : "Not saved"}
      </Text>
      <View style={styles.quizBox}>
        <Text style={styles.quizLabel}>quick check</Text>
        <Text style={styles.quizQuestion}>{quiz.question}</Text>
        {quiz.options.map((option) => (
          <Pressable
            key={option.id}
            onPress={() => {
              setSelectedOptionId(option.id);
              onAnswer(option.id);
            }}
            style={({ pressed }) => [styles.answerButton, selectedOptionId === option.id && styles.answerButtonSelected, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedOptionId === option.id }}
          >
            <Text style={styles.answerText}>{option.label}</Text>
          </Pressable>
        ))}
        <Text accessibilityLiveRegion="polite" style={[styles.feedback, quizResult?.correct && styles.feedbackCorrect]}>
          {quizResult ? (quizResult.correct ? `Nice. +${quizResult.xpAwarded} XP` : quizResult.feedback) : "Answer to keep your streak alive."}
        </Text>
      </View>
    </View>
  );
}

function PathMap({ home }: { home: LearningHome }) {
  const path = home.paths[0];
  if (!path) {
    return null;
  }

  return (
    <View style={[styles.card, styles.violetCard]}>
      <Text style={styles.eyebrowViolet}>Journey map</Text>
      <Text style={styles.cardTitle}>{path.title}</Text>
      {path.modules.map((module) => (
        <View key={module.id} style={styles.moduleRow}>
          <View style={[styles.moduleDot, module.status === "complete" && styles.moduleDone]}>
            {module.status === "complete" ? <Ionicons name="checkmark" size={18} color={colors.white} /> : <View style={styles.innerDot} />}
          </View>
          <View style={[styles.modulePanel, module.status === "current" && styles.moduleCurrent]}>
            <Text style={styles.moduleTitle}>{module.title}</Text>
            <Text style={styles.mutedText}>{module.status}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function SortingGame({ playground }: { playground: LearningHome["playgrounds"][number] | undefined }) {
  const [bars, setBars] = useState([42, 74, 56, 96, 34]);
  const [selected, setSelected] = useState<number[]>([]);
  const [swaps, setSwaps] = useState(0);
  const [announcement, setAnnouncement] = useState("Pick a bar to compare. Swap two out-of-order bars and watch the sequence settle.");
  const compares = swaps;

  if (!playground) {
    return null;
  }

  function selectBar(index: number) {
    const next = selected.includes(index) ? selected.filter((item) => item !== index) : [...selected, index].slice(-2);
    if (next.length === 2) {
      setBars((current) => {
        const copy = [...current];
        const [first, second] = next;
        if (first === undefined || second === undefined) {
          return current;
        }
        [copy[first], copy[second]] = [copy[second], copy[first]];
        return copy;
      });
      setSwaps((value) => value + 1);
      setAnnouncement(`Swapped bar ${(next[0] ?? 0) + 1} and bar ${(next[1] ?? 0) + 1}. The taller bar keeps its place; your job is making big values sink right.`);
      setSelected([]);
      return;
    }
    setSelected(next);
    if (next.length === 1) {
      setAnnouncement(`Bar ${(next[0] ?? 0) + 1} selected — pick a partner to compare.`);
    }
  }

  return (
    <View style={styles.gameSurface}>
      <View style={styles.gameSurfaceHeader}>
        <View style={styles.gameSurfaceHeaderCopy}>
          <Text style={styles.cardTitle}>{playground.title}</Text>
        </View>
      </View>
      <Text style={styles.prompt}>{playground.description}</Text>
      <View style={styles.barsBox}>
        {bars.map((bar, index) => (
          <Pressable
            key={`${bar}-${index}`}
            onPress={() => selectBar(index)}
            accessibilityRole="button"
            accessibilityLabel={`Select bar ${index + 1}`}
            style={({ pressed }) => [
              styles.bar,
              { height: `${bar}%`, backgroundColor: selected.includes(index) ? colors.violet : index % 2 === 0 ? colors.paperDeep : colors.teal },
              pressed && styles.pressed
            ]}
          />
        ))}
      </View>
      <View style={styles.rowBetween}>
        <Text style={styles.mutedText}>swaps: {swaps}</Text>
        <Text style={styles.mutedText}>compares: {compares}</Text>
      </View>
      <Text accessibilityLiveRegion="polite" style={styles.actionStatus}>{announcement}</Text>
    </View>
  );
}

function NativeMemoGridGame({ playground }: { playground: LearningHome["playgrounds"][number] }) {
  const cells = [
    { id: "F0", value: "0", dependency: "base" },
    { id: "F1", value: "1", dependency: "base" },
    { id: "F2", value: "1", dependency: "F0 + F1" },
    { id: "F3", value: "2", dependency: "F1 + F2" },
    { id: "F4", value: "3", dependency: "F2 + F3" },
    { id: "F5", value: "5", dependency: "F3 + F4" },
    { id: "F6", value: "8", dependency: "F4 + F5" },
    { id: "F7", value: "13", dependency: "F5 + F6" }
  ];
  const [unlocked, setUnlocked] = useState(2);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("Base cases seeded. Choose the next cell whose dependencies are ready.");
  const complete = unlocked === cells.length;

  function chooseCell(index: number) {
    if (index < 2) {
      setFeedback("Those are base cases. They are already memoized.");
      return;
    }
    if (index === unlocked) {
      const next = unlocked + 1;
      setUnlocked(next);
      setFeedback(next === cells.length ? "Memo complete. Every subproblem was solved exactly once." : `${cells[index]?.id} unlocked from ${cells[index]?.dependency}. Pick the next ready state.`);
      return;
    }
    setMistakes((current) => current + 1);
    setFeedback(`Not yet. ${cells[index]?.id} depends on an earlier cell. Follow the frontier left to right.`);
  }

  return (
    <View style={styles.gameSurface}>
      <View style={styles.gameSurfaceHeader}>
        <View style={styles.gameSurfaceHeaderCopy}>
          <Text style={styles.cardTitle}>{playground.title}</Text>
        </View>
      </View>
      <Text style={styles.prompt}>{playground.description}</Text>
      <View style={styles.dpBoard} accessible accessibilityRole="image" accessibilityLabel={`Memo table. ${unlocked} of ${cells.length} cells solved.`}>
        {cells.map((cell, index) => {
          const active = index < unlocked;
          const next = index === unlocked && !complete;
          return (
            <Pressable
              key={cell.id}
              onPress={() => chooseCell(index)}
              accessibilityRole="button"
              accessibilityLabel={`DP cell ${cell.id}`}
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [styles.dpCell, active && styles.dpCellSolved, next && styles.dpCellNext, pressed && styles.pressed]}
            >
              <Text style={[styles.dpCellLabel, active && styles.dpCellLabelSolved]}>{cell.id}</Text>
              <Text style={[styles.dpCellValue, active && styles.dpCellValueSolved]}>{active ? cell.value : "?"}</Text>
              <Text style={[styles.dpCellDependency, active && styles.dpCellDependencySolved]}>{cell.dependency}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.gameScoreRow}>
        <Text style={styles.mutedText}>Solved: {unlocked}/{cells.length}</Text>
        <Text style={styles.mutedText}>Missteps: {mistakes}</Text>
      </View>
      <Text style={[styles.actionStatus, complete && styles.successStatus]}>{feedback}</Text>
    </View>
  );
}

function NativeDijkstraGame({ playground }: { playground: LearningHome["playgrounds"][number] }) {
  const nodes = [
    { id: "B", weight: 2, note: "0 + 2" },
    { id: "A", weight: 4, note: "0 + 4" },
    { id: "C", weight: 5, note: "2 + 3" },
    { id: "D", weight: 6, note: "4 + 2" }
  ];
  const order = ["B", "A", "C", "D"];
  const [settled, setSettled] = useState<string[]>(["S"]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("Start node S is settled. Choose the smallest tentative distance.");
  const complete = settled.length === order.length + 1;

  function chooseNode(nodeId: string) {
    const expected = order[settled.length - 1];
    if (nodeId !== expected) {
      setMistakes((current) => current + 1);
      setFeedback(`Not yet. ${expected} has the smallest known distance. Dijkstra settles the cheapest frontier node first.`);
      return;
    }
    const nextSettled = [...settled, nodeId];
    setSettled(nextSettled);
    setFeedback(nextSettled.length === order.length + 1 ? "Route settled. Every shortest distance is now safe to lock." : `${nodeId} settled. Relax its outgoing edges, then choose the next cheapest node.`);
  }

  return (
    <View style={styles.gameSurface}>
      <View style={styles.gameSurfaceHeader}>
        <View style={styles.gameSurfaceHeaderCopy}>
          <Text style={styles.cardTitle}>{playground.title}</Text>
        </View>
      </View>
      <Text style={styles.prompt}>{playground.description}</Text>
      <View style={styles.frontierPath}>
        <View style={styles.frontierStart}><Text style={styles.frontierStartLabel}>S</Text><Text style={styles.frontierDistanceStart}>0</Text></View>
        <View style={styles.frontierLine} />
        {nodes.map((node) => {
          const active = settled.includes(node.id);
          return (
            <Pressable key={node.id} onPress={() => chooseNode(node.id)} accessibilityRole="button" accessibilityLabel={`Settle node ${node.id}`} accessibilityState={{ selected: active }} style={({ pressed }) => [styles.frontierNode, active && styles.frontierNodeSettled, pressed && styles.pressed]}>
              <Text style={[styles.frontierNodeLabel, active && styles.frontierNodeLabelSettled]}>{node.id}</Text>
              <Text style={[styles.frontierDistance, active && styles.frontierDistanceSettled]}>{node.weight}</Text>
              <Text style={[styles.frontierNote, active && styles.frontierNoteSettled]}>{node.note}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.gameScoreRow}>
        <Text style={styles.mutedText}>Settled: {settled.join(" -> ")}</Text>
        <Text style={styles.mutedText}>Missteps: {mistakes}</Text>
      </View>
      <Text style={[styles.actionStatus, complete && styles.successStatus]}>{feedback}</Text>
    </View>
  );
}

function NativeCollapseTreeGame({ playground }: { playground: LearningHome["playgrounds"][number] }) {
  const rows = [
    [{ id: "n0", value: 5 }],
    [{ id: "n1", value: 4 }, { id: "n2", value: 3 }],
    [{ id: "n3", value: 3 }, { id: "n4", value: 2 }, { id: "n5", value: 2 }, { id: "n6", value: 1 }],
    [{ id: "n7", value: 2 }, { id: "n8", value: 1 }, { id: "n9", value: 1 }, { id: "n10", value: 0 }, { id: "n11", value: 1 }, { id: "n12", value: 0 }],
    [{ id: "n13", value: 1 }, { id: "n14", value: 0 }]
  ];
  const parentOf: Record<string, string> = {
    n1: "n0", n2: "n0",
    n3: "n1", n4: "n1", n5: "n2", n6: "n2",
    n7: "n3", n8: "n3", n9: "n4", n10: "n4", n11: "n5", n12: "n5",
    n13: "n7", n14: "n7"
  };
  const childrenOf: Record<string, string[]> = {};
  for (const [child, parent] of Object.entries(parentOf)) {
    childrenOf[parent] = [...(childrenOf[parent] ?? []), child];
  }
  const fibValues: Record<number, number> = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 3, 5: 5 };
  const allNodes = rows.flat();
  const [computed, setComputed] = useState<string[]>([]);
  const [memoOn, setMemoOn] = useState(false);
  const [memoValues, setMemoValues] = useState<number[]>([]);
  const [computations, setComputations] = useState(0);
  const [memoHits, setMemoHits] = useState(0);
  const [feedback, setFeedback] = useState("Naive mode: every call computes from scratch. Solve leaves first — a call can only return when its children have.");
  const complete = computed.includes("n0");

  function chooseNode(id: string, value: number) {
    if (computed.includes(id)) {
      setFeedback(`fib(${value}) is already solved here.`);
      return;
    }
    if (memoOn && memoValues.includes(value)) {
      const twins = allNodes.filter((node) => node.value === value && !computed.includes(node.id));
      setComputed((current) => [...current, ...twins.map((node) => node.id)]);
      setMemoHits((current) => current + twins.length);
      setFeedback(`Memo hit: fib(${value}) came back for free. ${twins.length} ${twins.length === 1 ? "call" : "calls"} skipped the tree entirely.`);
      return;
    }
    const children = childrenOf[id] ?? [];
    const blocked = children.filter((child) => !computed.includes(child));
    if (blocked.length) {
      setFeedback(`Not yet. fib(${value}) must wait for its own children — recursion computes depth-first.`);
      return;
    }
    setComputations((current) => current + 1);
    if (memoOn) {
      const twins = allNodes.filter((node) => node.value === value).map((node) => node.id);
      setComputed((current) => [...new Set([...current, ...twins])]);
      setMemoValues((current) => [...new Set([...current, value])]);
      setFeedback(`Computed fib(${value}) = ${fibValues[value]} once and stored it. Every other fib(${value}) in the tree is now free.`);
    } else {
      setComputed((current) => [...current, id]);
      setFeedback(`Computed fib(${value}) = ${fibValues[value]} the hard way. Every other fib(${value}) occurrence still owes its own full computation.`);
    }
  }

  return (
    <View style={styles.gameSurface}>
      <View style={styles.gameSurfaceHeader}>
        <View style={styles.gameSurfaceHeaderCopy}>
          <Text style={styles.cardTitle}>{playground.title}</Text>
        </View>
      </View>
      <Text style={styles.prompt}>{playground.description}</Text>
      <View style={styles.dpBoard} accessible accessibilityRole="image" accessibilityLabel={`Recursion tree. ${computed.length} of ${allNodes.length} calls solved.`}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.treeWrapRow}>
            {row.map((node) => {
              const done = computed.includes(node.id);
              const isMemo = memoValues.includes(node.value);
              const children = childrenOf[node.id] ?? [];
              const ready = (memoOn && isMemo) || children.every((child) => computed.includes(child));
              return (
                <Pressable
                  key={node.id}
                  onPress={() => chooseNode(node.id, node.value)}
                  accessibilityRole="button"
                  accessibilityLabel={`Call fib(${node.value})`}
                  accessibilityState={{ selected: done }}
                  style={({ pressed }) => [styles.dpCell, done && styles.dpCellSolved, !done && ready && styles.dpCellNext, pressed && styles.pressed]}
                >
                  <Text style={[styles.dpCellLabel, done && styles.dpCellLabelSolved]}>fib({node.value})</Text>
                  <Text style={[styles.dpCellValue, done && styles.dpCellValueSolved]}>{done ? fibValues[node.value] : "?"}</Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <Pressable
        onPress={() => {
          setMemoOn((current) => !current);
          setFeedback(memoOn ? "Memo off — back to naive calls." : "Memo on. The first solve of any value stores it; repeats become free lookups.");
        }}
        accessibilityRole="button"
        accessibilityLabel="Toggle the memo"
        accessibilityState={{ selected: memoOn }}
        style={({ pressed }) => [styles.hintButton, memoOn && styles.dpCellSolved, pressed && styles.pressed]}
      >
        <Text style={[styles.hintButtonText, memoOn && styles.dpCellLabelSolved]}>{memoOn ? "Memo unlocked" : "Unlock the memo"}</Text>
      </Pressable>
      <View style={styles.gameScoreRow}>
        <Text style={styles.mutedText}>Solved: {computed.length}/{allNodes.length}</Text>
        <Text style={styles.mutedText}>Computations: {computations}</Text>
        <Text style={styles.mutedText}>Memo hits: {memoHits}</Text>
      </View>
      <Text style={[styles.actionStatus, complete && styles.successStatus]}>{complete ? `Root solved. ${computations} full computation${computations === 1 ? "" : "s"} + ${memoHits} memo hit${memoHits === 1 ? "" : "s"}.` : feedback}</Text>
    </View>
  );
}

function NativePickStateGame({ playground }: { playground: LearningHome["playgrounds"][number] }) {
  const rounds = [
    {
      scenario: "Pack items into a bag of capacity W, maximizing value. What state identifies one subproblem?",
      options: [
        { id: "items-capacity", label: "(items considered so far, remaining capacity)", correct: true, note: "Right. Two dimensions capture both decisions: which items remain eligible and how much room is left." },
        { id: "capacity-only", label: "(remaining capacity)", correct: false, note: "Two prefixes with the same remaining capacity can hold different achievable values — state (2, cap=3) and state (4, cap=3) differ." },
        { id: "value-only", label: "(value accumulated so far)", correct: false, note: "Same value, different remaining capacity: 6 units of value in a nearly-full bag and in an empty bag leave very different futures." }
      ]
    },
    {
      scenario: "Longest common subsequence of two strings A and B. What state identifies one subproblem?",
      options: [
        { id: "two-prefixes", label: "(prefix length i of A, prefix length j of B)", correct: true, note: "Right. Both walk positions matter: the answer for (i, j) reads diagonal, up, and left neighbors." },
        { id: "one-prefix", label: "(prefix length i of A only)", correct: false, note: "LCS(A[:3], B[:2]) and LCS(A[:3], B[:9]) share i but have different answers — B's position must be in the key." },
        { id: "matched-count", label: "(characters matched so far)", correct: false, note: "The count forgets where the matches ended; future matches depend on positions, not on the running total." }
      ]
    },
    {
      scenario: "Longest strictly increasing run ending anywhere in an array. What state identifies one subproblem?",
      options: [
        { id: "ending-index", label: "(index i, meaning: best run that ends at i)", correct: true, note: "Right. The run's endpoint pins down which earlier endpoints can extend it — position is the whole state." },
        { id: "length-so-far", label: "(run length so far)", correct: false, note: "A length-3 run ending at 50 and one ending at 9 extend differently — the same length, different futures." },
        { id: "array-sum", label: "(sum of the run so far)", correct: false, note: "Sums say nothing about which values may follow; a bigger sum can block more extensions than a smaller one." }
      ]
    }
  ];
  const [round, setRound] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("Read the scenario, then pick the key that fully identifies the subproblem.");
  const complete = round >= rounds.length;
  const current = rounds[Math.min(round, rounds.length - 1)];

  function chooseOption(optionId: string) {
    const option = current.options.find((item) => item.id === optionId);
    if (!option) {
      return;
    }
    if (option.correct) {
      const next = round + 1;
      setRound(next);
      setFeedback(next >= rounds.length ? "State named three times. Naming the state is half of every DP you will write." : option.note);
    } else {
      setMistakes((value) => value + 1);
      setFeedback(`Counterexample: ${option.note}`);
    }
  }

  return (
    <View style={styles.gameSurface}>
      <View style={styles.gameSurfaceHeader}>
        <View style={styles.gameSurfaceHeaderCopy}>
          <Text style={styles.cardTitle}>{playground.title}</Text>
        </View>
      </View>
      <Text style={styles.prompt}>{playground.description}</Text>
      <View style={styles.dpBoard} accessible accessibilityRole="image" accessibilityLabel={`State naming round ${Math.min(round + 1, rounds.length)} of ${rounds.length}`}>
        {complete ? (
          <Text style={[styles.dpCellValue, styles.dpCellValueSolved]}>All three states named. The memo key is the subproblem.</Text>
        ) : (
          <>
            <Text style={styles.dpCellLabel}>{current.scenario}</Text>
            {current.options.map((option) => (
              <Pressable
                key={option.id}
                onPress={() => chooseOption(option.id)}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                style={({ pressed }) => [styles.gameOption, pressed && styles.pressed]}
              >
                <Text style={styles.gameOptionText}>{option.label}</Text>
              </Pressable>
            ))}
          </>
        )}
      </View>
      <View style={styles.gameScoreRow}>
        <Text style={styles.mutedText}>Round: {Math.min(round + 1, rounds.length)}/{rounds.length}</Text>
        <Text style={styles.mutedText}>Missteps: {mistakes}</Text>
      </View>
      <Text style={[styles.actionStatus, complete && styles.successStatus]}>{feedback}</Text>
    </View>
  );
}

function NativeRecurrenceBuilderGame({ playground }: { playground: LearningHome["playgrounds"][number] }) {
  const slots = [
    {
      id: "combine",
      label: "Combine skip and take with",
      choices: [
        { id: "max", label: "max( ... )" },
        { id: "min", label: "min( ... )" }
      ],
      correct: "max",
      why: "Knapsack maximizes value, so every cell keeps the better of skipping and taking."
    },
    {
      id: "skip",
      label: "Skip term (ignore item i)",
      choices: [
        { id: "up", label: "dp[i-1][w]" },
        { id: "left", label: "dp[i][w-1]" }
      ],
      correct: "up",
      why: "Skipping item i leaves the same capacity with one fewer item — the row above, same column."
    },
    {
      id: "take",
      label: "Take term reads",
      choices: [
        { id: "up-shift", label: "dp[i-1][w - wt]" },
        { id: "same-row", label: "dp[i][w - wt]" }
      ],
      correct: "up-shift",
      why: "Taking consumes wt of capacity and removes item i from consideration — the row above, w - wt over."
    },
    {
      id: "add",
      label: "Taking adds",
      choices: [
        { id: "val", label: "+ val" },
        { id: "mul-val", label: "* val" },
        { id: "wt", label: "+ wt" }
      ],
      correct: "val",
      why: "The loot is the item's value; weight is the price paid in capacity, not a reward."
    }
  ];
  const referenceRow = [0, 0, 3, 4, 4, 7, 7];
  const dp1 = [0, 0, 3, 3, 3, 3, 3];
  const wt = 3;
  const val = 4;
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [ran, setRan] = useState(false);
  const [feedback, setFeedback] = useState("Assemble the 0/1 knapsack recurrence, then run it on two items at capacity 6.");
  const allPicked = slots.every((slot) => picks[slot.id]);
  const computedRow: number[] = [];
  for (let w = 0; w < 7; w += 1) {
    const skip = picks.skip === "left" ? (w > 0 ? computedRow[w - 1] : 0) : dp1[w];
    const takeBase = w - wt >= 0 ? (picks.take === "same-row" ? computedRow[w - wt] : dp1[w - wt]) : 0;
    const takeRaw = picks.add === "mul-val" ? takeBase * val : picks.add === "wt" ? takeBase + wt : takeBase + val;
    const take = wt <= w ? takeRaw : -Infinity;
    computedRow.push(picks.combine === "min" ? Math.min(skip, take === -Infinity ? Infinity : take) : Math.max(skip, take));
  }
  const correct = allPicked && slots.every((slot) => picks[slot.id] === slot.correct);

  function runRecurrence() {
    setRan(true);
    if (correct) {
      setFeedback("Every cell matches. dp[2][6] = 7 — the second item is taken once, while the first row supplies the remaining value.");
    } else {
      const wrongSlots = slots.filter((slot) => picks[slot.id] !== slot.correct);
      setFeedback(`Mismatches below. Suspicious slot: "${wrongSlots[0]?.label}" — ${wrongSlots[0]?.why ?? ""}`);
    }
  }

  return (
    <View style={styles.gameSurface}>
      <View style={styles.gameSurfaceHeader}>
        <View style={styles.gameSurfaceHeaderCopy}>
          <Text style={styles.cardTitle}>{playground.title}</Text>
        </View>
      </View>
      <Text style={styles.prompt}>{playground.description}</Text>
      <View style={styles.dpBoard} accessible accessibilityRole="image" accessibilityLabel="Recurrence builder board">
        {slots.map((slot) => (
          <View key={slot.id} style={styles.treeWrapRow}>
            <Text style={styles.dpCellLabel}>{slot.label}</Text>
            <View style={styles.treeWrapRow}>
              {slot.choices.map((choice) => {
                const picked = picks[slot.id] === choice.id;
                const showWrong = ran && picked && choice.id !== slot.correct;
                return (
                  <Pressable
                    key={choice.id}
                    onPress={() => {
                      setRan(false);
                      setPicks((current) => ({ ...current, [slot.id]: choice.id }));
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`${slot.label} ${choice.label}`}
                    accessibilityState={{ selected: picked }}
                    style={({ pressed }) => [styles.gameOption, picked && (showWrong ? styles.dpCellOverlapping : styles.dpCellSolved), pressed && styles.pressed]}
                  >
                    <Text style={[styles.gameOptionText, picked && (showWrong ? styles.dpCellLabel : styles.dpCellLabelSolved)]}>{choice.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
        <Pressable
          onPress={runRecurrence}
          disabled={!allPicked}
          accessibilityRole="button"
          accessibilityLabel="Run recurrence"
          style={({ pressed }) => [styles.hintButton, !allPicked && styles.hintButtonDisabled, pressed && styles.pressed]}
        >
          <Text style={styles.hintButtonText}>Run recurrence</Text>
        </Pressable>
        <View style={styles.treeWrapRow}>
          {computedRow.map((cell, index) => {
            const mismatch = ran && cell !== referenceRow[index];
            return (
              <View key={index} style={[styles.dpCell, mismatch ? styles.dpCellOverlapping : ran && styles.dpCellSolved]}>
                <Text style={[styles.dpCellValue, ran && styles.dpCellValueSolved]}>{ran && allPicked ? cell : "?"}</Text>
              </View>
            );
          })}
        </View>
      </View>
      <View style={styles.gameScoreRow}>
        <Text style={styles.mutedText}>Items: (wt 2, val 3), (wt 3, val 4) · capacity 6</Text>
      </View>
      <Text style={[styles.actionStatus, correct && ran && styles.successStatus]}>{feedback}</Text>
    </View>
  );
}

function NativeGreedyIntervalGame({ playground }: { playground: LearningHome["playgrounds"][number] }) {
  const intervals = [
    { id: "A", label: "1-4", start: 1, end: 4 },
    { id: "B", label: "2-6", start: 2, end: 6 },
    { id: "C", label: "3-7", start: 3, end: 7 },
    { id: "D", label: "5-8", start: 5, end: 8 },
    { id: "E", label: "8-10", start: 8, end: 10 }
  ];
  const expectedOrder = ["A", "D", "E"];
  const [picked, setPicked] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("All meetings are free. Commit the one that finishes earliest.");
  const complete = picked.length === expectedOrder.length;
  const lastEnd = picked.length ? intervals.find((interval) => interval.id === picked[picked.length - 1])?.end ?? 0 : 0;

  function chooseInterval(id: string) {
    const interval = intervals.find((item) => item.id === id);
    if (!interval) {
      return;
    }
    if (picked.includes(id)) {
      setFeedback(`${id} is already committed. Choose among the remaining meetings.`);
      return;
    }
    if (interval.start < lastEnd) {
      setMistakes((current) => current + 1);
      setFeedback(`Not yet. ${id} starts at ${interval.start}, before the committed meeting ends at ${lastEnd}. It overlaps.`);
      return;
    }
    const expected = expectedOrder[picked.length];
    if (id !== expected) {
      setMistakes((current) => current + 1);
      setFeedback(`${id} fits, but the earliest-finish greedy commits to ${expected} first — finishing earlier never costs room.`);
      return;
    }
    const next = [...picked, id];
    setPicked(next);
    setFeedback(next.length === expectedOrder.length ? "Schedule locked: A, D, E. The exchange proof guarantees nothing beats it." : `${id} committed through time ${interval.end}. Choose the earliest finish among compatible meetings.`);
  }

  return (
    <View style={styles.gameSurface}>
      <View style={styles.gameSurfaceHeader}>
        <View style={styles.gameSurfaceHeaderCopy}>
          <Text style={styles.cardTitle}>{playground.title}</Text>
        </View>
      </View>
      <Text style={styles.prompt}>{playground.description}</Text>
      <View style={styles.dpBoard} accessible accessibilityRole="image" accessibilityLabel={`Interval schedule. ${picked.length} of ${expectedOrder.length} meetings committed.`}>
        {intervals.map((interval) => {
          const active = picked.includes(interval.id);
          const overlapping = !active && interval.start < lastEnd;
          return (
            <Pressable
              key={interval.id}
              onPress={() => chooseInterval(interval.id)}
              accessibilityRole="button"
              accessibilityLabel={`Commit interval ${interval.id}`}
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [styles.dpCell, active && styles.dpCellSolved, overlapping && styles.dpCellOverlapping, pressed && styles.pressed]}
            >
              <Text style={[styles.dpCellLabel, active && styles.dpCellLabelSolved]}>{interval.id}</Text>
              <Text style={[styles.dpCellValue, active && styles.dpCellValueSolved]}>{interval.label}</Text>
              <Text style={[styles.dpCellDependency, active && styles.dpCellDependencySolved]}>{overlapping ? "overlaps" : "fits"}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.gameScoreRow}>
        <Text style={styles.mutedText}>Committed: {picked.length ? picked.join(" -> ") : "none"}</Text>
        <Text style={styles.mutedText}>Boundary: time {lastEnd}</Text>
        <Text style={styles.mutedText}>Missteps: {mistakes}</Text>
      </View>
      <Text style={[styles.actionStatus, complete && styles.successStatus]}>{feedback}</Text>
    </View>
  );
}

function NativeUnionFindGame({ playground }: { playground: LearningHome["playgrounds"][number] }) {
  const members = ["A", "B", "C", "D", "E"];
  const edges = [
    { id: "AB", label: "A + B", from: "A", to: "B", note: "Root B attaches to root A. Components drop to four." },
    { id: "BC", label: "B + C", from: "B", to: "C", note: "find(B) walks to A's root while C is still its own root — a legal union across clusters." },
    { id: "CD", label: "C + D", from: "C", to: "D", note: "Root D attaches to C's cluster. Only E stands alone now." },
    { id: "AD", label: "A + D", from: "A", to: "D", note: "find(A) and find(D) return the same root — this edge would form a cycle and cannot merge anything." }
  ];
  const [parent, setParent] = useState<Record<string, string>>({ A: "A", B: "B", C: "C", D: "D", E: "E" });
  const [processed, setProcessed] = useState<string[]>([]);
  const [redundant, setRedundant] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("Five singletons. Process each edge: union the roots, or flag the redundant one.");
  const complete = processed.length === edges.length;

  function find(node: string, table: Record<string, string>): string {
    let current = node;
    while (table[current] !== current) {
      current = table[current] ?? current;
    }
    return current;
  }

  function processEdge(id: string) {
    if (processed.includes(id)) {
      setFeedback("That edge is already processed. Choose another.");
      return;
    }
    const edge = edges.find((item) => item.id === id);
    if (!edge) {
      return;
    }
    const rootFrom = find(edge.from, parent);
    const rootTo = find(edge.to, parent);
    setProcessed((current) => [...current, id]);
    if (rootFrom === rootTo) {
      setRedundant((current) => [...current, id]);
      setFeedback(edge.note);
      return;
    }
    setParent({ ...parent, [rootTo]: rootFrom });
    setFeedback(processed.length + 1 === edges.length ? "All edges processed. A, B, C, D share one root, and E remains its own component." : edge.note);
  }

  const components = new Set(members.map((member) => find(member, parent))).size;

  return (
    <View style={styles.gameSurface}>
      <View style={styles.gameSurfaceHeader}>
        <View style={styles.gameSurfaceHeaderCopy}>
          <Text style={styles.cardTitle}>{playground.title}</Text>
        </View>
      </View>
      <Text style={styles.prompt}>{playground.description}</Text>
      <View style={styles.dpBoard} accessible accessibilityRole="image" accessibilityLabel={`Union-find board. ${components} components remain.`}>
        {edges.map((edge) => {
          const done = processed.includes(edge.id);
          const wasRedundant = redundant.includes(edge.id);
          return (
            <Pressable
              key={edge.id}
              onPress={() => processEdge(edge.id)}
              accessibilityRole="button"
              accessibilityLabel={`Process edge ${edge.label}`}
              accessibilityState={{ selected: done }}
              style={({ pressed }) => [styles.dpCell, done && (wasRedundant ? styles.dpCellOverlapping : styles.dpCellSolved), pressed && styles.pressed]}
            >
              <Text style={[styles.dpCellLabel, done && styles.dpCellLabelSolved]}>{edge.label}</Text>
              <Text style={[styles.dpCellValue, done && styles.dpCellValueSolved]}>{done ? (wasRedundant ? "cycle" : "union") : "+"}</Text>
              <Text style={[styles.dpCellDependency, done && styles.dpCellDependencySolved]}>{done ? (wasRedundant ? "flagged" : "merged") : "tap to union"}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.gameScoreRow}>
        <Text style={styles.mutedText}>Edges: {processed.length}/{edges.length}</Text>
        <Text style={styles.mutedText}>Components: {components}</Text>
      </View>
      <Text style={[styles.actionStatus, complete && styles.successStatus]}>{feedback}</Text>
    </View>
  );
}

function NativeTopoPeelGame({ playground }: { playground: LearningHome["playgrounds"][number] }) {
  const nodes = ["A", "B", "C", "D", "E"];
  const prerequisiteEdges: Record<string, string[]> = { A: [], B: ["A"], C: ["A", "B"], D: ["C"], E: ["D"] };
  const [peeled, setPeeled] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("Read the in-degrees. Only a node with zero unpaid prerequisites can peel.");
  const complete = peeled.length === nodes.length;

  function indegreeOf(node: string) {
    return prerequisiteEdges[node]?.filter((prerequisite) => !peeled.includes(prerequisite)).length ?? 0;
  }

  function peelNode(node: string) {
    if (peeled.includes(node)) {
      setFeedback(`${node} already peeled. Follow the unlocked frontier.`);
      return;
    }
    const remaining = indegreeOf(node);
    if (remaining > 0) {
      setMistakes((current) => current + 1);
      setFeedback(`Not yet. ${node} still has ${remaining} unmet ${remaining === 1 ? "prerequisite" : "prerequisites"}. Peel a zero in-degree node.`);
      return;
    }
    const next = [...peeled, node];
    setPeeled(next);
    setFeedback(next.length === nodes.length ? "Order complete: A, B, C, D, E. Every edge points forward." : `${node} peeled. Its dependents just lost one unpaid prerequisite.`);
  }

  return (
    <View style={styles.gameSurface}>
      <View style={styles.gameSurfaceHeader}>
        <View style={styles.gameSurfaceHeaderCopy}>
          <Text style={styles.cardTitle}>{playground.title}</Text>
        </View>
      </View>
      <Text style={styles.prompt}>{playground.description}</Text>
      <View style={styles.dpBoard} accessible accessibilityRole="image" accessibilityLabel={`Dependency graph. ${peeled.length} of ${nodes.length} nodes peeled.`}>
        {nodes.map((node) => {
          const done = peeled.includes(node);
          const remaining = indegreeOf(node);
          return (
            <Pressable
              key={node}
              onPress={() => peelNode(node)}
              accessibilityRole="button"
              accessibilityLabel={`Peel node ${node}`}
              accessibilityState={{ selected: done }}
              style={({ pressed }) => [styles.dpCell, done && styles.dpCellSolved, !done && remaining === 0 && styles.dpCellNext, pressed && styles.pressed]}
            >
              <Text style={[styles.dpCellLabel, done && styles.dpCellLabelSolved]}>{node}</Text>
              <Text style={[styles.dpCellValue, done && styles.dpCellValueSolved]}>in {remaining}</Text>
              <Text style={[styles.dpCellDependency, done && styles.dpCellDependencySolved]}>{done ? "peeled" : remaining === 0 ? "ready" : "waiting"}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.gameScoreRow}>
        <Text style={styles.mutedText}>Peeled: {peeled.length ? peeled.join(" -> ") : "none"}</Text>
        <Text style={styles.mutedText}>Missteps: {mistakes}</Text>
      </View>
      <Text style={[styles.actionStatus, complete && styles.successStatus]}>{feedback}</Text>
    </View>
  );
}

function NativePlayground({
  home,
  selectedPlaygroundId,
  onSelectPlayground
}: {
  home: LearningHome;
  selectedPlaygroundId: string;
  onSelectPlayground: (playgroundId: string) => void;
}) {
  const playground = home.playgrounds.find((item) => item.id === selectedPlaygroundId) ?? home.playgrounds[0];

  return (
    <>
      <NativeLabPicker labs={home.playgrounds} selectedId={selectedPlaygroundId} onSelect={onSelectPlayground} />
      {playground?.interaction === "trace-tree" ? <NativeTreeTraceGame playground={playground} /> : playground?.interaction === "dp-memo" ? <NativeMemoGridGame playground={playground} /> : playground?.interaction === "dijkstra-frontier" ? <NativeDijkstraGame playground={playground} /> : playground?.interaction === "collapse-tree" ? <NativeCollapseTreeGame playground={playground} /> : playground?.interaction === "pick-state" ? <NativePickStateGame playground={playground} /> : playground?.interaction === "build-recurrence" ? <NativeRecurrenceBuilderGame playground={playground} /> : playground?.interaction === "greedy-interval" ? <NativeGreedyIntervalGame playground={playground} /> : playground?.interaction === "union-find" ? <NativeUnionFindGame playground={playground} /> : playground?.interaction === "topo-peel" ? <NativeTopoPeelGame playground={playground} /> : <SortingGame playground={playground} />}
    </>
  );
}

function NativeTreeTraceGame({ playground }: { playground: LearningHome["playgrounds"][number] }) {
  const [path, setPath] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const correctPath = ["8", "12", "14"];
  const solved = checked && correctPath.every((node, index) => path[index] === node);

  function toggleNode(node: string) {
    setChecked(false);
    setPath((current) => (current.includes(node) ? current.filter((item) => item !== node) : [...current, node].slice(-3)));
  }

  return (
    <View style={styles.gameSurface}>
      <View style={styles.gameSurfaceHeader}>
        <View style={styles.gameSurfaceHeaderCopy}>
          <Text style={styles.cardTitle}>{playground.title}</Text>
        </View>
      </View>
      <Text style={styles.prompt}>{playground.description}</Text>
      <View style={styles.treePracticeBox}>
        <View style={styles.treeRow}>
          <TreeNodeButton label="8" selected={path.includes("8")} onPress={() => toggleNode("8")} />
        </View>
        <View style={[styles.treeRow, styles.treeRowWide]}>
          <TreeNodeButton label="4" selected={path.includes("4")} onPress={() => toggleNode("4")} />
          <TreeNodeButton label="12" selected={path.includes("12")} onPress={() => toggleNode("12")} />
        </View>
        <View style={[styles.treeRow, styles.treeRowRight]}>
          <TreeNodeButton label="10" selected={path.includes("10")} onPress={() => toggleNode("10")} />
          <TreeNodeButton label="14" selected={path.includes("14")} onPress={() => toggleNode("14")} />
        </View>
      </View>
      <View style={styles.actionRow}>
        <Pressable onPress={() => setChecked(true)} accessibilityRole="button" style={({ pressed }) => [styles.compactAction, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Check path</Text>
        </Pressable>
        <Text accessibilityLiveRegion="polite" style={styles.mutedText}>Selected: {path.length ? path.join(" -> ") : "none"}</Text>
      </View>
      {checked ? <Text accessibilityLiveRegion="polite" style={[styles.actionStatus, solved && styles.successStatus]}>{solved ? "That path has height 3." : "Trace 8 -> 12 -> 14 to feel the longest path."}</Text> : null}
    </View>
  );
}

function TreeNodeButton({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityLabel={`Tree node ${label}`} accessibilityRole="button" accessibilityState={{ selected }} style={({ pressed }) => [styles.treeNodeButton, selected && styles.treeNodeButtonSelected, pressed && styles.pressed]}>
      <Text style={[styles.treeNodeText, selected && styles.treeNodeTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function NativeCourse({
  course,
  route,
  selectedLessonId,
  enrollment,
  results,
  onOpenCourse,
  onSelectLesson,
  onOpenDeepDive,
  onBack,
  onEnroll,
  onCompleteLesson,
  onAnswer,
  onPractice
}: {
  course: Course;
  route: CourseRoute;
  selectedLessonId: string;
  enrollment: CourseEnrollment | undefined;
  results: Record<string, CourseCheckResult>;
  onOpenCourse: () => void;
  onSelectLesson: (lessonId: string) => void;
  onOpenDeepDive: (lessonId: string) => void;
  onBack: () => void;
  onEnroll: () => void;
  onCompleteLesson: (lessonId: string) => void;
  onAnswer: (quizId: string, optionId: string) => void;
  onPractice: (lessonId: string, problemId?: string) => void;
}) {
  const coverage = computeCourseCoverage(course);
  const courseLessons = course.units.flatMap((unit) => unit.lessons);
  const selectedLesson = findLesson(course, selectedLessonId) ?? courseLessons[0];
  const lessonIndex = courseLessons.findIndex((lesson) => lesson.id === selectedLesson?.id);
  const lessonComplete = Boolean(selectedLesson && enrollment?.completedLessons[selectedLesson.id]);
  const quizBlocks = selectedLesson?.blocks.filter((block): block is QuizBlock => block.kind === "quiz") ?? [];
  const hasPassedCheck = quizBlocks.every((block) => results[block.id]?.correct);

  if (route === "catalog") {
    return null;
  }

  if (route === "overview") {
    return <CourseOverview course={course} coverage={coverage} enrollment={enrollment} onBack={onBack} onEnroll={onEnroll} onSelectLesson={onSelectLesson} />;
  }

  return (
    <NativeCourseLesson
      course={course}
      lesson={selectedLesson}
      lessonNumber={lessonIndex + 1}
      lessonCount={courseLessons.length}
      results={results}
      deepDive={route === "deepDive"}
      lessonComplete={lessonComplete}
      hasPassedCheck={hasPassedCheck}
      completeLabel="Complete lesson"
      onBack={onBack}
      onOpenDeepDive={() => selectedLesson && onOpenDeepDive(selectedLesson.id)}
      onCompleteLesson={() => selectedLesson && onCompleteLesson(selectedLesson.id)}
      onAnswer={onAnswer}
      onPractice={problemId => selectedLesson && onPractice(selectedLesson.id, problemId)}
      onLesson={onSelectLesson}
    />
  );
}

function CourseOverview({ course, coverage, enrollment, onBack, onEnroll, onSelectLesson }: { course: Course; coverage: ReturnType<typeof computeCourseCoverage>; enrollment: CourseEnrollment | undefined; onBack: () => void; onEnroll: () => void; onSelectLesson: (lessonId: string) => void }) {
  const { theme } = useLearningAppearance();
  const { width, fontScale } = useWindowDimensions();
  const lessons = course.units.flatMap(unit => unit.lessons);
  const completedCount = lessons.filter(item => enrollment?.completedLessons[item.id]).length;
  const nextLesson = lessons.find(item => !enrollment?.completedLessons[item.id]) ?? lessons[0];
  const complete = completedCount === lessons.length;
  const stack = width < 360 || fontScale >= 1.3;

  function continueCourse() {
    if (!nextLesson) return;
    if (!enrollment) onEnroll();
    onSelectLesson(nextLesson.id);
  }

  return <View style={styles.browseScreen}>
    <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back to courses" style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
      <Ionicons name="arrow-back" size={18} color={theme.action} /><Text style={styles.courseBackText}>All courses</Text>
    </Pressable>
    <View style={styles.courseOverviewHero}>
      <View style={[styles.courseHeroTop, stack && { flexDirection: "column", alignItems: "stretch" }]}>
        <View style={styles.courseHeroCopy}><Text accessibilityRole="header" style={styles.courseOverviewTitle}>{course.title}</Text></View>
        <Image source={require("../../../packages/design-system/assets/reference-v1/connected-study.png")} accessible={false} resizeMode="contain" style={[styles.courseHeroArt, stack && { width: "100%", height: 120 }]}/>
      </View>
      <Text style={styles.overviewPrompt}>{course.audience}</Text>
      <View style={styles.courseCardMeta}>
        <Text style={styles.courseCardMetaText}>{coverage.unitCount} units</Text>
        <Text style={styles.courseCardMetaText}>{coverage.lessonCount} lessons</Text>
        <Text style={styles.courseCardMetaText}>{coverage.assessmentCount} checks</Text>
      </View>
      <View style={styles.courseProgressSummary}>
        {getCourseProgressNotice(enrollment) && <Text style={styles.mutedText}>{getCourseProgressNotice(enrollment)}</Text>}
        <Text style={styles.courseProgressText}>{completedCount}/{coverage.lessonCount} lessons complete</Text>
        <Pressable onPress={continueCourse} accessibilityRole="button" accessibilityLabel={!enrollment ? "Start this course" : complete ? "Review this course" : "Continue learning"} style={({ pressed }) => [styles.coursePrimary, pressed && styles.pressed]}>
          <Text style={styles.coursePrimaryText}>{!enrollment ? "Start this course" : complete ? "Review this course" : "Continue learning"}</Text><Ionicons name="arrow-forward" size={20} color={redKeyInk} />
        </Pressable>
        {nextLesson ? <Text style={styles.courseProgressText}>{complete ? "Review" : "Next"}: {nextLesson.title} · About {nextLesson.estimatedMinutes} min</Text> : null}
      </View>
    </View>
    <View style={styles.courseOutlineIntro}>
      <Text accessibilityRole="header" style={styles.courseSectionTitle}>Course outline</Text>
      <Text style={styles.courseSectionCopy}>Work through the path at your own pace.</Text>
    </View>
      {course.units.map((unit, unitIndex) => (
        <View key={unit.id} style={styles.unitOutlineCard}>
          <View style={styles.unitOutlineHeader}>
            <View style={styles.unitNumber}><Text style={styles.unitNumberText}>{String(unitIndex + 1).padStart(2, "0")}</Text></View>
            <View style={styles.unitOutlineCopy}>
              <Text style={styles.unitOutlineTitle}>{unit.title}</Text>
              <Text style={styles.mutedText}>{unit.lessons.length} lessons · {unit.summary}</Text>
            </View>
          </View>
          {unit.lessons.map((lesson, lessonIndex) => {
            const complete = Boolean(enrollment?.completedLessons[lesson.id]);
            return (
              <Pressable key={lesson.id} onPress={() => onSelectLesson(lesson.id)} accessibilityRole="button" accessibilityLabel={`${lesson.title} lesson`} style={({ pressed }) => [styles.outlineLesson, complete && styles.outlineLessonComplete, pressed && styles.pressed]}>
                <View style={[styles.lessonStatusDot, complete && styles.lessonStatusDotComplete]}>
                  {complete ? <Ionicons name="checkmark" size={14} color={theme.onAction} /> : <Text style={styles.lessonStatusNumber}>{lessonIndex + 1}</Text>}
                </View>
                <View style={styles.outlineLessonCopy}>
                  <Text style={[styles.outlineLessonTitle,lesson.id===nextLesson?.id&&!complete&&{color:theme.action}]}>{lesson.title}</Text>
                  <Text style={styles.mutedText}>{lesson.estimatedMinutes} min · {complete ? "Complete" : lesson.id===nextLesson?.id?"Next lesson":"Ready to learn"}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>
            );
          })}
        </View>
      ))}
    <View style={styles.courseLinks}>
      <Text accessibilityRole="header" style={styles.courseSectionTitle}>Learn the techniques</Text>
      <Text style={styles.courseSectionCopy}>{techniqueLessons.length} focused lessons cover all {codingProblems.length} coding exercises. Follow the worked traces, compare JavaScript and Python, and check your understanding.</Text>
      {course.units.filter(unit => unit.lessons.some(item => getTechniqueLesson(item.id))).map(unit => <Pressable key={unit.id} onPress={() => onSelectLesson(unit.lessons[0]!.id)} accessibilityRole="button" style={({ pressed }) => [styles.courseSecondary, pressed && styles.pressed]}><Text style={styles.courseSecondaryText}>{unit.title}</Text></Pressable>)}
    </View>
  </View>;
}

function MetricPill({ label }: { label: string }) {
  return (
    <View style={styles.metricPill}>
      <Text style={styles.metricText}>{label}</Text>
    </View>
  );
}

function NativeCourseLesson({ course, lesson, lessonNumber, lessonCount, results, deepDive, lessonComplete, hasPassedCheck, completeLabel, onBack, onOpenDeepDive, onCompleteLesson, onAnswer, onPractice, onLesson }: { course: Course; lesson: CourseLesson | undefined; lessonNumber: number; lessonCount: number; results: Record<string, CourseCheckResult>; deepDive: boolean; lessonComplete: boolean; hasPassedCheck: boolean; completeLabel: string; onBack: () => void; onOpenDeepDive: () => void; onCompleteLesson: () => void; onAnswer: (quizId: string, optionId: string) => void; onPractice: (problemId?: string) => void; onLesson: (lessonId: string) => void }) {
  const { theme } = useLearningAppearance();
  const [blockIndex, setBlockIndex] = useState(0);

  useEffect(() => {
    setBlockIndex(0);
  }, [lesson?.id]);

  if (!lesson) {
    return null;
  }

  const currentBlock = lesson.blocks[blockIndex];
  const atStart = blockIndex === 0;
  const atEnd = blockIndex === lesson.blocks.length - 1;
  const prerequisites = (lesson.prerequisites ?? []).flatMap(id => { const item = findLesson(course, id); return item ? [item] : []; });
  const relatedIds = new Set(techniqueProblemIds(lesson.id));
  const relatedProblems = codingProblems.filter(problem => relatedIds.has(problem.id));

  return (
    <View style={styles.lessonPlayer}>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back to course outline" style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
        <Ionicons name="arrow-back" size={18} color={theme.action} />
        <Text style={styles.backButtonText}>Course outline</Text>
      </Pressable>
      <View style={styles.lessonPlayerHeader}>
        <View style={styles.lessonPlayerHeaderCopy}>
          <Text accessibilityRole="header" style={styles.lessonPlayerTitle}>{lesson.title}</Text>
        </View>
        <Text style={styles.lessonNumber}>{deepDive ? "Deep dive" : "Step-by-step"} · Lesson {lessonNumber} of {lessonCount} · About {lesson.estimatedMinutes} min</Text>
      </View>
      <Text style={styles.prompt}>{lesson.summary}</Text>
      {prerequisites.length ? <View style={styles.microBlock}><Text style={styles.panelTitle}>Before this lesson</Text><Text style={styles.mutedText}>Revisit a foundation whenever you need it.</Text>{prerequisites.map(item => <Pressable key={item.id} onPress={() => onLesson(item.id)} accessibilityRole="button" accessibilityLabel={`Prerequisite: ${item.title}`} style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}><Text style={styles.secondaryActionText}>{item.title}</Text></Pressable>)}</View> : null}
      <View style={styles.outcomeRow}>
        {lesson.outcomes.map((outcome) => (
          <View key={outcome} style={styles.outcomePill}>
            <Text style={styles.outcomeText}>{outcome}</Text>
          </View>
        ))}
      </View>
      <Text accessibilityRole="header" style={styles.panelTitle}>{deepDive ? "Concept deep dive" : "Lesson material"}</Text>
      <LessonPosition steps={lesson.blocks.map(block=>block.title)} current={blockIndex} label="Lesson material position" compact/>
      {currentBlock ? <NativeCourseBlock block={currentBlock} result={currentBlock.kind === "quiz" ? results[currentBlock.id] : undefined} onAnswer={onAnswer} onPractice={onPractice} /> : null}
      <View style={styles.courseMaterialControls}>
        <Pressable onPress={() => setBlockIndex((current) => Math.max(current - 1, 0))} disabled={atStart} accessibilityRole="button" accessibilityLabel="Previous material" accessibilityState={{ disabled: atStart }} style={({ pressed }) => [styles.courseSecondary, styles.courseControl, atStart && styles.disabledAction, pressed && styles.pressed]}>
          <Ionicons name="arrow-back" size={17} color={theme.action} />
          <Text style={styles.secondaryActionText}>Previous</Text>
        </Pressable>
        <Pressable onPress={() => setBlockIndex((current) => Math.min(current + 1, lesson.blocks.length - 1))} disabled={atEnd} accessibilityRole="button" accessibilityLabel="Next material" accessibilityState={{ disabled: atEnd }} style={({ pressed }) => [styles.coursePrimary, styles.courseControl, atEnd && styles.disabledAction, pressed && styles.pressed]}>
          <Text style={styles.coursePrimaryText}>{atEnd ? "End of lesson" : "Next"}</Text>
          {!atEnd ? <Ionicons name="arrow-forward" size={17} color={redKeyInk} /> : null}
        </Pressable>
      </View>
      {!deepDive ? <NativeLessonGuide lesson={lesson} /> : null}
      <NativeLessonIntuition lessonId={lesson.id} />
      {!deepDive ? (
        <Pressable onPress={onOpenDeepDive} accessibilityRole="button" accessibilityLabel="Open deep dive" style={({ pressed }) => [styles.deepDiveAction, pressed && styles.pressed]}>
          <Ionicons name="expand-outline" size={18} color={theme.action} />
          <View style={styles.deepDiveCopy}>
            <Text style={styles.deepDiveTitle}>Go deeper</Text>
            <Text style={styles.deepDiveText}>Focus on each interactive concept without leaving the lesson.</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.action} />
        </Pressable>
      ) : null}
      {lessonComplete ? <Text style={styles.syncText}>Lesson complete. Return to the outline for your next step.</Text> : null}
      {!lessonComplete && atEnd ? (
        <Pressable onPress={onCompleteLesson} disabled={!hasPassedCheck} accessibilityRole="button" accessibilityLabel={completeLabel} accessibilityState={{ disabled: !hasPassedCheck }} style={({ pressed }) => [styles.primaryAction, !hasPassedCheck && styles.disabledAction, pressed && styles.pressed]}>
          <Text style={styles.primaryActionText}>{completeLabel}</Text>
          <Ionicons name="checkmark" size={18} color={redKeyInk} />
        </Pressable>
      ) : null}
      {!lessonComplete && !hasPassedCheck && atEnd ? <Text style={styles.mutedText}>Pass every lesson check to unlock completion.</Text> : null}
      {relatedProblems.length ? <View style={styles.microBlock}><Text style={styles.panelTitle}>Put the technique to work</Text><Text style={styles.mutedText}>Apply the reasoning in your editor. Submitted code must pass every test to record a solved exercise.</Text>{relatedProblems.map(problem => <Pressable key={problem.id} onPress={() => onPractice(problem.id)} accessibilityRole="button" accessibilityLabel={`Practice ${problem.title}`} style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}><Text style={styles.secondaryActionText}>{problem.title} · {problem.difficulty}</Text></Pressable>)}</View> : null}
      {lesson.sources?.length ? <View style={styles.microBlock}><Text style={styles.panelTitle}>Read the original sources</Text>{lesson.sources.map(source => <View key={source.id}><Pressable onPress={() => { if (source.url === "/practice") { onPractice(); return; } void Linking.openURL(source.url).catch(() => AccessibilityInfo.announceForAccessibility("The source could not be opened. Try again when connected.")); }} accessibilityRole="link" accessibilityLabel={source.title} style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}><Text style={styles.secondaryActionText}>{source.title}</Text></Pressable><Text style={styles.mutedText}>{source.section} · {source.scope}</Text></View>)}</View> : null}
    </View>
  );
}

function NativeLessonGuide({ lesson }: { lesson: CourseLesson }) {
  const { theme } = useLearningAppearance();
  const [expanded, setExpanded] = useState(false);
  const guide = getLessonLearningGuide(lesson);
  const cards = [
    ["Why", guide.why],
    ["Model", guide.mentalModel],
    ["Example", guide.workedExample],
    ["Practice", guide.practicePrompt]
  ] as const;

  return <View style={styles.courseGuide}>
    <Pressable onPress={() => setExpanded(value => !value)} accessibilityRole="button" accessibilityLabel={expanded ? "Hide learning guide" : "Show learning guide"} accessibilityHint="Why this matters, a worked example, and common traps" accessibilityState={{ expanded }} style={styles.courseGuideToggle}>
      <Text style={[styles.courseGuideTitle, { flex: 1 }]}>Learning guide</Text>
      <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={20} color={theme.muted} />
    </Pressable>
    {expanded ? <View style={{ gap: 16 }}>
      <Text style={styles.courseSectionTitle}>Predict, watch, try, explain</Text>
      {cards.map(([label, body]) => <View key={label} style={{ gap: 6 }}><Text style={styles.courseGuideTitle}>{label}</Text><Text style={styles.courseSectionCopy}>{body}</Text></View>)}
      <View style={{ gap: 6 }}><Text style={styles.courseGuideTitle}>Trap</Text><Text style={styles.courseSectionCopy}>{guide.commonTrap}</Text></View>
      <Text style={styles.courseSectionCopy}>Explain it back: {guide.explainBack}</Text>
    </View> : null}
  </View>;
}

function NativeCourseBlock({ block, result, onAnswer, onPractice }: { block: CourseBlock; result?: CourseCheckResult; onAnswer: (quizId: string, optionId: string) => void; onPractice: (problemId?: string) => void }) {
  if (block.kind === "diagram") {
    return <NativeDiagramBlock block={block} />;
  }
  if (block.kind === "simulation") {
    return <NativeSimulationBlock block={block} />;
  }
  if (block.kind === "quiz") {
    return <NativeCourseQuiz block={block} result={result} onAnswer={onAnswer} />;
  }
  if (block.kind === "lab") {
    return <NativeLabBlock block={block} onPractice={onPractice} />;
  }
  if (block.kind === "code-trace") {
    return <NativeCodeTraceBlock block={block} />;
  }
  if (block.kind === "project") {
    return <NativeProjectBlock block={block} />;
  }
  if (block.kind === "reflection") {
    return <NativeReflectionBlock block={block} />;
  }
  if (block.kind === "text") {
    return (
      <View style={styles.microBlock}>
        <Text style={styles.microTitle}>{block.title}</Text>
        {block.body.map((paragraph, index) => <Text key={index} style={styles.mutedText}>{paragraph}</Text>)}
      </View>
    );
  }
  if (block.kind === "audio") {
    return (
      <View style={styles.microBlock}>
        <Text style={styles.microTitle}>{block.title}</Text>
        <Text style={styles.mutedText}>{block.durationSeconds}s brief</Text>
        <Text style={styles.mutedText}>{block.script}</Text>
      </View>
    );
  }
  return null;
}

function NativeDiagramBlock({ block }: { block: DiagramBlock }) {
  if (block.renderer.component === "structure-diagram") {
    return <NativeStructureDiagram block={block} />;
  }
  if (block.id === "binary-search-window") {
    return <NativeBinarySearchWindow block={block} />;
  }
  if (block.id === "dp-grid-fill") {
    return <NativeDPGrid block={block} />;
  }

  return <NativeAnimatedStage block={block} />;
}

function NativeStructureDiagram({ block }: { block: DiagramBlock }) {
  type Node = { id: string; label: string };
  type Edge = { from: string; to: string; label?: string };
  const nodes = (Array.isArray(block.data.nodes) ? block.data.nodes : []).filter((value): value is Node => (
    Boolean(value) && typeof value === "object" && typeof value.id === "string" && typeof value.label === "string"
  ));
  const nodeById = new Map(nodes.map(node => [node.id, node]));
  const edges = (Array.isArray(block.data.edges) ? block.data.edges : []).filter((value): value is Edge => (
    Boolean(value) && typeof value === "object" && typeof value.from === "string" && typeof value.to === "string"
    && nodeById.has(value.from) && nodeById.has(value.to)
  ));
  const alt = typeof block.data.alt === "string" ? block.data.alt : block.renderer.fallback;
  const caption = typeof block.data.caption === "string" ? block.data.caption : block.prompt;
  return (
    <View style={styles.microBlock}>
      <Text style={styles.microTitle}>{block.title}</Text>
      {block.prompt !== caption ? <Text style={styles.mutedText}>{block.prompt}</Text> : null}
      <Text style={styles.visualCaption}>{caption}</Text>
      <Text accessibilityRole="header" style={styles.guideLabel}>Diagram in words</Text>
      <Text style={styles.mutedText}>{alt}</Text>
      <Text style={styles.guideLabel}>Nodes</Text>
      {nodes.map(node => <Text key={node.id} style={styles.mutedText}>{node.label}</Text>)}
      <Text style={styles.guideLabel}>Directed relations</Text>
      {edges.map((edge, index) => <Text key={`${edge.from}-${edge.to}-${index}`} style={styles.mutedText}>{nodeById.get(edge.from)!.label} → {nodeById.get(edge.to)!.label}{edge.label ? ` (${edge.label})` : ""}.</Text>)}
    </View>
  );
}

function NativeBinarySearchWindow({ block }: { block: DiagramBlock }) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const values = Array.isArray(block.data.values) ? block.data.values.filter((value): value is number => typeof value === "number") : [4, 8, 12, 16, 20, 24, 28];
  const target = typeof block.data.target === "number" ? block.data.target : 20;
  const frames = buildBinarySearchTrace(values, target);
  const windows = frames.map(frame => [frame.low, frame.high]);
  const clampedStep = Math.min(step, windows.length - 1);
  const [lo, hi] = windows[clampedStep] ?? [0, values.length - 1];
  const traceSteps = frames.map((frame, i) => ({ label: i === 0 ? "Predict" : frame.found ? "Converge" : frame.middle !== null ? "Compare" : "Discard", note: frame.note }));
  const atStart = clampedStep === 0;
  const atEnd = clampedStep === windows.length - 1;

  useEffect(() => {
    if (reduced) { setAutoPlaying(false); return; }
    if (!autoPlaying) {
      return;
    }
    if (atEnd) {
      setAutoPlaying(false);
      return;
    }
    const timeout = setTimeout(() => {
      setStep((current) => Math.min(current + 1, windows.length - 1));
    }, 520);
    return () => clearTimeout(timeout);
  }, [atEnd, autoPlaying, clampedStep, windows.length, reduced]);

  function nextSearchStep() {
    setPlaying(true);
    setAutoPlaying(false);
    setStep((current) => Math.min(current + 1, windows.length - 1));
  }

  function previousSearchStep() {
    setPlaying(true);
    setAutoPlaying(false);
    setStep((current) => Math.max(current - 1, 0));
  }

  function resetSearch() {
    setPlaying(false);
    setAutoPlaying(false);
    setStep(0);
  }

  function toggleSearchPlayback() {
    setPlaying(true);
    setAutoPlaying((current) => {
      if (current) return false;
      if (atEnd) setStep(0);
      return true;
    });
  }

  return (
    <View style={styles.microBlock}>
      <Text style={styles.microTitle}>{block.title}</Text>
      <Text style={styles.stageCountPill}>Search step {clampedStep + 1} of {windows.length}</Text>
      <View accessible accessibilityRole="image" accessibilityLabel={`Native binary search window. Window ${lo + 1}-${hi + 1}; target ${target}`} style={styles.nativeBinaryWindow}>
        <View style={styles.binaryRow}>
          {values.map((value, index) => {
            const active = index >= lo && index <= hi;
            const found = frames[clampedStep].found && frames[clampedStep].middle === index;
            return (
              <View key={value} style={[styles.numberCell, active && styles.numberCellActive, found && styles.numberCellFound]}>
                <Text style={styles.numberText}>{value}</Text>
              </View>
            );
          })}
        </View>
        <Text style={styles.visualCaption}>window {lo + 1}-{hi + 1}; target {target}</Text>
      </View>
      <View style={styles.stageChipGrid}>
        {traceSteps.map((traceStep, index) => (
          <Pressable
            key={index}
            onPress={() => {
              setPlaying(true);
              setAutoPlaying(false);
              setStep(index);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: index === clampedStep }}
            style={({ pressed }) => [styles.stageChip, index === clampedStep && styles.stageChipActive, pressed && styles.pressed]}
          >
            <Text style={[styles.stageChipText, index === clampedStep && styles.stageChipTextActive]}>{index + 1}. {traceStep.label}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.syncText}>{traceSteps[clampedStep]?.note}</Text>
      <NativePlaybackControls manualOnly={reduced}
        playLabel="Play mobile search"
        nextLabel="Next search step"
        previousLabel="Previous search step"
        resetLabel="Reset search"
        playing={playing || autoPlaying}
        autoPlaying={autoPlaying}
        atStart={atStart}
        atEnd={atEnd}
        onPlay={toggleSearchPlayback}
        onNext={nextSearchStep}
        onPrevious={previousSearchStep}
        onReset={resetSearch}
      />
    </View>
  );
}

function NativeDPGrid({ block }: { block: DiagramBlock }) {
  const [filled, setFilled] = useState(0);
  const total = 20;
  const atStart = filled === 0;
  const atEnd = filled === total;

  return (
    <View style={styles.microBlock}>
      <Text style={styles.microTitle}>{block.title}</Text>
      <Text style={styles.stageCountPill}>Cells {filled} of {total}</Text>
      <View accessible accessibilityRole="image" accessibilityLabel="Native DP grid fill" style={styles.nativeGrid}>
        {Array.from({ length: total }).map((_, index) => (
          <View key={index} style={[styles.gridCell, index < filled && styles.gridCellFilled]}>
            <Text style={[styles.gridCellText, index < filled && styles.gridCellTextFilled]}>{index + 1}</Text>
          </View>
        ))}
      </View>
      <View style={styles.actionRow}>
        <Pressable onPress={() => setFilled((current) => Math.min(current + 1, total))} disabled={atEnd} accessibilityRole="button" accessibilityState={{ disabled: atEnd }} style={({ pressed }) => [styles.compactAction, atEnd && styles.playbackButtonDisabled, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Fill next cell</Text>
        </Pressable>
        <Pressable onPress={() => setFilled((current) => Math.max(current - 1, 0))} disabled={atStart} accessibilityRole="button" accessibilityState={{ disabled: atStart }} style={({ pressed }) => [styles.compactAction, atStart && styles.playbackButtonDisabled, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Back one cell</Text>
        </Pressable>
        <Pressable onPress={() => setFilled(0)} disabled={atStart} accessibilityRole="button" accessibilityState={{ disabled: atStart }} style={({ pressed }) => [styles.compactAction, atStart && styles.playbackButtonDisabled, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Reset grid</Text>
        </Pressable>
      </View>
      {filled > 0 ? <Text style={styles.syncText}>Dependencies satisfied for {filled} {filled === 1 ? "cell" : "cells"}.</Text> : null}
    </View>
  );
}

function NativeSimulationBlock({ block }: { block: SimulationBlock }) {
  if (block.id === "tree-rotation-3d") {
    return <NativeTreeRotation block={block} />;
  }
  if (block.id === "coin-change-stage") {
    return <NativeCoinChangeStage block={block} />;
  }
  if (block.id === "edit-distance-stage") {
    return <NativeEditDistanceStage block={block} />;
  }

  return <NativeAnimatedStage block={block} />;
}

function NativeCoinChangeStage({ block }: { block: SimulationBlock }) {
  const values = [0, 1, 2, 2, 1, 2, 2];
  const [filled, setFilled] = useState(0);
  const atEnd = filled === values.length;

  return (
    <View style={styles.microBlock}>
      <Text style={styles.microTitle}>{block.title}</Text>
      <Text style={styles.mutedText}>Coins [1, 3, 4] · each cell stores the fewest coins for its amount.</Text>
      <View accessible accessibilityRole="image" accessibilityLabel={`Coin change table filled through amount ${filled}`} style={styles.nativeGrid}>
        {values.map((value, amount) => (
          <View key={amount} style={[styles.gridCell, amount < filled && styles.gridCellFilled]}>
            <Text style={[styles.gridCellText, amount < filled && styles.gridCellTextFilled]}>{amount}: {value}</Text>
          </View>
        ))}
      </View>
      <View style={styles.actionRow}>
        <Pressable onPress={() => setFilled((current) => Math.min(current + 1, values.length))} disabled={atEnd} accessibilityRole="button" accessibilityLabel="Fill next amount" style={({ pressed }) => [styles.compactAction, atEnd && styles.playbackButtonDisabled, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Fill next amount</Text>
        </Pressable>
        <Pressable onPress={() => setFilled(0)} disabled={filled === 0} accessibilityRole="button" accessibilityLabel="Reset coin table" style={({ pressed }) => [styles.compactAction, filled === 0 && styles.playbackButtonDisabled, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Reset table</Text>
        </Pressable>
      </View>
      {filled > 0 ? <Text style={styles.syncText}>Amount {filled - 1} reads only smaller solved amounts.</Text> : null}
    </View>
  );
}

function NativeEditDistanceStage({ block }: { block: SimulationBlock }) {
  const values = [0, 1, 2, 3, 1, 0, 1, 2, 2, 1, 1, 2, 3, 2, 2, 1];
  const [filled, setFilled] = useState(0);
  const atEnd = filled === values.length;

  return (
    <View style={styles.microBlock}>
      <Text style={styles.microTitle}>{block.title}</Text>
      <Text style={styles.mutedText}>Transform CAT into CUT. Matches inherit the diagonal; mismatches pay one edit.</Text>
      <View accessible accessibilityRole="image" accessibilityLabel={`Edit distance table filled through cell ${filled} of ${values.length}`} style={styles.nativeGrid}>
        {values.map((value, index) => (
          <View key={index} style={[styles.gridCell, index < filled && styles.gridCellFilled]}>
            <Text style={[styles.gridCellText, index < filled && styles.gridCellTextFilled]}>{index < filled ? value : "?"}</Text>
          </View>
        ))}
      </View>
      <View style={styles.actionRow}>
        <Pressable onPress={() => setFilled((current) => Math.min(current + 1, values.length))} disabled={atEnd} accessibilityRole="button" accessibilityLabel="Fill next edit cell" style={({ pressed }) => [styles.compactAction, atEnd && styles.playbackButtonDisabled, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Fill next cell</Text>
        </Pressable>
        <Pressable onPress={() => setFilled(0)} disabled={filled === 0} accessibilityRole="button" accessibilityLabel="Reset edit table" style={({ pressed }) => [styles.compactAction, filled === 0 && styles.playbackButtonDisabled, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Reset table</Text>
        </Pressable>
      </View>
      {filled > 0 ? <Text style={styles.syncText}>Cell {filled} chooses the cheapest of replace, delete, and insert.</Text> : null}
    </View>
  );
}

function NativeTreeRotation({ block }: { block: SimulationBlock }) {
  const [rotationStep, setRotationStep] = useState(0);

  return (
    <View style={styles.microBlock}>
      <Text style={styles.microTitle}>{block.title}</Text>
      <Text style={styles.mutedText}>Rotate the hierarchy and watch the local shape change without changing inorder.</Text>
      <View accessible accessibilityRole="image" accessibilityLabel="Native tree rotation surface" style={styles.rotationSurface}>
        <View style={[styles.rotationGroup, { transform: [{ perspective: 520 }, { rotateY: `${rotationStep * 8}deg` }, { rotateZ: `${rotationStep * 2}deg` }] }]}>
          <View style={[styles.treeEdge, styles.treeEdgeRootLeft]} />
          <View style={[styles.treeEdge, styles.treeEdgeRootRight]} />
          <View style={[styles.treeEdge, styles.treeEdgeRightLeaf]} />
          <View style={[styles.treeNode, styles.treeNodeRoot]}><Text style={styles.treeNodeLabel}>8</Text></View>
          <View style={[styles.treeNode, styles.treeNodeLeft]}><Text style={styles.treeNodeLabel}>4</Text></View>
          <View style={[styles.treeNode, styles.treeNodeRight]}><Text style={styles.treeNodeLabel}>12</Text></View>
          <View style={[styles.treeNode, styles.treeNodeLeaf]}><Text style={styles.treeNodeLabel}>14</Text></View>
        </View>
      </View>
      <View style={styles.actionRow}>
        <Pressable onPress={() => setRotationStep((current) => current + 1)} accessibilityRole="button" style={({ pressed }) => [styles.compactAction, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Rotate left</Text>
        </Pressable>
        <Pressable onPress={() => setRotationStep((current) => current - 1)} accessibilityRole="button" style={({ pressed }) => [styles.compactAction, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Rotate right</Text>
        </Pressable>
        <Pressable onPress={() => setRotationStep(0)} disabled={rotationStep === 0} accessibilityRole="button" accessibilityState={{ disabled: rotationStep === 0 }} style={({ pressed }) => [styles.compactAction, rotationStep === 0 && styles.playbackButtonDisabled, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Reset rotation</Text>
        </Pressable>
      </View>
      {rotationStep !== 0 ? <Text style={styles.syncText}>Inorder preserved while height changes.</Text> : null}
    </View>
  );
}

function NativeCourseQuiz(props: { block: QuizBlock; result?: CourseCheckResult; onAnswer: (quizId: string, optionId: string) => void }) {
  return <CourseCheck key={props.block.id} {...props}/>;
}

function NativeLabBlock({ block, onPractice }: { block: LabBlock; onPractice: (problemId?: string) => void }) {
  if (block.renderer.component === "coding-lab" && block.starterCode && block.testCases && block.testCases.length > 0) {
    return <NativeCodingLabBrief block={block} onPractice={onPractice} />;
  }
  return <NativeAnimatedStage block={block} />;
}

function NativeCodingLabBrief({ block, onPractice }: { block: LabBlock; onPractice: (problemId?: string) => void }) {
  const [revealedHints, setRevealedHints] = useState(0);
  const hints = block.hints ?? [];
  const testCases = block.testCases ?? [];

  return (
    <View style={styles.microBlock}>
      <Text style={styles.microTitle}>{block.title}</Text>
      <Text style={styles.mutedText}>{block.task}</Text>
      <Text style={styles.codeSnippet}>{block.starterCode}</Text>
      <Text style={styles.guideLabel}>Checklist</Text>
      {testCases.map((testCase, index) => (
        <Text key={index} style={styles.mutedText}>
          {index + 1}. {JSON.stringify(testCase.args)} → {JSON.stringify(testCase.expected)}
        </Text>
      ))}
      {hints.length ? (
        <>
          <Pressable
            onPress={() => setRevealedHints((current) => Math.min(current + 1, hints.length))}
            disabled={revealedHints >= hints.length}
            accessibilityRole="button"
            accessibilityLabel={`Reveal hint ${Math.min(revealedHints + 1, hints.length)} of ${hints.length}`}
            style={({ pressed }) => [styles.hintButton, pressed && styles.pressed, revealedHints >= hints.length && styles.hintButtonDisabled]}
          >
            <Text style={styles.hintButtonText}>Reveal hint {Math.min(revealedHints + 1, hints.length)}/{hints.length}</Text>
          </Pressable>
          {hints.slice(0, revealedHints).map((hint, index) => (
            <Text key={hint} style={styles.hintText}>Hint {index + 1}: {hint}</Text>
          ))}
        </>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel="Open coding practice for this lesson" onPress={() => onPractice(codingProblemForLab(block.id)?.id)} style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}><Text style={styles.primaryActionText}>Open coding practice</Text><Ionicons name="code-slash-outline" size={20} color={colors.white} /></Pressable>
    </View>
  );
}

function NativeCodeTraceBlock({ block }: { block: Extract<CourseBlock, { kind: "code-trace" }> }) {
  const reduced = useReducedMotion();
  const manualOnly = block.id.startsWith("technique-");
  const languageLabel = block.language === "javascript" ? "JavaScript" : block.language === "python" ? "Python" : block.language;
  const [traceStep, setTraceStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const clampedStep = Math.min(traceStep, block.tracePoints.length - 1);
  const atStart = clampedStep === 0;
  const atEnd = clampedStep === block.tracePoints.length - 1;

  useEffect(() => { setTraceStep(0); setPlaying(false); setAutoPlaying(false); }, [block.id]);

  useEffect(() => {
    if (reduced) { setAutoPlaying(false); return; }
    if (!autoPlaying) {
      return;
    }
    if (atEnd) {
      setAutoPlaying(false);
      return;
    }
    const timeout = setTimeout(() => {
      setTraceStep((current) => Math.min(current + 1, block.tracePoints.length - 1));
    }, 520);
    return () => clearTimeout(timeout);
  }, [atEnd, autoPlaying, block.tracePoints.length, clampedStep, reduced]);

  function nextTraceStep() {
    setPlaying(true);
    setAutoPlaying(false);
    setTraceStep((current) => Math.min(current + 1, block.tracePoints.length - 1));
  }

  function previousTraceStep() {
    setPlaying(true);
    setAutoPlaying(false);
    setTraceStep((current) => Math.max(current - 1, 0));
  }

  function resetTrace() {
    setPlaying(false);
    setAutoPlaying(false);
    setTraceStep(0);
  }

  function toggleTracePlayback() {
    setPlaying(true);
    setAutoPlaying((current) => {
      if (current) return false;
      if (atEnd) setTraceStep(0);
      return true;
    });
  }

  return (
    <View style={styles.microBlock}>
      <Text style={styles.microTitle}>{block.title}</Text>
      <Text selectable style={[styles.codeSnippet, manualOnly && { fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontWeight: "400" }]}>{block.code}</Text>
      {manualOnly ? <Text style={styles.mutedText}>Adapt this pattern to the exercise’s function signature and return contract.</Text> : null}
      {!manualOnly ? <View style={styles.traceList}>
        {block.tracePoints.map((point, index) => (
          <Text key={point} style={[styles.tracePoint, index === clampedStep && styles.tracePointActive]}>
            {index + 1}. {point}
          </Text>
        ))}
      </View> : null}
      <Text style={styles.syncText}>{manualOnly ? "Worked step" : "Trace state"} {clampedStep + 1}: {block.tracePoints[clampedStep]}</Text>
      <NativePlaybackControls
        manualOnly={manualOnly || reduced}
        playLabel="Play trace walkthrough"
        nextLabel={manualOnly ? `Next ${languageLabel} worked step` : "Next trace step"}
        previousLabel={manualOnly ? `Previous ${languageLabel} worked step` : "Previous trace step"}
        resetLabel="Reset trace"
        playing={playing || autoPlaying}
        autoPlaying={autoPlaying}
        atStart={atStart}
        atEnd={atEnd}
        onPlay={toggleTracePlayback}
        onNext={nextTraceStep}
        onPrevious={previousTraceStep}
        onReset={resetTrace}
      />
    </View>
  );
}

function NativeProjectBlock({ block }: { block: Extract<CourseBlock, { kind: "project" }> }) {
  const [projectStage, setProjectStage] = useState(0);
  const clampedStage = Math.min(projectStage, block.deliverables.length - 1);

  return (
    <View style={styles.microBlock}>
      <Text style={styles.microTitle}>{block.title}</Text>
      <Text style={styles.mutedText}>{block.brief}</Text>
      <View style={styles.traceList}>
        {block.deliverables.map((deliverable, index) => (
          <Text key={deliverable} style={[styles.tracePoint, index === clampedStage && styles.tracePointActive]}>
            {index + 1}. {deliverable}
          </Text>
        ))}
      </View>
      <Text style={styles.syncText}>Project stage {clampedStage + 1}: {block.deliverables[clampedStage]}</Text>
      <View style={styles.actionRow}>
        <Pressable onPress={() => setProjectStage((current) => Math.min(current + 1, block.deliverables.length - 1))} accessibilityRole="button" style={({ pressed }) => [styles.compactAction, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Advance project stage</Text>
        </Pressable>
        <Pressable onPress={() => setProjectStage(0)} accessibilityRole="button" style={({ pressed }) => [styles.compactAction, pressed && styles.pressed]}>
          <Text style={styles.answerText}>Reset project</Text>
        </Pressable>
      </View>
      <Text style={styles.mutedText}>+{block.xp} XP</Text>
    </View>
  );
}

function NativeReflectionBlock({ block }: { block: Extract<CourseBlock, { kind: "reflection" }> }) {
  return (
    <View style={styles.microBlock}>
      <Text style={styles.microTitle}>{block.title}</Text>
      <Text style={styles.mutedText}>{block.prompt}</Text>
    </View>
  );
}

type NativeStageBlock = DiagramBlock | SimulationBlock | LabBlock;

function NativeAnimatedStage({ block }: { block: NativeStageBlock }) {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;
  const model = nativeStageModelForBlock(block);
  const clampedStage = Math.min(stage, model.steps.length - 1);
  const atStart = clampedStage === 0;
  const atEnd = clampedStage === model.steps.length - 1;
  const activeScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1]
  });

  useEffect(() => {
    if (reduced) { pulse.stopAnimation(); pulse.setValue(1); return; }
    pulse.setValue(0);
    const animation = Animated.timing(pulse, {
      toValue: 1,
      duration: 260,
      useNativeDriver: true
    });
    animation.start();
    return () => animation.stop();
  }, [clampedStage, pulse, reduced]);

  useEffect(() => {
    if (reduced) { setAutoPlaying(false); return; }
    if (!autoPlaying) {
      return;
    }
    if (atEnd) {
      setAutoPlaying(false);
      return;
    }
    const timeout = setTimeout(() => {
      setStage((current) => Math.min(current + 1, model.steps.length - 1));
    }, 520);
    return () => clearTimeout(timeout);
  }, [atEnd, autoPlaying, clampedStage, model.steps.length, reduced]);

  function nextNativeStage() {
    setPlaying(true);
    setAutoPlaying(false);
    setStage((current) => Math.min(current + 1, model.steps.length - 1));
  }

  function previousNativeStage() {
    setPlaying(true);
    setAutoPlaying(false);
    setStage((current) => Math.max(current - 1, 0));
  }

  function resetNativeStage() {
    setPlaying(false);
    setAutoPlaying(false);
    setStage(0);
  }

  function toggleNativeStagePlayback() {
    setPlaying(true);
    setAutoPlaying((current) => {
      if (current) return false;
      if (atEnd) setStage(0);
      return true;
    });
  }

  return (
    <View style={styles.microBlock}>
      <Text style={styles.microTitle}>{block.title}</Text>
      <Text style={styles.mutedText}>{model.prompt}</Text>
      <View accessible accessibilityRole="image" accessibilityLabel={`Native animated stage ${block.title}`} accessibilityValue={{ text: `Stage ${clampedStage + 1} of ${model.steps.length}. ${model.steps.join(", ")}` }} style={styles.nativeStageSurface}>
        <View style={styles.nativeStageRail} />
        <View style={styles.nativeStageRow}>
          {model.steps.map((label, index) => {
            const active = index <= clampedStage;
            const NodeView = active ? Animated.View : View;
            return (
              <NodeView key={`${label}-${index}`} style={[styles.nativeStageNode, active && styles.nativeStageNodeActive, active && { transform: [{ scale: activeScale }] }]}>
                <Text style={[styles.nativeStageNodeText, active && styles.nativeStageNodeTextActive]}>{shortStageLabel(label)}</Text>
              </NodeView>
            );
          })}
        </View>
        <Text style={styles.visualCaption}>Stage {clampedStage + 1} of {model.steps.length}</Text>
      </View>
      <Text style={styles.syncText}>{model.feedback[clampedStage]}</Text>
      <NativePlaybackControls manualOnly={reduced}
        playLabel="Play example"
        nextLabel="Next step"
        previousLabel="Previous step"
        resetLabel="Reset example"
        playing={playing || autoPlaying}
        autoPlaying={autoPlaying}
        atStart={atStart}
        atEnd={atEnd}
        onPlay={toggleNativeStagePlayback}
        onNext={nextNativeStage}
        onPrevious={previousNativeStage}
        onReset={resetNativeStage}
      />
      <Text style={styles.actionStatus}>{model.invariant}</Text>
    </View>
  );
}

function NativePlaybackControls({
  manualOnly = false,
  playLabel,
  nextLabel,
  previousLabel,
  resetLabel,
  playing,
  autoPlaying,
  atStart,
  atEnd,
  onPlay,
  onNext,
  onPrevious,
  onReset
}: {
  manualOnly?: boolean;
  playLabel: string;
  nextLabel: string;
  previousLabel: string;
  resetLabel: string;
  playing: boolean;
  autoPlaying: boolean;
  atStart: boolean;
  atEnd: boolean;
  onPlay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onReset: () => void;
}) {
  return (
    <View style={styles.playbackGrid}>
      {!manualOnly ? <PlaybackButton label={playLabel} icon={autoPlaying ? "pause-circle" : "play-circle-outline"} active={playing} onPress={onPlay} /> : null}
      <PlaybackButton label={nextLabel} icon="play-skip-forward-outline" disabled={atEnd} onPress={onNext} />
      <PlaybackButton label={previousLabel} icon="play-skip-back-outline" disabled={atStart} onPress={onPrevious} />
      <PlaybackButton label={resetLabel} icon="refresh-outline" onPress={onReset} />
    </View>
  );
}

function PlaybackButton({ label, icon, active = false, disabled = false, onPress }: { label: string; icon: keyof typeof Ionicons.glyphMap; active?: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable disabled={disabled} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active, disabled }} style={({ pressed }) => [styles.playbackButton, active && styles.playbackButtonActive, disabled && styles.playbackButtonDisabled, pressed && !disabled && styles.pressed]}>
      <Ionicons name={icon} size={17} color={active ? colors.white : colors.ink} />
      <Text style={[styles.playbackButtonText, active && styles.playbackButtonTextActive]}>{label}</Text>
    </Pressable>
  );
}

function nativeStageModelForBlock(block: NativeStageBlock) {
  const component = block.renderer.component;
  const visualSteps = nativeStepsForComponent(component, block);
  const dataFeedback = "data" in block && Array.isArray(block.data.feedback)
    ? block.data.feedback.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];
  const dataInvariant = "data" in block && typeof block.data.invariant === "string" && block.data.invariant.trim().length > 0
    ? block.data.invariant
    : undefined;

  return {
    kicker: `${block.renderer.family} ${block.kind}`,
    prompt: "prompt" in block ? block.prompt : "task" in block ? block.task : block.successCriteria,
    steps: visualSteps,
    feedback: dataFeedback.length >= visualSteps.length ? dataFeedback : nativeFeedbackForComponent(component, visualSteps),
    invariant: "successCriteria" in block ? block.successCriteria : dataInvariant ?? block.renderer.fallback
  };
}

function nativeStepsForComponent(component: string, block: NativeStageBlock) {
  if (block.kind === "diagram" && Array.isArray(block.data.nodes)) {
    return block.data.nodes.filter((node): node is string => typeof node === "string").slice(0, 4);
  }
  if (component.includes("linked-list")) return ["save", "new", "rewire", "reachable"];
  if (component.includes("hash") || component.includes("bucket")) return ["insert", "pressure", "resize", "balanced"];
  if (component.includes("frontier")) return ["start", "frontier", "visit", "seen"];
  if (component.includes("dp-grid")) return ["base", "row", "wave", "answer"];
  if (component.includes("sorting")) return ["compare", "swap", "sorted", "verify"];
  if (component.includes("tree")) return ["before", "promote", "reattach", "ordered"];
  if (component.includes("binary-search") || component.includes("sliding-window")) return ["window", "compare", "discard", "target"];
  return ["input", "operation", "state", "output"];
}

function nativeFeedbackForComponent(component: string, steps: string[]) {
  if (component.includes("hash")) {
    return [
      "Insert a key and predict which bucket receives it.",
      "Collision pressure appears when keys crowd one bucket.",
      "Resize spreads the same keys across more buckets.",
      "Lookup stays reliable because the bucket contract survives."
    ];
  }
  if (component.includes("frontier")) {
    return ["Start from one node.", "Frontier discipline controls order.", "Visit neighbors without guessing.", "Mark seen nodes once."];
  }
  if (component.includes("linked-list")) {
    return ["Keep current reachable.", "Create the new node safely.", "Rewire next pointers in order.", "Every node remains reachable from head."];
  }
  if (component.includes("dp-grid")) {
    return ["Base cases are known.", "Early rows unlock later cells.", "The fill wave only touches ready cells.", "The answer reuses solved neighbors."];
  }
  if (component.includes("tree")) {
    return ["Read the before shape.", "Promote one child.", "Reattach the middle subtree.", "Sorted order is preserved."];
  }
  if (component.includes("binary-search") || component.includes("sliding-window")) {
    return ["Start with the full window.", "Compare the boundary or middle.", "Discard only impossible values.", "The target remains inside the window."];
  }
  return steps.map((label, index) => {
    if (index === 1) return "The operation changes the state while the invariant stays visible.";
    return `Stage ${index + 1}: ${label}. Predict the next state before advancing.`;
  });
}

function shortStageLabel(label: string) {
  return label;
}

function IconButton({ name, label, active = false, onPress }: { name: keyof typeof Ionicons.glyphMap; label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable accessibilityLabel={label} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={({ pressed }) => [styles.iconButton, active && styles.iconButtonActive, pressed && styles.pressed]}>
      <Ionicons name={name} size={22} color={active ? colors.white : colors.ink} />
    </Pressable>
  );
}

function BottomTabs({ largeText, selected, onSelect }: { largeText: boolean; selected: TabLabel; onSelect: (tab: TabLabel) => void }) {
  const { width } = useWindowDimensions();
  const expanded = width >= 768;
  const tabs: Array<{ label: TabLabel; icon: keyof typeof Ionicons.glyphMap }> = [
    { label: "Bench", icon: "construct" },
    { label: "Shelf", icon: "albums" },
    { label: "Explore", icon: "compass" }
  ];
  const current = tabs.some((tab) => tab.label === selected) ? selected : "Explore";

  return (
    <View style={[styles.tabs, expanded && styles.tabsExpanded, largeText && !expanded && styles.tabsLarge]}>
      {tabs.map((tab) => {
        const active = current === tab.label;
        return (
          <Pressable key={tab.label} onPress={() => onSelect(tab.label)} accessibilityLabel={`${tab.label} tab`} accessibilityRole="tab" accessibilityState={{ selected: active }} style={[styles.tabButton, expanded && styles.tabButtonExpanded, largeText && !expanded && styles.tabButtonLarge, active && styles.tabActive]}>
            <Ionicons name={tab.icon} size={20} color={active ? (colors.teal) : colors.muted} />
            <Text allowFontScaling={false} style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styleCache = new Map<string, ReturnType<typeof createStyles>>();

function getStyles(theme: ThemeColors, fontScale: number, displayFont?: string, lessonSurface = false) {
  const key = `${theme === darkColors ? "dark" : "light"}:${fontScale}:${displayFont ?? "system"}:${lessonSurface}`;
  const cached = styleCache.get(key);
  if (cached) {
    return cached;
  }

  const nextStyles = createStyles(theme, fontScale, displayFont, lessonSurface);
  styleCache.set(key, nextStyles);
  return nextStyles;
}

function createStyles(colors: ThemeColors, fontScale = 1, displayFont?: string, lessonSurface = false) {
  const isDark = colors === darkColors;
  const learning = isDark ? learningDark : learningLight;
  if (lessonSurface) colors = { ...colors, paper: learning.canvas, surface: learning.surface, ink: learning.ink, muted: learning.muted, line: learning.divider, teal: learning.action, tealDeep: learning.action, white: learning.onAction, tealSoft: learning.selection };
  const largeText = fontScale >= 1.3;

  const base = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.paper
  },
  scrollView: {
    flex: 1
  },
  content: {
    gap: 16,
    padding: 20,
    paddingBottom: largeText ? 220 : 118
  },
  contentExpanded: {
    paddingLeft: 116,
    paddingRight: 32
  },
  browseScreen: {
    gap: 14
  },
  screenIntro: {
    gap: 7,
    paddingHorizontal: 2
  },
  screenTitle: {
    color: colors.ink,
    fontSize: 36,
    fontWeight: "800",
    lineHeight: 36,
    fontFamily: headingFont
  },
  screenSubtitle: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
    maxWidth: 340
  },
  searchInput: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 16,
    minHeight: 54,
    paddingHorizontal: 16
  },
  courseCatalogCard: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
    borderRadius: 28,
    borderWidth: 1,
    gap: 16,
    overflow: "hidden",
    padding: 20,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 0
  },
  courseCardTopline: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  courseCardArtwork: {
    backgroundColor: "#232A5C",
    borderColor: "#3A4380",
    borderRadius: 22,
    borderWidth: 1,
    height: 142,
    overflow: "hidden",
    position: "relative"
  },
  courseArtworkRail: {
    backgroundColor: colors.teal,
    height: 2,
    left: 22,
    position: "absolute",
    right: 20,
    top: 70,
    transform: [{ rotate: "-15deg" }]
  },
  courseArtworkNode: {
    alignItems: "center",
    backgroundColor: colors.ember,
    borderColor: colors.ink,
    borderRadius: 99,
    borderWidth: 3,
    height: 48,
    justifyContent: "center",
    left: 40,
    position: "absolute",
    top: 45,
    width: 48
  },
  courseArtworkNodeTwo: {
    backgroundColor: colors.teal,
    left: 142,
    top: 20
  },
  courseArtworkNodeThree: {
    backgroundColor: colors.sun,
    left: 224,
    top: 77
  },
  courseArtworkNodeText: {
    color: colors.ink,
    fontFamily: headingFont,
    fontSize: 21,
    fontWeight: "800"
  },
  courseArtworkCaption: {
    bottom: 13,
    color: colors.paper,
    fontSize: 10,
    fontWeight: "900",
    left: 18,
    letterSpacing: 1.5,
    position: "absolute"
  },
  courseCardPrompt: {
    color: colors.paper,
    fontSize: 15,
    lineHeight: 22
  },
  courseCardKicker: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  courseCardLevel: {
    backgroundColor: colors.teal,
    borderColor: colors.teal,
    borderRadius: 999,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 12,
    fontWeight: "800",
    paddingHorizontal: 10,
    paddingVertical: 6,
    textTransform: "capitalize"
  },
  courseCatalogTitle: {
    color: colors.white,
    fontFamily: headingFont,
    fontSize: 30,
    fontWeight: "800",
    lineHeight: 31
  },
  courseCardMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  courseCardMetaText: {
    color: colors.paper,
    fontSize: 13,
    fontWeight: "800"
  },
  courseCardAction: {
    alignItems: "center",
    borderColor: "#3A4380",
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 14
  },
  courseCardActionText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: "900"
  },
  emptyState: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    gap: 6,
    padding: 24
  },
  backButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 7,
    minHeight: 44,
    paddingHorizontal: 2
  },
  backButtonText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "800"
  },
  courseOverviewHero: {
    backgroundColor: colors.violet,
    borderColor: colors.violetDeep,
    borderRadius: 28,
    borderWidth: 1,
    gap: 14,
    overflow: "hidden",
    padding: 20,
    shadowColor: colors.violetDeep,
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.22,
    shadowRadius: 0
  },
  courseOverviewTitle: {
    color: colors.white,
    fontSize: 31,
    fontWeight: "800",
    lineHeight: 35,
    fontFamily: headingFont
  },
  overviewOrb: {
    backgroundColor: colors.violet,
    borderRadius: 99,
    height: 110,
    opacity: 0.55,
    position: "absolute",
    right: -30,
    top: -25,
    width: 110
  },
  overviewPrompt: {
    color: colors.violetSoft,
    fontSize: 15,
    lineHeight: 22
  },
  courseProgressSummary: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
    padding: 12
  },
  outlineHeader: {
    alignItems: "flex-end",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 4
  },
  unitOutlineCard: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
    padding: 12
  },
  unitOutlineHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    paddingBottom: 4
  },
  unitNumber: {
    alignItems: "center",
    backgroundColor: colors.violetDeep,
    borderRadius: 12,
    height: 42,
    justifyContent: "center",
    width: 42
  },
  unitNumberText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "900"
  },
  unitOutlineCopy: {
    flex: 1,
    gap: 3
  },
  unitOutlineTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "900"
  },
  outlineLesson: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    minHeight: 62,
    paddingHorizontal: 10,
    paddingVertical: 8
  },
  outlineLessonComplete: {
    backgroundColor: colors.tealSoft,
    borderColor: colors.teal
  },
  lessonStatusDot: {
    alignItems: "center",
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 999,
    borderWidth: 1,
    height: 30,
    justifyContent: "center",
    width: 30
  },
  lessonStatusDotComplete: {
    backgroundColor: colors.teal,
    borderColor: colors.teal
  },
  lessonStatusNumber: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800"
  },
  outlineLessonCopy: {
    flex: 1,
    gap: 3
  },
  outlineLessonTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800"
  },
  lessonPlayer: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 28,
    borderWidth: 1,
    gap: 14,
    padding: 16
  },
  lessonPlayerHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between"
  },
  lessonPlayerHeaderCopy: {
    flex: 1,
    gap: 6
  },
  lessonPlayerTitle: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 32,
    fontFamily: headingFont
  },
  lessonNumber: {
    color: colors.violet,
    fontSize: 15,
    fontWeight: "900"
  },
  materialProgressHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  materialControls: {
    flexDirection: "row",
    gap: 8
  },
  secondaryAction: {
    alignItems: "center",
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 6,
    justifyContent: "center",
    minHeight: 50,
    paddingHorizontal: 10
  },
  secondaryActionText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "800"
  },
  deepDiveAction: {
    alignItems: "center",
    backgroundColor: colors.violetSoft,
    borderColor: colors.violetSoft,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    minHeight: 64,
    padding: 12
  },
  deepDiveCopy: {
    flex: 1,
    gap: 3
  },
  deepDiveTitle: {
    color: colors.violet,
    fontSize: 15,
    fontWeight: "900"
  },
  deepDiveText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17
  },
  homeHeroCard: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
    borderRadius: 30,
    minHeight: largeText ? 420 : 360,
    overflow: "hidden",
    padding: 20,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 0
  },
  heroAtmosphere: {
    height: 190,
    position: "absolute",
    right: -30,
    top: -16,
    width: 220
  },
  heroOrbitLarge: {
    borderColor: colors.teal,
    borderRadius: 999,
    borderWidth: 2,
    height: 188,
    opacity: 0.48,
    position: "absolute",
    right: 0,
    top: 0,
    transform: [{ rotate: "23deg" }],
    width: 188
  },
  heroOrbitSmall: {
    backgroundColor: colors.ember,
    borderRadius: 999,
    height: 62,
    opacity: 0.92,
    position: "absolute",
    right: 54,
    top: 24,
    width: 62
  },
  heroSpark: {
    backgroundColor: colors.sun,
    borderRadius: 999,
    height: 11,
    position: "absolute",
    right: 30,
    top: 108,
    width: 11
  },
  heroTopline: {
    alignItems: largeText ? "flex-start" : "center",
    flexDirection: largeText ? "column" : "row",
    gap: largeText ? 8 : undefined,
    justifyContent: "space-between"
  },
  heroEyebrow: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.2
  },
  heroIndex: {
    color: colors.paperDeep,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1
  },
  heroCardTitle: {
    color: colors.white,
    fontFamily: headingFont,
    fontSize: 30,
    fontWeight: "800",
    lineHeight: 33,
    maxWidth: 285
  },
  heroPrompt: {
    color: colors.paperDeep,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 300
  },
  heroAction: {
    backgroundColor: colors.teal,
    borderColor: colors.teal,
    marginTop: 2
  },
  nextLessonRow: {
    alignItems: largeText ? "flex-start" : "center",
    flexDirection: largeText ? "column" : "row",
    gap: 8,
    justifyContent: "space-between"
  },
  nextLessonSummary: {
    color: colors.paperDeep,
    fontSize: 13,
    lineHeight: 19
  },
  nextLessonCard: {
    backgroundColor: "#232A5C",
    borderColor: "#3A4380",
    borderRadius: 17,
    borderWidth: 1,
    gap: 5,
    padding: 13
  },
  nextLessonLabel: {
    color: colors.violet,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  nextLessonTitle: {
    color: colors.white,
    fontSize: 19,
    fontWeight: "900"
  },
  homeActionGrid: {
    flexDirection: largeText ? "column" : "row",
    gap: 10
  },
  homeAction: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 22,
    borderWidth: 1,
    flex: 1,
    gap: 6,
    minHeight: 120,
    padding: 13
  },
  homeActionTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "900"
  },
  gameSurface: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 26,
    borderWidth: 1,
    gap: 14,
    padding: 16,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10
  },
  gameSurfaceHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between"
  },
  gameSurfaceHeaderCopy: {
    flex: 1,
    gap: 5
  },
  header: {
    gap: largeText ? 12 : 22,
    paddingBottom: 4,
    paddingHorizontal: 2,
    paddingTop: 3
  },
  headerTopline: {
    alignItems: largeText ? "flex-start" : "center",
    flexDirection: largeText ? "column" : "row",
    gap: largeText ? 14 : undefined,
    justifyContent: "space-between"
  },
  brandLockup: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8
  },
  brandMark: {
    height: 24,
    position: "relative",
    width: 24
  },
  brandMarkDot: {
    backgroundColor: colors.teal,
    borderRadius: 99,
    height: 13,
    left: 0,
    position: "absolute",
    top: 5,
    width: 13
  },
  brandMarkBar: {
    backgroundColor: colors.ember,
    borderRadius: 99,
    height: 7,
    position: "absolute",
    right: 0,
    top: 9,
    transform: [{ rotate: "-35deg" }],
    width: 16
  },
  headerFooter: {
    alignItems: largeText ? "flex-start" : "flex-end",
    flexDirection: largeText ? "column" : "row",
    gap: largeText ? 14 : undefined,
    justifyContent: "space-between"
  },
  headerSignal: {
    height: 54,
    marginBottom: 6,
    position: "relative",
    width: 88,
    display: largeText ? "none" : "flex"
  },
  signalLine: {
    backgroundColor: colors.ink,
    bottom: 12,
    height: 2,
    left: 4,
    position: "absolute",
    transform: [{ rotate: "-26deg" }],
    width: 74
  },
  signalDot: {
    backgroundColor: colors.ember,
    borderColor: colors.paper,
    borderRadius: 99,
    borderWidth: 3,
    bottom: 28,
    height: 18,
    position: "absolute",
    right: 6,
    width: 18
  },
  signalDotSmall: {
    backgroundColor: colors.teal,
    bottom: 3,
    height: 11,
    right: 50,
    width: 11
  },
  headerCopy: {
    alignSelf: largeText ? "stretch" : undefined,
    flex: largeText ? 0 : 1,
    minWidth: 0
  },
  eyebrow: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  eyebrowEmber: {
    color: colors.ember,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  eyebrowViolet: {
    color: colors.violet,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  title: {
    color: colors.ink,
    fontFamily: headingFont,
    fontSize: 40,
    fontWeight: "800",
    letterSpacing: 0,
    lineHeight: largeText ? 52 : 40,
    marginTop: 0
  },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: largeText ? 30 : 23,
    marginTop: 10,
    maxWidth: largeText ? undefined : 280
  },
  streakPill: {
    alignItems: "center",
    backgroundColor: colors.ink,
    borderColor: colors.ink,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    gap: 5,
    minHeight: 44,
    alignSelf: largeText ? "flex-start" : undefined,
    paddingHorizontal: 12
  },
  streakText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "800"
  },
  goalPanel: {
    backgroundColor: colors.teal,
    borderColor: colors.tealDeep,
    borderRadius: 24,
    borderWidth: 1,
    gap: 10,
    padding: 16,
    shadowColor: colors.tealDeep,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 0
  },
  goalTopline: {
    alignItems: "flex-start",
    flexDirection: largeText ? "column" : "row",
    gap: largeText ? 8 : undefined,
    justifyContent: "space-between"
  },
  goalKicker: {
    color: colors.ink,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.2
  },
  goalTitle: {
    color: colors.ink,
    fontFamily: headingFont,
    fontSize: 20,
    fontWeight: "800",
    marginTop: 4
  },
  goalCount: {
    color: colors.ink,
    fontFamily: headingFont,
    fontSize: 30,
    fontWeight: "800"
  },
  goalCountSlash: {
    color: colors.tealDeep,
    fontSize: 18
  },
  goalProgressRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10
  },
  goalProgressLabel: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "900"
  },
  goalProgressTrack: {
    backgroundColor: colors.sun,
    flex: 1
  },
  goalProgressFill: {
    backgroundColor: colors.ink
  },
  goalBottomline: {
    alignItems: "center",
    flexDirection: largeText ? "column" : "row",
    gap: largeText ? 6 : undefined,
    justifyContent: "space-between"
  },
  goalNext: {
    color: colors.tealDeep,
    flex: 1,
    fontSize: 12,
    fontWeight: "800"
  },
  goalSyncText: {
    color: colors.tealDeep,
    fontSize: 12,
    fontWeight: "800"
  },
  onboardingCard: {
    backgroundColor: colors.ink,
    borderColor: colors.teal,
    borderRadius: 28,
    padding: 20,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.18,
    shadowRadius: 0
  },
  onboardingTopline: {
    alignItems: "center",
    flexDirection: largeText ? "column" : "row",
    gap: largeText ? 8 : undefined,
    justifyContent: "space-between"
  },
  onboardingStep: {
    color: colors.paperDeep,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1
  },
  onboardingTitle: {
    color: colors.white,
    fontFamily: headingFont,
    fontSize: 30,
    fontWeight: "800",
    lineHeight: 33
  },
  onboardingPrompt: {
    color: colors.paperDeep,
    fontSize: 15,
    lineHeight: 22
  },
  onboardingScrollHint: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: "800"
  },
  objectiveHeading: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "900",
    marginBottom: 2
  },
  textInput: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800",
    minHeight: 50,
    paddingHorizontal: 14
  },
  objectiveList: {
    gap: 8
  },
  objectiveButton: {
    backgroundColor: colors.ink,
    borderColor: "#3A4380",
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
    minHeight: 68,
    justifyContent: "center",
    padding: 12
  },
  objectiveButtonActive: {
    backgroundColor: colors.violet,
    borderColor: colors.violet
  },
  objectiveTitle: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "800"
  },
  objectiveTitleActive: {
    color: colors.white
  },
  objectiveDescription: {
    color: colors.paperDeep,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18
  },
  objectiveDescriptionActive: {
    color: colors.white
  },
  objectiveChipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  objectiveChip: {
    backgroundColor: colors.white,
    borderColor: colors.ink,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7
  },
  objectiveChipText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "800"
  },
  rowBetween: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  panelTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800"
  },
  mutedText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600"
  },
  progressTrack: {
    backgroundColor: colors.line,
    borderRadius: 999,
    height: 10,
    overflow: "hidden"
  },
  progressFill: {
    backgroundColor: colors.teal,
    borderRadius: 999,
    height: "100%"
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 22,
    borderWidth: 1,
    gap: 12,
    padding: 16,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10
  },
  emberCard: {
    borderColor: colors.ember
  },
  violetCard: {
    borderColor: colors.violetSoft
  },
  tealCard: {
    borderColor: colors.teal
  },
  iconRow: {
    flexDirection: "row",
    gap: 8
  },
  feedQueue: {
    gap: 8
  },
  feedQueueButton: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 14
  },
  feedQueueButtonActive: {
    backgroundColor: colors.emberSoft,
    borderColor: colors.ember
  },
  feedQueueText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "800"
  },
  feedQueueTextActive: {
    color: colors.ember
  },
  iconButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 999,
    borderWidth: 1,
    height: 46,
    justifyContent: "center",
    width: 46
  },
  iconButtonActive: {
    backgroundColor: colors.teal
  },
  cardTitle: {
    color: colors.ink,
    fontFamily: headingFont,
    fontSize: 27,
    fontWeight: "800",
    lineHeight: 31
  },
  visual: {
    alignItems: "center",
    backgroundColor: colors.paperDeep,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    minHeight: 220,
    justifyContent: "center",
    overflow: "hidden",
    padding: 16
  },
  binaryRow: {
    flexDirection: "row",
    gap: 7
  },
  numberCell: {
    alignItems: "center",
    backgroundColor: colors.tealSoft,
    borderColor: colors.line,
    borderRadius: 10,
    borderWidth: 1,
    height: 40,
    justifyContent: "center",
    width: 38
  },
  numberCellActive: {
    backgroundColor: colors.ember
  },
  numberText: {
    color: colors.ink,
    fontWeight: "800"
  },
  splitLine: {
    backgroundColor: colors.ember,
    borderRadius: 99,
    height: 110,
    marginTop: -74,
    opacity: 0.78,
    width: 5
  },
  visualCaption: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 12
  },
  audioRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10
  },
  audioTrack: {
    backgroundColor: colors.line,
    borderRadius: 999,
    flex: 1,
    height: 10,
    overflow: "hidden"
  },
  audioFill: {
    backgroundColor: colors.ember,
    borderRadius: 999,
    height: "100%",
    width: "72%"
  },
  prompt: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22
  },
  syncText: {
    color: colors.teal,
    fontSize: 13,
    fontWeight: "800"
  },
  actionStatus: {
    color: colors.ember,
    fontSize: 13,
    fontWeight: "800"
  },
  successStatus: {
    color: colors.teal
  },
  quizBox: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
    padding: 12
  },
  quizLabel: {
    alignSelf: "flex-start",
    borderColor: colors.ember,
    borderRadius: 999,
    borderWidth: 1,
    color: colors.ember,
    fontSize: 13,
    fontWeight: "800",
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  quizQuestion: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: "800"
  },
  answerButton: {
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 14
  },
  answerButtonSelected: {
    backgroundColor: colors.emberSoft,
    borderColor: colors.ember
  },
  answerText: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800"
  },
  primaryAction: {
    alignItems: "center",
    backgroundColor: colors.teal,
    borderColor: colors.tealDeep,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    minHeight: 52,
    paddingHorizontal: 16,
    shadowColor: colors.tealDeep,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 0
  },
  primaryActionText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: "800"
  },
  disabledAction: {
    opacity: 0.5
  },
  feedback: {
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    color: colors.muted,
    fontSize: 14,
    fontWeight: "800",
    lineHeight: 20,
    padding: 12
  },
  feedbackCorrect: {
    backgroundColor: colors.violetSoft,
    borderColor: colors.violet,
    color: colors.violet
  },
  moduleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12
  },
  moduleDot: {
    alignItems: "center",
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 999,
    borderWidth: 1,
    height: 42,
    justifyContent: "center",
    width: 42
  },
  moduleDone: {
    backgroundColor: colors.violet
  },
  innerDot: {
    backgroundColor: colors.line,
    borderRadius: 999,
    height: 12,
    width: 12
  },
  modulePanel: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    padding: 12
  },
  moduleCurrent: {
    backgroundColor: colors.violetSoft,
    borderColor: colors.violet
  },
  moduleTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800"
  },
  questRow: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12
  },
  savedLessonButton: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    gap: 4,
    minHeight: 68,
    justifyContent: "center",
    padding: 12
  },
  savedLessonTopic: {
    color: colors.teal,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  barsBox: {
    alignItems: "flex-end",
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    height: 230,
    justifyContent: "center",
    padding: 14
  },
  dpBoard: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    padding: 12
  },
  dpCell: {
    backgroundColor: "#232A5C",
    borderColor: "#3A4380",
    borderRadius: 14,
    borderWidth: 1,
    gap: 2,
    minHeight: 78,
    justifyContent: "center",
    paddingHorizontal: 5,
    width: "22%"
  },
  dpCellSolved: {
    backgroundColor: colors.teal,
    borderColor: colors.teal
  },
  dpCellNext: {
    borderColor: colors.sun,
    borderWidth: 2
  },
  dpCellOverlapping: {
    backgroundColor: colors.ember,
    borderColor: colors.emberDeep
  },
  treeWrapRow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    justifyContent: "center"
  },
  gameOption: {
    backgroundColor: colors.white,
    borderColor: colors.ink,
    borderRadius: 14,
    borderWidth: 1,
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  gameOptionText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center"
  },
  hintButton: {
    backgroundColor: colors.violet,
    borderRadius: 999,
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignSelf: "flex-start"
  },
  hintButtonDisabled: {
    opacity: 0.45
  },
  hintButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "900"
  },
  hintText: {
    color: colors.violet,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 19
  },
  dpCellLabel: {
    color: colors.paperDeep,
    fontSize: 10,
    fontWeight: "900",
    textAlign: "center"
  },
  dpCellLabelSolved: {
    color: colors.ink
  },
  dpCellValue: {
    color: colors.white,
    fontFamily: headingFont,
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center"
  },
  dpCellValueSolved: {
    color: colors.ink
  },
  dpCellDependency: {
    color: colors.paperDeep,
    fontSize: 8,
    fontWeight: "800",
    textAlign: "center"
  },
  dpCellDependencySolved: {
    color: colors.tealDeep
  },
  gameScoreRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  frontierPath: {
    alignItems: "center",
    backgroundColor: colors.paperDeep,
    borderColor: colors.line,
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    minHeight: 150,
    padding: 10
  },
  frontierStart: {
    alignItems: "center",
    backgroundColor: colors.ink,
    borderRadius: 999,
    height: 46,
    justifyContent: "center",
    width: 46
  },
  frontierStartLabel: {
    color: colors.teal,
    fontSize: 15,
    fontWeight: "900"
  },
  frontierDistanceStart: {
    color: colors.white,
    fontSize: 10,
    fontWeight: "900"
  },
  frontierDistance: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "900"
  },
  frontierLine: {
    backgroundColor: colors.ink,
    flex: 1,
    height: 2,
    opacity: 0.45
  },
  frontierNode: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.ink,
    borderRadius: 16,
    borderWidth: 1,
    gap: 1,
    justifyContent: "center",
    minHeight: 88,
    paddingHorizontal: 3,
    width: 54
  },
  frontierNodeSettled: {
    backgroundColor: colors.ember,
    borderColor: colors.emberDeep
  },
  frontierNodeLabel: {
    color: colors.ink,
    fontFamily: headingFont,
    fontSize: 20,
    fontWeight: "800"
  },
  frontierNodeLabelSettled: {
    color: colors.white
  },
  frontierDistanceSettled: {
    color: colors.white
  },
  frontierNote: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: "800"
  },
  frontierNoteSettled: {
    color: colors.paper
  },
  bar: {
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    minHeight: 48,
    width: 44
  },
  treePracticeBox: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 20,
    borderWidth: 1,
    gap: 16,
    minHeight: 230,
    justifyContent: "center",
    padding: 16
  },
  treeRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center"
  },
  treeRowWide: {
    justifyContent: "space-around"
  },
  treeRowRight: {
    gap: 34,
    justifyContent: "flex-end",
    paddingRight: 24
  },
  treeNodeButton: {
    alignItems: "center",
    backgroundColor: colors.paper,
    borderColor: colors.ink,
    borderRadius: 999,
    borderWidth: 2,
    height: 54,
    justifyContent: "center",
    width: 54
  },
  treeNodeButtonSelected: {
    backgroundColor: colors.violet
  },
  treeNodeText: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800"
  },
  treeNodeTextSelected: {
    color: colors.white
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  metricPill: {
    backgroundColor: colors.white,
    borderColor: colors.teal,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  metricText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "800"
  },
  rendererRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  rendererChip: {
    backgroundColor: colors.paperDeep,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  rendererText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "800"
  },
  courseProgressPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    gap: 8,
    padding: 12
  },
  lessonSelector: {
    gap: 8
  },
  lessonButton: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 14
  },
  lessonButtonActive: {
    backgroundColor: colors.teal,
    borderColor: colors.tealDeep
  },
  lessonButtonText: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800"
  },
  lessonButtonTextActive: {
    color: colors.white
  },
  nativeLessonPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 22,
    borderWidth: 1,
    gap: 12,
    padding: 14
  },
  outcomeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  outcomePill: {
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  outcomeText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800"
  },
  lessonGuidePanel: {
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
    padding: 12
  },
  lessonGuideHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between"
  },
  guideGrid: {
    gap: 8
  },
  guideCell: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
    padding: 10
  },
  guideLabel: {
    color: colors.teal,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  guideText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19
  },
  explainBackText: {
    backgroundColor: colors.violetSoft,
    borderColor: colors.violet,
    borderRadius: 14,
    borderWidth: 1,
    color: colors.violet,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 19,
    padding: 10
  },
  microBlock: {
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
    padding: 12
  },
  microKind: {
    color: colors.violet,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  microTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "800"
  },
  codeSnippet: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 20,
    padding: 10
  },
  traceList: {
    gap: 6
  },
  tracePoint: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.muted,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 18,
    padding: 9
  },
  tracePointActive: {
    backgroundColor: colors.violetSoft,
    borderColor: colors.violet,
    color: colors.violet
  },
  nativeStageSurface: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    minHeight: 148,
    justifyContent: "center",
    overflow: "hidden",
    padding: 12
  },
  nativeStageRail: {
    backgroundColor: colors.line,
    borderRadius: 999,
    height: 5,
    left: 26,
    position: "absolute",
    right: 26,
    top: 65
  },
  nativeStageRow: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center"
  },
  nativeStageNode: {
    alignItems: "center",
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 999,
    borderWidth: 1,
    height: 54,
    justifyContent: "center",
    width: 64
  },
  nativeStageNodeActive: {
    backgroundColor: colors.teal
  },
  nativeStageNodeText: {
    color: colors.ink,
    fontSize: 11,
    fontWeight: "800",
    paddingHorizontal: 2,
    textAlign: "center"
  },
  nativeStageNodeTextActive: {
    color: colors.white
  },
  stageCountPill: {
    alignSelf: "flex-start",
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 999,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 13,
    fontWeight: "800",
    paddingHorizontal: 12,
    paddingVertical: 7
  },
  stageChipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  stageChip: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 8
  },
  stageChipActive: {
    backgroundColor: colors.ember,
    borderColor: colors.emberDeep
  },
  stageChipText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "800"
  },
  stageChipTextActive: {
    color: colors.white
  },
  playbackGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  playbackButton: {
    alignItems: "center",
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    minHeight: 48,
    minWidth: "47%",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 10
  },
  playbackButtonActive: {
    backgroundColor: colors.ember
  },
  playbackButtonDisabled: {
    opacity: 0.42
  },
  playbackButtonText: {
    color: colors.ink,
    flexShrink: 1,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center"
  },
  playbackButtonTextActive: {
    color: colors.white
  },
  nativeBinaryWindow: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
    minHeight: 132,
    justifyContent: "center",
    padding: 12
  },
  numberCellFound: {
    backgroundColor: colors.teal
  },
  nativeGrid: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    padding: 12
  },
  gridCell: {
    alignItems: "center",
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderRadius: 10,
    borderWidth: 1,
    height: 34,
    justifyContent: "center",
    width: 44
  },
  gridCellFilled: {
    backgroundColor: colors.teal
  },
  gridCellText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "800"
  },
  gridCellTextFilled: {
    color: colors.white
  },
  rotationSurface: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    height: 200,
    justifyContent: "center",
    overflow: "hidden"
  },
  rotationGroup: {
    height: 150,
    position: "relative",
    width: 210
  },
  treeEdge: {
    backgroundColor: colors.line,
    height: 2,
    position: "absolute",
    transformOrigin: "left center",
    width: 72
  },
  treeEdgeRootLeft: {
    left: 70,
    top: 43,
    transform: [{ rotate: "126deg" }]
  },
  treeEdgeRootRight: {
    left: 108,
    top: 43,
    transform: [{ rotate: "54deg" }]
  },
  treeEdgeRightLeaf: {
    left: 150,
    top: 102,
    transform: [{ rotate: "110deg" }],
    width: 46
  },
  treeNode: {
    backgroundColor: colors.violet,
    borderColor: colors.violetDeep,
    borderRadius: 999,
    borderWidth: 1,
    height: 42,
    position: "absolute",
    width: 42
  },
  treeNodeRoot: {
    left: 84,
    top: 6
  },
  treeNodeLeft: {
    backgroundColor: colors.ember,
    left: 32,
    top: 72
  },
  treeNodeRight: {
    backgroundColor: colors.teal,
    left: 136,
    top: 72
  },
  treeNodeLeaf: {
    backgroundColor: colors.paperDeep,
    left: 116,
    top: 108
  },
  treeNodeLabel: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "900"
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  compactAction: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 6,
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 12
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.98 }]
  },
  tabs: {
    backgroundColor: colors.paper,
    borderColor: colors.line,
    borderTopWidth: 1,
    flexDirection: "row",
    gap: 2,
    paddingHorizontal: 8,
    paddingVertical: 8
  },
  tabsExpanded: {
    bottom: 12,
    flexDirection: "column",
    left: 12,
    marginBottom: 0,
    marginHorizontal: 0,
    position: "absolute",
    right: undefined,
    top: 12,
    width: 88
  },
  tabsLarge: {
    flexWrap: "wrap",
    gap: 5,
    padding: 7
  },
  tabButton: {
    alignItems: "center",
    borderRadius: 14,
    flex: 1,
    minHeight: 58,
    justifyContent: "center"
  },
  tabButtonExpanded: {
    flex: 0,
    width: 72
  },
  tabButtonLarge: {
    flex: 0,
    minHeight: 64,
    width: "48%"
  },
  tabActive: {
    backgroundColor: colors.tealSoft,
    borderRadius: 12
  },
  tabText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "800",
    marginTop: 3
  },
  tabTextActive: {
    color: colors.teal
  }
  });
  const lessonChrome = lessonSurface ? {
    nativeStageSurface: { ...base.nativeStageSurface, backgroundColor: learning.selection, borderColor: learning.divider, borderRadius: 12, gap: 12, padding: 16 },
    nativeStageRow: { width: "100%" as const, flexDirection: largeText ? "column" as const : "row" as const, flexWrap: "wrap" as const, justifyContent: "center" as const, gap: 8 },
    nativeStageRail: { ...base.nativeStageRail, top: 50, backgroundColor: learning.divider, display: largeText ? "none" as const : "flex" as const },
    nativeStageNode: { alignItems: "center" as const, justifyContent: "center" as const, width: largeText ? "100%" as const : 64, minHeight: 64, paddingHorizontal: 6, paddingVertical: 10, borderRadius: largeText ? 12 : 24, borderWidth: 1, borderColor: learning.boundary, backgroundColor: learning.surface },
    nativeStageNodeActive: { backgroundColor: learning.action },
    nativeStageNodeText: { width: "100%" as const, color: learning.ink, fontSize: 16, lineHeight: 24, textAlign: "center" as const, fontWeight: "500" as const },
    nativeStageNodeTextActive: { color: learning.onAction },
    actionStatus: { color: learning.muted, fontSize: 16, lineHeight: 24, fontWeight: "500" as const },
    quizBox: { backgroundColor: learning.surface, borderWidth: 1, borderColor: learning.divider, borderRadius: 18, padding: 18, gap: 14 },
    quizLabel: { color: learning.muted, fontSize: 14, lineHeight: 22 },
    quizQuestion: { color: learning.ink, fontFamily: displayFont, fontSize: 24, lineHeight: 30, fontWeight: "600" as const },
    answerButton: { minHeight: 48, padding: 14, backgroundColor: learning.surface, borderWidth: 1, borderColor: learning.boundary, borderRadius: 12, justifyContent: "center" as const },
    answerButtonSelected: { backgroundColor: learning.selection, borderColor: learning.action },
    answerText: { color: learning.ink, fontSize: 17, lineHeight: 26 },
    feedback: { color: learning.muted, fontSize: 17, lineHeight: 26 },
    feedbackCorrect: { color: learning.action },
    prompt: { color: learning.muted, fontSize: 17, lineHeight: 26 },
    microBlock: { backgroundColor: learning.surface, borderWidth: 1, borderColor: learning.divider, borderRadius: 18, padding: 18, gap: 14 },
    microTitle: { color: learning.ink, fontFamily: displayFont, fontSize: 24, lineHeight: 30, fontWeight: "600" as const },
    microKind: { color: learning.muted, fontSize: 14, lineHeight: 22, fontWeight: "500" as const },
    mutedText: { color: learning.muted, fontSize: 16, lineHeight: 25 },
    panelTitle: { color: learning.ink, fontSize: 17, lineHeight: 25, fontWeight: "600" as const },
    materialProgressHeader: { flexDirection: "row" as const, flexWrap: "wrap" as const, justifyContent: "space-between" as const, alignItems: "center" as const, gap: 8 },
    outcomePill: { paddingVertical: 6, paddingHorizontal: 0 },
    outcomeText: { color: learning.muted, fontSize: 14, lineHeight: 22 },
    backButtonText: { color: learning.action, fontSize: 16, lineHeight: 24 },
    progressTrack: { backgroundColor: learning.divider, height: 4, borderRadius: 2, overflow: "hidden" as const },
    progressFill: { backgroundColor: learning.action, height: "100%" as const },
    secondaryAction: { ...base.secondaryAction, backgroundColor: learning.surface, borderColor: learning.boundary, borderRadius: 12, paddingVertical: 12 },
    secondaryActionText: { color: learning.ink, fontSize: 16, lineHeight: 24, fontWeight: "500" as const, flexShrink: 1 },
    deepDiveAction: { ...base.deepDiveAction, backgroundColor: learning.selection, borderColor: learning.divider, borderRadius: 12 },
    deepDiveTitle: { color: learning.action, fontSize: 17, lineHeight: 25, fontWeight: "600" as const },
    deepDiveText: { color: learning.muted, fontSize: 15, lineHeight: 23 },
    primaryAction: { ...base.primaryAction, ...redKey, minHeight: 52 },
    primaryActionText: { color: redKeyInk, fontSize: 17, lineHeight: 25, fontWeight: "600" as const },
    courseMaterialControls: { flexDirection: largeText ? "column" as const : "row" as const, gap: 12 },
  } : {};
  return { ...base, ...makeCourseStyles(learning, displayFont, fontScale), ...lessonChrome, gameSurface: { ...base.gameSurface, backgroundColor: learning.surface, borderColor: learning.divider, borderRadius: 18, shadowOpacity: 0 }, successStatus: { color: learning.action } };
}

const lightStyles = createStyles(lightColors);
const darkStyles = createStyles(darkColors);
styles = lightStyles;

function MobileApp() { return <NativeRecoveryBoundary><PreferencesProvider><MobileAppContent /></PreferencesProvider></NativeRecoveryBoundary>; }

export default MobileApp;
