import { dealAgain, finishCard, readTray, todaysTray, trayIsReadable, trayKey, type Tray, type FeedProfile, type MicroLesson, type TrayResult } from "@brainbuilder/learning-model";
import { keepAnswered } from "@brainbuilder/courseware/kit";
import { useEffect, useMemo, useState } from "react";
import { getProgress, learningChanged, loadValue, preserveUnreadable, saveValue, useLearningStore } from "../adaptive/store";
import { changeCourses, getCourses, useCourses } from "../courses/store";
import type { useFeedProfile } from "../discovery/ForYouPreferences";
import { countToday, getWorkshop, useWorkshop } from "../workshop/store";
import { tastesFrom, traySources } from "./sources";
import { getVisit } from "./visit";

function getTray(): Tray {
  const value = loadValue(trayKey);
  if (value != null && !trayIsReadable(value)) preserveUnreadable(trayKey);
  return readTray(value);
}
/** After a change of interests: the cards that haven't been played are dealt again, there and then. */
export function dealTrayAgain(profile: FeedProfile, lessons: readonly MicroLesson[]) {
  const tray = getTray(), next = dealAgain(tray, traySources({ workshop: getWorkshop(), courses: getCourses(), progress: getProgress(), lessons }), { tastes: tastesFrom(profile), visit: getVisit() });
  if (next !== tray) saveValue(trayKey, next);
}
/** Today's five, with what each one draws. The tray is only filled when somebody can see it. */
export function useTray({ profile }: ReturnType<typeof useFeedProfile>) {
  const workshop = useWorkshop(), courses = useCourses(), { state: progress, lessons } = useLearningStore();
  const [tray, setTray] = useState(getTray);
  const cards = useMemo(() => traySources({ workshop, courses, progress, lessons }), [workshop, courses, progress, lessons]);
  const today = useMemo(() => todaysTray(tray, cards, { tastes: tastesFrom(profile), visit: getVisit() }), [tray, cards, profile]);
  // What a card showed when it was dealt. Answering one can take it out of the sources, and it still has to be on the table.
  const [dealt, setDealt] = useState(() => new Map(cards.map((card) => [card.id, card])));
  useEffect(() => { setDealt((old) => { const missing = cards.filter((card) => !old.has(card.id)); return missing.length ? new Map([...old, ...missing.map((card) => [card.id, card] as const)]) : old; }); }, [cards]);
  useEffect(() => { if (today !== tray) { saveValue(trayKey, today); setTray(today); } }, [today, tray]);
  useEffect(() => { const sync = () => setTray((now) => { const saved = getTray(); return JSON.stringify(saved) === JSON.stringify(now) ? now : saved; }); window.addEventListener(learningChanged, sync); window.addEventListener("storage", sync); return () => { window.removeEventListener(learningChanged, sync); window.removeEventListener("storage", sync); }; }, []);
  const change = (edit: (tray: Tray) => Tray) => { const next = edit(getTray().day ? getTray() : today); saveValue(trayKey, next); setTray(next); };
  return {
    tray: today, content: dealt,
    finish: (id: string, result: TrayResult) => {
      change((now) => finishCard(now, id, result));
      if (id.startsWith("keep:") && (result === "right" || result === "tried")) changeCourses((all) => keepAnswered(all, id.slice(5), result === "right"));
      if (result === "right" || result === "tried") countToday();
    },
    refill: () => change((now) => todaysTray(now, cards, { tastes: tastesFrom(profile), visit: getVisit(), refill: true })),
  };
}
