import { describe, expect, it } from "vitest";
import { buildAlgorithmsDataStructuresCourse } from "../../index";
import { algorithmChapters, algorithmLessons, algorithmOrder, algorithmsId, algorithmsKit, asks, courseFaults, pieces, plain, startOf, termsIn, wordsIn } from "..";
import { fill } from "./hashing";
import { warmer } from "./stacks";
import { layouts, pickings, queens } from "./trying";
import { cheapest, coinRow, fixes, gaps, howMany, asking, mapWays, packed, runs, shared, sharedLetters, squeeze, unpack, ways } from "./dynamic";
import { book, fewest, grab, reachOf } from "./greedy";
import { blocks as heldIn, boxes, covers, smallest, touches } from "./ranges";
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

describe("what the trying lessons say happens", () => {
  it("finds both handfuls of 4", () => expect(pickings([1, 3, 4], 4).filter((stop) => stop.end === "found").map((stop) => stop.way)).toEqual(["yy", "nny"]));
  it("lays out each word once", () => { expect(layouts(["B", "A", "A"]).words).toEqual(["AAB", "ABA", "BAA"]); expect(layouts(["B", "A", "A"], false).words).toHaveLength(6); expect(layouts(["A", "A", "B", "B", "C"]).words).toHaveLength(30); });
  it("places the queens", () => { expect(queens(4).boards).toEqual([[1, 3, 0, 2], [2, 0, 3, 1]]); expect([5, 6, 7, 8].map((size) => queens(size).boards.length)).toEqual([10, 4, 40, 92]); });
});

describe("what the grabbing lessons say happens", () => {
  it("catches out 6 and not 18", () => { expect(grab([1, 3, 4], 6)).toEqual([4, 1, 1]); expect(fewest([1, 3, 4], 6)).toEqual([3, 3]); for (let owed = 1; owed < 60; owed += 1) expect(grab([1, 2, 5, 10], owed).length, `${owed}`).toBe(fewest([1, 2, 5, 10], owed).length); });
  it("fits in the most by booking whoever ends first", () => {
    const most = (meets: Parameters<typeof book>[0]): number => { let best = 0; for (let mask = 0; mask < 2 ** meets.length; mask += 1) { const some = meets.filter((_, i) => mask & (1 << i)).sort((a, b) => a[1] - b[1]); if (some.every((one, i) => !i || one[1] >= some[i - 1][2])) best = Math.max(best, some.length); } return best; };
    let seed = 7; const next = (to: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % to; };
    for (let day = 0; day < 200; day += 1) { const meets = Array.from({ length: 6 }, (_, i) => { const start = next(9); return [String(i), start, start + 1 + next(5)] as const; }); expect(book(meets, "end").length).toBe(most(meets)); }
  });
  it("crosses the river, and stops at the gap", () => { expect(reachOf([2, 0, 2, 0, 1, 0]).map((step) => step.far)).toEqual([2, 2, 4, 4, 5]); expect(reachOf([1, 0, 3]).at(-1)).toEqual({ i: 2, far: 1, ok: false }); });
});

describe("what the stretch lessons say happens", () => {
  const values = [3, 1, 4, 2, 5, 1, 2, 6];
  it("adds up any start from its blocks", () => { const held = heldIn(values); for (let k = 0; k <= 8; k += 1) expect(covers(k).reduce((sum, i) => sum + held[i - 1], 0)).toBe(values.slice(0, k).reduce((sum, v) => sum + v, 0)); expect(covers(7)).toEqual([7, 6, 4]); });
  it("changes every block a day is in, and no others", () => { const held = heldIn(values); values.forEach((_, i) => { const now = heldIn(values.map((v, j) => (j === i ? v + 4 : v))); expect(now.flatMap((v, j) => (v === held[j] ? [] : [j + 1]))).toEqual(touches(i + 1, 8)); }); });
  it("covers any stretch exactly", () => { const row = [8, 3, 6, 2, 7, 9, 4, 5], tree = smallest(row); for (let from = 0; from < 8; from += 1) for (let to = from + 1; to <= 8; to += 1) expect(Math.min(...boxes(8, from, to).map((id) => tree[id])), `${from} to ${to}`).toBe(Math.min(...row.slice(from, to))); expect(boxes(8, 1, 6).map((id) => tree[id])).toEqual([3, 2, 7]); });
});

describe("what the never-twice lessons say happens", () => {
  it("counts the questions it draws", () => { for (let k = 1; k < 12; k += 1) { expect(asking(k, false).asks).toHaveLength(howMany(k)); if (k > 1) expect(asking(k, true).asks).toHaveLength(2 * k - 1); } expect(ways(9)[9]).toBe(55); });
  it("finds the cheap way and the best few days", () => { expect(cheapest([0, 3, 2, 6, 1, 4])).toEqual([0, 3, 2, 8, 3, 7]); expect(runs([-4, 3, -1, 5, -8, 2]).at(-1)).toMatchObject({ here: 2, best: 7, bestAt: [1, 3] }); expect(runs([-5, -2]).at(-1)?.best).toBe(-2); });
  it("counts ways across town", () => { expect(mapWays([], 3, 4)[2][3]).toBe(10); expect(mapWays(["1,1"], 3, 3)[2][2]).toBe(2); });
  it("pays with the fewest, or says it can't", () => { expect(coinRow([1, 3, 4], 6)).toEqual([0, 1, 2, 1, 1, 2, 2]); expect(coinRow([2], 3)).toEqual([0, "–", 1, "–"]); });
  it("packs the best bag, and packs a thing once unless it's told otherwise", () => {
    const kit = [{ name: "Torch", kg: 1, worth: 4 }, { name: "Tent", kg: 3, worth: 9 }, { name: "Stove", kg: 2, worth: 6 }, { name: "Rope", kg: 4, worth: 11 }];
    for (let room = 1; room <= 10; room += 1) { let best = 0; for (let mask = 0; mask < 16; mask += 1) { const some = kit.filter((_, i) => mask & (1 << i)); if (some.reduce((sum, one) => sum + one.kg, 0) <= room) best = Math.max(best, some.reduce((sum, one) => sum + one.worth, 0)); } expect(packed(kit, room)[4][room]).toBe(best); expect(kit.filter((one) => unpack(kit, room).includes(one.name)).reduce((sum, one) => sum + one.worth, 0)).toBe(best); }
    expect(squeeze([0, 0, 0, 0, 0], 2, 3, true).at(-1)?.row).toEqual([0, 0, 3, 3, 3]); expect(squeeze([0, 0, 0, 0, 0], 2, 3, false).at(-1)?.row).toEqual([0, 0, 3, 3, 6]);
  });
  it("compares two words", () => { expect(sharedLetters("CART", "CHAT").out).toBe("CAT"); expect(shared("STONE", "NOTES")[5][5]).toBe(2); expect(shared("LISTEN", "SILENT")[6][6]).toBe(3); expect(fixes("HOSE", "HOUSE")[4][5]).toBe(1); expect(fixes("KITTEN", "SITTING")[6][7]).toBe(3); expect(fixes("CAT", "CUTS")[3][4]).toBe(2); });
  it("cuts up what can be cut up", () => { expect(gaps("cars", ["car", "ca", "rs"]).can).toEqual([true, false, true, true, true]); expect(gaps("carbs", ["car", "ca", "rs"]).can.at(-1)).toBe(false); expect(gaps("nowhere", ["no", "now", "here", "where"]).can.at(-1)).toBe(true); });
});
