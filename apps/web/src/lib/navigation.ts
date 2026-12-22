import type { MouseEvent } from "react";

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
