import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { plainDPLessons as dynamicProgrammingLessons, type DPChallenge } from "@brainbuilder/courseware";
import { DynamicProgrammingCourse, DPTable } from "./DynamicProgrammingCourse";
import { dpStorageKey } from "./dp-storage";

beforeEach(() => localStorage.clear());
const shown = (text: string) => text.replaceAll("`", "");

function fillCorrect(challenge: DPChallenge) {
  const form = within(screen.getByRole("form", { name: challenge.title }));
  if (challenge.kind === "choice") {
    fireEvent.click(form.getByRole("radio", { name: challenge.options.find(option => option.id === challenge.correctOptionId)!.label }));
  } else {
    for (const field of challenge.fields) fireEvent.change(form.getByRole("textbox", { name: field.label }), { target: { value: String(field.expected) } });
  }
  fireEvent.click(form.getByRole("button", { name: "Check answer" }));
}

describe("dynamic programming workshops", () => {
  it("shows the ordered course with browseable future workshops and an honest initial progress count", () => {
    const navigate = vi.fn();
    render(<DynamicProgrammingCourse onNavigate={navigate} />);
    expect(screen.getByRole("heading", { level: 1, name: "Dynamic programming" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: /dynamic programming workshop progress/i })).toHaveAttribute("aria-valuenow", "0");
    const links = screen.getAllByRole("link").filter(link => link.getAttribute("href")?.includes("/lessons/"));
    expect(links).toHaveLength(dynamicProgrammingLessons.length + 1);
    const finalLesson = dynamicProgrammingLessons.at(-1)!;
    fireEvent.click(screen.getByRole("link", { name: (name) => name.includes(finalLesson.title) }));
    expect(navigate).toHaveBeenCalledWith(`/courses/dynamic-programming/lessons/${finalLesson.id}`);
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
  });

  it("requires an explicit checked answer, explains mistakes, and unlocks only the next challenge", () => {
    const lesson = dynamicProgrammingLessons[0]!;
    const first = lesson.challenges[0]!;
    if (first.kind !== "choice") throw new Error("The introductory challenge should be a guided choice");
    render(<DynamicProgrammingCourse lessonId={lesson.id} onNavigate={vi.fn()} />);
    const next = screen.getByRole("button", { name: /^next challenge/i });
    const levels = within(screen.getByRole("group", { name: "Challenge levels" }));
    expect(next).toBeDisabled();
    expect(levels.getByRole("button", { name: /2\./ })).toBeDisabled();
    const form = within(screen.getByRole("form", { name: first.title }));
    expect(form.getByRole("button", { name: "Check answer" })).toBeDisabled();
    const wrong = first.options.find(option => option.id !== first.correctOptionId)!;
    fireEvent.click(form.getByRole("radio", { name: wrong.label }));
    expect(next).toBeDisabled();
    fireEvent.click(form.getByRole("button", { name: "Check answer" }));
    expect(form.getByRole("status")).toHaveTextContent(shown(wrong.feedback));
    expect(next).toBeDisabled();
    fillCorrect(first);
    expect(form.getByRole("status")).toHaveTextContent(shown(first.successFeedback));
    expect(screen.getByRole("region", { name: "Challenge explanation" })).toHaveTextContent(shown(first.solution[0]!));
    expect(next).toBeEnabled();
    expect(levels.getByRole("button", { name: /3\./ })).toBeDisabled();
    expect(screen.getByText(/passed after another attempt, without help/i)).toBeInTheDocument();
    fireEvent.click(next);
    expect(screen.getByRole("form", { name: lesson.challenges[1]!.title })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^next challenge/i })).toBeDisabled();
  });

  it("persists manual trace position and help without awarding completion on reveal or reload", () => {
    const lesson = dynamicProgrammingLessons[0]!;
    const rendered = render(<DynamicProgrammingCourse lessonId={lesson.id} onNavigate={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText(`Step 2 of ${lesson.trace.length}`)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(dpStorageKey(lesson.id))!).workshop.evidence[lesson.challenges[0]!.id]).toMatchObject({ attempts: 0, passed: false, hintsUsed: 0, revealed: false });
    fireEvent.click(screen.getByRole("button", { name: "Show hint 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Show explanation" }));
    expect(screen.getByRole("region", { name: "Challenge explanation" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^next challenge/i })).toBeDisabled();
    const before = JSON.parse(localStorage.getItem(dpStorageKey(lesson.id))!);
    expect(before.traceIndex).toBe(1);
    expect(before.workshop.evidence[lesson.challenges[0]!.id]).toMatchObject({ revealed: true, hintsUsed: 1, passed: false, attempts: 0 });
    rendered.unmount();
    render(<DynamicProgrammingCourse lessonId={lesson.id} onNavigate={vi.fn()} />);
    expect(screen.getByText(`Step 2 of ${lesson.trace.length}`)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Challenge explanation" })).toBeInTheDocument();
    fillCorrect(lesson.challenges[0]!);
    expect(screen.getByText(/passed with help\./i)).toBeInTheDocument();
    const after = JSON.parse(localStorage.getItem(dpStorageKey(lesson.id))!);
    expect(after.workshop.evidence[lesson.challenges[0]!.id]).toMatchObject({ revealed: true, hintsUsed: 1, passed: true });
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
    expect(localStorage.getItem("brainbuilder.course-enrollments")).toBeNull();
  });

  it("persists numeric drafts, validates integer input, and completes only the selected workshop", () => {
    const lesson = dynamicProgrammingLessons.at(-1)!;
    const navigate = vi.fn();
    let rendered = render(<DynamicProgrammingCourse lessonId={lesson.id} onNavigate={navigate} />);
    fillCorrect(lesson.challenges[0]!);
    fireEvent.click(screen.getByRole("button", { name: /^next challenge/i }));
    const calculation = lesson.challenges[1]!;
    if (calculation.kind !== "cells") throw new Error("Application challenge should calculate labelled cells");
    const form = within(screen.getByRole("form", { name: calculation.title }));
    for (const field of calculation.fields) fireEvent.change(form.getByRole("textbox", { name: field.label }), { target: { value: "1.5" } });
    fireEvent.click(form.getByRole("button", { name: "Check answer" }));
    expect(form.getByRole("status")).toHaveTextContent("Enter a whole number");
    expect(form.getByText("0 attempts")).toBeInTheDocument();
    rendered.unmount();
    rendered = render(<DynamicProgrammingCourse lessonId={lesson.id} onNavigate={navigate} />);
    expect(screen.getByRole("textbox", { name: calculation.fields[0]!.label })).toHaveValue("1.5");
    fillCorrect(calculation);
    fireEvent.click(screen.getByRole("button", { name: /^next challenge/i }));
    fillCorrect(lesson.challenges[2]!);
    expect(screen.getByRole("heading", { name: "Workshop complete" })).toBeInTheDocument();
    rendered.unmount();
    render(<DynamicProgrammingCourse onNavigate={navigate} />);
    expect(screen.getByRole("progressbar", { name: /dynamic programming workshop progress/i })).toHaveAttribute("aria-valuenow", "1");
    expect(screen.getByText(/1 of 16 workshops complete/)).toBeInTheDocument();
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
  });

  it("exposes labels and values for active and dependency cells independently of color", () => {
    render(<DPTable board={{ caption: "Count routes", rowLabels: ["ways"], columnLabels: ["0", "1", "2"], cells: [[1, 1, null]], activeCells: [[0, 2]], dependencyCells: [[0, 0], [0, 1]] }} />);
    expect(screen.getByRole("table", { name: "Count routes" })).toBeInTheDocument();
    expect(screen.getByRole("rowheader", { name: "ways" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "? Now" })).toBeInTheDocument();
    expect(screen.getAllByRole("cell", { name: "1 Used" })).toHaveLength(2);
    expect(screen.getByRole("region", { name: /scroll horizontally if needed/i })).toHaveAttribute("tabindex", "0");
  });

  it("keeps feedback attached to the submitted draft and only reads the active workshop", () => {
    const lesson = dynamicProgrammingLessons[0]!;
    const challenge = lesson.challenges[0]!;
    if (challenge.kind !== "choice") throw new Error("Expected the opening choice challenge");
    const read = vi.spyOn(Storage.prototype, "getItem");
    try {
      const workshop = render(<DynamicProgrammingCourse lessonId={lesson.id} onNavigate={vi.fn()} />);
      const form = within(screen.getByRole("form", { name: challenge.title }));
      const wrong = challenge.options.find(option => option.id !== challenge.correctOptionId)!;
      const right = challenge.options.find(option => option.id === challenge.correctOptionId)!;
      fireEvent.click(form.getByRole("radio", { name: wrong.label }));
      fireEvent.click(form.getByRole("button", { name: "Check answer" }));
      expect(form.getByRole("status")).toHaveTextContent(shown(wrong.feedback));
      fireEvent.click(form.getByRole("radio", { name: right.label }));
      expect(form.queryByRole("status")).toBeNull();
      expect(form.getByText("1 attempt")).toBeVisible();
      expect(read).not.toHaveBeenCalledWith(dpStorageKey(dynamicProgrammingLessons[1]!.id));
      workshop.rerender(<DynamicProgrammingCourse onNavigate={vi.fn()} />);
      expect(read).toHaveBeenCalledWith(dpStorageKey(dynamicProgrammingLessons[1]!.id));
    } finally {
      read.mockRestore();
    }
  });

  it("moves a wide table to show the current column without moving focus", () => {
    const board = { caption: "Paths", rowLabels: ["routes"], columnLabels: ["1", "2"], cells: [[1, 2]] };
    const view = render(<DPTable board={board} />);
    const region = screen.getByRole("region", { name: /Paths/ });
    Object.defineProperties(region, { scrollWidth: { value: 500 }, clientWidth: { value: 200 } });
    const cell = screen.getAllByRole("cell")[1]!;
    Object.defineProperties(cell, { offsetLeft: { value: 320 }, offsetWidth: { value: 80 } });
    region.focus();
    view.rerender(<DPTable board={{ ...board, activeCells: [[0, 1]] }} />);
    expect(region.scrollLeft).toBe(200);
    expect(region).toHaveFocus();
    view.rerender(<DPTable board={{ ...board, activeCells: [[0, 0]] }} />);
    expect(region.scrollLeft).toBe(0);
  });

  it("opens the code exercise without changing exercise completion", () => {
    const lesson = dynamicProgrammingLessons.find(item => item.practiceProblemIds.length > 0)!;
    const navigate = vi.fn();
    const fetcher = vi.spyOn(globalThis, "fetch");
    render(<DynamicProgrammingCourse lessonId={lesson.id} onNavigate={navigate} />);
    const section = within(screen.getByRole("region", { name: "Code this DP technique" }));
    const practice = section.getAllByRole("link")[0]!;
    fireEvent.click(practice);
    expect(navigate).toHaveBeenCalledWith(`/practice/${lesson.practiceProblemIds[0]}`);
    expect(fetcher).not.toHaveBeenCalled();
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
    fetcher.mockRestore();
  });

  it.each(dynamicProgrammingLessons)("accepts all three increasingly difficult challenges through the actual controls: $title", lesson => {
    render(<DynamicProgrammingCourse lessonId={lesson.id} onNavigate={vi.fn()} />);
    for (let index = 0; index < lesson.challenges.length; index++) {
      const challenge = lesson.challenges[index]!;
      expect(screen.getByRole("form", { name: challenge.title })).toBeInTheDocument();
      fillCorrect(challenge);
      expect(within(screen.getByRole("form", { name: challenge.title })).getByRole("status")).toHaveTextContent(shown(challenge.successFeedback));
      expect(screen.getByRole("region", { name: "Challenge explanation" })).toHaveTextContent(shown(challenge.solution[0]!));
      if (index < lesson.challenges.length - 1) fireEvent.click(screen.getByRole("button", { name: /^next challenge/i }));
    }
    expect(screen.getByRole("heading", { name: "Workshop complete" })).toBeInTheDocument();
    expect(screen.getByText(/3 of 3 right first time without help/)).toBeInTheDocument();
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
    expect(localStorage.getItem("brainbuilder.course-enrollments")).toBeNull();
  });
});
