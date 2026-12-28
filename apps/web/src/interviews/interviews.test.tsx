import { aboutYou, codingInterviews, emptyCourses, finishLesson, lessonKey, nextUnseen, emptyInterviews, pattern, patterns, unseen, talks } from "@brainbuilder/courseware/kit";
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
  expect(screen.getByText("Start").closest("a")).toHaveAttribute("href", "/courses/coding-interviews/lessons/what-theyre-listening-for");
  for (const one of patterns) expect(screen.getAllByText(one.name).length).toBeGreaterThan(0);
  act(() => { for (const id of ["what-theyre-listening-for", "what-you-can-afford", "seen-it-before"]) changeCourses((all) => finishLesson(all, lessonKey(codingInterviews.id, id))); });
  expect(screen.getByText("Every line’s there. Put them in order.")).toBeInTheDocument();
  // Everything written for an approach is there to try, and so are the basics.
  expect(screen.getAllByText(/^\d+ more that wants? this$/)).toHaveLength(patterns.length); expect(screen.getByText("Text is a row of letters").closest("a")).toHaveAttribute("href", "/courses/coding-interviews/lessons/text-is-a-row");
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
  expect(screen.getByText(/It’ll come back in 3 days/)).toBeInTheDocument(); expect(screen.getByText("See how we wrote it")).toBeInTheDocument();
  await waitFor(() => expect(getInterviews().rounds["best-days"]).toMatchObject({ how: "alone", runs: 1 }));
  expect(getInterviews().open).toBeUndefined();
});
it("has nothing for a problem that isn't in the course", async () => { open("/interviews/round/queen-placements"); expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(/isn’t here|not|lost|find/i); });

it("gives a timed test, keeps the place in it, and says at the end what each one was about", async () => {
  const view = open("/interviews/test");
  fireEvent.click(await screen.findByRole("button", { name: "Start A first call" }));
  expect(screen.getByText("45 min")).toBeInTheDocument();
  const { problems, test } = getInterviews().openTest!; expect([test, problems.length]).toEqual(["warm-up", 2]);
  const [first, second] = problems.map((id) => findCodingProblem(id)!), draft = `brainbuilder.coding.draft.v1.test.${first.id}.javascript`;
  localStorage.setItem(draft, "left over from last time"); view.unmount();
  const again = open(`/interviews/test/${first.id}`);
  await screen.findByRole("button", { name: "Check it" });
  expect(localStorage.getItem(draft)).not.toContain("left over"); expect(screen.queryByRole("tab", { name: /Hints|Answer/ })).toBeNull();
  again.unmount(); localStorage.setItem(draft, first.solutions.javascript);
  open(`/interviews/test/${first.id}`);
  fireEvent.click(await screen.findByRole("button", { name: "Check it" }));
  fireEvent.click(await screen.findByRole("link", { name: "Back to the questions" }));
  expect(await screen.findByText("Right, in the first minute")).toBeInTheDocument();
  pick("Finish early"); pick("Yes, finish");
  expect(screen.getByRole("heading", { level: 1, name: "One of 2 right." })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: (name) => name.startsWith("Try it with hints") && name.endsWith(second.title) })).toHaveAttribute("href", `/practice/${second.id}`);
  expect(getInterviews().tests).toMatchObject([{ test: "warm-up", solved: [first.id] }]); expect(getInterviews().openTest).toBeUndefined();
});
it("runs a whole interview, and says what to work on", async () => {
  const view = open("/interviews/mock"); pick(await screen.findByRole("button", { name: /^Start/ }).then(() => /^Start/));
  const { about, problem } = getInterviews().openMock!;
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(aboutYou.find((one) => one.id === about)!.ask);
  pick("I’ve said it"); pick(/On to the problem/);
  await screen.findByRole("button", { name: /I know what it’s asking/ }); expect(getInterviews().told![about]).toBeGreaterThan(0);
  pick(/I know what it’s asking/); expect(screen.queryByText(new RegExp(`${pattern("window").name}\\.`))).toBeNull(); pick(/Write it/); await screen.findByRole("button", { name: "Check it" });
  view.unmount(); localStorage.setItem(`brainbuilder.coding.draft.v1.round.${problem}.javascript`, findCodingProblem(problem)!.solutions.javascript);
  open(`/interviews/round/${problem}`); fireEvent.click(await screen.findByRole("button", { name: "Check it" })); fireEvent.click(await screen.findByRole("button", { name: /Now explain it/ }));
  pick(talks[problem].time); pick(talks[problem].room); pick("I’ve said it"); pick(/Finish the round/);
  expect(await screen.findByRole("heading", { level: 1, name: /any questions for us/ })).toBeInTheDocument();
  pick(/I’ve asked two/); expect(screen.getByRole("button", { name: /See what to work on/ })).toBeDisabled();
  for (const [i, group] of screen.getAllByRole("group").entries()) fireEvent.click(within(group).getAllByRole("radio")[i === 3 ? 0 : 3]);
  pick(/See what to work on/); expect(screen.getByText(/It’s hard to go quiet when there’s a person there/)).toBeInTheDocument();
  expect(getInterviews().mocks).toHaveLength(1); expect(getInterviews().openMock).toBeUndefined(); expect(getInterviews().rounds[problem]).toBeDefined();
});
it("keeps somebody's stories, and offers the ones that would fit a question", async () => {
  const view = open("/interviews/about-you"); await screen.findByRole("heading", { level: 1, name: "Questions about you" });
  fireEvent.change(screen.getAllByRole("textbox", { name: /What did you do/, hidden: true })[0], { target: { value: "I moved the seats by hand" } });
  expect(getInterviews().stories?.proud?.did).toBe("I moved the seats by hand"); expect(screen.getByText("1 of 5 written.")).toBeInTheDocument();
  pick(/Ask me one/); expect(screen.getByText(/only a straight answer/)).toBeInTheDocument(); pick("I’ve said it"); pick(/Ask me another/); pick("I’ve said it"); pick(/Ask me another/);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("hardest thing"); pick("One you’re proud of"); expect(screen.getByText("I moved the seats by hand")).toBeInTheDocument();
  pick("I’ve said it"); pick(/That’s enough for now/); expect(Object.keys(getInterviews().told!)).toEqual(["tell-me", "why-us", "hardest"]);
  view.unmount(); open("/courses/coding-interviews"); expect(await screen.findByText("1 of 5 stories, 3 said out loud")).toBeInTheDocument();
});
it("puts every approach on one page for the night before", async () => {
  open("/interviews/recap"); await screen.findByRole("heading", { level: 1, name: "The night before" });
  for (const one of patterns) { expect(screen.getByRole("heading", { level: 3, name: one.name })).toBeInTheDocument(); expect(screen.getByRole("link", { name: `The lesson on ${one.name.toLowerCase()}` })).toHaveAttribute("href", `/courses/coding-interviews/lessons/${one.lesson}`); }
});
it("gives a friend everything they need to be the interviewer", async () => {
  const view = open("/interviews/friend"); await screen.findByRole("heading", { level: 1, name: "You’re the interviewer" }); pick("Easy");
  expect(screen.getByRole("link", { name: new RegExp(`^${findCodingProblem("first-unique")!.title}`) })).toHaveAttribute("href", "/interviews/friend/first-unique"); view.unmount();
  open("/interviews/friend/best-days"); const talk = talks["best-days"]; await screen.findByRole("heading", { level: 1, name: findCodingProblem("best-days")!.title });
  expect(screen.getByText(words(talk.asks[0][1]))).toBeInTheDocument(); expect(screen.queryByText(talk.plan[0])).toBeNull(); pick("Show me a nudge"); expect(screen.getByText(talk.plan[0])).toBeInTheDocument();
});
