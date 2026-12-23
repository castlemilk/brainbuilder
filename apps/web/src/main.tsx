import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { PreferencesProvider } from "./settings/Preferences";
import "./index.css";
import "./design/system.css";
import "./design/keys.css";
import "./design/icons/icons.css";

const DesignSystem = lazy(() => import("./design/DesignSystem").then((m) => ({ default: m.DesignSystem })));
const path = window.location.pathname.replace(/\/$/, "");
const isWorkshop = ["/design-system", "/design-system/elements", "/design-system/references"].includes(path);

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found");
}

createRoot(root).render(
  <StrictMode>
    {isWorkshop ? (
      <PreferencesProvider>
        <Suspense fallback={<p role="status">Opening design system…</p>}>
          <DesignSystem references={path.endsWith("/references")} elements={path.endsWith("/elements")} />
        </Suspense>
      </PreferencesProvider>
    ) : (
      <App />
    )}
  </StrictMode>,
);
