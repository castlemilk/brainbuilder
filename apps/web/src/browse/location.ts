import { browseKinds, emptyBrowseState, type BrowseState } from "@brainbuilder/learning-model";
import { useLayoutEffect, useMemo, useState } from "react";

const defaults = emptyBrowseState();

export function readBrowseState(search: string): BrowseState {
  const params = new URLSearchParams(search);
  const page = params.get("page") ?? "1";
  const limit = /^[1-9]\d*$/.test(page) ? Number(page) * defaults.limit : defaults.limit;
  return {
    query: params.get("q") ?? "",
    kind: browseKinds.find(({ id }) => id === params.get("kind"))?.id ?? defaults.kind,
    subject: params.get("subject") ?? "",
    limit: Number.isSafeInteger(limit) ? limit : defaults.limit,
  };
}

function browseSearch(state: BrowseState, previous = "") {
  const params = new URLSearchParams(previous);
  const filters = {
    q: state.query,
    kind: state.kind === defaults.kind ? "" : state.kind,
    subject: state.subject,
    page: state.limit > defaults.limit ? String(Math.ceil(state.limit / defaults.limit)) : "",
  };
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  return params.size ? `?${params}` : "";
}

// Only the catalogue filters cross over to the lesson. Other query parameters stay on Browse.
export function browseLessonPath(path: string, state: BrowseState) {
  const search = browseSearch(state);
  const origin = new URLSearchParams({ from: "browse" });
  if (search) origin.set("returnTo", "/browse" + search);
  return `${path}&${origin}`;
}

export function browseLessonReturn(search: string) {
  const origin = new URLSearchParams(search).get("returnTo");
  if (!origin?.startsWith("/browse?")) return "/browse";
  return "/browse" + browseSearch(readBrowseState(origin.slice("/browse".length)));
}

export function useBrowseLocation(navigation?: object) {
  const [search, setSearch] = useState(() => window.location.search);
  const state = useMemo(() => readBrowseState(search), [search]);

  useLayoutEffect(() => {
    const sync = () => setSearch(window.location.search);
    sync();
    // The shell passes a new route on both same-page navigation and browser history changes.
    if (navigation) return;
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [navigation]);

  function update(next: BrowseState) {
    const { pathname, search, hash } = window.location;
    const nextSearch = browseSearch(next, search);
    setSearch(nextSearch);
    if (search !== nextSearch) {
      try {
        window.history.replaceState(window.history.state, "", pathname + nextSearch + hash);
      } catch {
        // Some browsers rate-limit history writes during typing. Filtering still works.
      }
    }
  }

  return { state, update };
}
