import type { AdaptiveState } from "./adaptive";
import {
  streamIdeas,
  streamInventory,
  type StreamCourse,
  type StreamEntry,
} from "./learning-stream";

/** Device-local preferences; viewing material is never evidence of mastery. */
export type FeedProfile = {
  version: 1;
  configured: boolean;
  interests: string[];
  feedback: Record<string, -1 | 1>;
  recent: string[];
};
export const feedProfileKey = "brainbuilder.for-you.v1";
export const emptyFeedProfile = (): FeedProfile => ({
  version: 1,
  configured: false,
  interests: [],
  feedback: {},
  recent: [],
});
const safeString = (v: unknown): v is string =>
  typeof v === "string" && v.length > 0 && v.length <= 600;
export function readFeedProfile(input: unknown): FeedProfile {
  if (!input || typeof input !== "object" || (input as FeedProfile).version !== 1)
    return emptyFeedProfile();
  const v = input as FeedProfile;
  return {
    version: 1,
    configured: v.configured === true,
    interests: Array.isArray(v.interests)
      ? [...new Set(v.interests.filter(safeString))].slice(0, 100)
      : [],
    feedback: Object.fromEntries(
      Object.entries(v.feedback && typeof v.feedback === "object" ? v.feedback : {})
        .filter(([k, n]) => safeString(k) && (n === -1 || n === 1))
        .slice(-200),
    ) as FeedProfile["feedback"],
    recent: Array.isArray(v.recent)
      ? [...new Set(v.recent.filter(safeString))].slice(-100)
      : [],
  };
}
export function feedInterests(courses: StreamCourse[]) {
  return [
    ...[...new Set(courses.flatMap((c) => c.lessons.map((l) => l.subject)))].map(
      (subject) => ({
        id: `subject:${subject}`,
        label: subject,
        group: "Subjects",
      }),
    ),
    ...courses
      .filter((c) => !c.id.startsWith("micro:"))
      .map((c) => ({
        id: `course:${c.id}`,
        label: c.title,
        group: "Go deeper",
      })),
  ];
}
export const feedCardId = (entry: Pick<StreamEntry, "course" | "lesson" | "format">) =>
  JSON.stringify([entry.course.id, entry.lesson.id, entry.format]);
const lessonKey = (entry: Pick<StreamEntry, "course" | "lesson">) =>
  JSON.stringify([entry.course.id, entry.lesson.id]);
export function feedFeedback(
  profile: FeedProfile,
  courseId: string,
  value: -1 | 1,
): FeedProfile {
  const feedback = { ...profile.feedback };
  if (feedback[courseId] === value) delete feedback[courseId];
  else feedback[courseId] = value;
  return readFeedProfile({ ...profile, feedback });
}
export function feedSeen(profile: FeedProfile, entry: StreamEntry): FeedProfile {
  const id = feedCardId(entry);
  if (profile.recent.at(-1) === id) return profile;
  return {
    ...profile,
    recent: [...profile.recent.filter((x) => x !== id), id].slice(-100),
  };
}
export type RecommendedEntry = StreamEntry & { reason: string };

type FeedMode = "cards" | "ideas";

// Existing profiles store [course, lesson, format]. Read across formats while
// preserving the course origin when two catalogues reuse a lesson ID.
function recentLessons(profile: FeedProfile) {
  const history = new Map<string, number>();
  profile.recent.forEach((id, index) => {
    try {
      const card: unknown = JSON.parse(id);
      if (Array.isArray(card) && safeString(card[0]) && safeString(card[1]))
        history.set(JSON.stringify([card[0], card[1]]), index);
    } catch {
      // An unreadable history item should not discard the learner's preferences.
    }
  });
  return history;
}

/** An append-only recommendation session. Feedback affects future batches, never delivered cards.
 * Keep the whole finite idea list for Back and Restart. Continuous card streams
 * have review rounds and keep only the most recent 120 cards.
 * Courses use streamPage separately.
 */
export function createForYouFeed(courses: StreamCourse[], mode: FeedMode = "cards") {
  const ideas = mode === "ideas";
  const pool = ideas ? streamIdeas(courses) : streamInventory(courses);
  const capacity = ideas ? pool.length : 120;
  const used = new Set<string>();
  const lessonCounts = new Map<string, number>();
  const cache = new Map<number, RecommendedEntry>();
  let recent: RecommendedEntry[] = [];
  let cursor = 0;
  const exposures = new Map<string, number>();
  const interested = (e: (typeof pool)[number], p: FeedProfile) =>
    p.interests.includes(`subject:${e.lesson.subject}`) ||
    p.interests.includes(`course:${e.course.id}`);
  return {
    get startIndex() {
      return Math.max(0, cursor - capacity);
    },
    page(
      start: number,
      size: number,
      profile: FeedProfile,
      state: AdaptiveState,
      now = Date.now(),
    ): RecommendedEntry[] {
      if (
        !Number.isSafeInteger(start) ||
        start < 0 ||
        start > cursor ||
        !Number.isInteger(size) ||
        size < 1 ||
        size > 30
      )
        throw new Error("Invalid recommendation page.");
      if (!pool.length) return [];
      const end = ideas ? Math.min(start + size, pool.length) : start + size;
      const history = ideas && cursor < end ? recentLessons(profile) : undefined;
      const preferred = pool.filter((e) => profile.feedback[e.course.id] !== -1);
      const unused = (e: (typeof pool)[number]) => !used.has(feedCardId(e));
      while (cursor < end) {
        // Downvoted courses get at most one slot in ten while alternatives exist.
        const eligible = preferred.length && cursor % 10 !== 9 ? preferred : pool;
        let candidates = eligible.filter(unused);
        if (ideas && !candidates.length) {
          candidates = pool.filter(unused);
        } else if (!candidates.length) {
          used.clear();
          lessonCounts.clear();
          candidates = eligible;
        }
        if (history?.size) {
          // Prefer unseen lessons. In a small, fully viewed topic, revisit the oldest first.
          const age = (e: (typeof pool)[number]) => history.get(lessonKey(e)) ?? -1;
          const oldest = Math.min(...candidates.map(age));
          candidates = candidates.filter((e) => age(e) === oldest);
        }
        // A small exploration slot broadens the mix without overriding negative feedback.
        const explore = cursor % 5 === 4;
        if (explore) {
          const wider = candidates.filter(
            (e) => !interested(e, profile) && !profile.feedback[e.course.id],
          );
          if (wider.length) candidates = wider;
        }
        const score = (e: (typeof pool)[number]) => {
          const progress = e.lesson.lessonId
            ? state.concepts[e.lesson.lessonId]
            : undefined;
          const due = progress && progress.dueAt <= now;
          const preference = profile.feedback[e.course.id] ?? 0;
          return (
            (interested(e, profile) ? 60 : 0) +
            preference * (preference < 0 ? 160 : 30) +
            (due ? 35 : progress && progress.mastery < 65 ? 15 : 0) +
            (due && e.format === "challenge" ? 12 : 0) -
            (lessonCounts.get(lessonKey(e)) ?? 0) * 110 -
            (profile.recent.includes(feedCardId(e)) ? 45 : 0) -
            recent.filter((r) => lessonKey(r) === lessonKey(e)).length * 180 -
            recent.slice(-2).filter((r) => r.course.id === e.course.id).length * 40 -
            recent.slice(-2).filter((r) => r.lesson.subject === e.lesson.subject).length *
              25 -
            (recent.at(-1)?.format === e.format ? 12 : 0)
          );
        };
        // Stable catalogue order resolves ties, so identical histories are reproducible.
        const item = candidates.reduce((best, e) => (score(e) > score(best) ? e : best));
        const progress = item.lesson.lessonId
          ? state.concepts[item.lesson.lessonId]
          : undefined;
        const preference = profile.feedback[item.course.id];
        const reason =
          preference === -1
            ? "From a topic you asked to see less often"
            : explore && !interested(item, profile) && !preference
              ? "A little outside your usual topics"
              : progress && progress.dueAt <= now
                ? "Ready for another practice in Learn"
                : preference === 1
                  ? `More from ${item.course.title}`
                  : interested(item, profile)
                    ? `Matches your interest in ${profile.interests.includes(`course:${item.course.id}`) ? item.course.title : item.lesson.subject}`
                    : progress && progress.mastery < 65
                      ? "Build on an idea you’re still practising"
                      : "Something to explore";
        const entry = {
          ...item,
          index: cursor,
          round: (exposures.get(feedCardId(item)) ?? 0) + 1,
          key: `for-you:${cursor}:${feedCardId(item)}`,
          reason,
        };
        cache.set(cursor, entry);
        if (cursor >= capacity) cache.delete(cursor - capacity);
        exposures.set(feedCardId(item), entry.round);
        used.add(feedCardId(item));
        lessonCounts.set(lessonKey(item), (lessonCounts.get(lessonKey(item)) ?? 0) + 1);
        recent = [...recent, entry].slice(-5);
        cursor++;
      }
      return Array.from({ length: size }, (_, i) => cache.get(start + i)).filter(
        (e): e is RecommendedEntry => !!e,
      );
    },
  };
}
export type ForYouFeed = ReturnType<typeof createForYouFeed>;

// Keep one bounded session per app visit so a trip into a lesson preserves the feed.
let currentSession: { signature: string; feed: ForYouFeed; index: number } | undefined;
export function resetForYouSession() {
  currentSession = undefined;
}
export function forYouSession(
  courses: StreamCourse[],
  profile: FeedProfile,
  mode: FeedMode = "cards",
) {
  const signature = JSON.stringify([
    mode,
    profile.interests.slice().sort(),
    courses.map((c) => [
      c.id,
      c.lessons.map((l) => [
        l.id,
        l.preferredFormat,
        l.slides.length,
        !!l.story,
        l.games.length,
      ]),
    ]),
  ]);
  if (!currentSession || currentSession.signature !== signature)
    currentSession = { signature, feed: createForYouFeed(courses, mode), index: 0 };
  return currentSession;
}
