import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as courseware from "@brainbuilder/courseware";
import type { DiagramBlock, QuizBlock } from "@brainbuilder/courseware";
import { algorithmLesson, plain } from "@brainbuilder/courseware/kit";
import App from "./App";
import { openAll } from "./design/course/openAll.testing";

function testCourse() {
  const course = structuredClone(courseware.buildAlgorithmsDataStructuresCourse());
  const lesson = course.units[0]!.lessons[0]!;
  lesson.id = "older-lesson";
  const diagram: DiagramBlock = {
    id: "structure-example", kind: "diagram", title: "Follow the directed edges", modality: "watch",
    renderer: { family: "svg", component: "structure-diagram", fallback: "S leads to A; A leads to T.", nativeTarget: "both" },
    prompt: "Compare the route with the frontier.",
    data: {
      alt: "A directed graph with nodes S, A and T. Edges S to A and A to T.",
      caption: "An arrow points from its source to its destination.",
      nodes: [{ id: "s", label: "S", x: 100, y: 80 }, { id: "a", label: "A", x: 300, y: 170 }, { id: "t", label: "T", x: 500, y: 260 }],
      edges: [{ from: "s", to: "a", label: "discover" }, { from: "a", to: "t" }]
    }
  };
  const checks: QuizBlock[] = [1, 2, 3].map(index => ({
    id: `structure-check-${index}`, kind: "quiz", modality: "practice", title: `Check ${index}`, question: `Case ${index}: choose the frontier.`,
    options: [{ id: "queue", label: `Case ${index}: use a queue` }, { id: "stack", label: `Case ${index}: use a stack` }],
    correctOptionId: "queue", feedback: `Case ${index}: correct; the queue explores by distance.`,
    incorrectFeedback: `Case ${index}: revisit the queue; a stack follows one branch.`, xp: 10
  }));
  lesson.blocks = [diagram, ...checks, { id: "structure-reflection", kind: "reflection", modality: "reflect", title: "Explain the choice", prompt: "Explain which frontier finds the fewest edges." }];
  return { course, lesson, diagram, checks };
}

describe("Portable structure lessons on web", () => {
  afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

  it.each(["technique-dfs-bfs-choice", "technique-red-black-insertion", "technique-segment-tree"])("teaches %s with drawings that are also said in words, and asks along the way", (id) => {
    const course = courseware.buildAlgorithmsDataStructuresCourse();
    const lesson = algorithmLesson(id)!, blocks = lesson.sections.flatMap((section) => section.blocks);
    window.history.pushState({}, "", `/courses/${course.id}/lessons/${id}`);
    render(<App />);
    openAll();
    expect(screen.getByRole("heading", { level: 1, name: lesson.title })).toBeInTheDocument();
    const drawings = blocks.flatMap((block) => block.kind === "figure" || block.kind === "walk" ? [block.figure] : []);
    expect(drawings.length).toBeGreaterThan(0);
    for (const { label } of drawings) expect(screen.queryAllByLabelText(label).length + screen.queryAllByText((text) => text.startsWith(label)).length + screen.queryAllByRole("img", { name: new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`) }).length).toBeGreaterThan(0);
    const checks = blocks.filter((block) => block.kind === "check");
    expect(checks.length).toBeGreaterThan(0);
    expect(blocks.filter((block) => ["check", "guess", "order", "sort", "drive", "explain"].includes(block.kind)).length + (lesson.final?.length ?? 0)).toBeGreaterThanOrEqual(3);
    for (const check of checks) expect(screen.getByRole("group", { name: plain(check.ask) })).toBeInTheDocument();
  });

  it("renders directed arrows, a readable caption and the complete text equivalent", () => {
    const { course, lesson, diagram } = testCourse();
    vi.spyOn(courseware, "buildAlgorithmsDataStructuresCourse").mockReturnValue(course);
    window.history.pushState({}, "", `/courses/${course.id}/lessons/${lesson.id}`);
    render(<App />);
    openAll();
    const image = screen.getByRole("img", { name: String(diagram.data.alt) });
    expect(image.getAttribute("viewBox")).toBe("0 0 600 340");
    expect(image.querySelectorAll("line[marker-end]")).toHaveLength(2);
    expect(screen.getByRole("region", { name: `Structure diagram: ${diagram.title}` })).toHaveAttribute("tabindex", "0");
    expect(screen.getByText(String(diagram.data.caption))).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Diagram in words" })).toBeInTheDocument();
    expect(screen.getByText(String(diagram.data.alt))).toBeInTheDocument();
    expect(screen.getByText("Nodes:").closest("p")).toHaveTextContent("Nodes: S; A; T.");
    const relations = screen.getByText("S → A (discover).").closest("ul")!;
    expect(within(relations).getByText("A → T.")).toBeInTheDocument();
  });

  it("keeps completion closed after a wrong answer and opens only after all three checks pass", async () => {
    const user = userEvent.setup();
    const { course, lesson } = testCourse();
    vi.spyOn(courseware, "buildAlgorithmsDataStructuresCourse").mockReturnValue(course);
    window.history.pushState({}, "", `/courses/${course.id}/lessons/${lesson.id}`);
    render(<App />);
    openAll();
    await user.click(screen.getByRole("button", { name: "Case 1: use a queue" }));
    await user.click(screen.getByRole("button", { name: "Case 2: use a stack" }));
    expect(screen.getByText(/Case 2: revisit the queue; a stack follows one branch\./)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Case 3: use a queue" }));
    expect(screen.getByRole("button", { name: "Mark it done" })).toBeDisabled();
    expect(screen.queryByRole("heading", { name: "Lesson done" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Case 2: use a queue" }));
    expect(screen.getByRole("button", { name: "Mark it done" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Mark it done" }));
    expect(screen.getByRole("heading", { name: "Lesson done" })).toBeInTheDocument();
    const enrollment = JSON.parse(localStorage.getItem("brainbuilder.course-enrollments")!)[course.id];
    expect(Object.keys(enrollment.completedLessons)).toEqual([lesson.id]);
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
  });
});
