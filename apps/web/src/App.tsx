import { place } from "./lib/place";
import { ReviewQueuePage } from "./reviews/ReviewQueuePage";
import { StudyPlansPage } from "./plans/StudyPlansPage";
import { ActivityPage } from "./activity/ActivityPage";
import { DailyGoalsPage } from "./goals/DailyGoalsPage";
import { AchievementsPage } from "./achievements/AchievementsPage";
import {
  type LearnerProfile as LearnerSession,
  quickGames,
  buildLearningHome,
  type LearningHome,
  findCodingProblem,
} from "@brainbuilder/learning-model";
import { RecoveryBoundary } from "./states/RecoveryBoundary";
import { HelpPage } from "./help/HelpPage";
import { NotificationsPage } from "./notifications/NotificationsPage";
import { SettingsPage } from "./settings/SettingsPage";
import { PreferencesProvider } from "./settings/Preferences";
import { ProfilePage } from "./profile/ProfilePage";
import { loadWebProfile, saveWebProfile } from "./profile/storage";
import { LearningRecords } from "./records/LearningRecords";
import { ProgressPage } from "./records/ProgressPage";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { followVisits, startVisit } from "./feed/visit";
import { buildAlgorithmsDataStructuresCourse, getCourseProgressNotice } from "@brainbuilder/courseware";
import { fetchLearningHome } from "./lib/api";
import { AdaptiveLearning } from "./adaptive/AdaptiveLearning";
import { DiscoveryFeed } from "./discovery/DiscoveryFeed";
import { useLearningTools } from "./adaptive/webmcp";
import { ShortLessonPage } from "./adaptive/ShortLessonPage";
import { shortQueue } from "./adaptive/short-session";
import { useBiteProgress } from "./lib/useBiteProgress";
import { useCustomPaths } from "./lib/useCustomPaths";
import { useCourseProgress } from "./paths/useCourseProgress";
import { StateNotice } from "./states/ScreenState";
import { useAppNavigation } from "./lib/useAppNavigation";
import { MissingPage, RouteContent } from "./components/RouteContent";
import { AppShell, type ApiState } from "./components/AppShell";
import { BenchPage } from "./workshop/BenchPage";
import { ExplorePage } from "./workshop/ExplorePage";
import { RetunePage, ShelfMachinePage, ShelfPage } from "./workshop/ShelfPages";
import { BuildPage } from "./workshop/BuildPage";
import { CoursePage, CourseLessonPage } from "./paths/CoursePages";
import { codingInterviews, kitCourse } from "@brainbuilder/courseware/kit";
import { KitCoursePage, KitLessonPage } from "./courses/KitCoursePages";
import { InterviewCourse } from "./interviews/InterviewCourse";
import { isBenchGame } from "./games/bench/ids";
import { TopicPage } from "./components/TopicPage";
import { FeedPage } from "./components/FeedPage";
import { PlayPage } from "./components/PlayPage";
// After every page above, so its spacing wins over the lesson kit's. Brought in by a page, the phone app put it before the kit and lost it.
import "./interviews/interviews.css";

const ScrollingLearningPage = lazy(() => import("./scroll-learning/ScrollingLearningPage"));
const QuickGame = lazy(() => import("./games/QuickGame"));
const BenchGame = lazy(() => import("./games/bench/BenchGame"));
const PracticeWorkspace = lazy(() =>
  import("./practice/PracticeWorkspace").then((module) => ({ default: module.PracticeWorkspace })),
);
const InterviewPages = lazy(() => import("./interviews/InterviewPages"));
const WorkspacePage = lazy(() => import("./workbench/WorkspacePage").then((module) => ({ default: module.WorkspacePage })));
const AlgorithmsPage = lazy(() => import("./explorer/AlgorithmsPage").then((module) => ({ default: module.AlgorithmsPage })));
const ExplorerPage = lazy(() => import("./explorer/ExplorerPage").then((module) => ({ default: module.ExplorerPage })));
const DynamicProgrammingCourse = lazy(() =>
  import("./dp/DynamicProgrammingCourse").then((module) => ({ default: module.DynamicProgrammingCourse })),
);

/** Every page. The phone app draws its own tabs and keeps its own record of visits, so there it's `bare`. */
export function AppContent({ bare = false }: { bare?: boolean }) {
  useLearningTools();
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
  const { route, navigate } = useAppNavigation();
  const [catalogue, setCatalogue] = useState<LearningHome>(() => buildLearningHome("alex"));
  const course = useMemo(() => buildAlgorithmsDataStructuresCourse(), []);
  const [initialProfile] = useState(loadWebProfile);
  const [session, setSession] = useState<LearnerSession | null>(initialProfile.profile);
  const [profileNotice, setProfileNotice] = useState({
    text: initialProfile.notice,
    error: !!initialProfile.notice,
  });
  const { home, complete, notice: pathsNotice } = useCustomPaths(catalogue);
  const {
    enrollment,
    courseResults,
    notice: courseNotice,
    enrollCourse,
    completeCourseLesson,
    answerCourseCheck,
  } = useCourseProgress(course, (xp) => awardProgress(xp, "daily-lessons"));
  const progressNotice = getCourseProgressNotice(enrollment);
  const [apiState, setApiState] = useState<ApiState>(() => (apiUrl ? "loading" : "local"));
  const { feedProps, savedLearningNotice } = useBiteProgress({
    home,
    route,
    apiUrl,
    completeCustom: complete,
    onAward: (xp) => awardProgress(xp, "quiz-check"),
    onOffline: () => setApiState(apiUrl ? "offline" : "local"),
  });
  // Before anything's drawn, so the first page already knows whether somebody's new, back or been away.
  useState(() => { if (!bare) startVisit(); });
  useEffect(() => (bare ? undefined : followVisits()), [bare]);
  useEffect(() => {
    if (!apiUrl) {
      return;
    }

    let cancelled = false;
    setApiState("loading");
    fetchLearningHome(apiUrl, "alex")
      .then((nextHome) => {
        if (!cancelled) {
          setCatalogue(nextHome);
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

  function completeSignIn(nextSession: LearnerSession) {
    const creating = !session;
    setSession(nextSession);
    setCatalogue((current) => ({ ...current, user: { ...current.user, name: nextSession.name } }));
    try {
      saveWebProfile(nextSession, initialProfile.blocked);
      setProfileNotice({ text: "Profile saved on this device.", error: false });
      navigate(creating ? "/browse" : "/profile");
    } catch {
      setProfileNotice({
        text: "Your changes are available for this visit, but could not be saved. Check browser storage before closing this page. Existing saved data is preserved.",
        error: true,
      });
      navigate("/profile");
    }
  }

  function awardProgress(xp: number, questId: "daily-lessons" | "quiz-check") {
    setCatalogue((current) => ({
      ...current,
      stats: {
        ...current.stats,
        xp: current.stats.xp + xp,
        dailyGoalCompleted: Math.min(current.stats.dailyGoalTarget, current.stats.dailyGoalCompleted + 1),
      },
      quests: current.quests.map((quest) =>
        quest.id === questId ? { ...quest, completed: Math.min(quest.target, quest.completed + 1) } : quest,
      ),
    }));
  }

  function renderRoute() {
    if (route.name === "settings" && route.helpPage)
      return <HelpPage page={route.helpPage} onNavigate={navigate} />;
    if (route.name === "settings" && route.notificationsPage)
      return <NotificationsPage reminders={route.notificationsPage === "reminders"} onNavigate={navigate} />;
    if (route.name === "settings")
      return (
        <SettingsPage
          key={String(route.preferencesPage)}
          preferencesPage={route.preferencesPage}
          onNavigate={navigate}
        />
      );
    if (route.name === "practice") return <PracticeWorkspace problemId={route.problemId} onNavigate={navigate} />;
    if (route.name === "signin" || route.name === "profile") {
      return (
        <ProfilePage
          key={route.name}
          profile={session}
          notice={profileNotice}
          initialEditing={route.name === "signin" && !!session}
          onSave={completeSignIn}
          onNavigate={navigate}
        />
      );
    }
    if (route.name === "learn") return <AdaptiveLearning navigation={route} onNavigate={navigate} />;
    if (route.name === "topic") {
      return <TopicPage course={course} home={home} topicId={route.topicId} onNavigate={navigate} />;
    }
    if (route.name === "course") {
      if (route.courseId === "dynamic-programming")
        return <DynamicProgrammingCourse onNavigate={navigate} />;
      const kit = kitCourse(route.courseId);
      if (kit === codingInterviews) return <InterviewCourse onNavigate={navigate} />;
      if (kit) return <KitCoursePage key={kit.id} course={kit} onNavigate={navigate} />;
      if (route.courseId !== course.id) return <MissingPage kind="course" onNavigate={navigate} />;
      return <CoursePage course={course} enrollment={enrollment} onNavigate={navigate} />;
    }
    if (route.name === "feed") {
      if (!route.biteId) return <DiscoveryFeed course={course} onNavigate={navigate} />;
      return (
        <FeedPage home={home} biteId={route.biteId} mode={route.mode} onNavigate={navigate} {...feedProps} />
      );
    }
    if (route.name === "play") {
      const game = quickGames.find((item) => item.id === route.gameId);
      if (game) return <QuickGame game={game.id} onNavigate={navigate} />;
      if (route.gameId) return <MissingPage kind="game" onNavigate={navigate} />;
      return <PlayPage home={home} labId={route.labId} worldId={route.worldId} onNavigate={navigate} />;
    }
    if (route.name === "reviews") return <ReviewQueuePage location={route.location} onNavigate={navigate} />;
    if (route.name === "plans") return <StudyPlansPage location={route.location} onNavigate={navigate} />;
    if (route.name === "activity") return <ActivityPage location={route.location} onNavigate={navigate} />;
    if (route.name === "goals") return <DailyGoalsPage view={route.view} onNavigate={navigate} />;
    if (route.name === "achievements")
      return <AchievementsPage milestoneId={route.milestoneId} filter={route.filter} onNavigate={navigate} />;
    if (route.name === "library" || route.name === "progress") {
      const paths = home.paths.filter((path) => path.id.startsWith("custom-"));
      return route.name === "library" ? <LearningRecords paths={paths} feed={home.feed} onNavigate={navigate} /> : <ProgressPage paths={paths} onNavigate={navigate} />;
    }
    if (route.name === "not-found") return <MissingPage kind="page" onNavigate={navigate} />;
    if (route.name === "algorithms") return route.id ? <ExplorerPage id={route.id} beside={route.beside} act={route.act} onNavigate={navigate} /> : <AlgorithmsPage onNavigate={navigate} />;
    if (route.name === "explore") return <ExplorePage navigation={route} home={home} course={course} session={session} onNavigate={navigate} />;
    if (route.name === "shelf") {
      if (!route.machineId) return <ShelfPage onNavigate={navigate} />;
      return route.retune ? <RetunePage key={route.machineId} machineId={route.machineId} onNavigate={navigate} /> : <ShelfMachinePage machineId={route.machineId} onNavigate={navigate} />;
    }
    return <BenchPage session={session} onNavigate={navigate} />;
  }

  // A short lesson is a lesson like any other, so it gets the whole page.
  const short = route.name === "learn" && shortQueue(place.search);
  if (short) return <ShortLessonPage key={place.search} queue={short} onNavigate={navigate} />;

  if (route.name === "scrolling") {
    return (
      <Suspense fallback={<main className="page-opening" role="status">Opening scrolling lessons…</main>}>
        <ScrollingLearningPage onExit={() => navigate("/explore")} onOpenCourse={() => navigate(`/courses/${course.id}`)} />
      </Suspense>
    );
  }

  // A machine takes the whole screen, so there's nothing beside it but the way out.
  if (route.name === "build") return <BuildPage machineId={route.machineId} onNavigate={navigate} />;

  if (route.name === "interviews" || (route.name === "practice" && route.way))
    return <Suspense fallback={<main id="main-content" className="page-opening" role="status">Setting out the bench…</main>}><InterviewPages key={`${route.name === "interviews" ? route.page : route.way}/${route.problemId}`} page={route.name === "interviews" ? route.page : route.way!} problemId={route.problemId} onNavigate={navigate} /></Suspense>;

  // Writing code needs the whole width, so it's a page of its own.
  if (route.name === "workspace" || (route.name === "practice" && route.problemId && findCodingProblem(route.problemId)))
    return (
      <Suspense fallback={<main id="main-content" className="page-opening" role="status">Setting out the bench…</main>}>
        {route.name === "workspace" ? <WorkspacePage from={route.from} act={route.act} onNavigate={navigate} /> : <PracticeWorkspace problemId={route.problemId} onNavigate={navigate} />}
      </Suspense>
    );
  if (route.name === "play" && isBenchGame(route.gameId)) return <Suspense fallback={<main id="main-content" className="bench-game" />}><BenchGame key={route.gameId} id={route.gameId!} onNavigate={navigate} /></Suspense>;
  if (route.name === "course" && route.lessonId && route.courseId === "dynamic-programming") return <Suspense fallback={<main id="main-content" className="ck-lesson" />}><DynamicProgrammingCourse lessonId={route.lessonId} onNavigate={navigate} /></Suspense>;
  if (route.name === "course" && route.lessonId && kitCourse(route.courseId)) return <KitLessonPage courseId={route.courseId} lessonId={route.lessonId} onNavigate={navigate} />;
  if (route.name === "course" && route.lessonId && route.courseId === course.id)
    return (
      <CourseLessonPage
        course={course}
        lessonId={route.lessonId}
        enrollment={enrollment}
        results={courseResults}
        notice={progressNotice || courseNotice}
        onNavigate={navigate}
        onEnroll={enrollCourse}
        onCompleteLesson={completeCourseLesson}
        onAnswer={answerCourseCheck}
      />
    );

  return (
    <AppShell route={route} onNavigate={navigate} apiState={apiState} bare={bare}>
      {pathsNotice && ["home", "explore", "topic", "feed", "library", "progress", "play"].includes(route.name) && (
        <StateNotice error>{pathsNotice}</StateNotice>
      )}
      {progressNotice &&
        (route.name === "progress" || (route.name === "course" && route.courseId === course.id)) && (
          <StateNotice>{progressNotice}</StateNotice>
        )}
      {courseNotice &&
        (route.name === "progress" || (route.name === "course" && route.courseId === course.id)) && (
          <StateNotice error>{courseNotice}</StateNotice>
        )}
      {route.name === "feed" && savedLearningNotice && (
        <p role="status" aria-label="Saved learning status" className="saved-learning-notice">
          {savedLearningNotice}
        </p>
      )}
      <RouteContent route={route}>{renderRoute()}</RouteContent>
    </AppShell>
  );
}

function App() {
  return (
    <RecoveryBoundary>
      <PreferencesProvider>
        <AppContent />
      </PreferencesProvider>
    </RecoveryBoundary>
  );
}

export default App;
