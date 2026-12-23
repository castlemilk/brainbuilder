/** Only a lesson opened from For you needs to know the way back there. */
export function feedLessonPath(path: string) {
  if (!path.startsWith("/learn?")) return path;
  const query = new URLSearchParams(path.slice(path.indexOf("?") + 1));
  query.set("from", "feed");
  return `/learn?${query}`;
}
export const feedLessonReturn = (search: string) => (new URLSearchParams(search).get("from") === "feed" ? "/feed" : null);
