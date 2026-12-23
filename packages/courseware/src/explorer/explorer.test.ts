import { codingProblems } from "@brainbuilder/learning-model";
import { describe, expect, it } from "vitest";
import { algorithmChapters, algorithmOrder } from "../kit/algorithms";
import { languages } from "../runner";
import { codeOf, entries, fieldsFor, growth, jobs, show, tidyAll } from "./index";

const cases = jobs.flatMap((job) => job.entries.flatMap((entry) => entry.acts.map((act) => [`${entry.id} ${act.id}`, { job, entry, act }] as const)));
describe("the explorer", () => {
  it("has one of each, and links that go somewhere", () => {
    expect(new Set(entries.map((entry) => entry.id)).size).toBe(entries.length);
    for (const job of jobs) expect(algorithmChapters.map((chapter) => chapter.id)).toContain(job.chapter);
    for (const entry of entries) { if (entry.lesson) expect(algorithmOrder).toContain(entry.lesson); for (const id of entry.problems ?? []) expect(codingProblems.map((problem) => problem.id)).toContain(id); }
  });
  it.each(cases)("%s tells the same story in every language, whatever goes in", (_, { job, act }) => {
    const used = new Set<string>();
    for (const { values } of job.presets) {
      const given = tidyAll(act.fields, values), all = languages.map((language) => ({ language, ...show(act, language, given) })), [js] = all;
      for (const one of all) {
        expect(one.trace.trouble, one.language).toBeUndefined();
        expect(one.beats.length).toBeGreaterThan(1);
        one.beats.forEach((beat, i) => { expect(beat.says).not.toMatch(/nothing(?! yet|’s|\b)|undefined|NaN|[{}`]|—/); const drawn = one.picture(i); expect(drawn.pieces.length).toBeGreaterThan(0); });
      }
      for (const one of all) {
        expect(one.trace.result, one.language).toEqual(js.trace.result);
        expect(one.beats.map((beat) => beat.says), one.language).toEqual(js.beats.map((beat) => beat.says));
      }
      js.beats.forEach((beat) => used.add(String(beat.line)));
    }
    expect(codeOf(act, "javascript")).not.toMatch(/\/\/=/);
    for (const key of [...act.code.javascript.matchAll(/\/\/= (\w+)/g)].map((match) => match[1])) expect(act.notes).toHaveProperty(key);
    for (const key of languages.flatMap((language) => [...act.code[language]!.matchAll(/(?:#|\/\/)= (\w+)/g)]).map((match) => match[1])) expect(act.notes).toHaveProperty(key);
  });
  it.each(jobs.map((job) => [job.id, job] as const))("gets the same answer every way to %s", (_, job) => {
    for (const act of job.entries[0].acts) for (const { values } of job.presets) {
      const acts = job.entries.map((entry) => entry.acts.find((one) => one.id === act.id)!), given = tidyAll(fieldsFor(acts), values);
      const answers = acts.map((one) => { const found = show(one, "javascript", given).trace.result; return JSON.stringify(typeof found === "object" && found && "next" in found ? listed(found as Chain) : found); });
      expect(new Set(answers).size, answers.join(" / ")).toBe(1);
    }
  });
  it("counts more work for the slower ways", () => {
    const work = (id: string) => { const job = jobs.find((one) => one.entries.some((entry) => entry.id === id))!; return growth(job, job.entries.find((entry) => entry.id === id)!.acts[0]).at(-1)![1]; };
    expect(work("binary-search")).toBeLessThan(work("jump-search")); expect(work("jump-search")).toBeLessThan(work("linear-search"));
    expect(work("remember")).toBeLessThan(work("every-pair")); expect(work("two-fingers")).toBeLessThan(work("every-pair"));
    expect(work("sliding-window")).toBeLessThan(work("add-each-stretch")); expect(work("three-flips")).toBeLessThan(work("turn-one-at-a-time"));
    expect(work("merge-sort")).toBeLessThan(work("bubble-sort")); expect(work("quick-sort")).toBeLessThan(work("insertion-sort"));
    expect(work("linked-list")).toBeLessThan(work("array")); expect(work("merge")).toBeLessThan(work("tip-in-and-sort"));
  });
});
type Chain = { value: number; next: Chain | null };
const listed = (first: Chain | null) => { const out: number[] = []; for (let node = first; node; node = node.next) out.push(node.value); return out; };
