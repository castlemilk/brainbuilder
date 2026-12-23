/**
 * Where somebody is, and how they got there. In a browser that's the address bar. Inside the phone app there isn't one,
 * so the app hands over its own (`putPlace`), and every page here works the same either way.
 */
export type Place = {
  readonly path: string;
  readonly search: string;
  readonly hash: string;
  /** What this entry was left with. */
  readonly state: Record<string, unknown> | null;
  readonly canGoBack: boolean;
  push(to: string, state?: object): void;
  /** Changes this entry without adding one. It can throw, because browsers limit how often this happens. */
  replace(to: string, state?: object | null): void;
  back(): void;
  /** Leaves a page that has the whole screen for wherever it was opened from. A browser has none, so the page's own link is followed. */
  readonly close?: () => void;
  /** Called when somebody goes back or forward, never for `push` or `replace`. */
  onReturn(tell: () => void): () => void;
};

const browser: Place = {
  get path() { return window.location.pathname; },
  get search() { return window.location.search; },
  get hash() { return window.location.hash; },
  get state() { return window.history.state; },
  get canGoBack() { return window.history.length > 1; },
  push: (to, state = {}) => window.history.pushState(state, "", to),
  replace: (to, state = window.history.state) => window.history.replaceState(state, "", to),
  back: () => window.history.back(),
  onReturn(tell) { window.addEventListener("popstate", tell); return () => window.removeEventListener("popstate", tell); },
};
let current = browser;
/** Set once, before anything's drawn. */
export const putPlace = (place: Place) => { current = place; };

export const place: Place = {
  get path() { return current.path; },
  get search() { return current.search; },
  get hash() { return current.hash; },
  get state() { return current.state; },
  get canGoBack() { return current.canGoBack; },
  push: (to, state) => current.push(to, state),
  replace: (to, state) => current.replace(to, state),
  back: () => current.back(),
  get close() { return current.close; },
  onReturn: (tell) => current.onReturn(tell),
};
/** The whole address, as it would be written in a link. */
export const here = () => place.path + place.search + place.hash;
