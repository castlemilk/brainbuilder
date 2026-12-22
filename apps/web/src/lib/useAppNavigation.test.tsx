import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useAppNavigation } from "./useAppNavigation";

function Shell({ mobile = false }: { mobile?: boolean }) {
  const { route, navigate } = useAppNavigation();
  return (
    <>
      <a href="#main-content">Skip</a>
      <button onClick={() => navigate("/learn")}>Learn</button>
      <button onClick={() => navigate("/play")}>Play</button>
      <button onClick={() => navigate("/play?game=fort")}>Fort</button>
      <button onClick={() => navigate("/browse?q=water")}>Search</button>
      <main id="main-content" tabIndex={-1} style={{ overflowY: mobile ? "auto" : "visible" }}>
        <h1>{route.name === "play" && route.gameId ? route.gameId : route.name}</h1>
        <aside>Nested scroller</aside>
      </main>
    </>
  );
}

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

async function traverse(action: () => void) {
  await act(async () => {
    const popped = new Promise((resolve) => window.addEventListener("popstate", resolve, { once: true }));
    action();
    await popped;
  });
}

beforeEach(() => history.replaceState({ owner: "existing" }, "", "/browse"));
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("respects the leave dialog before changing the route, scroll position, or focus", () => {
  render(<Shell mobile />);
  const button = screen.getByRole("button", { name: "Learn" });
  const main = screen.getByRole("main");
  button.focus();
  main.scrollTop = 156;
  const cancel = vi.fn((event: Event) => event.preventDefault());
  window.addEventListener("brainbuilder:before-navigate", cancel, { once: true });
  click("Learn");
  expect(cancel).toHaveBeenCalledWith(expect.objectContaining({ detail: "/learn" }));
  expect(location.pathname).toBe("/browse");
  expect(button).toHaveFocus();
  expect(main.scrollTop).toBe(156);
  click("Learn");
  expect(screen.getByRole("heading")).toHaveTextContent("learn");
  expect(main).toHaveFocus();
  expect(main.scrollTop).toBe(0);
  const count = history.length;
  click("Learn");
  expect(history.length).toBe(count);
});

it("restores each visit to the same URL independently on Back and Forward", async () => {
  render(<Shell mobile />);
  const main = screen.getByRole("main");
  main.scrollTop = 132;
  click("Learn");
  main.scrollTop = 214;
  click("Search");
  main.scrollTop = 87;
  click("Learn");
  main.scrollTop = 479;
  fireEvent.scroll(main);
  const aside = screen.getByRole("complementary");
  aside.scrollTop = 12;
  fireEvent.scroll(aside);
  await traverse(() => history.back());
  expect(main.scrollTop).toBe(87);
  expect(location.search).toBe("?q=water");
  await traverse(() => history.back());
  expect(main.scrollTop).toBe(214);
  await traverse(() => history.back());
  expect(main.scrollTop).toBe(132);
  expect(history.state.owner).toBe("existing");
  await traverse(() => history.go(3));
  expect(main.scrollTop).toBe(479);
});

it("uses the document scroller on desktop and releases restoration on unmount", async () => {
  const restoration = history.scrollRestoration;
  vi.stubGlobal("scrollY", 650);
  const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const app = render(<Shell />);
  expect(scroll).not.toHaveBeenCalled();
  click("Play");
  expect(scroll).toHaveBeenCalledWith({ top: 0 });
  vi.stubGlobal("scrollY", 0);
  await traverse(() => history.back());
  expect(scroll).toHaveBeenLastCalledWith({ top: 650 });
  app.unmount();
  expect(history.scrollRestoration).toBe(restoration);
});

it("returns to the original Play entry when the game came directly from Play", async () => {
  history.replaceState({}, "", "/play");
  render(<Shell mobile />);
  const main = screen.getByRole("main");
  main.scrollTop = 240;
  click("Fort");
  const count = history.length;
  await traverse(() => click("Play"));
  expect(screen.getByRole("heading")).toHaveTextContent("play");
  expect(history.length).toBe(count);
  expect(main.scrollTop).toBe(240);
  await traverse(() => history.forward());
  expect(screen.getByRole("heading")).toHaveTextContent("fort");
});

it("keeps a direct game link on site when leaving it", () => {
  history.replaceState({}, "", "/play?game=fort");
  const back = vi.spyOn(history, "back");
  render(<Shell />);
  click("Play");
  expect(location.pathname + location.search).toBe("/play");
  expect(back).not.toHaveBeenCalled();
});

it("ignores external destinations and protocol-relative inputs even from custom handlers", () => {
  function UnsafeTargets() {
    const { navigate } = useAppNavigation();
    return (
      <button
        onClick={() => {
          for (const target of [
            "//example.com",
            "https://example.com",
            "/\\example.com",
            "/\t/example.com",
            "javascript:alert(1)",
          ])
            navigate(target);
        }}
      >
        Open
      </button>
    );
  }
  render(<UnsafeTargets />);
  const push = vi.spyOn(history, "pushState");
  click("Open");
  expect(push).not.toHaveBeenCalled();
  expect(location.pathname).toBe("/browse");
});

it("leaves native fragment jumps in control of focus and position", async () => {
  render(<Shell mobile />);
  const main = screen.getByRole("main");
  const control = screen.getByRole("button", { name: "Learn" });
  control.focus();
  main.scrollTop = 98;
  history.replaceState(history.state, "", "/browse?q=replaced");
  await traverse(() => fireEvent.click(screen.getByRole("link", { name: "Skip" })));
  expect(location.hash).toBe("#main-content");
  expect(control).toHaveFocus();
  expect(main.scrollTop).toBe(98);
  await traverse(() => history.back());
  expect(main.scrollTop).toBe(98);
});

it("does not swallow the next navigation if saving the position is rate limited", () => {
  render(<Shell mobile />);
  const main = screen.getByRole("main");
  main.scrollTop = 118;
  vi.spyOn(history, "replaceState").mockImplementationOnce(() => {
    throw new DOMException("Throttled", "SecurityError");
  });
  click("Search");
  expect(location.search).toBe("?q=water");
});
