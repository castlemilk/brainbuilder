import {
  BookOpen,
  Bookmark,
  ChartNoAxesCombined,
  Compass,
  Gamepad2,
  GraduationCap,
  Home,
  Settings,
} from "lucide-react";
import type { ReactNode } from "react";
import type { Navigate } from "../lib/navigation";
import type { AppRoute } from "../lib/routes";
import { RouteLink } from "./RouteLink";
import "./app-shell.css";

const destinations = [
  { id: "home", label: "Home", path: "/", icon: Home },
  { id: "feed", label: "For you", path: "/feed", icon: Compass },
  { id: "learn", label: "Learn", path: "/learn", icon: GraduationCap },
  { id: "play", label: "Play", path: "/play", icon: Gamepad2 },
  { id: "library", label: "Saved", path: "/library", icon: Bookmark },
  { id: "progress", label: "Progress", path: "/progress", icon: ChartNoAxesCombined },
] as const;

function section(route: AppRoute) {
  switch (route.name) {
    case "reviews":
    case "plans":
    case "insights":
    case "activity":
    case "goals":
    case "achievements":
      return "progress";
    case "practice":
      return "play";
    case "course":
      return "learn";
    case "feed":
      return route.biteId ? "learn" : "feed";
    case "topic":
      return "browse";
    case "signin":
    case "profile":
      return "home";
    default:
      return route.name;
  }
}

function layout(route: AppRoute) {
  if (route.name === "practice") return "practice-shell";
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
  // Browse and settings live in the desktop shortcuts, outside the primary six tabs.
  const currentTab = current === "browse" ? "learn" : current === "settings" ? "home" : current;
  const showStatus =
    route.name === "topic" ||
    (apiState !== "local" && ["home", "course", "progress", "library"].includes(route.name));
  return (
    <div className={`app-shell today-shell studio-shell ${layout(route)}`} data-page={route.name}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <aside className="app-sidebar" aria-label="Primary">
        <RouteLink className="app-brand" to="/" onNavigate={onNavigate}>
          brainbuilder
        </RouteLink>
        <nav aria-label="Main">
          {destinations.map(({ id, icon: Icon, label, path }) => (
            <RouteLink
              key={id}
              to={path}
              onNavigate={onNavigate}
              aria-current={current === id ? "page" : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              {label}
            </RouteLink>
          ))}
        </nav>
        <div className="app-shortcuts">
          <RouteLink
            to="/browse"
            onNavigate={onNavigate}
            aria-current={current === "browse" ? "page" : undefined}
          >
            <BookOpen size={20} aria-hidden="true" />
            Browse all courses
          </RouteLink>
          <RouteLink
            to="/settings"
            onNavigate={onNavigate}
            aria-current={current === "settings" ? "page" : undefined}
          >
            <Settings size={20} aria-hidden="true" />
            Settings
          </RouteLink>
        </div>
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
            aria-current={currentTab === id ? "page" : undefined}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
