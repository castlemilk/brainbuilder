import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PreferencesProvider } from "../../settings/Preferences";
import { DesignBook } from "./DesignBook";
import "../../index.css";
import "../system.css";
import "../icons/icons.css";

// The design system on its own, built with `npm run build:design-book`, so it can be shared without the app.
createRoot(document.getElementById("root")!).render(<StrictMode><PreferencesProvider><DesignBook /></PreferencesProvider></StrictMode>);
