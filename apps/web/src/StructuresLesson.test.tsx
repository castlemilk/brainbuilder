import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as courseware from "@brainbuilder/courseware";
import type { DiagramBlock, QuizBlock } from "@brainbuilder/courseware";
import App from "./App";

function testCourse() {
  const course = structuredClone(courseware.buildAlgorithmsDataStructuresCourse());
  const lesson = course.units[0]!.lessons[0]!;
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

  it.each(["technique-dfs-bfs-choice", "technique-red-black-insertion", "technique-segment-tree"])("renders the authored diagram and three checks for %s", (id) => {
    const course = courseware.buildAlgorithmsDataStructuresCourse();
    const lesson = courseware.findLesson(course, id)!;
    const diagram = lesson.blocks.find((block): block is DiagramBlock => block.kind === "diagram")!;
    window.history.pushState({}, "", `/courses/${course.id}/lessons/${lesson.id}`);
    render(<App />);
    const image = screen.getByRole("img", { name: String(diagram.data.alt) });
    expect(image.querySelectorAll("rect")).toHaveLength((diagram.data.nodes as unknown[]).length);
    expect(image.querySelectorAll("line[marker-end]")).toHaveLength((diagram.data.edges as unknown[]).length);
    expect(screen.getByText(String(diagram.data.caption))).toBeInTheDocument();
    expect(screen.getByText(String(diagram.data.alt))).toBeInTheDocument();
    const checks = lesson.blocks.filter((block): block is QuizBlock => block.kind === "quiz");
    expect(checks).toHaveLength(3);
    for (const check of checks) expect(screen.getByRole("heading", { name: check.question })).toBeInTheDocument();
  });

  it("renders directed arrows, a readable caption and the complete text equivalent", () => {
    const { course, lesson, diagram } = testCourse();
    vi.spyOn(courseware, "buildAlgorithmsDataStructuresCourse").mockReturnValue(course);
    window.history.pushState({}, "", `/courses/${course.id}/lessons/${lesson.id}`);
    render(<App />);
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
    await user.click(screen.getByRole("button", { name: /enroll in course/i }));
    await user.click(screen.getByRole("radio", { name: "Case 1: use a queue" }));
    await user.click(within(screen.getByRole("radio", { name: "Case 1: use a queue" }).closest("article")!).getByRole("button", { name:"Check answer" }));
    await user.click(screen.getByRole("radio", { name: "Case 2: use a stack" }));
    await user.click(within(screen.getByRole("radio", { name: "Case 2: use a stack" }).closest("article")!).getByRole("button", { name:"Check answer" }));
    expect(screen.getByText("Case 2: revisit the queue; a stack follows one branch.")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Case 3: use a queue" }));
    await user.click(within(screen.getByRole("radio", { name: "Case 3: use a queue" }).closest("article")!).getByRole("button", { name:"Check answer" }));
    expect(screen.getByRole("button", { name: "Complete lesson" })).toBeDisabled();
    expect(screen.queryByText("Lesson complete")).toBeNull();
    await user.click(screen.getByRole("radio", { name: "Case 2: use a queue" }));
    await user.click(within(screen.getByRole("radio", { name: "Case 2: use a queue" }).closest("article")!).getByRole("button", { name:"Check answer" }));
    expect(screen.getByRole("button", { name: "Complete lesson" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Complete lesson" }));
    expect(screen.getByText("Lesson complete")).toBeInTheDocument();
    const enrollment = JSON.parse(localStorage.getItem("brainbuilder.course-enrollments")!)[course.id];
    expect(Object.keys(enrollment.completedLessons)).toEqual([lesson.id]);
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
  });
});
