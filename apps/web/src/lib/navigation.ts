import type { MouseEvent } from "react";
import { place } from "./place";

export type Navigate = (to: string) => void;

/** Leave browser actions such as opening a new tab and jumping to anchors intact. */
export function followLink(event: MouseEvent<HTMLAnchorElement>, onNavigate: Navigate) {
  const link = event.currentTarget;
  const href = link.getAttribute("href");
  if (
    !href ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    link.hasAttribute("download") ||
    (link.target && link.target !== "_self") ||
    !href.startsWith("/") ||
    href.startsWith("//") ||
    link.origin !== window.location.origin
  )
    return;
  event.preventDefault();
  onNavigate(href);
}

/** A page can ask first when there's something to lose. */
export const mayLeave = (to: string) => window.dispatchEvent(new CustomEvent("brainbuilder:before-navigate", { detail: to, cancelable: true }));

/** The cross on a page that has the whole screen. On a phone it goes back to where the page was opened, whichever page that was. */
export function closeLink(event: MouseEvent<HTMLAnchorElement>, onNavigate: Navigate) {
  if (!place.close) return followLink(event, onNavigate);
  event.preventDefault();
  if (mayLeave(new URL(event.currentTarget.href).pathname)) place.close();
}
