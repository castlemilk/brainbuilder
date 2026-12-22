/** Only micro lesson routes need the discovery return context. */
export function feedLessonPath(path: string, origin = window.location.pathname + window.location.search) {
  if (!path.startsWith("/learn?")) return path;
  const query = new URLSearchParams(path.slice(path.indexOf("?") + 1));
  query.set("from", "feed");
  if (origin !== "/feed") query.set("returnTo", origin);
  return `/learn?${query}`;
}

/** Keep return navigation inside discovery and retain only its supported filters. */
export function feedLessonReturn(search: string): string | null {
  const query = new URLSearchParams(search);
  if (query.get("from") !== "feed") return null;
  const base = "https://brainbuilder.local";
  try {
    const origin = new URL(query.get("returnTo") ?? "/feed", base);
    if (origin.origin !== base || origin.pathname !== "/feed") return "/feed";
    const filters = new URLSearchParams();
    for (const key of ["view", "course", "subject"]) {
      const value = origin.searchParams.get(key);
      if (value && value.length <= 200 && (key !== "view" || ["discover", "courses"].includes(value))) filters.set(key, value);
    }
    return `/feed${filters.size ? `?${filters}` : ""}`;
  } catch { return "/feed"; }
}
