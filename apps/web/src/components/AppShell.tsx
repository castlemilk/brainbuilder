import { BookOpen, Bookmark, Boxes, Chart, Code2, Compass, GalleryVertical, Gamepad2, Hammer, Settings, Telescope, Route } from "../design/icons/glyphs";
import type { ReactNode } from "react";
import type { Navigate } from "../lib/navigation";
import type { AppRoute } from "../lib/routes";
import { BrandLockup } from "../design/workshop/Brand";
import { RouteLink } from "./RouteLink";
import "./app-shell.css";

const destinations = [
  { id: "bench", label: "Bench", path: "/", icon: Hammer },
  { id: "feed", label: "For you", path: "/feed", icon: GalleryVertical },
  { id: "shelf", label: "Shelf", path: "/shelf", icon: Boxes },
  { id: "explore", label: "Explore", path: "/explore", icon: Telescope },
] as const;
/** What's inside Explore. Shown beside the page once you're in there. */
const places = [
  { id: "learn", label: "Learn", path: "/learn", icon: BookOpen },
  { id: "algorithms", label: "Algorithm explorer", path: "/algorithms", icon: Route },
  { id: "practice", label: "Practice", path: "/practice", icon: Code2 },
  { id: "play", label: "Play", path: "/play", icon: Gamepad2 },
  { id: "browse", label: "Browse all courses", path: "/browse", icon: Compass },
  { id: "library", label: "Saved", path: "/library", icon: Bookmark },
  { id: "progress", label: "Progress", path: "/progress", icon: Chart },
] as const;

function section(route: AppRoute) {
  switch (route.name) {
    case "home":
      return "bench";
    case "shelf":
    case "build":
      return "shelf";
    case "feed":
      return route.biteId ? "explore" : "feed";
    case "settings":
    case "signin":
    case "profile":
      return "you";
    default:
      return "explore";
  }
}
function placeIn(route: AppRoute) {
  switch (route.name) {
    case "reviews":
    case "plans":
    case "insights":
    case "activity":
    case "goals":
    case "achievements":
      return "progress";
    case "course":
      return "learn";
    case "feed":
      return "learn";
    case "topic":
      return "browse";
    case "workspace":
      return "practice";
    default:
      return route.name;
  }
}

function layout(route: AppRoute) {
  if (route.name === "practice" || route.name === "workspace") return "practice-shell";
  if (route.name === "play") return "play-shell";
  if (route.name === "learn" || (route.name === "course" && route.courseId === "dynamic-programming"))
    return "learning-shell";
  return "";
}

export type ApiState = "local" | "loading" | "synced" | "offline";
const status = {
  local: "Ready offline",
  loading: "Syncing live learning data",
  synced: "Synced to API",
  offline: "Using local cache",
};

type Props = { route: AppRoute; onNavigate: Navigate; children: ReactNode; apiState: ApiState };

export function AppShell({ route, onNavigate, apiState, children }: Props) {
  const current = section(route);
  const place = placeIn(route);
  const showStatus =
    route.name === "topic" ||
    (apiState !== "local" && ["home", "explore", "course", "progress", "library"].includes(route.name));
  return (
    <div className={`app-shell today-shell studio-shell ${layout(route)}`} data-page={route.name}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <aside className="app-sidebar" aria-label="Primary">
        <RouteLink className="app-brand" to="/" onNavigate={onNavigate} aria-label="Brainbuilder, your bench">
          <BrandLockup height={30} />
        </RouteLink>
        <nav aria-label="Main">
          {destinations.map(({ id, icon: Icon, label, path }) => (
            <div key={id}>
              <RouteLink to={path} onNavigate={onNavigate} aria-current={current === id && (id !== "explore" || route.name === "explore") ? "page" : undefined} data-within={current === id || undefined}>
                <Icon size={22} aria-hidden="true" />
                {label}
              </RouteLink>
              {id === "explore" && current === "explore" && (
                <div className="app-places">
                  {places.map((one) => (
                    <RouteLink key={one.id} to={one.path} onNavigate={onNavigate} aria-current={place === one.id ? "page" : undefined}>
                      <one.icon size={19} />
                      {one.label}
                    </RouteLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        <RouteLink className="app-settings" to="/settings" onNavigate={onNavigate} aria-current={route.name === "settings" ? "page" : undefined}>
          <Settings size={20} aria-hidden="true" />
          Settings
        </RouteLink>
      </aside>
      <main id="main-content" tabIndex={-1}>
        {children}
        {showStatus && (
          <p role="status" className="app-status" data-offline={apiState === "offline"}>
            <span>{status[apiState]}</span>
            {apiState === "offline" && <span>Changes stay on this device</span>}
          </p>
        )}
      </main>
      <nav className="app-tabs" aria-label="Mobile main">
        {destinations.map(({ id, icon: Icon, label, path }) => (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(path)}
            aria-label={`${label} tab`}
            aria-current={current === id ? "page" : undefined}
          >
            <Icon size={24} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
