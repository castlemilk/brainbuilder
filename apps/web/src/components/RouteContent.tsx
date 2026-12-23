import { Suspense, useLayoutEffect, type ReactNode } from "react";
import type { AppRoute } from "../lib/routes";
import type { Navigate } from "../lib/navigation";
import { ScreenState } from "../states/ScreenState";

function RouteTitle({ route }: { route: AppRoute }) {
  useLayoutEffect(() => {
    // Learn and discovery change their own titles as sessions and tabs advance.
    if (route.name === "learn" || (route.name === "feed" && !route.biteId)) return;
    const main = document.getElementById("main-content");
    const heading = main?.querySelector(route.name === "feed" ? "article :is(h1,h2)" : "h1");
    const title = route.name === "home" ? "Your bench" : heading?.textContent?.trim();
    document.title = title ? `${title} — Brainbuilder` : "Brainbuilder";
  }, [route]);
  return null;
}

export function RouteContent({ route, children }: { route: AppRoute; children: ReactNode }) {
  const loading =
    route.name === "practice"
      ? "Opening coding workspace…"
      : route.name === "course"
        ? "Opening course…"
        : "Opening game…";
  return (
    <Suspense fallback={<p role="status">{loading}</p>}>
      {children}
      <RouteTitle route={route} />
    </Suspense>
  );
}

const recovery = {
  page: {
    title: "Page not found",
    description: "This link doesn’t match a page in Brainbuilder.",
    label: "Go home",
    href: "/",
  },
  course: {
    title: "Course unavailable",
    description: "This course isn’t in the current library.",
    label: "Browse courses",
    href: "/browse",
  },
  game: {
    title: "Game unavailable",
    description: "Choose another game from Play.",
    label: "Back to Games",
    href: "/play",
  },
};

export function MissingPage({ kind, onNavigate }: { kind: keyof typeof recovery; onNavigate: Navigate }) {
  const { title, description, label, href } = recovery[kind];
  return (
    <ScreenState
      kind="error"
      title={title}
      description={description}
      headingLevel={1}
      action={{ label, href, onAction: () => onNavigate(href) }}
    />
  );
}
