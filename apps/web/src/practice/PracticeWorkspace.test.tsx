import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { codingProblems, type CodingRunResult } from "@brainbuilder/learning-model";
import { dpLearningPathForProblem, plainDPLessons, techniqueLearningPlan } from "@brainbuilder/courseware";
import { PracticeWorkspace } from "./PracticeWorkspace";
vi.mock("./CodeEditor", () => ({ CodeEditor: ({ value, label, onChange, readOnly, tools }: { value: string; label: string; onChange: (value: string) => void; readOnly?: boolean; tools?: React.ReactNode }) => <>{tools}<textarea aria-label={label} value={value} readOnly={readOnly} onChange={(event) => onChange(event.target.value)} /></> }));
const problem = codingProblems[0];
const accepted: CodingRunResult = { status: "passed", passed: problem.testCount, total: problem.testCount, results: Array.from({ length: problem.testCount }, (_, index) => ({ id: `case-${index}`, label: `Case ${index}`, passed: true, hidden: index > 1, expected: 1, actual: 1 })), stdout: "", durationMs: 10 };
beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });
describe("practice workflow", () => {
  it("opens the technique curriculum from the problem library", () => {
    const navigate = vi.fn();
    render(<PracticeWorkspace onNavigate={navigate} />);
    fireEvent.click(screen.getByRole("link", { name: /The course/ }));
    expect(navigate).toHaveBeenCalledWith("/courses/algorithms-data-structures");
  });
  it("shows the workshops and lessons that build up to a problem, without solving it", () => {
    const navigate = vi.fn(), fetcher = vi.spyOn(globalThis, "fetch");
    const dpProblem = codingProblems.find((item) => item.id === "zero-one-knapsack")!;
    render(<PracticeWorkspace problemId={dpProblem.id} onNavigate={navigate} />);
    fireEvent.click(screen.getByRole("tab", { name: "Learn" }));
    const last = dpLearningPathForProblem(dpProblem.id).at(-1)!, workshop = plainDPLessons.find((lesson) => lesson.id === last.id)!;
    fireEvent.click(within(screen.getByRole("region", { name: "Dynamic programming learning sequence" })).getByRole("link", { name: (name) => name.includes(workshop.title) }));
    expect(navigate).toHaveBeenCalledWith(`/courses/dynamic-programming/lessons/${workshop.id}`);
    const plan = techniqueLearningPlan(dpProblem.id), lessons = within(screen.getByRole("region", { name: "Lessons" })).getAllByRole("link");
    expect(lessons.map((link) => link.getAttribute("href"))).toEqual(plan.map((lesson) => `/courses/algorithms-data-structures/lessons/${lesson.id}`));
    expect(fetcher).not.toHaveBeenCalled();
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
    expect(screen.queryByText("Solved")).toBeNull();
  });
  it("explains the idea behind a problem, and points at it in the explorer", () => {
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("tab", { name: "Learn" }));
    expect(screen.getByRole("heading", { name: "Have I seen you before?" })).toBeVisible();
    expect(screen.getByRole("link", { name: /Remember who’s gone by/ })).toHaveAttribute("href", "/algorithms/remember");
  });
  it("puts every problem under one chapter, with the next one's chapter open", () => {
    const { container } = render(<PracticeWorkspace onNavigate={vi.fn()} />);
    const ids = Array.from(container.querySelectorAll("li a"), (link) => link.getAttribute("href")!.split("/").at(-1));
    expect(ids).toHaveLength(codingProblems.length);
    expect(new Set(ids)).toEqual(new Set(codingProblems.map((item) => item.id)));
    expect(container.querySelectorAll("details[open]")).toHaveLength(1);
    expect(container.querySelector("details[open] li[data-next]")).not.toBeNull();
  });
  it("searches titles, summaries and chapters, and opens what it finds", () => {
    const navigate = vi.fn(), last = codingProblems.at(-1)!, { container } = render(<PracticeWorkspace onNavigate={navigate} />);
    fireEvent.change(screen.getByLabelText("Find a problem"), { target: { value: last.summary } });
    fireEvent.click(screen.getByRole("link", { name: new RegExp(last.title) }));
    expect(navigate).toHaveBeenCalledWith(`/practice/${last.id}`);
    fireEvent.change(screen.getByLabelText("Find a problem"), { target: { value: "zzz" } });
    expect(screen.getByRole("status")).toHaveTextContent("Nothing fits that.");
    fireEvent.click(screen.getByRole("button", { name: "Show them all" }));
    expect(screen.getByLabelText("Find a problem")).toHaveFocus();
    expect(container.querySelectorAll("li a")).toHaveLength(codingProblems.length);
  });
  it("keeps the narrowed list while you work on a problem, and clears it in one press", () => {
    const view = render(<PracticeWorkspace onNavigate={vi.fn()} />), hard = codingProblems.filter((item) => item.difficulty === problem.difficulty);
    fireEvent.click(screen.getByRole("radio", { name: problem.difficulty }));
    expect(view.container.querySelectorAll("li a")).toHaveLength(hard.length);
    fireEvent.change(screen.getByLabelText("Find a problem"), { target: { value: problem.title } });
    view.rerender(<PracticeWorkspace onNavigate={vi.fn()} problemId={problem.id} />);
    view.rerender(<PracticeWorkspace onNavigate={vi.fn()} />);
    expect(screen.getByLabelText("Find a problem")).toHaveValue(problem.title);
    expect(screen.getByRole("radio", { name: problem.difficulty })).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Show them all" }));
    expect(screen.getByLabelText("Find a problem")).toHaveValue("");
    expect(screen.getByRole("radio", { name: "Any" })).toBeChecked();
  });
  it("shows only what you've saved", () => {
    const { container } = render(<PracticeWorkspace onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: `Save ${problem.title}` }));
    fireEvent.click(screen.getByRole("radio", { name: "Saved" }));
    expect(container.querySelectorAll("li a")).toHaveLength(1);
    expect(screen.getByRole("button", { name: `Unsave ${problem.title}` })).toHaveAttribute("aria-pressed", "true");
  });
  const editor = () => screen.getByRole("textbox", { name: `Code editor for ${problem.title}` });
  const write = (code: string) => fireEvent.change(editor(), { target: { value: code } });
  it("runs the examples here in the page, and leaves solving to the full check", async () => {
    const fetcher = vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, json: async () => accepted } as Response);
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    const example = () => screen.getByRole("button", { name: new RegExp(problem.tests[0].label) });
    expect(example()).not.toHaveAttribute("data-right");
    write(problem.solutions.javascript);
    fireEvent.click(screen.getByRole("button", { name: "Run it" }));
    await waitFor(() => expect(example()).toHaveAttribute("data-right", "true"));
    expect(screen.getByText("It gave back").nextSibling).toHaveTextContent("[1, 3]");
    expect(fetcher).not.toHaveBeenCalled();
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Check it" }));
    await screen.findByText(/It got all .* right/);
    expect(JSON.parse(localStorage.getItem("brainbuilder.coding.progress.v1")!).solved[problem.id]).toBeTruthy();
    expect(JSON.parse(fetcher.mock.calls[0][1]?.body as string)).toMatchObject({ problemId: problem.id, mode: "submit", language: "javascript" });
  });
  it("shows what a wrong answer gave back, and says what broke in plain words", async () => {
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    write("function twoSum(values, target) {\n  return [0, 0];\n}");
    fireEvent.click(screen.getByRole("button", { name: "Run it" }));
    expect((await screen.findByText("It should be")).nextSibling).toHaveTextContent("[1, 3]");
    write("function twoSum(values, target) {\n  return valeus;\n}");
    fireEvent.click(screen.getByRole("button", { name: "Run it" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Line 2. There's no valeus here");
  });
  it("runs on numbers of your own", async () => {
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    write(problem.solutions.javascript);
    fireEvent.click(screen.getByRole("button", { name: "Try your own" }));
    fireEvent.change(screen.getByLabelText("values"), { target: { value: "10, 20, 5" } });
    fireEvent.change(screen.getByLabelText("target"), { target: { value: "25" } });
    fireEvent.click(screen.getByRole("button", { name: "Run it" }));
    await waitFor(() => expect(screen.getByText("It gave back").nextSibling).toHaveTextContent("[1, 2]"));
    fireEvent.change(screen.getByLabelText("target"), { target: { value: "[" } });
    expect(screen.getByLabelText("target")).toHaveAttribute("aria-invalid", "true");
  });
  it("asks before it puts back the code it came with", () => {
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    const start = (editor() as HTMLTextAreaElement).value;
    write("keep me");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(editor()).toHaveValue("keep me");
    fireEvent.click(screen.getByRole("button", { name: "Yes, reset" }));
    expect(editor()).toHaveValue(start);
  });
  it("keeps a draft for each language", () => {
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    write("function answer() { return 1; }");
    fireEvent.click(screen.getByRole("button", { name: "Language: JavaScript" }));
    fireEvent.click(screen.getByRole("radio", { name: "Python" }));
    expect(editor()).toHaveValue("def twoSum(values, target):\n    # Hand the answer back with return.\n    pass");
    fireEvent.click(screen.getByRole("radio", { name: "JavaScript" }));
    expect(editor()).toHaveValue("function answer() { return 1; }");
  });
  it("says plainly when the full check can't take a language, and still runs its examples", async () => {
    localStorage.setItem("brainbuilder.code-language", "java");
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    expect((editor() as HTMLTextAreaElement).value).toContain("int[] twoSum(");
    expect(screen.queryByRole("button", { name: "Check it" })).toBeNull();
    expect(screen.getByText(/full check doesn’t take Java at the moment/)).toBeVisible();
    expect(screen.getByRole("button", { name: "Run it" })).toBeEnabled();
  });
  it("offers the full check in Java once the server says it can, and shows what the compiler said", async () => {
    localStorage.setItem("brainbuilder.code-language", "java");
    const refusal = "Solution.java:3: error: cannot find symbol", results = accepted.results.map((one) => ({ ...one, passed: false }));
    const sent = vi.spyOn(globalThis, "fetch").mockImplementation(async (address) => ({ ok: true, json: async () => String(address).endsWith("/health") ? { ready: true, languages: ["javascript", "python", "java", "cpp", "go"] } : { ...accepted, status: "error", passed: 0, results, error: refusal } }) as Response);
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    fireEvent.click(await screen.findByRole("button", { name: "Check it" }));
    expect(await screen.findByText(refusal)).toBeVisible();
    expect(JSON.parse(String((sent.mock.calls.at(-1)![1] as RequestInit).body)).language).toBe("java");
  });
  it("sends TypeScript to the full check with its types rubbed out", async () => {
    localStorage.setItem("brainbuilder.code-language", "typescript");
    const sent = vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, json: async () => accepted } as Response);
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    write("function twoSum(values: number[], target: number): number[] { return [target]; }");
    fireEvent.click(screen.getByRole("button", { name: "Check it" }));
    await waitFor(() => expect(sent).toHaveBeenCalled());
    const body = JSON.parse(String((sent.mock.calls.at(-1)![1] as RequestInit).body));
    expect(body.language).toBe("javascript"); expect(body.code).not.toContain("number"); expect(body.code).toMatch(/function twoSum\(values\s*,\s*target/);
  });
  it("treats a draft that's only the old starting code as nothing written", () => {
    localStorage.setItem(`brainbuilder.coding.draft.v1.${problem.id}.javascript`, problem.starterCode.javascript);
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    expect((editor() as HTMLTextAreaElement).value).not.toContain("throw");
  });
  it("throws away an answer about code that has changed since", async () => {
    let complete!: (response: Response) => void;
    vi.spyOn(globalThis, "fetch").mockImplementation(() => new Promise((resolve) => { complete = resolve; }));
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Check it" }));
    write("edited while running");
    complete({ ok: true, json: async () => accepted } as Response);
    await waitFor(() => expect(screen.getByRole("button", { name: "Check it" })).toBeEnabled());
    expect(screen.queryByText(/It got all/)).toBeNull();
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
  });
  it("keeps a bookmark made while the check is running", async () => {
    let complete!: (response: Response) => void;
    vi.spyOn(globalThis, "fetch").mockImplementation(() => new Promise((resolve) => { complete = resolve; }));
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Check it" }));
    fireEvent.click(screen.getByRole("button", { name: "Save exercise" }));
    complete({ ok: true, json: async () => accepted } as Response);
    await screen.findByText(/It got all/);
    const saved = JSON.parse(localStorage.getItem("brainbuilder.coding.progress.v1")!);
    expect(saved.bookmarks).toContain(problem.id);
    expect(saved.solved[problem.id]).toBeTruthy();
  });
  it("says so when the server can't be reached, and keeps your code", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    render(<PracticeWorkspace problemId={problem.id} onNavigate={vi.fn()} />);
    write("keep me");
    fireEvent.click(screen.getByRole("button", { name: "Check it" }));
    expect(await screen.findByText(/this page can’t reach it/)).toHaveAttribute("role", "alert");
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
    expect(editor()).toHaveValue("keep me");
  });
});
