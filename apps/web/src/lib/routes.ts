import {
  readReviewQueueLocation,
  readStudyPlanLocation,
  achievementFilters,
  type LearningMode,
  type AchievementFilter,
} from "@brainbuilder/learning-model";
import { isLessonMode } from "./lesson-modes";

export type AppRoute =
  | { name: "practice"; problemId?: string }
  | { name: "home" }
  | { name: "build"; machineId: string }
  | { name: "shelf"; machineId?: string; retune: boolean }
  | { name: "explore" }
  | { name: "algorithms"; id?: string; beside?: string; act?: string }
  | { name: "workspace"; from?: string; act?: string }
  | { name: "not-found" }
  | { name: "signin" }
  | { name: "profile" }
  | { name: "settings"; preferencesPage: boolean; notificationsPage?: "inbox" | "reminders"; helpPage?: string }
  | { name: "scrolling" }
  | { name: "learn" }
  | { name: "browse" }
  | { name: "topic"; topicId: string }
  | { name: "course"; courseId: string; lessonId?: string }
  | { name: "feed"; biteId?: string; mode?: LearningMode }
  | { name: "play"; labId?: string; worldId?: string; gameId?: string }
  | { name: "library" }
  | { name: "progress" }
  | { name: "reviews"; location: import("@brainbuilder/learning-model").ReviewQueueLocation }
  | { name: "plans"; location: import("@brainbuilder/learning-model").StudyPlanLocation }
  | { name: "insights"; location: import("@brainbuilder/learning-model").InsightsLocation }
  | { name: "activity"; location: import("@brainbuilder/learning-model").ActivityLocation }
  | { name: "goals"; view: "today" | "edit" | "streak" }
  | { name: "achievements"; milestoneId?: string; filter: AchievementFilter };

function decodeSegment(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function readRoute(): AppRoute {
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
  const params = new URLSearchParams(window.location.search);

  if (pathname === "/explore") return { name: "explore" };
  if (/^\/algorithms(\/[^/]+)?$/.test(pathname)) {
    const id = pathname.split("/")[2];
    return { name: "algorithms", id: id && decodeSegment(id), beside: params.get("beside") ?? undefined, act: params.get("do") ?? undefined };
  }
  if (pathname === "/workspace") return { name: "workspace", from: params.get("from") ?? undefined, act: params.get("do") ?? undefined };
  if (/^\/build\/[^/]+$/.test(pathname)) return { name: "build", machineId: decodeSegment(pathname.slice("/build/".length)) };
  if (/^\/shelf(\/[^/]+(\/retune)?)?$/.test(pathname)) {
    const [, , machineId, retune] = pathname.split("/");
    return { name: "shelf", machineId: machineId && decodeSegment(machineId), retune: !!retune };
  }
  if (pathname === "/practice" || pathname.startsWith("/practice/"))
    return {
      name: "practice",
      problemId: pathname.startsWith("/practice/")
        ? decodeSegment(pathname.slice("/practice/".length))
        : undefined,
    };
  if (pathname === "/reviews" || pathname === "/reviews/spacing" || pathname.startsWith("/reviews/idea/"))
    return { name: "reviews", location: readReviewQueueLocation(pathname, window.location.search) };
  if (pathname === "/study-plans" || pathname === "/recommendations" || pathname.startsWith("/recommendations/"))
    return { name: "plans", location: readStudyPlanLocation(pathname, window.location.search) };
  if (
    pathname === "/insights" ||
    pathname === "/insights/statistics" ||
    pathname.startsWith("/insights/statistics/")
  )
    return {
      name: "insights",
      location: {
        view: pathname === "/insights" ? "insights" : "statistics",
        range: params.get("range") === "30" ? 30 : 7,
        metric: pathname.startsWith("/insights/statistics/")
          ? pathname.slice("/insights/statistics/".length)
          : undefined,
      },
    };
  if (pathname === "/activity" || pathname === "/activity/history" || pathname.startsWith("/activity/day/"))
    return {
      name: "activity",
      location: {
        view: pathname === "/activity/history" || params.get("from") === "history" ? "history" : "calendar",
        month: params.get("month") ?? undefined,
        scope: params.get("scope") === "month" ? "month" : "all",
        date: pathname.startsWith("/activity/day/") ? pathname.slice("/activity/day/".length) : undefined,
      },
    };
  if (["/goals", "/goals/edit", "/goals/streak"].includes(pathname))
    return {
      name: "goals",
      view: pathname.endsWith("/edit") ? "edit" : pathname.endsWith("/streak") ? "streak" : "today",
    };
  if (pathname === "/achievements" || pathname.startsWith("/achievements/"))
    return {
      name: "achievements",
      milestoneId:
        pathname === "/achievements" ? undefined : decodeSegment(pathname.slice("/achievements/".length)),
      filter: achievementFilters.find((f) => f.id === params.get("filter"))?.id ?? "all",
    };
  if (pathname === "/learn/scroll") return { name: "scrolling" };
  if (pathname === "/learn") return { name: "learn" };
  if (pathname === "/help" || pathname.startsWith("/help/"))
    return {
      name: "settings",
      preferencesPage: false,
      helpPage: pathname === "/help" ? "index" : decodeSegment(pathname.slice("/help/".length)),
    };
  if (pathname === "/notifications" || pathname === "/settings/reminders")
    return {
      name: "settings",
      preferencesPage: false,
      notificationsPage: pathname === "/notifications" ? "inbox" : "reminders",
    };
  if (pathname === "/settings" || pathname === "/settings/preferences")
    return { name: "settings", preferencesPage: pathname.endsWith("/preferences") };
  if (pathname === "/profile") return { name: "profile" };
  if (pathname === "/signin") {
    return { name: "signin" };
  }
  if (pathname === "/browse") {
    return { name: "browse" };
  }
  if (pathname.startsWith("/topics/")) {
    return { name: "topic", topicId: decodeSegment(pathname.slice("/topics/".length)) };
  }
  if (pathname.startsWith("/courses/")) {
    const parts = pathname.split("/");
    if (!parts[2] || !(parts.length === 3 || (parts.length === 5 && parts[3] === "lessons"))) {
      return { name: "not-found" };
    }
    return {
      name: "course",
      courseId: decodeSegment(parts[2]),
      lessonId: parts[4] ? decodeSegment(parts[4]) : undefined,
    };
  }
  if (pathname === "/feed") {
    const mode = params.get("mode");
    return {
      name: "feed",
      biteId: params.get("bite") ?? undefined,
      mode: isLessonMode(mode) ? mode : "visual",
    };
  }
  if (pathname === "/play") {
    return {
      name: "play",
      labId: params.get("lab") ?? undefined,
      worldId: params.get("world") ?? undefined,
      gameId: params.get("game") ?? undefined,
    };
  }
  if (pathname === "/library") {
    return { name: "library" };
  }
  if (pathname === "/progress") {
    return { name: "progress" };
  }
  return pathname === "/" ? { name: "home" } : { name: "not-found" };
}
