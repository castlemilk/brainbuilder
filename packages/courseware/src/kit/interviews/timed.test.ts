import { codingProblems, setOfProblem } from "@brainbuilder/learning-model";
import { expect, it } from "vitest";
import { aboutYou, askThem, drawMock, drawTest, emptyInterviews, interviewsAreReadable, marks, minutesLeft, nextAbout, patterns, storiesReady, storyIds, stories, talks, timedTests, weakest, type Marked } from ".";

const pool = codingProblems.filter((one) => setOfProblem(one.id)).map(({ id, difficulty, here }) => ({ id, difficulty, approach: here?.approach }));
it("draws tests nobody's seen, each wanting different approaches, for as long as there are any", () => {
  for (const test of timedTests) {
    const seen = new Set<string>();
    for (let go = 1; go <= 8; go += 1) {
      const drawn = drawTest(test, pool, seen, go), found = drawn.map((id) => pool.find((one) => one.id === id)!);
      expect(found.map((one) => one.difficulty)).toEqual(test.wants); expect(drawn.some((id) => seen.has(id)), `${test.id} ${go}`).toBe(false);
      if (go <= 4) expect(new Set(found.map((one) => one.approach)).size).toBe(drawn.length);
      for (const id of drawn) seen.add(id);
    }
    // When everything's been seen, it still gives you a whole test.
    expect(drawTest(test, pool, new Set(pool.map((one) => one.id)), 3)).toHaveLength(test.wants.length);
  }
  expect(drawTest(timedTests[0], pool, new Set(), 5)).toEqual(drawTest(timedTests[0], pool, new Set(), 5));
});
it("counts the time down, and past the end", () => {
  const open = { test: "warm-up", problems: [], startedAt: 0, solved: {} };
  expect([0, 44.5, 45, 50].map((minutes) => minutesLeft(open, minutes * 60_000))).toEqual([45, 1, 0, -5]);
});
it("draws a whole interview from what's had least practice, and says what to do about the lowest mark", () => {
  const first = drawMock([], new Set(), 1), given: Marked = { understood: 3, found: 2, works: 4, followed: 2 };
  expect(talks[first.problem]).toBeDefined(); expect(patterns.some((one) => one.problems[0] === first.problem)).toBe(false);
  const next = drawMock([{ ...first, at: 0, minutes: 40, marks: given }], new Set(), 1); expect(next.about).not.toBe(first.about); expect(next.problem).not.toBe(first.problem);
  expect(weakest(given).id).toBe("found"); expect(weakest({ understood: 4, found: 4, works: 4, followed: 1 }).href).toBe("/interviews/friend");
  expect(new Set(marks.map((mark) => weakest({ understood: 4, found: 4, works: 4, followed: 4, [mark.id]: 1 }).does)).size).toBe(4);
});
it("asks about you in turn, and every story's wanted by something", () => {
  expect(new Set(aboutYou.map((one) => one.id)).size).toBe(aboutYou.length); expect(stories.map((one) => one.id)).toEqual([...storyIds]);
  for (const id of storyIds) expect(aboutYou.filter((one) => one.fits.includes(id)).length, id).toBeGreaterThanOrEqual(1);
  for (const one of aboutYou) { expect(one.ours.split(" ").length, one.id).toBeLessThan(110); expect(`${one.ask}${one.really}${one.careful}${one.ours}`).not.toMatch(/—/); }
  expect(nextAbout().id).toBe(aboutYou[0].id); expect(nextAbout({ "tell-me": 5 }).id).toBe(aboutYou[1].id);
  expect(nextAbout(Object.fromEntries(aboutYou.map((one, i) => [one.id, 100 - i]))).id).toBe(aboutYou.at(-1)!.id); expect(nextAbout({}, "tell-me").id).toBe(aboutYou[1].id);
  expect(storiesReady({ proud: { did: "I fixed it" }, wrong: { was: "A Friday" }, helped: { did: "  " } })).toEqual(["proud"]); expect(askThem.length).toBeGreaterThan(3);
});
it("reads what an older version kept, and what this one keeps, and nothing that's broken", () => {
  const state = emptyInterviews(), test = { test: "warm-up", at: 1, minutes: 30, problems: ["a", "b"], solved: ["a"] }, given = { understood: 1, found: 2, works: 3, followed: 4 };
  expect(interviewsAreReadable(state)).toBe(true);
  expect(interviewsAreReadable({ ...state, tests: [test], openTest: { test: "warm-up", problems: ["a"], startedAt: 1, solved: { a: 3 }, opened: ["a"] }, mocks: [{ at: 1, about: "mistake", problem: "x", minutes: 40, marks: given }], openMock: { about: "mistake", problem: "x", startedAt: 1, stage: 2 }, stories: { proud: { did: "x" } }, told: { mistake: 4 } })).toBe(true);
  for (const broken of [{ tests: [{ ...test, solved: 2 }] }, { openTest: { test: "warm-up" } }, { mocks: [{ at: 1 }] }, { openMock: 4 }, { stories: { proud: "x" } }, { told: { mistake: "x" } }]) expect(interviewsAreReadable({ ...state, ...broken })).toBe(false);
});
