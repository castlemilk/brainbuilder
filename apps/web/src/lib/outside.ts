/**
 * What a page needs from outside itself. In a browser that's the browser. The phone app hands over its own (`putOutside`),
 * because a page inside an app has no site of its own, can't fetch across from one, and has nowhere to save a file.
 */
export type Outside = {
  /** Where the site is, for the few files that are too big to travel inside the app. Empty in a browser, which is already there. */
  site: string;
  fetch: typeof fetch;
  /** Hands somebody a file they can keep. */
  save(name: string, text: string, type: string): void;
};
const browser: Outside = {
  site: "",
  fetch: (...ask) => fetch(...ask),
  save(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type })), link = document.createElement("a");
    link.href = url; link.download = name; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};
let current = browser;
/** Set once, before anything's drawn. */
export const putOutside = (outside: Outside) => { current = outside; };
/** The address of a file the site serves, such as a film. */
export const siteFile = <T extends string | undefined>(path: T) => (path && path.startsWith("/") ? current.site + path : path) as T;
export const siteAddress = () => current.site;
export const askSite: typeof fetch = (...ask) => current.fetch(...ask);
export const saveFile: Outside["save"] = (name, text, type) => current.save(name, text, type);

/** Copies some words. It throws when nothing here will, so there's something to fall back on. */
export async function copyText(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  // Pages inside an app aren't given the newer way.
  const box = document.createElement("textarea"), before = document.activeElement as HTMLElement | null;
  box.value = text; box.style.cssText = "position:fixed;opacity:0;font-size:16px";
  document.body.append(box); box.select();
  const copied = document.execCommand("copy");
  box.remove(); before?.focus({ preventScroll: true });
  if (!copied) throw new Error("Nothing here can copy");
}
