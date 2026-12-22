import { describe, expect, it } from "vitest";
import {
  buildAlgorithmsDataStructuresCourse,
  buildRendererManifest,
  computeCourseCoverage,
  type CourseBlock,
  findInteractiveBlocks,
  findLesson,
  getLessonLearningGuide,
  scoreCourseCheck,
  validateCourse
} from "./index";

function expectSubstantialGuideField(value: string, label: string) {
  expect(value.trim(), label).toBeTruthy();
  expect(value.trim().split(/\s+/).length, label).toBeGreaterThanOrEqual(8);
}

describe("courseware framework", () => {
  it("builds a complete algorithms and data structures course with exhaustive content modalities", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    const coverage = computeCourseCoverage(course);

    expect(course.id).toBe("algorithms-data-structures");
    expect(course.units.map((unit) => unit.title)).toEqual([
      "Mental Models & Complexity",
      "Arrays, Strings & Linked Lists",
      "Stacks, Queues & Hash Tables",
      "Trees & Heaps",
      "Graphs",
      "Sorting, Searching & Selection",
      "Dynamic Programming & Greedy Strategy",
      "Sorting Algorithms in Practice",
      "Searching Algorithms in Practice",
      "Binary Search Trees",
      "Graphs & Dynamic Programming",
      "Advanced Patterns Studio",
      "Coding Challenges",
      "Sequences & Hashing: Problem-Solving Techniques",
      "Stacks & Linked Structures: Problem-Solving Techniques",
      "Trees & Heaps: Problem-Solving Techniques",
      "Graphs: Problem-Solving Techniques",
      "Search & Backtracking: Problem-Solving Techniques",
      "Dynamic Programming: Problem-Solving Techniques",
      "Greedy & Advanced Structures: Problem-Solving Techniques",
      "Capstone Interview Arcade"
    ]);
    expect(coverage.lessonCount).toBeGreaterThanOrEqual(44);
    expect(coverage.blockKinds).toEqual(expect.arrayContaining(["text", "audio", "diagram", "simulation", "code-trace", "quiz", "lab", "reflection", "project"]));
    expect(coverage.rendererFamilies).toEqual(expect.arrayContaining(["svg", "d3", "three", "skia", "anime"]));
    expect(coverage.assessmentCount).toBeGreaterThanOrEqual(12);
  });

  it("validates authoring rules for micro lessons and renderer fallbacks", () => {
    const course = buildAlgorithmsDataStructuresCourse();

    expect(validateCourse(course)).toEqual({
      valid: true,
      errors: [],
      warnings: []
    });
  });

  it("finds lessons and interactive blocks by stable ids for routed drilldowns", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    const lesson = findLesson(course, "binary-search-invariants");
    const interactions = findInteractiveBlocks(course);

    expect(lesson?.title).toBe("Binary Search Invariants");
    expect(lesson?.blocks.some((block) => block.kind === "diagram" && block.renderer.family === "d3")).toBe(true);
    expect(interactions.map((block) => block.id)).toEqual(expect.arrayContaining([
      "binary-search-window",
      "tree-rotation-3d",
      "dp-grid-fill",
      "greedy-intervals-rail",
      "backtrack-decision-tree",
      "union-find-merge",
      "topo-peel-layers",
      "coin-change-stage",
      "edit-distance-stage"
    ]));
  });

  it("teaches advanced patterns with runnable coding labs", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    const lessons = course.units.flatMap((unit) => unit.lessons);

    for (const lessonId of ["greedy-intervals", "backtracking-prune", "union-find-components", "topological-order", "coin-change", "edit-distance"]) {
      const lesson = findLesson(course, lessonId);
      expect(lesson, `${lessonId} exists`).toBeTruthy();
      const lab = lesson?.blocks.find((block): block is Extract<CourseBlock, { kind: "lab" }> => block.kind === "lab");
      expect(lab?.starterCode, `${lessonId} has starter code`).toBeTruthy();
      expect(lab?.testCases?.length, `${lessonId} has runnable test cases`).toBeGreaterThanOrEqual(3);
      expect(lab?.hints?.length, `${lessonId} has progressive hints`).toBeGreaterThanOrEqual(3);
      expect(lesson?.blocks.some((block) => block.kind === "audio"), `${lessonId} has an audio brief`).toBe(true);
      const guide = lesson ? getLessonLearningGuide(lesson) : undefined;
      expect(guide?.workedExample, `${lessonId} has an authored worked example`).not.toMatch(/^Use one tiny input/);
      expect(guide?.mentalModel, `${lessonId} has an authored mental model`).not.toMatch(/^Treat /);
    }

    const greedyLab = findLesson(course, "greedy-intervals")?.blocks.find((block) => block.kind === "lab");
    expect(greedyLab && greedyLab.kind === "lab" ? greedyLab.testCases?.[0] : undefined).toEqual({
      args: [[1, 2, 3, 5, 8], [4, 6, 7, 8, 10]],
      expected: 3
    });
  });

  it("gives every coding lab progressive hints", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    const codingLabs = course.units
      .flatMap((unit) => unit.lessons)
      .flatMap((lesson) => lesson.blocks)
      .filter((block): block is Extract<CourseBlock, { kind: "lab" }> => block.kind === "lab" && Boolean(block.starterCode));

    expect(codingLabs.map((lab) => lab.id)).toEqual(expect.arrayContaining([
      "challenge-two-sum-lab",
      "challenge-merge-arrays-lab",
      "challenge-bubble-impl-lab",
      "greedy-intervals-lab",
      "backtracking-prune-lab",
      "union-find-components-lab",
      "topological-order-lab",
      "dijkstra-lab",
      "bst-insert-lab",
      "dp-knapsack-lab",
      "coin-change-lab",
      "edit-distance-lab"
    ]));
    for (const lab of codingLabs) {
      expect(lab.hints?.length, `${lab.id} carries at least three hints`).toBeGreaterThanOrEqual(3);
      expect(lab.hints?.every((hint) => hint.trim().length > 20), `${lab.id} hints are substantive`).toBe(true);
    }
  });

  it("scores embedded checks with feedback and xp for course progress", () => {
    const course = buildAlgorithmsDataStructuresCourse();

    expect(scoreCourseCheck(course, "binary-search-check", "halve-space")).toEqual({
      correct: true,
      xpAwarded: 12,
      feedback: "Right. The invariant keeps the answer inside the remaining sorted window.",
      nextBlockId: "binary-search-window"
    });
    expect(scoreCourseCheck(course, "binary-search-check", "scan-left")).toMatchObject({
      correct: false,
      xpAwarded: 0
    });
  });

  it("builds a renderer manifest for web, native, motion, and fallback planning", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    const manifest = buildRendererManifest(course);

    expect(manifest.map((entry) => entry.family)).toEqual(["anime", "d3", "skia", "svg", "three"]);
    expect(manifest.find((entry) => entry.family === "d3")).toMatchObject({
      webReady: true,
      mobileReady: false,
      fallbackReady: true
    });
    expect(manifest.find((entry) => entry.family === "skia")).toMatchObject({
      webReady: false,
      mobileReady: true,
      fallbackReady: true
    });
    expect(manifest.every((entry) => entry.blockCount > 0)).toBe(true);
  });

  it("provides a deep learning guide for every lesson in the path", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    const lessons = course.units.flatMap((unit) => unit.lessons);

    for (const lesson of lessons) {
      const guide = getLessonLearningGuide(lesson);
      expectSubstantialGuideField(guide.why, `${lesson.id} has a why`);
      expectSubstantialGuideField(guide.mentalModel, `${lesson.id} has a mental model`);
      expectSubstantialGuideField(guide.workedExample, `${lesson.id} has a worked example`);
      expectSubstantialGuideField(guide.commonTrap, `${lesson.id} has a common trap`);
      expectSubstantialGuideField(guide.practicePrompt, `${lesson.id} has a practice prompt`);
      expectSubstantialGuideField(guide.explainBack, `${lesson.id} has an explain-back prompt`);
    }

    expect(getLessonLearningGuide(findLesson(course, "binary-search-invariants")!).mentalModel).toMatch(/sorted window/i);
    expect(getLessonLearningGuide(findLesson(course, "tree-rotations")!).workedExample).toMatch(/inorder/i);
    expect(getLessonLearningGuide(findLesson(course, "dp-table-fill")!).practicePrompt).toMatch(/dependency/i);
  });

  it("keeps concept lessons specific enough to teach, not generic placeholders", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    const lessons = course.units.flatMap((unit) => unit.lessons);
    const conceptLessons = lessons.filter((lesson) => lesson.blocks.some((block) => block.kind === "diagram" && block.renderer.component === "concept-map"));

    expect(conceptLessons.length).toBeGreaterThanOrEqual(12);

    for (const lesson of conceptLessons) {
      const textBlock = lesson.blocks.find((block): block is Extract<CourseBlock, { kind: "text" }> => block.kind === "text");
      const audioBlock = lesson.blocks.find((block): block is Extract<CourseBlock, { kind: "audio" }> => block.kind === "audio");
      const diagramBlock = lesson.blocks.find((block): block is Extract<CourseBlock, { kind: "diagram" }> => block.kind === "diagram" && block.renderer.component === "concept-map");
      const quizBlock = lesson.blocks.find((block): block is Extract<CourseBlock, { kind: "quiz" }> => block.kind === "quiz");

      expect(textBlock?.body.join(" ").split(/\s+/).length, `${lesson.id} has enough written explanation`).toBeGreaterThanOrEqual(38);
      expect(audioBlock?.script.split(/\s+/).length, `${lesson.id} has enough audio explanation`).toBeGreaterThanOrEqual(25);

      expect(diagramBlock && "nodes" in diagramBlock.data ? diagramBlock.data.nodes : undefined, `${lesson.id} has specific stage labels`).not.toEqual(["input", "state", "operation", "output"]);
      expect(diagramBlock && "feedback" in diagramBlock.data && Array.isArray(diagramBlock.data.feedback) ? diagramBlock.data.feedback.length : 0, `${lesson.id} has stage feedback`).toBeGreaterThanOrEqual(4);
      expect(diagramBlock && "invariant" in diagramBlock.data ? String(diagramBlock.data.invariant).trim().length : 0, `${lesson.id} names the visual invariant`).toBeGreaterThan(30);

      expect(quizBlock?.question, `${lesson.id} has a specific quiz question`).not.toMatch(/^What keeps .* reliable\?$/);
      expect(quizBlock?.feedback, `${lesson.id} has specific quiz feedback`).not.toBe("Right. The operation works because the invariant survives each step.");
    }
  });
});
