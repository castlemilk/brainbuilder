import { here, place } from "../lib/place";
import { readEnrollment } from "../paths/enrollment";
import { buildAlgorithmsDataStructuresCourse, type Course } from "@brainbuilder/courseware";
import { keepAnswered } from "@brainbuilder/courseware/kit";
import { dayOf, isLearning, nextPosts, postsAreReadable, postsKey, readPosts, seePost, type FeedOptions, type MicroLesson, type Placed, type PostMemory } from "@brainbuilder/learning-model";
import { useEffect, useState } from "react";
import { getProgress, loadValue, preserveUnreadable, saveValue, useLearningStore } from "../adaptive/store";
import { changeCourses, getCourses } from "../courses/store";
import type { useFeedProfile } from "../discovery/ForYouPreferences";
import { countToday, getWorkshop } from "../workshop/store";
import { postSources, tastesFrom, type PostContent } from "./sources";
import { getVisit } from "./visit";

export function getPosts(): PostMemory {
  const value = loadValue(postsKey);
  if (value != null && !postsAreReadable(value)) preserveUnreadable(postsKey);
  return readPosts(value);
}
const changePosts = (change: (memory: PostMemory) => PostMemory) => { const before = getPosts(), after = change(before); if (after !== before) saveValue(postsKey, after); };

type Feed = { id: number; posts: Map<string, PostContent>; given: Placed[]; options: FeedOptions; /** The one showing. */ at: number; /** Nothing past here has been scrolled to, so it can still change. */ reached: number; over: boolean };
/** Kept while the app's open, so going back from a lesson finds the feed as it was. */
let feed: Feed | undefined;
export const forgetFeed = () => { feed = undefined; };
let made = 0;
let longCourse: Course | undefined;
const step = 6;

function start(profile: Parameters<typeof tastesFrom>[0], lessons: readonly MicroLesson[], course?: Course): Feed {
  course ??= longCourse ??= buildAlgorithmsDataStructuresCourse();
  const sources = postSources({ workshop: getWorkshop(), courses: getCourses(), progress: getProgress(), lessons, course, enrollment: course && readEnrollment(course).enrollment });
  const options = { tastes: tastesFrom(profile), memory: getPosts(), visit: getVisit(), seed: dayOf(Date.now()) };
  return { id: ++made, posts: new Map(sources.map((post) => [post.id, post])), given: nextPosts(sources, [], step, options), options, at: 0, reached: 0, over: false };
}
const more = (now: Feed, count = step): Feed => { const next = nextPosts([...now.posts.values()], now.given, count, now.options); return next.length ? { ...now, given: [...now.given, ...next] } : { ...now, over: true }; };
/** Somebody's said what they like. What they've scrolled past stays put, and the rest is picked again. */
const again = (now: Feed, options: Partial<FeedOptions>): Feed => more({ ...now, over: false, options: { ...now.options, ...options }, given: now.given.slice(0, now.reached + 1) });

export function useFeed({ profile }: ReturnType<typeof useFeedProfile>, course?: Course) {
  const { lessons } = useLearningStore();
  // This page's place in the history says which feed it had. A fresh visit starts with things that haven't been seen.
  const [now, setNow] = useState<Feed>(() => (feed && place.state?.brainbuilderFeed === feed.id ? feed : start(profile, lessons, course)));
  useEffect(() => { feed = now; }, [now]);
  useEffect(() => { try { place.replace(here(), { ...place.state, brainbuilderFeed: now.id }); } catch { /* Going back starts a new one. */ } }, [now.id]);
  const [games, setGames] = useState(() => getPosts().games), tastes = tastesFrom(profile), taste = JSON.stringify(tastes);
  useEffect(() => { setNow((old) => (JSON.stringify(old.options.tastes) === taste ? old : again(old, { tastes: JSON.parse(taste) }))); }, [taste]);
  return {
    posts: now.given.map((one, at) => ({ ...now.posts.get(one.id)!, why: one.why, at })),
    place: now.at, over: now.over,
    more: () => setNow((old) => more(old)),
    reach: (at: number) => setNow((old) => (at === old.at ? old : { ...old, at, reached: Math.max(at, old.reached) })),
    see: (id: string) => changePosts((memory) => seePost(memory, id)),
    answer: (id: string, right: boolean) => { changeCourses((all) => keepAnswered(all, id, right)); countToday(); },
    games,
    showGames: (show: boolean) => { changePosts((memory) => ({ ...memory, games: show })); setGames(show); setNow((old) => again(old, { memory: { ...old.options.memory, games: show } })); },
  };
}
/** The first few, for a peek from the bench. Looking doesn't count as having seen them. */
export function peek(profile: Parameters<typeof tastesFrom>[0], lessons: readonly MicroLesson[], count = 3): PostContent[] {
  const now = feed ?? start(profile, lessons), ahead = (now.given.length < now.reached + count * 3 ? more(now, count * 3) : now).given.slice(feed ? now.reached + 1 : 0);
  // The bench already says what's part way through and what's due.
  return ahead.map((one) => now.posts.get(one.id)!).filter((post) => post && isLearning(post.kind)).slice(0, count);
}
