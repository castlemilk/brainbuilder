import { describe, expect, it } from "vitest";
import { arrive, dayOf, daysAway, emptyTray, fillTray, finishCard, nextCard, readTray, readVisits, todaysTray, trayLeft, visitKind, type TrayCard } from ".";

const hour = 3_600_000, day = 24 * hour, noon = new Date(2026, 11, 22, 12).getTime();
const subjects = ["Science", "Design", "History", "Software engineering"];
const news: TrayCard[] = Array.from({ length: 16 }, (_, i) => ({ id: `n${i}`, kind: i % 2 ? "quick" : "hook", title: `New ${i}`, subject: subjects[i % 4] }));
const taste: TrayCard = { id: "t1", kind: "taste", title: "Which?" }, carry: TrayCard = { id: "c1", kind: "carry", title: "Half built" };
const keep = (n: number): TrayCard => ({ id: `k${n}`, kind: "keep", title: `Keep ${n}`, from: n === 1 ? "Put it in order" : `Lesson ${n}`, since: n });
const plain = { tastes: { likes: [], less: [] }, seen: [], visit: "today" as const, day: "2026-12-22" };
const kinds = (picks: { id: string }[]) => picks.map((pick) => pick.id[0]).join("");

describe("visits", () => {
  it("knows somebody new, the same day, the next day and a long time later", () => {
    const first = arrive(undefined, noon);
    expect(visitKind(first, false)).toBe("new");
    expect(visitKind(arrive(first, noon + hour), true)).toBe("today");
    expect(visitKind(arrive(first, noon + 5 * hour), true)).toBe("today");
    expect(visitKind(arrive(first, noon + day), true)).toBe("back");
    const month = arrive(first, noon + 31 * day);
    expect([visitKind(month, true), daysAway(month)]).toEqual(["away", 31]);
    // Moving about during the visit doesn't end it.
    expect(visitKind(arrive(month, noon + 31 * day + hour), true)).toBe("away");
  });
  it("ignores a record it can't read, and a clock that goes backwards", () => {
    expect(readVisits({ version: 2 })).toBeUndefined();
    const now = arrive(undefined, noon);
    expect(arrive(now, noon - day)).toBe(now);
  });
});

describe("the tray", () => {
  it("gives a new person five new things, with one question about taste", () => {
    const picks = fillTray([...news, taste], plain);
    expect(picks).toHaveLength(5);
    expect(kinds(picks)).toBe("nntnn");
    expect(new Set(picks.map((pick) => pick.id)).size).toBe(5);
    expect(picks.every((pick) => pick.why)).toBe(true);
  });
  it("opens with something new, brings at most two things back, and ends on what they were making", () => {
    const picks = fillTray([...news, taste, carry, keep(3), keep(1), keep(2)], plain);
    expect(kinds(picks)).toBe("nktkc");
    expect(picks[1]).toEqual({ id: "k1", why: "From Put it in order, to see if it stuck" });
  });
  it("never brings back two ideas from the same lesson at once", () => {
    const again = { ...keep(1), id: "again" };
    expect(fillTray([...news, keep(1), again], plain).filter((pick) => ["k1", "again"].includes(pick.id))).toHaveLength(1);
  });
  it("brings back one thing after a long gap, however much is waiting", () => {
    const picks = fillTray([...news, carry, ...Array.from({ length: 30 }, (_, i) => keep(i))], { ...plain, visit: "away" });
    expect(kinds(picks).match(/k/g)).toHaveLength(1);
  });
  it("leans towards what they like, always leaves room for one surprise, and avoids what they've had enough of", () => {
    const picks = fillTray(news, { ...plain, tastes: { likes: ["Science"], less: ["Design"] } });
    const subject = (id: string) => news.find((card) => card.id === id)!.subject;
    expect(picks.filter((pick) => subject(pick.id) === "Science").length).toBeGreaterThanOrEqual(2);
    expect(picks.some((pick) => subject(pick.id) === "Design")).toBe(false);
    expect(picks.some((pick) => pick.why === "Outside your usual, for a change" && subject(pick.id) !== "Science")).toBe(true);
  });
  it("stays the same all day, changes tomorrow, and never repeats until everything's been seen", () => {
    let tray = todaysTray(emptyTray(), news, { tastes: plain.tastes, visit: "today", now: noon });
    expect(todaysTray(tray, news, { tastes: { likes: ["Design"], less: [] }, visit: "today", now: noon + 6 * hour })).toBe(tray);
    const seen: string[] = [];
    for (let i = 0; i < 3; i += 1) {
      for (const card of tray.cards) tray = finishCard(tray, card.id, "right");
      expect([nextCard(tray), trayLeft(tray)]).toEqual([-1, 0]);
      seen.push(...tray.cards.map((card) => card.id));
      tray = todaysTray(tray, news, { tastes: plain.tastes, visit: "back", now: noon + (i + 1) * day });
      expect(tray.day).toBe(dayOf(noon + (i + 1) * day));
    }
    expect(new Set(seen).size).toBe(15);
    expect(tray.cards.some((card) => card.why === "Worth another look")).toBe(true);
  });
  it("remembers the first result, refills when asked, and lets go of a card that's been dealt with elsewhere", () => {
    let tray = todaysTray(emptyTray(), [...news, keep(1)], { tastes: plain.tastes, visit: "today", now: noon });
    const [first] = tray.cards;
    tray = finishCard(finishCard(tray, first.id, "tried"), first.id, "right");
    expect(tray.done[first.id]).toBe("tried");
    expect(finishCard(tray, "nothing", "right")).toBe(tray);
    expect(todaysTray(tray, news, { tastes: plain.tastes, visit: "today", now: noon }).done.k1).toBe("opened");
    const again = todaysTray(tray, news, { tastes: plain.tastes, visit: "today", now: noon, refill: true });
    expect(again.filled).toBe(2);
    expect(again.cards.some((card) => card.id === first.id)).toBe(false);
    expect(readTray(JSON.parse(JSON.stringify(again)))).toEqual(again);
    expect(readTray({ version: 1, cards: "?" })).toEqual(emptyTray());
  });
  it("copes with very little to offer", () => { expect(fillTray([], plain)).toEqual([]); expect(fillTray([carry], plain)).toHaveLength(1); });
});
