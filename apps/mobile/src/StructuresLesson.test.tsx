import { fireEvent, render, waitFor } from "@testing-library/react-native";
import * as courseware from "@brainbuilder/courseware";
import type { DiagramBlock, QuizBlock } from "@brainbuilder/courseware";
import MobileApp from "./MobileApp";

jest.mock("./dp/storage", () => ({ ...jest.requireActual("./dp/storage"), loadNativeDP: jest.fn().mockImplementation(async () => ({ state: { version: 1, workshops: {}, drafts: {}, tracePositions: {} } })), saveNativeDP: jest.fn().mockResolvedValue(undefined) }));

function testCourse() {
  const course = JSON.parse(JSON.stringify(courseware.buildAlgorithmsDataStructuresCourse())) as courseware.Course;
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
  return { course, lesson, diagram };
}

/** Bench is a tab. Everything else is a place inside Explore. */
const places = { Browse: "Search everything", Play: "Games and worlds", Progress: "Progress", Learn: "Short lessons", "For you": "Open For you feed" } as const;
async function visit(app: Awaited<ReturnType<typeof render>>, place: keyof typeof places | "Home") {
  if (place === "Home") return fireEvent.press(app.getByLabelText("Bench tab"));
  await fireEvent.press(app.getByLabelText("Explore tab"));
  await fireEvent.press(app.getByLabelText(places[place]));
}

describe("Portable structure lessons on native", () => {
  afterEach(() => { jest.restoreAllMocks(); });

  it.each(["technique-dfs-bfs-choice", "technique-red-black-insertion", "technique-segment-tree"])("keeps the authored %s diagram fully readable through the pager", async (id) => {
    const course = courseware.buildAlgorithmsDataStructuresCourse();
    const lesson = courseware.findLesson(course, id)!;
    const diagram = lesson.blocks.find((block): block is DiagramBlock => block.kind === "diagram")!;
    const app = await render(<MobileApp />);
    await visit(app, "Browse");
    await fireEvent.press(app.getByLabelText(/open algorithms & data structures course/i));
    await fireEvent.press(app.getByText(lesson.title));
    await fireEvent.press(app.getByLabelText("Next material"));
    expect(app.getByText(String(diagram.data.caption))).toBeTruthy();
    expect(app.getByText(String(diagram.data.alt))).toBeTruthy();
    const nodes = diagram.data.nodes as {id: string; label: string}[];
    const nodeById = new Map(nodes.map(node => [node.id, node]));
    for (const node of nodes) expect(app.getAllByText(node.label).length).toBeGreaterThan(0);
    for (const edge of diagram.data.edges as {from: string; to: string; label?: string}[]) {
      const relation = `${nodeById.get(edge.from)!.label} → ${nodeById.get(edge.to)!.label}${edge.label ? ` (${edge.label})` : ""}.`;
      expect(app.getAllByText(relation).length).toBeGreaterThan(0);
    }
    expect(lesson.blocks.filter(block => block.kind === "quiz")).toHaveLength(3);
  });

  it("keeps the full diagram explanation readable and requires all three checks through the pager", async () => {
    const { course, lesson, diagram } = testCourse();
    jest.spyOn(courseware, "buildAlgorithmsDataStructuresCourse").mockReturnValue(course);
    const app = await render(<MobileApp />);
    await visit(app, "Browse");
    await fireEvent.press(app.getByLabelText(/open algorithms & data structures course/i));
    await fireEvent.press(app.getByText("Start this course"));
    await fireEvent.press(app.getByText(lesson.title));
    expect(app.getByText(String(diagram.data.caption))).toBeTruthy();
    expect(app.getByText(String(diagram.data.alt))).toBeTruthy();
    expect(app.getByText("Diagram in words")).toBeTruthy();
    expect(app.getByText("Directed relations")).toBeTruthy();
    expect(app.getByText("S → A (discover).")).toBeTruthy();
    expect(app.getByText("A → T.")).toBeTruthy();
    for (const label of ["S", "A", "T"]) expect(app.getByText(label)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Next material"));
    await fireEvent.press(app.getByRole("radio", { name: "Case 1: use a queue" }));
    await fireEvent.press(app.getByRole("button", { name:"Check answer" }));
    await fireEvent.press(app.getByLabelText("Next material"));
    await fireEvent.press(app.getByRole("radio", { name: "Case 2: use a stack" }));
    await fireEvent.press(app.getByRole("button", { name:"Check answer" }));
    expect(app.getByText("Case 2: revisit the queue; a stack follows one branch.")).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Next material"));
    await fireEvent.press(app.getByRole("radio", { name: "Case 3: use a queue" }));
    await fireEvent.press(app.getByRole("button", { name:"Check answer" }));
    await fireEvent.press(app.getByLabelText("Next material"));
    expect(app.getByRole("button", { name: "Complete lesson" }).props.accessibilityState.disabled).toBe(true);
    expect(app.queryByText("Lesson complete. Return to the outline for your next step.")).toBeNull();
    await fireEvent.press(app.getByLabelText("Previous material"));
    await fireEvent.press(app.getByLabelText("Previous material"));
    await fireEvent.press(app.getByRole("radio", { name: "Case 2: use a queue" }));
    await fireEvent.press(app.getByRole("button", { name:"Check answer" }));
    await fireEvent.press(app.getByLabelText("Next material"));
    await fireEvent.press(app.getByLabelText("Next material"));
    expect(app.getByRole("button", { name: "Complete lesson" }).props.accessibilityState.disabled).toBe(false);
    await fireEvent.press(app.getByRole("button", { name: "Complete lesson" }));
    await visit(app, "Progress");
    await waitFor(() => expect(app.getByText(`1 of ${course.units.flatMap(unit => unit.lessons).length} lessons complete`)).toBeTruthy());
  });
});
