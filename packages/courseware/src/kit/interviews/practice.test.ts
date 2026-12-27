import { expect, it } from "vitest";
import { emptyInterviews, interviewsAreReadable, nextRound, nextStep, nextUnseen, openRound, optionsFor, patterns, practised, readInterviews, roundDone, spotted, unseen, type Interviews, type Step } from ".";

const day = 86_400_000, opening = ["one", "two"];
it("brings a question back later the better it went, and today after a slip", () => {
  let state = spotted(emptyInterviews(), "voucher", true, 0);
  expect(state.spots.voucher.due).toBe(2 * day); state = spotted(state, "voucher", true, 2 * day); expect(state.spots.voucher.due).toBe(9 * day);
  state = spotted(state, "voucher", false, 9 * day); expect(nextUnseen(state, 9 * day, 1)[0].id).toBe("voucher");
});
it("never asks for the same approach twice running while there's a choice", () => {
  const set = nextUnseen(emptyInterviews(), 0, 8); expect(new Set(set).size).toBe(8);
  set.forEach((one, i) => { if (i) expect(one.fits).not.toBe(set[i - 1].fits); });
  expect(nextUnseen(emptyInterviews(), 0, 99)).toHaveLength(unseen.length);
});
it("offers four, with the right one and every tempting one among them", () => {
  for (const one of unseen) { const options = optionsFor(one); expect(options).toHaveLength(4); for (const id of [one.fits, ...one.tempting.map(([id]) => id)]) expect(options).toContain(id); if (one.twist) expect(optionsFor(one, one.twist.fits)).toContain(one.twist.fits); }
});
it("brings a round back in 3, 10 and 30 days alone, sooner with help, and closes the one that was open", () => {
  let state: Interviews = openRound(emptyInterviews(), { problem: "best-days", stage: 1, startedAt: 0, how: "alone" });
  state = roundDone(state, "best-days", "alone", 20, 0); expect(state.open).toBeUndefined();
  const gaps = [state.rounds["best-days"].due]; for (let i = 0; i < 3; i += 1) { const now = state.rounds["best-days"].due; state = roundDone(state, "best-days", "alone", 9, now); gaps.push(state.rounds["best-days"].due - now); }
  expect(gaps.map((gap) => gap / day)).toEqual([3, 10, 30, 30]);
  expect(roundDone(state, "best-days", "looked", 9, 0).rounds["best-days"]).toMatchObject({ runs: 0, due: day });
  expect(nextRound(state, [], 1e13)).toBe("best-days");
});
it("takes new rounds from each approach in turn", () => {
  let state = emptyInterviews(); const got: string[] = [];
  for (let i = 0; i < 4; i += 1) { const id = nextRound(state, ["hash", "window"], 0); got.push(id); state = roundDone(state, id, "alone", 1, 0); }
  expect(got).toEqual(["first-unique", "best-days", "pair-indices", "distinct-window"]);
});
it("leads all the way through, with less help each time, and stops when there's nothing left", () => {
  let state = emptyInterviews(); const lessons = new Set<string>(), walked: Step[] = [];
  for (let i = 0; i < 200; i += 1) {
    const step = nextStep(state, (id) => lessons.has(id), opening, i); if (!step) break; walked.push(step);
    if (step.do === "lesson") lessons.add(step.lesson); else if (step.do === "spot") for (const one of nextUnseen(state, i)) state = spotted(state, one.id, true, i); else if (step.do === "round") state = roundDone(state, step.problem, "alone", 1, i); else state = practised(state, step.do, step.problem, i + 1);
  }
  const words = walked.map((step) => ("problem" in step ? `${step.do} ${step.problem}` : step.do === "lesson" ? step.lesson : step.do));
  expect(words.slice(0, 8)).toEqual(["one", "two", "seen-it-before", "lines first-unique", "round first-unique", "plan pair-indices", "round pair-indices", "two-places-at-once"]);
  expect(words.filter((word) => word.startsWith("round"))).toHaveLength(patterns.flatMap((one) => one.problems).length);
  expect(walked.length).toBeLessThan(200);
  expect(nextStep(state, () => true, opening, 40 * day)).toMatchObject({ do: "round", again: true });
});
it("starts clean from anything it can't read", () => {
  for (const bad of [null, [], { version: 2 }, { ...emptyInterviews(), rounds: { a: { runs: 1 } } }, { ...emptyInterviews(), open: { problem: 3 } }]) { expect(interviewsAreReadable(bad)).toBe(false); expect(readInterviews(bad)).toEqual(emptyInterviews()); }
  expect(interviewsAreReadable(JSON.parse(JSON.stringify(roundDone(emptyInterviews(), "best-days", "nudged", 4, 5))))).toBe(true);
});
