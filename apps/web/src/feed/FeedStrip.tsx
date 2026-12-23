import { ArrowRight } from "../design/icons/glyphs";
import { Fragment, useState } from "react";
import { useLearningStore } from "../adaptive/store";
import { RouteLink } from "../components/RouteLink";
import { useFeedProfile } from "../discovery/ForYouPreferences";
import type { Navigate } from "../lib/navigation";
import { peek } from "./session";
import "./feed.css";

/** What's next in the feed, as it looks from the bench. */
export function FeedStrip({ onNavigate }: { onNavigate: Navigate }) {
  const { profile } = useFeedProfile(), { lessons } = useLearningStore(), [next] = useState(() => peek(profile, lessons));
  if (!next.length) return null;
  return <RouteLink to="/feed" onNavigate={onNavigate} className="feed-strip">
    <strong>For you</strong> <span>{next.map((post) => <Fragment key={post.id}><span>{post.title}</span> </Fragment>)}</span><ArrowRight size={24} aria-hidden="true" />
  </RouteLink>;
}
