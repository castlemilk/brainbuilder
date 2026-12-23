import type { Course } from "@brainbuilder/courseware";
import { ArrowDown, ArrowUp, ChevronUp, SlidersHorizontal } from "../design/icons/glyphs";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ActionLink } from "../design/components";
import type { useFeedProfile } from "../discovery/ForYouPreferences";
import type { Navigate } from "../lib/navigation";
import { Clip, type PostActions } from "./Clip";
import { useFeed } from "./session";
import { useSwipeScroll } from "./swipe";
import "./feed.css";

/** For you: one idea fills the screen, and the next is a swipe, a scroll or an arrow key away. */
export function ForYouPage({ feed, course, onNavigate, onInterests, back }: { feed: ReturnType<typeof useFeedProfile>; course?: Course; onNavigate: Navigate; onInterests: () => void; /** They've just been choosing what they're into. */ back?: boolean }) {
  const { posts, place, over, more, reach, see, answer, games, showGames } = useFeed(feed, course), [said, setSaid] = useState(feed.notice);
  const count = posts.length + (over ? 1 : 0), scroller = useRef<HTMLDivElement>(null);
  const { at, go } = useSwipeScroll(scroller, count, place), id = posts[at]?.id;
  // The next few are ready long before anybody gets there.
  useEffect(() => { reach(at); if (!over && at > posts.length - 4) more(); }, [at, posts.length, over]);
  // Counted as seen once it's been up long enough to look at.
  useEffect(() => { if (!id) return; const timer = setTimeout(() => see(id), 1000); return () => clearTimeout(timer); }, [id]);
  useEffect(() => { if (!said) return; const timer = setTimeout(() => setSaid(""), 8000); return () => clearTimeout(timer); }, [said]);
  const focused = useRef(false);
  useEffect(() => { if (feed.notice) setSaid(feed.notice); }, [feed.notice]);
  const [moved, setMoved] = useState(place > 0); useEffect(() => { if (at > place) setMoved(true); }, [at]);
  const actions: PostActions = { profile: feed.profile, saveProfile: feed.save, onAnswer: answer, onNavigate, onGames: (show) => { showGames(show); setSaid("No more games in here."); } };
  // Links and buttons on the screens above and below stay out of the way until they're the one showing.
  useLayoutEffect(() => { [...(scroller.current?.children ?? [])].forEach((one, i) => { one.toggleAttribute("inert", i !== at); }); }, [at, count]);
  return <section className="feed" aria-label="For you">
    <h1 className="sr-only">For you</h1>
    <div className="feed-clips" ref={scroller}>
      {posts.map((post) => <Clip key={post.id} post={post} why={post.why} at={post.at} now={post.at === at} actions={actions} />)}
      {over && <article className="clip" data-ground="bench" data-show="end" data-now={at === posts.length || undefined} tabIndex={-1} aria-labelledby="feed-over"><div className="clip-body"><div className="clip-words"><h2 id="feed-over">That’s everything we’ve got</h2><p>You’ve been through all of it. The courses go a lot further than a screen each.</p><ActionLink href="/explore" onNavigate={onNavigate}>Look through the courses</ActionLink></div></div></article>}
    </div>
    <button type="button" className="feed-tune" ref={(key) => { if (back && key && !focused.current) { focused.current = true; key.focus(); } }} onClick={onInterests} aria-label="What you’re into"><SlidersHorizontal size={22} aria-hidden="true" /></button>
    <div className="feed-arrows"><button type="button" aria-label="Previous" disabled={at === 0} onClick={() => go(at - 1, true)}><ArrowUp size={24} aria-hidden="true" /></button><button type="button" aria-label="Next" disabled={at >= count - 1} onClick={() => go(at + 1, true)}><ArrowDown size={24} aria-hidden="true" /></button></div>
    {!moved && <p className="feed-hint" aria-hidden="true"><ChevronUp size={26} strokeWidth={3} /></p>}
    <p className="feed-said" role="status">{said}{said && !games && <button type="button" onClick={() => { showGames(true); setSaid(""); }}>Put them back</button>}</p>
  </section>;
}
