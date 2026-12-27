import { codingInterviews, emptyCourses, finishLesson, lessonKey, nextUnseen, emptyInterviews, pattern, patterns, unseen, talks } from "@brainbuilder/courseware/kit";
import { loadEveryAnswer } from "@brainbuilder/courseware/answers";
import { languages } from "@brainbuilder/courseware/runner";
import { findCodingProblem, loadEveryProblem } from "@brainbuilder/learning-model";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import App from "../App";
import { plannedWork } from "../workbench/work";
import { jumble } from "@brainbuilder/courseware/practice";
import { changeCourses } from "../courses/store";
import { getInterviews } from "./store";

await Promise.all([loadEveryProblem(), loadEveryAnswer()]);

beforeEach(() => { localStorage.clear(); window.scrollTo = () => {}; Element.prototype.scrollIntoView = () => {}; vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null); });
const open = (path: string) => { window.history.pushState({}, "", path); return render(<App />); };
const words = (text: string) => text.replace(/\*\*|`/g, "").replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, "$1");
const pick = (name: string | RegExp) => fireEvent.click(screen.getAllByRole("button", { name }).filter((one) => !(one as HTMLButtonElement).disabled).at(-1)!);
const approach = (id: Parameters<typeof pattern>[0]) => pick(new RegExp(`^${pattern(id).name}\\.`));

it("shows the way there, with one thing to do next", async () => {
  open("/courses/coding-interviews");
  expect(await screen.findByRole("heading", { level: 1, name: "Coding interviews" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /^Start/ })).toHaveAttribute("href", "/courses/coding-interviews/lessons/what-theyre-listening-for");
  for (const one of patterns) expect(screen.getAllByText(one.name).length).toBeGreaterThan(0);
  act(() => { for (const id of ["what-theyre-listening-for", "what-you-can-afford", "seen-it-before"]) changeCourses((all) => finishLesson(all, lessonKey(codingInterviews.id, id))); });
  expect(screen.getByText("Every line’s there. Put them in order.")).toBeInTheDocument();
  expect(emptyCourses().words).toEqual([]);
});

it("asks what an unseen question wants, what it costs, and what a change would do", async () => {
  open("/interviews/spot");
  const [one] = nextUnseen(emptyInterviews(), Date.now());
  expect(await screen.findByRole("heading", { level: 1, name: one.ask })).toBeInTheDocument();
  approach(one.tempting[0][0]); expect(screen.getByText(/Not that one/)).toBeInTheDocument();
  approach(one.fits); pick(one.time);
  if (one.twist) approach(one.twist.fits);
  pick(/Next question/);
  expect(getInterviews().spots[one.id].runs).toBe(0);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(unseen.find((other) => other.id === nextUnseen(emptyInterviews(), 0)[1].id)!.ask);
});

it("lets somebody put the lines in order, and says so when it runs", async () => {
  open("/practice/first-unique/lines");
  await screen.findByRole("heading", { level: 1, name: "The first loner" });
  const { loose } = jumble("javascript", findCodingProblem("first-unique")!.solutions.javascript), line = (text: string) => within(screen.getByRole("region", { name: "Lines to place" })).getAllByRole("button").find((one) => one.textContent === text)!;
  for (const one of [...loose].reverse()) fireEvent.click(line(one.text));
  fireEvent.click(screen.getByRole("button", { name: "Run it" }));
  expect(await screen.findByRole("button", { name: /Where does it first go wrong/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Start over" }));
  for (const one of loose) fireEvent.click(line(one.text));
  fireEvent.click(screen.getByRole("button", { name: "Run it" }));
  expect(await screen.findByText("Right.")).toBeInTheDocument();
  expect(getInterviews().lines["first-unique"]).toBeGreaterThan(0);
  expect(screen.getByRole("link", { name: /Now write it yourself/ })).toHaveAttribute("href", "/interviews/round/first-unique");
});

it("writes the plan into the code in every language, in lines a phone can show", () => {
  for (const id of Object.keys(talks)) { const work = plannedWork(findCodingProblem(id)!, talks[id].plan);
    for (const language of languages) { const notes = work.start[language].split("\n").filter((one) => /^\s*(\/\/|#)/.test(one)); expect(notes.filter((one) => /(\/\/|#) \d\. /.test(one)), `${id} ${language}`).toHaveLength(talks[id].plan.length); for (const one of notes) expect(one.length, one).toBeLessThanOrEqual(58); } }
});

it("goes through a whole round, keeps the place, and says when it comes back", async () => {
  const talk = talks["best-days"], view = open("/interviews/round/best-days");
  await screen.findByRole("heading", { level: 1, name: findCodingProblem("best-days")!.ask });
  pick(words(talk.asks[0][0])); expect(screen.getByText(words(talk.asks[0][1]))).toBeInTheDocument();
  pick(/I know what it’s asking/); pick(talk.slow.time); approach("window"); pick(/Write it/);
  expect(await screen.findByRole("button", { name: "Check it" })).toBeInTheDocument();
  view.unmount();
  localStorage.setItem("brainbuilder.coding.draft.v1.round.best-days.javascript", findCodingProblem("best-days")!.solutions.javascript);
  open("/interviews/round/best-days");
  fireEvent.click(await screen.findByRole("button", { name: "Check it" }));
  fireEvent.click(await screen.findByRole("button", { name: /Now explain it/ }));
  pick(talk.time); pick(talk.room); pick("I’ve said it"); pick(/Finish the round/);
  expect(screen.getByRole("heading", { level: 1, name: "You did that on your own." })).toBeInTheDocument();
  expect(screen.getByText(/It’ll come back in 3 days/)).toBeInTheDocument();
  await waitFor(() => expect(getInterviews().rounds["best-days"]).toMatchObject({ how: "alone", runs: 1 }));
  expect(getInterviews().open).toBeUndefined();
});
it("has nothing for a problem that isn't in the course", async () => { open("/interviews/round/queen-placements"); expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(/isn’t here|not|lost|find/i); });
