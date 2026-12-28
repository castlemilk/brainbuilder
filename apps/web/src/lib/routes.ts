import { place } from "./place";
import {
  readReviewQueueLocation,
  readStudyPlanLocation,
  achievementFilters,
  type LearningMode,
  type AchievementFilter,
} from "@brainbuilder/learning-model";
import { isLessonMode } from "./lesson-modes";

type InterviewPage = "spot" | "round" | "test" | "mock" | "friend" | "about-you" | "recap";
export type AppRoute =
  | { name: "practice"; problemId?: string; way?: "lines" | "plan" }
  | { name: "interviews"; page: InterviewPage; problemId?: string }
  | { name: "home" }
  | { name: "build"; machineId: string }
  | { name: "shelf"; machineId?: string; retune: boolean }
  | { name: "algorithms"; id?: string; beside?: string; act?: string }
  | { name: "workspace"; from?: string; act?: string }
  | { name: "not-found" }
  | { name: "signin" }
  | { name: "profile" }
  | { name: "settings"; preferencesPage: boolean; notificationsPage?: "inbox" | "reminders"; helpPage?: string }
  | { name: "scrolling" }
  | { name: "learn" }
  | { name: "explore" }
  | { name: "topic"; topicId: string }
  | { name: "course"; courseId: string; lessonId?: string }
  | { name: "feed"; biteId?: string; mode?: LearningMode }
  | { name: "play"; labId?: string; worldId?: string; gameId?: string }
  | { name: "library" }
  | { name: "progress" }
  | { name: "reviews"; location: import("@brainbuilder/learning-model").ReviewQueueLocation }
  | { name: "plans"; location: import("@brainbuilder/learning-model").StudyPlanLocation }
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
  const pathname = place.path.replace(/\/+$/, "") || "/";
  const params = new URLSearchParams(place.search);

  // One page for looking around: /explore opens on the shelves, /browse on the whole list.
  if (pathname === "/explore" || pathname === "/browse") return { name: "explore" };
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
  // The same problem with some help: its lines to put in order, or its plan to write from.
  if (/^\/practice\/[^/]+\/(lines|plan)$/.test(pathname)) { const [, , id, way] = pathname.split("/"); return { name: "practice", problemId: decodeSegment(id), way: way as "lines" | "plan" }; }
  if (pathname === "/interviews") return { name: "course", courseId: "coding-interviews" };
  if (/^\/interviews\/(spot|about-you|recap|mock|(round|test|friend)(\/[^/]+)?)$/.test(pathname)) { const [, , page, id] = pathname.split("/"); return { name: "interviews", page: page as InterviewPage, problemId: id && decodeSegment(id) }; }
  if (pathname === "/practice" || pathname.startsWith("/practice/"))
    return {
      name: "practice",
      problemId: pathname.startsWith("/practice/")
        ? decodeSegment(pathname.slice("/practice/".length))
        : undefined,
    };
  if (pathname === "/reviews" || pathname === "/reviews/spacing" || pathname.startsWith("/reviews/idea/"))
    return { name: "reviews", location: readReviewQueueLocation(pathname, place.search) };
  if (pathname === "/study-plans" || pathname === "/recommendations" || pathname.startsWith("/recommendations/"))
    return { name: "plans", location: readStudyPlanLocation(pathname, place.search) };
  // Insights is part of Progress now. Old links still land somewhere useful.
  if (pathname === "/insights" || pathname.startsWith("/insights/")) return { name: "progress" };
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
  if (pathname === "/learn") return params.get("view") === "games" && params.get("start") !== "1" ? { name: "play" } : { name: "learn" };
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
  // The old tabs on the feed. Looking around by subject happens in Explore now.
  if (pathname === "/feed" && !params.has("bite") && (params.has("view") || params.has("course"))) return { name: "explore" };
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
