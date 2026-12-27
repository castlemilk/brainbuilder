import { screen } from "@testing-library/react";
import { startTransition, Suspense, useState } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";

// Inside the phone app the details are already there, so they arrive while React is still busy with the page.
const details = vi.hoisted(() => ({ here: false }));
vi.mock("@brainbuilder/learning-model", () => ({ setOfProblem: () => undefined, loadProblem: () => (details.here ? undefined : Promise.resolve().then(() => { details.here = true; })) }));
vi.mock("@brainbuilder/courseware/answers", () => ({ loadAnswers: () => undefined }));
import { useWholeProblem } from "./whole";

function Page() {
  useWholeProblem("any");
  const [said] = useState(() => (details.here ? "All of it" : "Only its card"));
  return <p>{said}</p>;
}
it("shows a problem whose details arrive at once, without React having to start the page again", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false);
  const troubles: unknown[] = [], root = createRoot(document.body.appendChild(document.createElement("div")), { onRecoverableError: (error) => troubles.push(error) });
  startTransition(() => root.render(<Suspense fallback="Getting it…"><Page /></Suspense>));
  expect(await screen.findByText("All of it")).toBeInTheDocument();
  expect(troubles).toEqual([]);
  root.unmount();
});
