import { describe, expect, it } from "vitest";
import { answer, asks, birthdayRoom, dueKeeps, hooks, keepAnswered, kitCourse, metWords, courseFaults, coursesAreReadable, courseStanding, drawerFor, emptyCourses, evenings, figureIn, findingThingsFast, finishLesson, firstYes, halve, kitCourses, taughtCourses, lessonKey, linkTerms, meetWord, mostLooks, openSection, pieces, plain, readCourses, startOf, storm, whereTheRainGoes, wordsIn, blockGuide, exampleBlock, exampleFigure, figureGuide, type Block, type BlockKind, type Figure } from ".";

const blocks = kitCourses.flatMap((course) => course.lessons.flatMap((lesson) => lesson.sections.flatMap((section) => section.blocks)));
const find = <K extends Block["kind"]>(kind: K, id: string) => blocks.find((block) => block.kind === kind && "id" in block && block.id === id) as Extract<Block, { kind: K }>;

describe("the courses", () => {
  it.each(kitCourses.map((course) => [course.id, course] as const))("%s has nothing that would confuse a reader", (_, course) => expect(courseFaults(course)).toEqual([]));
  it("uses every kind of block somewhere, so the pattern course shows them all", () => {
    expect([...new Set(blocks.map((block) => block.kind))].sort()).toEqual(["aside", "check", "depth", "drive", "explain", "figure", "guess", "machine", "model", "order", "program", "say", "sort", "trap", "walk", "worked"]);
    const drawn = new Set(blocks.flatMap((block) => { const figure = figureIn(block); return figure ? [figure.kind, ...(figure.kind === "pair" ? figure.figures.map((one) => one.kind) : [])] : []; }));
    expect([...drawn].sort()).toEqual(["bars", "cells", "chart", "code", "compare", "earth", "flow", "grid", "ground", "net", "pair", "picture", "rows", "table", "timeline", "waves"]);
  });
  it("asks something in every section but the first look at a topic", () => {
    for (const course of kitCourses) for (const lesson of course.lessons) expect(lesson.sections.filter((section) => section.blocks.some((block) => asks(block) || block.kind === "model")).length, lesson.id).toBeGreaterThanOrEqual(3);
  });
  it("never leans on an em dash or leaves a mark showing", () => {
    for (const block of blocks) for (const words of wordsIn(block)) expect(plain(words)).not.toMatch(/—|\*|\[\[|`/);
  });
  it("can reach every goal with its own knobs", () => {
    for (const block of blocks) if (block.kind === "model" && block.goal) {
      const values = block.knobs.map((knob) => Array.from({ length: Math.round((knob.max - knob.min) / knob.step) + 1 }, (_, i) => knob.min + i * knob.step));
      const all = values.reduce<number[][]>((sets, list) => sets.flatMap((set) => list.map((value) => [...set, value])), [[]]);
      const settings = all.map((set) => Object.fromEntries(set.map((value, i) => [block.knobs[i].id, value])));
      expect(settings.some(block.goal.met), block.id).toBe(true);
      expect(settings.every((setting) => { const figure = block.figure(setting); return figure.frames.length > 0 && (figure.kind !== "bars" || figure.frames[0].bars.every((bar) => bar.value <= (figure.max ?? Infinity))) && (figure.kind !== "chart" || figure.lines.every((line) => line.points.every(([x, y]) => x <= figure.x.max && y <= figure.y.max))); }), `${block.id} stays on its axes`).toBe(true);
    }
  });
});

describe("numbers the lessons quote", () => {
  it("halves the way the steps say", () => {
    const rail = [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35, 38, 41, 44];
    expect(halve(rail, 38).looks.map((look) => rail[look.mid])).toEqual([23, 35, 41, 38]);
    expect(halve(rail, 11).looks.map((look) => rail[look.mid])).toEqual([23, 11]);
    expect([mostLooks(1_000_000), mostLooks(2_000_000), mostLooks(1000), mostLooks(64), mostLooks(2 ** 30), mostLooks(15)]).toEqual([20, 21, 10, 7, 31, 4]);
    expect(halve([5], 3)).toEqual({ looks: [{ lo: 0, hi: 0, mid: 0 }], at: -1 });
    expect(halve([], 3).at).toBe(-1);
  });
  it("finds the first broken version in four tests, and one in 64 in six", () => {
    expect(firstYes(10, (i) => i >= 6)).toMatchObject({ at: 6, looks: [{ mid: 4 }, { mid: 7 }, { mid: 6 }, { mid: 5 }] });
    for (let first = 0; first < 64; first += 1) { const hunt = firstYes(64, (i) => i >= first); expect([hunt.at, hunt.looks.length]).toEqual([first, 6]); }
  });
  it("reads the book at the pace it claims", () => {
    const chapters = [30, 11, 23, 4, 20];
    expect([15, 23, 19, 21, 22].map((pages) => evenings(chapters, pages))).toEqual([8, 6, 8, 7, 7]);
    expect(firstYes(30, (i) => evenings(chapters, i + 1) <= 6)).toMatchObject({ at: 22, looks: [{ mid: 14 }, { mid: 22 }, { mid: 18 }, { mid: 20 }, { mid: 21 }] });
  });
  it("puts everyone in the drawer the lesson says", () => expect(["Ana", "Bo", "Cy", "Di", "Eve", "Flo", "Gil", "Ed"].map((name) => drawerFor(name, 7))).toEqual([2, 3, 0, 6, 4, 5, 0, 2]));
  it("pushes the storm the right way", () => {
    const peak = (hard: number, rain = 30, wet = 20) => storm({ hard, rain, wet });
    expect(peak(80).peak).toBeGreaterThan(peak(5).peak * 2);
    expect(peak(5, 30, 100).peak).toBeGreaterThan(peak(5, 30, 0).peak);
    expect(peak(80).ranOff).toBeGreaterThan(peak(5).ranOff);
    expect(find("model", "storm").says(startOf(find("model", "storm")))).toMatch(/% of the rain runs off/);
  });
});

describe("small things for the tray", () => {
  it("stands alone, leads somewhere real and gets its sums right", () => {
    expect(birthdayRoom()).toBe(23);
    expect(2 ** 20).toBe(1_048_576);
    expect(new Set(hooks.map((hook) => hook.id)).size).toBe(hooks.length);
    for (const hook of hooks) {
      if ("course" in hook.more) { const { course, lesson } = hook.more; expect(kitCourse(course)?.lessons.some((one) => one.id === lesson), hook.id).toBe(true); }
      if (hook.block.kind === "check") expect(hook.block.choices.filter((choice) => choice.right)).toHaveLength(1);
      if (hook.block.kind === "guess") expect(hook.block.start).not.toBe(hook.block.answer);
      for (const words of wordsIn(hook.block)) expect(words, "no word cards: there's no course around it").not.toMatch(/\[\[|—/);
    }
  });
});

describe("ideas that come back", () => {
  it("comes back the next day, then further apart, and sooner after a slip", () => {
    const key = lessonKey(findingThingsFast.id, "put-it-in-order"), day = 86_400_000;
    let courses = finishLesson(emptyCourses(), key, 0);
    expect(dueKeeps(courses, kitCourses, day / 2)).toEqual([]);
    const [one, two] = dueKeeps(courses, kitCourses, day);
    expect([one.lesson.title, two.keep.id]).toEqual(["Put it in order", "doubling-one"]);
    courses = keepAnswered(keepAnswered(courses, one.id, true, day), two.id, false, day);
    expect(dueKeeps(courses, kitCourses, 2 * day).map((due) => due.id)).toEqual([two.id]);
    expect(dueKeeps(courses, kitCourses, 4 * day)).toHaveLength(2);
    expect(coursesAreReadable(courses)).toBe(true);
  });
  it("knows which words somebody has met", () => expect(metWords(meetWord(meetWord(emptyCourses(), "finding-things-fast", "hash"), "gone", "x"), kitCourses).map((met) => met.term.word)).toEqual(["hash"]));
});

describe("words", () => {
  it("splits marks into pieces", () => expect(pieces("A [[hash|recipe]] is **not** `sorted`.")).toEqual([{ kind: "text", text: "A " }, { kind: "term", term: "hash", text: "recipe" }, { kind: "text", text: " is " }, { kind: "strong", text: "not" }, { kind: "text", text: " " }, { kind: "code", text: "sorted" }, { kind: "text", text: "." }]));
  it("links the first use of a word in older writing, once", () => {
    const seen = new Set<string>();
    expect(linkTerms("A hash table uses hashing. A hash is a recipe.", findingThingsFast.terms, seen)).toBe("A [[hash-table|hash table]] uses [[hash|hashing]]. A hash is a recipe.");
    expect(linkTerms("Another hash table.", findingThingsFast.terms, seen)).toBe("Another hash table.");
  });
});

describe("progress", () => {
  const key = lessonKey(whereTheRainGoes.id, "follow-the-rain");
  it("remembers the furthest section, first answers and words, and picks up where it stopped", () => {
    let courses = openSection(emptyCourses(), key, 2, 10);
    courses = openSection(courses, key, 1, 20);
    courses = answer(answer(courses, key, "dry-week", false, 30), key, "dry-week", true, 40);
    courses = meetWord(meetWord(courses, "a", "b"), "a", "b");
    expect(courses.lessons[key]).toMatchObject({ section: 2, at: 40, first: { "dry-week": false } });
    expect(courses.words).toEqual(["a/b"]);
    expect(courseStanding(courses, whereTheRainGoes)).toMatchObject({ states: ["open", "ahead"], resuming: true, done: 0, touched: 40 });
    courses = finishLesson(courses, key, 50);
    expect(courseStanding(courses, whereTheRainGoes)).toMatchObject({ states: ["done", "ahead"], resuming: false, done: 1, finished: false });
    expect(courseStanding(courses, whereTheRainGoes).next?.id).toBe("when-the-ground-says-no");
    expect(coursesAreReadable(JSON.parse(JSON.stringify(courses)))).toBe(true);
    expect(readCourses({ version: 1, lessons: [], words: [] })).toEqual(emptyCourses());
  });
});

it("has a working example of every piece and every kind of drawing", () => {
  const missing = [...Object.keys(blockGuide).filter((kind) => !taughtCourses.some((course) => exampleBlock(course, kind as BlockKind))), ...Object.keys(figureGuide).filter((kind) => !taughtCourses.some((course) => exampleFigure(course, kind as Figure["kind"])))];
  expect(missing).toEqual([]);
});
