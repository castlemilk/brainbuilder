import { describe, expect, it } from "vitest";
import { buildAlgorithmsDataStructuresCourse } from "../../index";
import { algorithmChapters, algorithmLessons, algorithmOrder, algorithmsId, algorithmsKit, asks, courseFaults, pieces, plain, startOf, termsIn, wordsIn } from "..";
import { fill } from "./hashing";
import { warmer } from "./stacks";
import { chase, distinctSteps, exclusiveProducts, mergeSteps, pairSteps } from "./run";

const course = buildAlgorithmsDataStructuresCourse(), lessons = course.units.flatMap((unit) => unit.lessons);
const blocks = algorithmLessons.flatMap((lesson) => lesson.sections.flatMap((section) => section.blocks));

describe("the way through", () => {
  it("has every lesson once", () => expect([...algorithmOrder].sort()).toEqual(lessons.map((lesson) => lesson.id).sort()));
  it("never needs something it hasn't taught yet", () => {
    const late = lessons.flatMap((lesson) => (lesson.prerequisites ?? []).filter((id) => algorithmOrder.indexOf(id) > algorithmOrder.indexOf(lesson.id)).map((id) => `${lesson.id} needs ${id}`));
    // The rebuilt lesson explains the recursion it needs, so it doesn't have to wait for trees.
    expect(late).toEqual(["technique-sorting-partition needs technique-tree-recursion"]);
  });
  it("gives each chapter its own id and a promise", () => expect(new Set(algorithmChapters.map((chapter) => chapter.id)).size).toBe(algorithmChapters.length));
});

describe("the rebuilt lessons", () => {
  it("keeps the ids they had, and lends their names to the course", () => {
    expect(course.id).toBe(algorithmsId);
    for (const lesson of algorithmLessons) expect(lessons.find((one) => one.id === lesson.id)?.title, lesson.id).toBe(lesson.title);
    expect(new Set(lessons.map((lesson) => lesson.title.toLowerCase())).size).toBe(lessons.length);
  });
  it("ends on the check it always had, in plainer words", () => { for (const lesson of algorithmLessons) { const old = lessons.find((one) => one.id === lesson.id)!.blocks.filter((block) => block.kind === "quiz"); expect(lesson.final?.length, lesson.id).toBe(old.length); } });
  it("has nothing that would confuse a reader", () => expect(courseFaults(algorithmsKit).filter((fault) => !fault.endsWith("is never used"))).toEqual([]));
  it("never leans on an em dash or leaves a mark showing", () => { for (const block of blocks) for (const words of wordsIn(block)) expect(plain(words)).not.toMatch(/—|\*\*|\[\[|`|undefined|NaN(?!, and)/); });
  it("shows words and not their ids", () => { for (const block of blocks) for (const words of wordsIn(block)) for (const piece of pieces(words)) if (piece.kind === "term") expect(piece.text, piece.text).not.toMatch(/^[a-z]+-[a-z-]+$/); });
  it("has a word to look up in every lesson", () => { for (const lesson of algorithmLessons) expect(lesson.sections.some((section) => section.blocks.some((block) => wordsIn(block).some((words) => termsIn(words).length))), lesson.id).toBe(true); });
  it("gives people something to do in most sections, and something that moves", () => {
    for (const lesson of algorithmLessons) {
      const all = lesson.sections.flatMap((section) => section.blocks);
      expect(all.filter((block) => asks(block) || block.kind === "model").length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(all.some((block) => ["walk", "drive", "model"].includes(block.kind)), lesson.id).toBe(true);
    }
  });
  it("can reach every goal with its own knobs, and draws at every setting", () => {
    for (const block of blocks) if (block.kind === "model") {
      const all = block.knobs.reduce<Record<string, number>[]>((sets, knob) => sets.flatMap((set) => Array.from({ length: Math.round((knob.max - knob.min) / knob.step) + 1 }, (_, i) => ({ ...set, [knob.id]: knob.min + i * knob.step }))), [{}]);
      if (block.goal) { expect(block.goal.met(startOf(block)), `${block.id} starts solved`).toBe(false); expect(all.some(block.goal.met), block.id).toBe(true); }
      for (const set of all) {
        const figure = block.figure(set), fake = { ...algorithmsKit, lessons: [{ ...algorithmLessons[0], sections: [{ id: "x", title: "x", blocks: [{ kind: "figure" as const, id: "x", figure, caption: "x" }] }] }] };
        expect(courseFaults(fake).filter((fault) => /x\/figure/.test(fault)), `${block.id} ${JSON.stringify(set)}`).toEqual([]);
        expect(block.says(set)).not.toMatch(/undefined|NaN/);
        if (figure.kind === "bars") for (const bar of figure.frames[0].bars) expect(bar.value, block.id).toBeLessThanOrEqual(figure.max ?? Infinity);
      }
    }
  });
});

describe("what the array lessons say happens", () => {
  it("finds the pair in five looks", () => expect(pairSteps([2, 5, 8, 11, 14, 19], 25).map((step) => step.sum)).toEqual([21, 24, 27, 22, 25]));
  it("merges, and keeps equals in the order they came", () => { expect(mergeSteps([1, 4, 4], [2, 4, 7]).at(-1)?.out).toEqual([1, 2, 4, 4, 4, 7]); expect(mergeSteps([1, 4, 4], [2, 4, 7]).map((step) => step.from).slice(1)).toEqual(["a", "b", "a", "a", "b", "b"]); });
  it("leaves each place out of its own answer", () => { expect(exclusiveProducts([3, 0, -2, 4]).out).toEqual([0, -24, 0, 0]); expect(exclusiveProducts([0, 7, 2]).out).toEqual([14, 0, 0]); });
  it("never moves the left edge back", () => { expect(distinctSteps("abcbde").map((step) => [step.left, step.best])).toEqual([[0, 1], [0, 2], [0, 3], [2, 3], [2, 3], [2, 4]]); expect(distinctSteps("abba").at(-1)?.left).toBe(2); });
});

describe("what the chain lessons say happens", () => {
  it("meets on 3 and finds the way in at 2", () => { const { steps, meet, walk } = chase(2, 3); expect(steps.map(({ slow, fast }) => [slow, fast])).toEqual([[0, 0], [1, 2], [2, 4], [3, 3]]); expect([meet, walk.length - 1, walk.at(-1)]).toEqual([3, 2, { front: 2, back: 2 }]); expect(chase(1, 3).walk.at(-1)?.front).toBe(1); });
  it("always finds the way in, whatever the shape", () => { for (let tail = 0; tail < 9; tail += 1) for (let loop = 1; loop < 9; loop += 1) { const { walk, meet } = chase(tail, loop); expect(walk.at(-1)?.front, `${tail}+${loop}`).toBe(tail); expect(meet === tail, `${tail}+${loop}`).toBe(tail % loop === 0); } });
});

describe("what the hashing and stack lessons say happens", () => {
  it("settles three days at once", () => { expect(warmer([6, 5, 5, 8, 7]).at(-1)?.answers.map((one) => one || 0)).toEqual([3, 2, 1, 0, 0]); expect(warmer([5, 5, 6]).at(-1)?.answers.map((one) => one || 0)).toEqual([2, 1, 0]); expect(warmer([9, 7, 4, 8]).at(-1)?.settled).toEqual([2, 1]); });
  it("puts every name in one drawer", () => { for (const drawers of [4, 8, 20]) expect(fill(["Ana", "Bo", "Cy", "Di"], drawers).flat().sort()).toEqual(["Ana", "Bo", "Cy", "Di"]); });
});
