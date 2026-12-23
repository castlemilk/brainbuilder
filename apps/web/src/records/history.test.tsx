import { algorithmChapters, algorithmsId, emptyCourses, finishLesson, lessonKey, openSection, whereTheRainGoes, type Courses } from "@brainbuilder/courseware/kit";
import { dynamicProgrammingLessons } from "@brainbuilder/courseware";
import { achievementSnapshot, emptyAdaptiveState, emptyWorkshop, finishMachine, microLessons, reachBeat, recordMicroLesson, visitsKey, workshopStorageKey, adaptiveStorageKey } from "@brainbuilder/learning-model";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../App";
import { getCourses } from "../courses/store";
import { getProgress, saveValue } from "../adaptive/store";
import { coursesKey } from "@brainbuilder/courseware/kit";
import { countDone, gatherHistory, wholeRecord, type Sources } from "./history";

const day = 86_400_000, noon = new Date(2026, 11, 23, 12).getTime();
const nothing: Sources = { workshop: emptyWorkshop(), courses: emptyCourses(), progress: emptyAdaptiveState(), lessons: microLessons, enrolled: {}, workshops: dynamicProgrammingLessons.map(({ id }) => ({ id, done: false, begun: false })), solved: {} };
const finish = (courses: Courses, course: string, lessons: readonly string[], at: number) => lessons.reduce((all, id) => finishLesson(openSection(all, lessonKey(course, id), 4, at), lessonKey(course, id), at), courses);
const rain = whereTheRainGoes.lessons.map((lesson) => lesson.id);

describe("the one record of what's been finished", () => {
  it("starts with nothing, and doesn't count having a look", () => {
    const looked = gatherHistory({ ...nothing, courses: openSection(emptyCourses(), lessonKey(whereTheRainGoes.id, rain[0]), 0, noon) }, noon);
    expect(looked).toMatchObject({ done: [], underway: [], keepsakes: [], courses: 0, again: 0 });
  });

  it("puts every kind of thing in one list, newest first, with undated ones last", () => {
    const [idea] = microLessons;
    const history = gatherHistory({
      ...nothing,
      workshop: finishMachine(emptyWorkshop(), "peach-sorter", {}, noon - 3000),
      courses: finish(emptyCourses(), whereTheRainGoes.id, [rain[0]], noon - 2000),
      progress: recordMicroLesson(emptyAdaptiveState(), idea.id, 1, "okay", noon - 1000),
      enrolled: { "array-indexing": true },
      workshops: nothing.workshops.map((one, i) => (i ? one : { ...one, done: true, begun: true, doneAt: noon - 4000 })),
      solved: { "merge-runs": new Date(noon).toISOString() },
    }, noon);
    expect(history.done.map((one) => one.kind)).toEqual(["problem", "idea", "lesson", "machine", "workshop", "lesson"]);
    expect(countDone(history.done)).toBe("1 machine, 2 lessons, 1 workshop, 1 problem, and 1 short lesson");
    expect(wholeRecord(history)).toEqual({ things: 6, machines: 1, courses: 0, again: 0 });
    expect(new Set(history.done.map((one) => one.id)).size).toBe(6);
  });

  it("puts the last thing touched first, whether it's a lesson or a machine", () => {
    const workshop = reachBeat(emptyWorkshop(), "peach-sorter", 1, noon - day);
    const courses = openSection(emptyCourses(), lessonKey(whereTheRainGoes.id, rain[0]), 1, noon);
    expect(gatherHistory({ ...nothing, workshop, courses }, noon).underway.map((one) => one.id)).toEqual([whereTheRainGoes.id, "machine:peach-sorter"]);
    const later = reachBeat(workshop, "peach-sorter", 2, noon + 1);
    expect(gatherHistory({ ...nothing, workshop: later, courses }, noon + 2).underway[0]).toMatchObject({ id: "machine:peach-sorter", resuming: true, done: 2 });
  });

  it("carries on after the last lesson finished on the long course, wherever they started", () => {
    const [, arrays] = algorithmChapters, history = gatherHistory({ ...nothing, courses: finish(emptyCourses(), algorithmsId, [arrays.lessons[2]], noon) }, noon);
    expect(history.underway[0]).toMatchObject({ id: algorithmsId, done: 1, resuming: false, href: `/courses/${algorithmsId}/lessons/${arrays.lessons[3]}` });
  });

  it("gives a finished course a place on the shelf, and a finished chapter of the long one too", () => {
    const [growth] = algorithmChapters;
    const courses = finish(finish(emptyCourses(), whereTheRainGoes.id, rain, noon - day), algorithmsId, growth.lessons, noon);
    const history = gatherHistory({ ...nothing, courses }, noon);
    expect(history.keepsakes.map((one) => one.title)).toEqual([growth.title, whereTheRainGoes.title]);
    expect(history.keepsakes[1]).toMatchObject({ note: "Course", at: noon - day });
    expect(history.courses).toBe(1);
    expect(history.underway.map((one) => one.id)).toEqual([algorithmsId]);
  });

  it("brings lesson ideas back a day later, and says when the next one's coming before that", () => {
    const courses = finish(emptyCourses(), whereTheRainGoes.id, [rain[0]], noon);
    const now = gatherHistory({ ...nothing, courses }, noon + 1000).due;
    expect(now.keeps).toEqual([]);
    expect(now.next).toBeGreaterThan(noon);
    expect(gatherHistory({ ...nothing, courses }, noon + day).due.keeps.length).toBeGreaterThan(0);
  });

  it("counts milestones from everything, and only from ideas without the whole record", () => {
    const history = gatherHistory({ ...nothing, courses: finish(emptyCourses(), whereTheRainGoes.id, rain, noon) }, noon);
    expect(achievementSnapshot(emptyAdaptiveState(), wholeRecord(history)).milestones.filter((one) => one.earned).map((one) => one.id)).toEqual(["first-practice", "whole-course"]);
    expect(achievementSnapshot(emptyAdaptiveState()).earned).toBe(0);
  });
});

describe("the bench, the shelf and Progress after a course", () => {
  const go = (path: string) => { window.history.replaceState({}, "", path); return render(<App />); };
  beforeEach(() => {
    localStorage.clear();
    saveValue(workshopStorageKey, emptyWorkshop()); saveValue(adaptiveStorageKey, emptyAdaptiveState());
    const now = Date.now();
    saveValue(visitsKey, { version: 1, first: now, started: now, last: now, away: 0 });
    saveValue(coursesKey, finish(emptyCourses(), whereTheRainGoes.id, rain, now));
  });

  it("agree with each other", () => {
    let page = go("/");
    expect(screen.queryByText("Can’t do a thing yet.")).toBeNull();
    expect(screen.getByText(/you’ve finished 2 lessons together/)).toBeVisible();
    page.unmount();
    page = go("/shelf");
    expect(screen.getByRole("link", { name: /Where the rain goes.*Course, finished/ })).toHaveAttribute("href", `/courses/${whereTheRainGoes.id}`);
    expect(screen.queryByText("Nothing on it yet")).toBeNull();
    page.unmount();
    page = go("/progress");
    expect(screen.getByText("You’ve finished 2 lessons.")).toBeVisible();
    expect(within(screen.getByRole("region", { name: "Finished" })).getAllByRole("link")).toHaveLength(2);
    page.unmount();
    go("/achievements");
    expect(screen.getByText("2 of 6 milestones reached")).toBeVisible();
  });

  it("offers to carry on with a lesson that's half read", () => {
    saveValue(coursesKey, openSection(emptyCourses(), lessonKey(whereTheRainGoes.id, rain[0]), 2));
    go("/");
    expect(screen.getByRole("heading", { name: whereTheRainGoes.title })).toBeVisible();
    expect(screen.getByRole("link", { name: "Carry on" })).toHaveAttribute("href", `/courses/${whereTheRainGoes.id}/lessons/${rain[0]}`);
  });

  it("asks what's due on the review page, and keeps the answer", async () => {
    const user = userEvent.setup();
    saveValue(coursesKey, finish(emptyCourses(), whereTheRainGoes.id, [rain[0]], Date.now() - 2 * day));
    go("/reviews");
    expect(screen.queryByText("No reviews to show yet")).toBeNull();
    const [keep] = whereTheRainGoes.lessons[0].keeps;
    await user.click(screen.getByRole("button", { name: keep.choices.find((one) => one.right)!.text }));
    expect(Object.values(getCourses().keeps!)[0].days).toBeGreaterThan(1);
    expect(getProgress().studyDates).toHaveLength(1);
    expect(screen.getByRole("button", { name: "That’s all of them" })).toBeVisible();
  });

  it("sends old insights links to Progress", () => {
    go("/insights/statistics");
    expect(screen.getByRole("heading", { level: 1, name: "Progress" })).toBeVisible();
  });
});
