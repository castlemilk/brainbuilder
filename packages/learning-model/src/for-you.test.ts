import { afterEach, describe, expect, it } from "vitest";
import {
  emptyAdaptiveState,
  microLessons,
  microStreamCourses,
  lessonFormats,
  streamIdeas,
  streamInventory,
  createForYouFeed,
  forYouSession,
  resetForYouSession,
  emptyFeedProfile,
  feedFeedback,
  feedCardId,
  feedSeen,
  readFeedProfile,
  type StreamCourse,
} from "./index";
const courses = microStreamCourses(microLessons);
const state = emptyAdaptiveState();
const profile = emptyFeedProfile();
describe("one recommendation per idea", () => {
  afterEach(resetForYouSession);

  it("interleaves lessons, keeps course order and exposes other formats without extra lessons", () => {
    const first = courses[0];
    const all = streamIdeas(courses);
    expect(all.slice(0, courses.length).map((item) => item.course)).toEqual(courses);
    expect(all).toHaveLength(courses.flatMap((course) => course.lessons).length);
    expect(all[0].format).toBe("read");
    expect(lessonFormats(all[0].lesson)).toEqual(["read", "slides", "story", "challenge"]);
    expect(streamIdeas(courses, first.id).map((e) => e.lesson)).toEqual(first.lessons);
    expect(streamIdeas(courses, "missing")).toEqual([]);
    const authored = all.find((item) => item.lesson.preferredFormat)!;
    expect(authored.format).toBe(authored.lesson.preferredFormat);
    expect(lessonFormats(authored.lesson)).toEqual([authored.format]);
  });
  it("runs out of ideas before any repeats even with negative feedback and a partial final page", () => {
    const sample = courses.slice(0, 3);
    const p = feedFeedback(profile, courses[0].id, -1);
    const session = forYouSession(sample, p, "ideas");
    const all = session.feed.page(0, 30, p, state);
    const total = streamIdeas(sample).length;
    expect(all).toHaveLength(total);
    expect(new Set(all.map((e) => e.lesson.id)).size).toBe(total);
    expect(all[0].course.id).not.toBe(courses[0].id);
    expect(all.every((e) => e.round === 1)).toBe(true);
    expect(session.feed.page(total, 1, p, state)).toEqual([]);
    expect(forYouSession(sample, profile, "ideas")).toBe(session);
    expect(session.feed.page(0, 1, profile, state)[0]).toBe(all[0]);
    expect(forYouSession(sample, profile)).not.toBe(session);
  });
  it("keeps the first idea available when imports take the reader past 120 lessons", () => {
    const lessons = Array.from({ length: 128 }, (_, index) => ({
      ...courses[0].lessons[0],
      id: `lesson-${index}`,
    }));
    const catalogue = [{ ...courses[0], lessons }];
    const { feed } = forYouSession(catalogue, profile, "ideas");
    const order = lessons.map((_, index) => feed.page(index, 1, profile, state)[0]);
    expect(feed.page(lessons.length, 1, profile, state)).toEqual([]);
    expect(feed.startIndex).toBe(0);
    for (const entry of order.reverse())
      expect(feed.page(entry.index, 1, profile, state)[0]).toBe(entry);
    resetForYouSession();
    const restart = forYouSession(catalogue, profile, "ideas");
    expect(restart.index).toBe(0);
    expect(restart.feed.page(0, 1, profile, state)[0].index).toBe(0);
  });
  it("recognises a recent lesson across formats and fresh visits, even for a favourite subject", () => {
    const science = courses.find((course) => course.title === "Science")!;
    const sample = [{ ...science, lessons: science.lessons.slice(0, 2) }, courses[0]];
    const p = { ...profile, interests: ["subject:Science"] };
    const first = forYouSession(sample, p, "ideas").feed.page(0, 1, p, state)[0];
    expect(first.lesson.subject).toBe("Science");
    const viewed = feedSeen(p, { ...first, format: "slides" });
    resetForYouSession();
    const next = forYouSession(sample, viewed, "ideas").feed.page(0, 1, viewed, state)[0];
    expect(next.lesson.subject).toBe("Science");
    expect(next.lesson.id).not.toBe(first.lesson.id);
    const seenBoth = feedSeen(viewed, next);
    resetForYouSession();
    const fresh = forYouSession(sample, seenBoth, "ideas").feed.page(
      0,
      1,
      seenBoth,
      state,
    )[0];
    expect(fresh.lesson.subject).not.toBe("Science");
    const revisit = createForYouFeed([sample[0]], "ideas").page(0, 1, seenBoth, state)[0];
    expect(revisit.lesson.id).toBe(first.lesson.id);
  });
});
describe("For you recommendations", () => {
  it("starts with a chosen subject, balances cold starts, and never changes mastery", () => {
    const p = { ...profile, interests: ["subject:Science"] };
    const snapshot = JSON.stringify(state);
    const page = createForYouFeed(courses).page(0, 6, p, state, 1000);
    expect(page[0].lesson.subject).toBe("Science");
    expect(page[0].reason).toContain("interest in Science");
    expect(
      new Set(
        createForYouFeed(courses)
          .page(0, 4, profile, state)
          .map((e) => e.lesson.subject),
      ).size,
    ).toBe(4);
    expect(JSON.stringify(state)).toBe(snapshot);
  });
  it("keeps delivered pages stable while feedback shapes future selections", () => {
    const feed = createForYouFeed(courses);
    const first = feed.page(0, 1, profile, state);
    const p = feedFeedback(profile, first[0].course.id, -1);
    expect(feed.page(0, 1, p, state)).toEqual(first);
    expect(feed.page(1, 3, p, state).every((e) => e.course.id !== first[0].course.id)).toBe(
      true,
    );
    expect(feedFeedback(p, first[0].course.id, -1).feedback).toEqual({});
  });
  it("does not repeat cards within an inventory round, then labels review", () => {
    const feed = createForYouFeed(courses);
    const count = streamInventory(courses).length;
    const all = Array.from(
      { length: count + 1 },
      (_, index) => feed.page(index, 1, profile, state, 1000)[0],
    );
    expect(new Set(all.slice(0, count).map(feedCardId)).size).toBe(count);
    expect(all[count].round).toBe(2);
    expect(all[count - 1].round).toBe(1);
  });
  it("promotes actual due practice without attaching progress to a legacy ID collision", () => {
    const lesson = courses[0].lessons[0];
    const due = {
      ...state,
      concepts: {
        [lesson.id]: {
          attempts: 1,
          mastery: 30,
          intervalDays: 1,
          dueAt: 900,
          lastPracticedAt: 100,
          lastScore: 0.4,
        },
      },
    };
    const legacy: StreamCourse = {
      ...courses[0],
      id: "legacy",
      lessons: [{ ...lesson, lessonId: undefined }],
    };
    expect(createForYouFeed([legacy]).page(0, 1, profile, due, 1000)[0].reason).toBe(
      "Something to explore",
    );
    const first = createForYouFeed(courses).page(0, 1, profile, due, 1000)[0];
    expect(first.lesson.lessonId).toBe(lesson.id);
    expect(first.format).toBe("challenge");
    expect(first.reason).toContain("practice in Learn");
    const ideas = createForYouFeed([legacy, courses[0]], "ideas").page(
      0,
      30,
      profile,
      due,
      1000,
    );
    expect(ideas[0].lesson.lessonId).toBe(lesson.id);
    expect(ideas[0].reason).toContain("practice in Learn");
    expect(ideas.find((idea) => idea.course === legacy)?.reason).toBe(
      "Something to explore",
    );
  });
  it("handles empty and tiny catalogues and bounds long sessions", () => {
    expect(createForYouFeed([]).page(0, 6, profile, state)).toEqual([]);
    const tiny = [{ ...courses[0], lessons: [courses[0].lessons[0]] }];
    const feed = createForYouFeed(tiny);
    for (let i = 0; i < 300; i += 6)
      expect(feed.page(i, 6, profile, state)).toHaveLength(6);
    expect(feed.startIndex).toBe(180);
    expect(feed.page(174, 6, profile, state)).toEqual([]);
    expect(feed.page(180, 6, profile, state)).toHaveLength(6);
    expect(() => feed.page(301, 1, profile, state)).toThrow();
  });
  it("validates local preferences and bounds exposure without counting it as practice", () => {
    const p = readFeedProfile({
      version: 1,
      configured: "yes",
      interests: [null, "subject:Science", "subject:Science"],
      feedback: { a: 100, b: -1 },
      recent: Array.from({ length: 140 }, (_, i) => String(i)),
    });
    expect(p.configured).toBe(false);
    expect(p.interests).toEqual(["subject:Science"]);
    expect(p.feedback).toEqual({ b: -1 });
    expect(p.recent).toHaveLength(100);
    const entry = createForYouFeed(courses).page(0, 1, profile, state)[0];
    expect(feedSeen(feedSeen(p, entry), entry).recent).toHaveLength(100);
    expect(readFeedProfile({ version: 2 })).toEqual(profile);
  });
});
it("keeps downvoted material to at most one in ten slots when alternatives exist", () => {
  const feed = createForYouFeed(courses);
  const p = feedFeedback(profile, courses[0].id, -1);
  const all = Array.from({ length: 100 }, (_, i) => feed.page(i, 1, p, state)[0]);
  expect(all.filter((e) => e.course.id === courses[0].id).length).toBeLessThanOrEqual(10);
  expect(all.some((e) => e.round > 1)).toBe(true);
});
