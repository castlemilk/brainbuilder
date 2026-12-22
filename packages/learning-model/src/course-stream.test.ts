import { describe, expect, it } from "vitest";
import { buildAlgorithmsDataStructuresCourse } from "../../courseware/src/index";
import {
  longCourseStream,
  parseExplainer,
  parseStoryboard,
  streamInventory,
  parseLearningMaterial,
  microLessons,
  microStreamCourses,
  parsePresentation,
} from "./index";
describe("long course adaptation", () => {
  it("accepts only bundled art and supported, available preferred formats", () => {
    const explainer = {question:"What changes?",explanation:"The bag loses one counter.",answer:"Recount the remaining counters."};
    expect(parsePresentation({artwork:"chance-table",feedFormat:"slides",explainer})).toEqual({artwork:"chance-table",feedFormat:"slides",explainer});
    for (const invalid of [
      {artwork:"https://example.com/image.png"},
      {artwork:"../outside"},
      {feedFormat:["read"]},
      {feedFormat:"video"},
      {feedFormat:"story",explainer},
      {feedFormat:"slides"},
    ]) expect(() => parsePresentation(invalid)).toThrow();
  });
  it("uses the preferred lesson format once in both course and general inventories", () => {
    const courses = microStreamCourses([{...microLessons[0],presentation:{artwork:"draw-and-return",feedFormat:"challenge"}}]);
    expect(courses[0].lessons[0].art).toBe("draw-and-return");
    for (const id of [undefined,courses[0].id]) {
      const entries = streamInventory(courses,id);
      expect(entries).toHaveLength(1);
      expect(entries[0].format).toBe("challenge");
    }
  });
  it("keeps authored slide answers once and adds a missing answer without changing imported slides", () => {
    const explainer = {
      question: "When is this useful?",
      explanation: "The setup explains the condition.",
      answer: "Use the direct scan when preprocessing is unnecessary.",
    };
    const authored = [
      { title: "The setup", body: "Start with an unsorted list." },
      { title: "A case", body: "Compare values in order." },
    ];
    const before = JSON.stringify(authored);
    const adapt = (slides: typeof authored) =>
      microStreamCourses([
        { ...microLessons[0], presentation: { explainer, slides } },
      ])[0].lessons[0].slides;
    const completed = adapt(authored);
    expect(completed.at(-1)?.body).toBe(explainer.answer);
    expect(completed).toHaveLength(3);
    expect(JSON.stringify(authored)).toBe(before);
    const withAnswer = [
      ...authored,
      {
        title: "What this means",
        body: `Conclusion: ${explainer.answer.replaceAll(" ", "\n")}\nThis is why setup cost matters.`,
      },
    ];
    expect(adapt(withAnswer)).toEqual(withAnswer);
    expect(adapt(withAnswer)).toHaveLength(3);
  });
  it("keeps long source explanations readable without dropping the story", () => {
    const first = "A supporting fact. ".repeat(45).trim();
    const second = "More supporting detail. ".repeat(40).trim();
    const source = {
      id: "long-course",
      title: "Long course",
      subtitle: "Source",
      units: [
        {
          id: "unit",
          title: "Unit",
          summary: "Unit",
          lessons: [
            {
              id: "long-lesson",
              title: "Long explanation",
              summary: "Intro",
              outcomes: ["Explain the topic"],
              blocks: [
                { kind: "text", title: "Explanation", body: [first, second] },
                {
                  kind: "quiz",
                  title: "Check",
                  question: "What follows?",
                  options: [
                    { id: "yes", label: "This result" },
                    { id: "no", label: "Another result" },
                  ],
                  correctOptionId: "yes",
                  feedback: "Correct. The supporting facts imply this result.",
                  incorrectFeedback: "Revisit the supporting facts.",
                },
              ],
            },
          ],
        },
      ],
    };
    const lesson = longCourseStream(source)[0].lessons[0];
    expect(parseExplainer(lesson.explainer)).toBeTruthy();
    expect(lesson.explainer?.explanation).toBe(first);
    expect(lesson.context?.[0].body).toBe(second);
    expect(lesson.slides.map((s) => s.body)).toEqual([
      first,
      second,
      lesson.explainer!.answer,
    ]);
    expect(lesson.story).toBeDefined();
    expect(parseStoryboard(lesson.story)).toBeTruthy();
  });
  it("recovers blank source paragraphs and separates long answer reasoning without losing it", () => {
    const label = "A valid answer label ".repeat(10).trim();
    const feedback = "This reasoning supports the result. ".repeat(38).trim();
    const source = {
      id: "bounded",
      title: "Bounded",
      subtitle: "Source",
      units: [
        {
          id: "unit",
          title: "Unit",
          summary: "Unit",
          lessons: [
            {
              id: "blank",
              title: "Blank paragraphs",
              summary: "A usable summary.",
              outcomes: [],
              blocks: [{ kind: "text", title: "Read", body: ["   "] }],
            },
            {
              id: "long-answer",
              title: "Long answer",
              summary: "Intro",
              outcomes: [],
              blocks: [
                {
                  kind: "text",
                  title: "Read",
                  body: ["Short supporting fact."],
                },
                {
                  kind: "quiz",
                  title: "Check",
                  question: "What follows?",
                  options: [
                    { id: "yes", label },
                    { id: "no", label: "Another result" },
                  ],
                  correctOptionId: "yes",
                  feedback,
                  incorrectFeedback: "Review the reasoning.",
                },
              ],
            },
          ],
        },
      ],
    };
    const [blank, long] = longCourseStream(source)[0].lessons;
    expect(blank.idea).toBe("A usable summary.");
    expect(long.takeaway).toBe(label);
    expect(long.slides.map((s) => s.body).join("\n")).toContain(feedback);
    expect(parseExplainer(long.explainer)).toBeTruthy();
    expect(parseStoryboard(long.story)).toBeTruthy();
  });
  it("turns linear search into a complete question, worked explanation and answer", () => {
    const source = buildAlgorithmsDataStructuresCourse();
    const lessons = longCourseStream(source).flatMap((c) => c.lessons);
    const linear = lessons.find((l) => l.id === "linear-search")!;
    expect(linear.explainer?.question).toBe(
      "When is linear search the right tool?",
    );
    expect(linear.explainer?.explanation).toContain("[9, 3, 6, 1]");
    expect(linear.explainer?.steps?.at(-1)?.body).toContain(
      "Return index 2 after three comparisons",
    );
    expect(linear.takeaway).toContain("one-off lookup in unsorted data");
    expect(linear.slides.at(-1)?.body).toBe(linear.explainer?.answer);
    const example = linear.story?.scenes.find((s) => s.id === "example");
    expect(example?.kind).toBe("explain");
    if (example?.kind === "explain") {
      expect(example.beats.map((b) => b.caption)).toEqual(
        linear.explainer?.steps?.map((s) => s.body),
      );
      expect(example.beats.map((b) => b.visual.emphasis)).toEqual([0, 1, 2]);
    }
    for (const original of source.units.flatMap((u) => u.lessons)) {
      const adapted = lessons.find((l) => l.id === original.id)!;
      expect(original.outcomes).not.toContain(adapted.takeaway);
      if (adapted.explainer)
        expect(parseExplainer(adapted.explainer)).toEqual(adapted.explainer);
    }
  });
  it("uses authored quiz IDs for answers and does not invent questions for text-only lessons", () => {
    const source = {
      id: "example",
      title: "Example",
      subtitle: "Example",
      units: [
        {
          id: "unit",
          title: "Unit",
          summary: "Unit",
          lessons: [
            {
              id: "quiz",
              title: "Quiz",
              summary: "Definition",
              outcomes: ["Explain the result"],
              blocks: [
                {
                  kind: "text",
                  title: "Reasoning",
                  body: ["First supporting fact.", "Second supporting fact."],
                },
                {
                  kind: "quiz",
                  title: "Check",
                  question: "Which result follows?",
                  options: [
                    { id: "wrong", label: "Wrong result" },
                    { id: "right", label: "Right result" },
                  ],
                  correctOptionId: "right",
                  feedback: "Correct. Here is why it follows.",
                  incorrectFeedback: "Look at the second fact.",
                },
              ],
            },
            {
              id: "text",
              title: "Text",
              summary: "A complete explanation.",
              outcomes: ["Explain the topic"],
              blocks: [],
            },
          ],
        },
      ],
    };
    const [quiz, text] = longCourseStream(source)[0].lessons;
    expect(quiz.explainer?.answer).toBe(
      "Right result. Here is why it follows.",
    );
    expect(quiz.explainer?.explanation).toContain("Second supporting fact.");
    expect(quiz.explainer?.steps).toBeUndefined();
    expect(text.explainer).toBeUndefined();
    expect(text.takeaway).toBe("A complete explanation.");
  });
  it("retains complete imported explainers and rejects unresolved or oversized chunks", () => {
    const explainer = {
      question: "When is this useful?",
      explanation: "A concrete reason.",
      steps: [
        { title: "Input", body: "A specific input." },
        { title: "Result", body: "The resulting output." },
      ],
      answer: "Use it under these conditions because of that reason.",
    };
    const pack = (value: unknown) =>
      JSON.stringify({
        lessons: [{ ...microLessons[0], presentation: { explainer: value } }],
      });
    const parsed = parseLearningMaterial(pack(explainer));
    expect(microStreamCourses(parsed)[0].lessons[0].explainer).toEqual(
      explainer,
    );
    for (const invalid of [
      { ...explainer, answer: "" },
      { ...explainer, explanation: undefined },
      { ...explainer, question: "?".repeat(301) },
      { ...explainer, steps: [explainer.steps[0]] },
      { ...explainer, invented: true },
    ]) {
      expect(() => parseLearningMaterial(pack(invalid))).toThrow();
    }
  });
  it("keeps course identity and subject in independent unit streams", () => {
    const source = buildAlgorithmsDataStructuresCourse();
    const a = longCourseStream({ ...source, id: "first" }, "Science");
    const b = longCourseStream({ ...source, id: "second" }, "History");
    expect(a[0].id).not.toBe(b[0].id);
    expect(a[0].lessons[0].subject).toBe("Science");
    expect(b[0].lessons[0].art).toBe("history-archive");
    expect(streamInventory([...a, ...b]).length).toBe(
      streamInventory(a).length + streamInventory(b).length,
    );
  });
  it("keeps published course stories within the schema and preserves wrong-answer feedback", () => {
    const source = buildAlgorithmsDataStructuresCourse();
    const courses = longCourseStream(source, "Software engineering");
    let count = 0;
    for (const course of courses)
      for (const lesson of course.lessons) {
        if (!lesson.story) continue;
        count++;
        expect(parseStoryboard(lesson.story)).toBeTruthy();
        const original = source.units
          .flatMap((u) => u.lessons)
          .find((l) => l.id === lesson.id)!;
        const quiz = original.blocks.find((b) => b.kind === "quiz");
        const check = lesson.story.scenes.find((s) => s.kind === "checkpoint");
        if (quiz?.kind === "quiz" && check?.kind === "checkpoint") {
          check.options.forEach((o, i) => {
            if (!o.correct)
              expect(o.feedback).toBe(
                quiz.optionFeedback?.[quiz.options[i].id] ??
                  quiz.incorrectFeedback,
              );
          });
        }
      }
    expect(count).toBeGreaterThan(10);
  });
});
