import type { MicroGame, MicroLesson } from "./adaptive";
import { artworkForLesson, artworkForSubject, type LearningArtworkKey } from "./artwork";
import {
  parseStoryboard,
  parseExplainer,
  type LearningExplainer,
  type LearningSlide,
  type Storyboard,
} from "./storyboard";

export type StreamFormat = "read" | "slides" | "story" | "challenge";
export type StreamLesson = {
  id: string;
  subject: string;
  title: string;
  idea: string;
  example: string;
  takeaway: string;
  course?: MicroLesson["course"];
  presentation?: MicroLesson["presentation"];
  explainer?: LearningExplainer;
  context?: LearningSlide[];
  slides: LearningSlide[];
  story?: Storyboard;
  games: MicroGame[];
  lessonId?: string;
  path: string;
  art: LearningArtworkKey;
  preferredFormat?: StreamFormat;
};
export type StreamCourse = {
  id: string;
  title: string;
  summary: string;
  lessons: StreamLesson[];
  path: string;
};
export type StreamEntry = {
  key: string;
  index: number;
  round: number;
  format: StreamFormat;
  lesson: StreamLesson;
  course: StreamCourse;
};
export const streamFormats: Record<StreamFormat, string> = {
  read: "Read & reflect",
  slides: "Swipe through",
  story: "Guided carousel",
  challenge: "Try a challenge",
};
export function storyboardForLesson(
  lesson: MicroLesson,
): Storyboard | undefined {
  if (lesson.presentation?.story) return lesson.presentation.story;
  const choice = lesson.games.find((g) => g.kind === "choice");
  const order = lesson.games.find((g) => g.kind === "order");
  if (!choice || choice.kind !== "choice") return undefined;
  const explainer = lesson.presentation?.explainer;
  const idea = explainer?.explanation ?? lesson.idea;
  const takeaway = explainer?.answer ?? lesson.takeaway;
  const items =
    explainer?.steps?.map((s) => s.title) ??
    (order?.kind === "order" ? order.items : [lesson.example]);
  const excerpt = (value: string) =>
    value.length <= 300 ? value : value.slice(0, 297) + "…";
  const generated: Storyboard = {
    version: 1,
    id: lesson.id,
    revision: 1,
    title: lesson.title,
    entry: "idea",
    scenes: [
      {
        id: "idea",
        kind: "explain",
        title: explainer ? "Explore the question" : "The idea",
        durationMs: 10000,
        beats: [
          {
            atMs: 0,
            caption: idea,
            visual: {
              kind: "statement",
              items: [excerpt(explainer?.question ?? lesson.idea)],
              emphasis: 0,
            },
          },
          {
            atMs: 3000,
            caption: idea,
            visual: {
              kind: "statement",
              items: [excerpt(explainer?.explanation ?? lesson.takeaway)],
              emphasis: 0,
            },
          },
        ],
        next: "example",
      },
      {
        id: "example",
        kind: "explain",
        title: explainer?.steps
          ? "Follow the worked example"
          : "See the relationship",
        durationMs: items.length * 5000,
        beats: items.map((item, i) => ({
          atMs: i * 5000,
          caption:
            explainer?.steps?.[i].body ?? (i === 0 ? lesson.example : item),
          visual: {
            kind:
              items.length > 7 ? ("statement" as const) : ("steps" as const),
            items: items.length > 7 ? [excerpt(item)] : items.map(excerpt),
            emphasis: items.length > 7 ? 0 : i,
          },
        })),
        next: "predict",
      },
      {
        id: "predict",
        kind: "checkpoint",
        title: "Pause & predict",
        prompt: choice.prompt,
        options: choice.options.map((label, i) => ({
          id: `option-${i}`,
          label,
          correct: i === choice.answer,
          feedback: choice.explanation,
          next: i === choice.answer ? "takeaway" : "reframe",
        })),
      },
      {
        id: "reframe",
        kind: "explain",
        title: "Look at it this way",
        durationMs: 10000,
        beats: [
          {
            atMs: 0,
            caption: choice.explanation,
            visual: {
              kind: "statement",
              items: [excerpt(choice.options[choice.answer])],
              emphasis: 0,
            },
          },
        ],
        next: "takeaway",
      },
      {
        id: "takeaway",
        kind: "explain",
        title: explainer ? "The answer" : "Take this with you",
        durationMs: 7000,
        beats: [
          {
            atMs: 0,
            caption: takeaway,
            visual: {
              kind: "statement",
              items: [excerpt(takeaway)],
              emphasis: 0,
            },
          },
        ],
        next: null,
      },
    ],
  };
  try {
    return parseStoryboard(generated);
  } catch {
    return undefined;
  }
}
export function microStreamCourses(lessons: MicroLesson[]): StreamCourse[] {
  const groups = new Map<string, MicroLesson[]>();
  for (const lesson of lessons) {
    const id = lesson.course
      ? `course:${lesson.course.id}`
      : `micro:${lesson.subject}`;
    groups.set(id, [...(groups.get(id) ?? []), lesson]);
  }
  return [...groups].map(([id, grouped]) => {
    const named = grouped[0].course;
    const ordered = named
      ? [...grouped].sort((a, b) => a.course!.position - b.course!.position)
      : grouped;
    return {
      id,
      title: named?.title ?? grouped[0].subject,
      summary:
        named?.summary ??
        "One idea at a time. Read, explore, then put it to work.",
      path: named
        ? `/learn?course=${encodeURIComponent(named.id)}&start=1`
        : `/learn?subject=${encodeURIComponent(grouped[0].subject)}`,
      lessons: ordered.map((l) => ({
        ...l,
        explainer: l.presentation?.explainer,
        lessonId: l.id,
        path: `/learn?lesson=${encodeURIComponent(l.id)}&start=1`,
        art: artworkForLesson(l),
        preferredFormat: l.presentation?.feedFormat,
        slides: withAnswerSlide(
          l.presentation?.slides ??
            (l.presentation?.explainer
              ? explainerSlides(l.presentation.explainer)
              : [
                  { title: "The idea", body: l.idea },
                  { title: "A concrete example", body: l.example },
                  { title: "Take it with you", body: l.takeaway },
                ]),
          l.presentation?.explainer?.answer,
        ),
        story: storyboardForLesson(l),
      })),
    };
  });
}

/** Authored decks own their answer; add a closing slide only when it is missing. */
function withAnswerSlide(
  slides: LearningSlide[],
  answer?: string,
): LearningSlide[] {
  const normalize = (value: string) => value.replace(/\s+/g, " ").trim();
  return !answer ||
    slides.some((slide) => normalize(slide.body).includes(normalize(answer)))
    ? slides
    : [...slides, { title: "The answer", body: answer }];
}

function explainerSlides(explainer: LearningExplainer): LearningSlide[] {
  return [
    { title: "The explanation", body: explainer.explanation },
    ...(explainer.steps ?? []),
    { title: "The answer", body: explainer.answer },
  ];
}

/** Preserve source text while keeping each reader/story caption within its contract. */
function explanationPages(slides: LearningSlide[]): LearningSlide[] {
  const pages: LearningSlide[] = [];
  let current = "";
  for (const { body } of slides) {
    let rest = body.trim();
    while (rest) {
      const room = 1500 - current.length - (current ? 2 : 0);
      if (rest.length <= room) {
        current += (current ? "\n\n" : "") + rest;
        break;
      }
      if (current) {
        pages.push({ title: "The explanation", body: current });
        current = "";
        continue;
      }
      const boundary = rest.lastIndexOf(" ", 1500);
      const cut = boundary > 0 ? boundary : 1500;
      pages.push({ title: "The explanation", body: rest.slice(0, cut) });
      rest = rest.slice(cut).trimStart();
    }
  }
  if (current) pages.push({ title: "The explanation", body: current });
  return pages;
}

/** Structural adapter keeps courseware independent of this package and preserves authored order. */
export function longCourseStream(
  course: {
    id: string;
    title: string;
    subtitle: string;
    units: {
      id: string;
      title: string;
      summary: string;
      lessons: {
        id: string;
        title: string;
        summary: string;
        outcomes: string[];
        blocks: unknown[];
        explainer?: LearningExplainer;
      }[];
    }[];
  },
  subject = course.title,
): StreamCourse[] {
  return course.units.map((unit) => ({
    id: `unit:${course.id}:${unit.id}`,
    title: unit.title,
    summary: unit.summary,
    path: `/courses/${course.id}`,
    lessons: unit.lessons.map((l) => {
      const blocks = l.blocks as {
        kind: string;
        title: string;
        body?: string[];
        question?: string;
        options?: { id: string; label: string }[];
        correctOptionId?: string;
        feedback?: string;
        incorrectFeedback?: string;
        optionFeedback?: Record<string, string>;
      }[];
      const slides = blocks
        .filter((b) => b.kind === "text")
        .flatMap((b) =>
          (b.body ?? []).map((body) => ({ title: b.title, body })),
        );
      const games: MicroGame[] = blocks
        .filter(
          (b) =>
            b.kind === "quiz" &&
            b.options?.some((o) => o.id === b.correctOptionId),
        )
        .map((b) => ({
          kind: "choice",
          prompt: b.question!,
          options: b.options!.map((o) => o.label),
          answer: b.options!.findIndex((o) => o.id === b.correctOptionId),
          explanation: b.feedback!.replace(
            /^(right|correct|yes)[.!,:]?\s*/i,
            "",
          ),
        }));
      const quiz = blocks.find(
        (b) =>
          b.kind === "quiz" &&
          b.question &&
          b.options?.some((o) => o.id === b.correctOptionId),
      );
      const correctLabel = quiz?.options?.find(
        (o) => o.id === quiz.correctOptionId,
      )?.label;
      // Only authored answers can resolve a question. Learning outcomes describe a goal.
      const fullAnswer = correctLabel
        ? [
            correctLabel,
            quiz?.feedback?.replace(/^(right|correct|yes)[.!,:]?\s*/i, ""),
          ]
            .filter(Boolean)
            .join(". ")
        : undefined;
      const answer =
        fullAnswer && fullAnswer.length <= 1500 ? fullAnswer : correctLabel;
      const pages = explanationPages([
        ...slides,
        ...(fullAnswer && fullAnswer.length > 1500 && quiz?.feedback
          ? [
              {
                title: "Why this answer follows",
                body: quiz.feedback.replace(
                  /^(right|correct|yes)[.!,:]?\s*/i,
                  "",
                ),
              },
            ]
          : []),
      ]);
      if (!pages.length)
        pages.push(
          ...explanationPages([
            { title: "The explanation", body: l.summary.trim() || l.title },
          ]),
        );
      const explainer = l.explainer
        ? parseExplainer(l.explainer)
        : quiz &&
            answer &&
            quiz.question!.length <= 300 &&
            answer.length <= 1500
          ? parseExplainer({
              question: quiz.question!,
              explanation: pages[0].body,
              answer,
            })
          : undefined;
      const material: MicroLesson = {
        id: l.id,
        subject,
        title: l.title,
        idea: explainer?.explanation ?? pages[0].body,
        example:
          explainer?.steps?.map((s) => s.body).join(" ") ??
          pages[1]?.body ??
          pages[0].body,
        takeaway: explainer?.answer ?? answer ?? pages.at(-1)!.body,
        games,
        ...(explainer ? { presentation: { explainer } } : {}),
      };
      const story = storyboardForLesson(material);
      const checkpoint = story?.scenes.find((s) => s.kind === "checkpoint");
      if (checkpoint?.kind === "checkpoint" && quiz?.options)
        checkpoint.options.forEach((option, i) => {
          const authored = quiz.options![i];
          option.feedback =
            quiz.optionFeedback?.[authored.id] ??
            (option.correct
              ? quiz.feedback!
              : (quiz.incorrectFeedback ?? material.games[0].explanation));
        });
      return {
        ...material,
        explainer,
        context: !l.explainer && pages.length > 1 ? pages.slice(1) : undefined,
        art: artworkForSubject(subject),
        path: `/courses/${course.id}/lessons/${l.id}`,
        slides: l.explainer
          ? explainerSlides(l.explainer)
          : explainer
            ? [...pages, { title: "The answer", body: explainer.answer }]
            : pages.length
              ? pages
              : [
                  { title: "The idea", body: l.summary },
                  {
                    title: "Take it with you",
                    body: material.takeaway,
                  },
                ],
        story,
      };
    }),
  }));
}
export function lessonFormats(lesson: StreamLesson): StreamFormat[] {
  if (lesson.preferredFormat) return [lesson.preferredFormat];
  return [
    "read",
    "slides",
    ...(lesson.story ? ["story" as const] : []),
    ...(lesson.games.length ? ["challenge" as const] : []),
  ];
}
type StreamItem = Pick<StreamEntry, "course" | "lesson" | "format">;

/** A format is a way to open a lesson, not an additional recommendation. */
export function streamIdeas(
  courses: StreamCourse[],
  courseId?: string,
): StreamItem[] {
  const selected = courseId
    ? courses.filter((c) => c.id === courseId)
    : courses;
  // Take the first lesson from each course before moving to the second.
  const ideas: StreamItem[] = [];
  const seen = new Set<string>();
  const length = Math.max(0, ...selected.map((course) => course.lessons.length));
  for (let i = 0; i < length; i++) {
    for (const course of selected) {
      const lesson = course.lessons[i];
      if (!lesson) continue;
      const id = JSON.stringify([course.id, lesson.id]);
      if (seen.has(id)) continue;
      seen.add(id);
      ideas.push({ course, lesson, format: lesson.preferredFormat ?? "read" });
    }
  }
  return ideas;
}

export function streamInventory(
  courses: StreamCourse[],
  courseId?: string,
): StreamItem[] {
  const ideas = streamIdeas(courses, courseId);
  if (courseId)
    return ideas.flatMap((item) =>
      lessonFormats(item.lesson).map((format) => ({ ...item, format })),
    );
  // Preserve the rotating card order for clients that browse by format.
  const passes: StreamItem[][] = [];
  ideas.forEach((item, index) => {
    const formats = lessonFormats(item.lesson);
    formats.forEach((_, pass) => {
      (passes[pass] ??= []).push({
        ...item,
        format: formats[(index + pass) % formats.length],
      });
    });
  });
  return passes.flat();
}
export function streamPage(
  courses: StreamCourse[],
  cursor = 0,
  size = 6,
  courseId?: string,
  review = false,
): StreamEntry[] {
  if (
    !Number.isSafeInteger(cursor) ||
    cursor < 0 ||
    !Number.isInteger(size) ||
    size < 1 ||
    size > 30
  )
    throw new Error("Invalid stream page.");
  const pool = streamInventory(courses, courseId);
  if (!pool.length) return [];
  const count =
    courseId && !review
      ? Math.min(size, Math.max(0, pool.length - cursor))
      : size;
  return Array.from({ length: count }, (_, i) => {
    const index = cursor + i;
    const item = pool[index % pool.length];
    return {
      ...item,
      index,
      round: Math.floor(index / pool.length) + 1,
      key: `${courseId ?? "discover"}:${index}:${item.lesson.id}:${item.format}`,
    };
  });
}
