import { describe, expect, it } from "vitest";
import { asks, blueRun, chanceWords, courseFaults, figureIn, jarAfter, passedOn, plain, shortCourse, shortLesson, shortLessons, startOf, wordsIn, type Block } from "..";

const blocks = shortLessons.flatMap((lesson) => lesson.sections.flatMap((section) => section.blocks.map((block) => ({ lesson, block }))));
const model = (id: string) => blocks.find(({ block }) => block.kind === "model" && block.id === id)!.block as Extract<Block, { kind: "model" }>;

describe("the short lessons", () => {
  it("has nothing that would confuse a reader", () => expect(courseFaults(shortCourse)).toEqual([]));
  it("keeps the sixteen ids that links and records already use", () => {
    expect(shortLessons).toHaveLength(16);
    expect(new Set(shortLessons.map((lesson) => lesson.id)).size).toBe(16);
    expect(shortLesson("water-cycle")?.title).toBe("Follow a drop of water");
    expect(shortLesson("nothing")).toBeUndefined();
  });
  it("opens on a picture and a question that needs nothing before it", () => {
    for (const lesson of shortLessons) {
      expect(["check", "guess"], lesson.id).toContain(lesson.sections[0].blocks[0].kind);
      expect(lesson.sections, lesson.id).toHaveLength(3);
      expect(lesson.sections[2].blocks.some(asks), `${lesson.id} ends on something to try`).toBe(true);
      expect(lesson.keeps, lesson.id).toHaveLength(1);
      expect(lesson.sections.flatMap((section) => section.blocks).some((block) => block.feed), `${lesson.id} has something for For you`).toBe(true);
    }
    expect(new Set(shortLessons.map((lesson) => lesson.picture)).size).toBe(16);
  });
  it("stays short and plain", () => {
    for (const { lesson, block } of blocks) for (const words of wordsIn(block)) { expect(plain(words), lesson.id).not.toMatch(/—|\*|\[\[|`|distinguishable|numerator|denominator/); expect(plain(words).length, `${lesson.id}: ${words}`).toBeLessThan(300); }
  });
  it("names somebody behind everything it says about children", () => { for (const lesson of shortLessons) if (lesson.subject === "Child development") { expect(lesson.sources!.length, lesson.id).toBeGreaterThan(0); for (const source of lesson.sources!) expect(source.url).toMatch(/^https:/); } });
  it("can reach every goal with its own knobs, and stays on its axes", () => {
    for (const { block } of blocks) if (block.kind === "model") {
      const all = block.knobs.map((knob) => Array.from({ length: Math.round((knob.max - knob.min) / knob.step) + 1 }, (_, i) => knob.min + i * knob.step)).reduce<number[][]>((sets, list) => sets.flatMap((set) => list.map((value) => [...set, value])), [[]]);
      const settings = all.map((set) => Object.fromEntries(set.map((value, i) => [block.knobs[i].id, value])));
      if (block.goal) expect(settings.some(block.goal.met), block.id).toBe(true);
      for (const setting of settings) { const figure = block.figure(setting); expect(block.says(setting)).not.toMatch(/NaN|undefined|Infinity/); if (figure.kind === "bars") expect(figure.frames[0].bars.every((bar) => bar.value <= figure.max!)).toBe(true); if (figure.kind === "chart") expect(figure.lines.every((line) => line.points.every(([x, y]) => x <= figure.x.max && y <= figure.y.max))).toBe(true); }
      expect(figureIn(block)).toBeTruthy(); expect(block.goal?.met(startOf(block))).not.toBe(true);
    }
  });
});

describe("numbers the short lessons quote", () => {
  it("gets the chances right", () => {
    expect([chanceWords(3, 6), chanceWords(2, 5), chanceWords(1, 3)]).toEqual(["3 in 6, or 50%", "2 in 5, or 40%", "1 in 3, or about 33%"]);
    expect([jarAfter(1, 0), jarAfter(0, 1), jarAfter(3, 3)]).toEqual([{ blue: 2, all: 5 }, { blue: 3, all: 5 }, { blue: 0, all: 0 }]);
  });
  it("draws four blues in ten the first time, and settles near half", () => {
    expect(blueRun(1, 10)[9]).toBe(4);
    expect(blueRun(3, 10)).toEqual(blueRun(3, 500).slice(0, 10));
    for (let attempt = 1; attempt <= 8; attempt += 1) expect(Math.abs(blueRun(attempt, 500)[499] / 500 - 0.5), `try ${attempt}`).toBeLessThan(0.06);
    // Exactly five in ten, and three or more heads in four.
    const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);
    expect(choose(10, 5) / 2 ** 10).toBeCloseTo(0.25, 1);
    expect((choose(4, 3) + 1) / 16).toBeCloseTo(0.31, 2);
  });
  it("passes on a tenth at a time", () => { expect(passedOn(10).map(Math.round)).toEqual([1000, 100, 10, 1]); expect(model("share").says({ share: 20 })).toBe("Of 1,000 units in the grass, 8 get to the heron."); });
});
