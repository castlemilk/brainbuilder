import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import * as courseware from "@brainbuilder/courseware";
import { buildLearningHome } from "@brainbuilder/learning-model";
import App from "./App";

describe("Brainbuilder web app", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
    localStorage.setItem("brainbuilder.for-you.v1", JSON.stringify({ version: 1, configured: true, interests: [], feedback: {}, recent: [] }));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it("opens Help from Settings and follows an article to Motion", async () => {
    window.history.pushState({}, "", "/settings");const user=userEvent.setup();render(<App />);
    await user.click(screen.getByRole("link",{name:/Help and support/}));await user.click(screen.getByRole("link",{name:"Read Motion"}));
    await user.click(screen.getByRole("link",{name:"Open Motion"}));expect(screen.getByRole("heading",{name:"Motion"})).toBeInTheDocument();
  });

  it("opens the inbox and reminder editor through settings", async () => {
    window.history.pushState({}, "", "/settings"); const user=userEvent.setup(); render(<App />);
    await user.click(screen.getByRole("link", {name:/Notifications and reminders/}));
    await screen.findByRole("heading", {name:"Inbox"});
    await user.click(screen.getByRole("link", {name:/Reminders Off/}));
    await screen.findByRole("switch", {name:"In-app reminders"});
    await user.click(screen.getByRole("button", {name:"Cancel changes"}));
    expect(screen.getByRole("heading", {name:"Inbox"})).toBeInTheDocument();
  });

  it("leads with the next machine and keeps the courses and practice one step away in Explore", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole("link", { name: "Open the first box" })).toHaveAttribute("href", "/build/peach-sorter");
    expect(screen.getByRole("link", { name: /^Cut the search in half/ })).toHaveAttribute("href", "/learn?lesson=binary-search-window&start=1");
    await user.click(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Explore" }));
    expect(window.location.pathname).toBe("/explore");
    const main = within(screen.getByRole("main"));
    expect(main.getByRole("link", { name: /^Algorithms & Data Structures/ })).toHaveAttribute("href", "/courses/algorithms-data-structures");
    expect(main.getByRole("link", { name: /^Coding practice/ })).toHaveAttribute("href", "/practice");
    expect(screen.queryByText(/diamond league/i)).not.toBeInTheDocument();
  });

  it("starts the featured session in its actual lesson", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("link", { name: /^Cut the search in half/ }));
    expect(screen.getByRole("heading", { name: "Cut the search in half" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try it in a game/i })).toBeInTheDocument();
  });

  it("returns from a feed lesson through the existing unfinished-session guard", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/learn?lesson=binary-search-window&start=1&from=feed");
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Back to For you" }));
    const dialog = document.querySelector("dialog")!;
    expect(within(dialog).getByText("Leave this session?")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Leave session", hidden: true }));
    expect(window.location.pathname).toBe("/feed");
    expect(screen.getByRole("heading", { name: "For you" })).toBeInTheDocument();
    expect(localStorage.getItem("brainbuilder.adaptive.v1")).toBeNull();
  });

  it("returns to For you from Explore through the main navigation and restores Explore on Back", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/feed");
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Explore" }));
    await user.selectOptions(screen.getByRole("combobox"), "Science");
    await user.click(screen.getByRole("link", { name: "For you" }));
    expect(window.location.search).toBe("");
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.getByRole("button", { name: "Your interests" })).toBeVisible();
    window.history.back();
    expect(await screen.findByRole("combobox")).toHaveValue("Science");
  });

  it("restores the Explore subject filter when leaving a feed lesson", async () => {
    const user = userEvent.setup();
    const origin = "/feed?view=discover&subject=Science";
    window.history.replaceState({}, "", `/learn?lesson=binary-search-window&start=1&from=feed&returnTo=${encodeURIComponent(origin)}`);
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Back to feed" }));
    await user.click(within(document.querySelector("dialog")!).getByRole("button", { name: "Leave session", hidden: true }));
    expect(window.location.pathname + window.location.search).toBe(origin);
    expect(screen.getByRole("combobox")).toHaveValue("Science");
    expect(screen.getByRole("heading", { name: "Explore" })).toBeInTheDocument();
  });

  it("navigates as a SPA into browse search and topic drilldown pages", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(within(screen.getByRole("navigation", { name: /^main$/i })).getByRole("link", { name: /^explore$/i }));
    await user.click(within(screen.getByRole("navigation", { name: /^main$/i })).getByRole("link", { name: /^for you$/i }));
    await user.click(screen.getByRole("link", { name: /full course library/i }));
    expect(window.location.pathname).toBe("/browse");
    expect(screen.getByRole("heading", { name: /^browse$/i })).toBeInTheDocument();

    await user.type(screen.getByRole("searchbox", { name: /search all learning/i }), "tree");
    expect(screen.getByRole("status")).toHaveTextContent(/results for “tree”/i);

    await user.click(screen.getByRole("link", { name: /open data structures/i }));
    expect(window.location.pathname).toBe("/topics/data-structures");
    expect(screen.getByRole("heading", { level: 1, name: /^data structures$/i })).toBeInTheDocument();

    expect(screen.queryByRole("progressbar", { name: "Path progress" })).toBeNull();
    expect(screen.queryByText(/% complete/i)).toBeNull();
    expect(screen.getByRole("button", { name: "Arrays module" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: /trees module/i }));
    expect(screen.getByRole("region", { name: "Trees" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /practice trace tree height/i })).toHaveAttribute("href", "/play?lab=tree-height-lab");
  });

  it("retains the search and result type after returning from a lesson", async () => {
    const user = userEvent.setup(); vi.spyOn(window, "confirm").mockReturnValue(true);
    window.history.pushState({}, "", "/browse"); render(<App />);
    await user.type(screen.getByRole("searchbox", { name: "Search all learning" }), "Cut the search in half");
    await user.click(screen.getByRole("button", { name: "Lessons" }));
    await user.click(screen.getByRole("link", { name: "Open Cut the search in half" }));
    await user.click(screen.getByRole("button", { name: "Back to browse" }));
    await user.click(within(screen.getByRole("dialog", { hidden: true })).getByText("Leave session", { exact: true }));
    expect(screen.getByRole("searchbox")).toHaveValue("Cut the search in half");
    expect(screen.getByRole("button", { name: "Lessons" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("keeps feed, practice, library, and progress as isolated routed surfaces", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("link", { name: /^explore$/i }));
    await user.click(screen.getByRole("link", { name: /^learn$/i }));
    await user.click(screen.getByRole("link", { name: /^learning feed$/i }));
    expect(window.location.pathname).toBe("/feed");
    expect(screen.getByRole("heading", { name: /^for you$/i })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^browse$/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /^play$/i }));
    expect(window.location.pathname).toBe("/play");
    expect(screen.getByRole("heading", { name: /practice labs/i })).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /^saved$/i }));
    expect(window.location.pathname).toBe("/library");
    expect(screen.getByRole("heading", { name: /nothing saved yet/i })).toBeInTheDocument();

    await user.click(within(screen.getByRole("navigation", { name: /^main$/i })).getByRole("link", { name: /^progress$/i }));
    expect(window.location.pathname).toBe("/progress");
    expect(screen.getByRole("heading", { name: "No practice yet" })).toBeInTheDocument();
  });

  it("opens an explorable world from Play and returns to the arcade", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/play");
    render(<App />);

    await user.click(screen.getByRole("link", { name: "Explore A watershed in motion" }));
    expect(window.location.search).toBe("?world=watershed");
    expect(screen.getByRole("heading", { level: 1, name: "A watershed in motion" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Practice labs" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "All worlds" }));
    expect(await screen.findByRole("heading", { name: "Practice labs" })).toBeInTheDocument();
    expect(window.location.search).toBe("");
    expect(screen.getByRole("link", { name: "Explore The weighted island network" })).toBeInTheDocument();
  });

  it("supports direct world links and recovers from an unknown world", () => {
    window.history.replaceState({}, "", "/play?world=network&lab=tree-height-lab");
    const app = render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: "The weighted island network" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Practice labs" })).not.toBeInTheDocument();
    app.unmount();

    window.history.replaceState({}, "", "/play?world=unknown");
    render(<App />);
    expect(screen.getByText(/that world isn’t available yet/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore A watershed in motion" })).toBeInTheDocument();
  });

  it("keeps existing lab deep links focused on their chosen game", () => {
    window.history.replaceState({}, "", "/play?lab=tree-height-lab");
    render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: "Practice labs" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Explore A watershed in motion" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Play" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Trace tree height" })).toBeInTheDocument();
  });

  it("opens a guided course with learning outcomes and lesson drilldowns", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(within(screen.getByRole("navigation", { name: /^main$/i })).getByRole("link", { name: /^explore$/i }));
    await user.click(within(screen.getByRole("navigation", { name: /^main$/i })).getByRole("link", { name: /^for you$/i }));
    await user.click(screen.getByRole("link", { name: /full course library/i }));
    await user.click(screen.getByRole("link", { name: /open algorithms & data structures course/i }));

    expect(window.location.pathname).toBe("/courses/algorithms-data-structures");
    expect(screen.getByRole("heading", { level: 1, name: /algorithms & data structures/i })).toBeInTheDocument();
    const coverage = courseware.computeCourseCoverage(buildAlgorithmsDataStructuresCourse());
    expect(screen.getByText(`${coverage.unitCount} units`)).toBeInTheDocument();
    expect(screen.getByText(`${coverage.lessonCount} micro lessons`)).toBeInTheDocument();
    await user.click(screen.getByText("What you’ll learn"));
    for (const outcome of buildAlgorithmsDataStructuresCourse().outcomes) {
      expect(screen.getByText(outcome)).toBeInTheDocument();
    }

    await user.click(screen.getByText("Sorting, Searching & Selection"));
    await user.click(screen.getByRole("link", { name: /binary search invariants/i }));
    expect(window.location.pathname).toBe("/courses/algorithms-data-structures/lessons/binary-search-invariants");
    expect(screen.getByRole("heading", { level: 1, name: /binary search invariants/i })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /d3 binary search window/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Study notes" })).toBeInTheDocument();
    expect(screen.getByText(/the sorted window is the contract/i)).toBeInTheDocument();
    expect(screen.getByText(/say why the discarded half cannot contain the target/i)).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: /keep the target inside/i }));
    await user.click(within(screen.getByRole("radio", { name: /keep the target inside/i }).closest("article")!).getByRole("button", { name: "Check answer" }));
    expect(screen.getByText(/right.*remaining sorted window/i)).toBeInTheDocument();
  });

  it("renders advanced interactive course blocks for three-dimensional and grid practice", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/courses/algorithms-data-structures/lessons/tree-rotations");
    render(<App />);

    expect(screen.getByRole("heading", { level: 1, name: /tree rotations/i })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /three tree rotation scene/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /rotate left/i }));
    expect(screen.getByText(/inorder preserved/i)).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Course outline" }));
    await user.click(screen.getByText("Dynamic Programming & Greedy Strategy"));
    await user.click(screen.getByRole("link", { name: /dp grid fill/i }));
    expect(screen.getByRole("img", { name: /dp grid fill/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /fill next cell/i }));
    expect(screen.getByText(/dependencies satisfied/i)).toBeInTheDocument();
  });

  it("renders an animated teaching stage for every algorithms lesson", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    const lessons = course.units.flatMap((unit) => unit.lessons);

    for (const lesson of lessons) {
      window.history.pushState({}, "", `/courses/algorithms-data-structures/lessons/${lesson.id}`);
      const view = render(<App />);

      const stage = document.querySelector("[data-animated-stage], [data-animated-diagram]");
      expect(stage, `${lesson.id} should expose a stateful animated learning stage`).not.toBeNull();

      view.unmount();
    }
  }, 40000);

  it("reveals progressive hints in coding labs one step at a time", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/courses/algorithms-data-structures/lessons/greedy-intervals");
    render(<App />);

    expect(screen.getByRole("button", { name: /reveal hint 1\/3/i })).toBeInTheDocument();
    expect(screen.queryByText(/^Hint 1:/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /reveal hint 1\/3/i }));
    expect(screen.getByText(/^Hint 1: Build pairs first/i)).toBeInTheDocument();
    expect(screen.queryByText(/^Hint 2:/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /reveal hint 2\/3/i }));
    expect(screen.getByText(/^Hint 2: Sort the pairs/i)).toBeInTheDocument();
  });

  it("makes generic course stages interactive instead of renderer placeholders", async () => {    const user = userEvent.setup();
    window.history.pushState({}, "", "/courses/algorithms-data-structures/lessons/hash-table-load");
    render(<App />);

    const hashStage = document.querySelector("[data-animated-stage='hash-collision-motion']");
    expect(hashStage).not.toBeNull();
    expect(hashStage).toHaveAttribute("data-stage-step", "0");
    const article = hashStage?.closest("article");
    expect(article).not.toBeNull();

    await user.click(within(article as HTMLElement).getByRole("button", { name: /^next stage$/i }));
    expect(hashStage).toHaveAttribute("data-stage-step", "1");
    expect(screen.getAllByText(/collision pressure/i).length).toBeGreaterThan(0);
    expect(screen.queryByText("hash-collision-timeline")).not.toBeInTheDocument();
  });

  it("deduplicates shared controls inside generic animated stages", () => {
    window.history.pushState({}, "", "/courses/algorithms-data-structures/lessons/linked-list-pointers");
    render(<App />);

    const labStage = document.querySelector("[data-animated-stage='linked-list-lab']");
    expect(labStage).not.toBeNull();
    const article = labStage?.closest("article");
    expect(article).not.toBeNull();

    expect(within(article as HTMLElement).getAllByRole("button", { name: /^reset stage$/i })).toHaveLength(1);
  });

  it("exposes selected state for quiz answers and tactile sorting choices", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/courses/algorithms-data-structures/lessons/big-o-as-shape");
    const lessonView = render(<App />);

    const wrongAnswer = screen.getByRole("radio", { name: /the exact runtime on your laptop/i });
    await user.click(wrongAnswer);
    expect(wrongAnswer).toBeChecked();
    lessonView.unmount();

    window.history.pushState({}, "", "/play");
    render(<App />);
    await user.click(screen.getByText("Choose a lab"));
    await user.click(screen.getByRole("link", { name: /sort it: bubble sort/i }));
    const firstBar = screen.getByRole("button", { name: /select bar 1/i });
    await user.click(firstBar);
    expect(firstBar).toHaveAttribute("aria-pressed", "true");
  });

  it("teaches DP redundancy, state naming, and recurrence assembly in the web arcade", async () => {
    const user = userEvent.setup();

    window.history.pushState({}, "", "/play?lab=collapse-tree-lab");
    const collapseView = render(<App />);
    await user.click(screen.getByRole("button", { name: "Call fib(5)" }));
    expect(screen.getByText(/wait for its own children/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Unlock the memo" }));
    expect(screen.getByText(/Memo on/i)).toBeInTheDocument();
    collapseView.unmount();

    window.history.pushState({}, "", "/play?lab=state-key-lab");
    const stateView = render(<App />);
    await user.click(screen.getByRole("button", { name: "(remaining capacity)" }));
    expect(screen.getAllByText(/Counterexample/i).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "(items considered so far, remaining capacity)" }));
    stateView.unmount();

    window.history.pushState({}, "", "/play?lab=recurrence-builder-lab");
    render(<App />);
    await user.click(screen.getByRole("button", { name: "max( ... )" }));
    await user.click(screen.getByRole("button", { name: "dp[i-1][w]" }));
    await user.click(screen.getByRole("button", { name: "dp[i][w - wt]" }));
    await user.click(screen.getByRole("button", { name: "+ val" }));
    await user.click(screen.getByRole("button", { name: "Run recurrence" }));
    expect(screen.getByText(/Suspicious slot: "Take term reads"/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "dp[i-1][w - wt]" }));
    await user.click(screen.getByRole("button", { name: "Run recurrence" }));
    expect(screen.getByText(/Every cell matches/i)).toBeInTheDocument();
  });

  it("gives immediate quiz feedback without leaving the feed", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/feed?bite=binary-search-bite");
    render(<App />);

    await user.click(screen.getByRole("button", { name: /binary search/i }));

    expect(screen.getByText(/nice.*10 xp/i)).toBeInTheDocument();
  });

  it("shows live loading state and hydrates learner data from the API", async () => {
    vi.stubEnv("VITE_API_URL", "http://api.test");
    const liveHome = buildLearningHome("taylor");
    liveHome.user.name = "Taylor";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => liveHome
      })
    );

    render(<App />);

    expect(screen.getByText(/syncing live learning data/i)).toBeInTheDocument();
    expect(await screen.findByText("Synced to API")).toBeInTheDocument();
  });

  it("filters learning surfaces through search and lets learners toggle topics", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/browse");
    render(<App />);

    await user.type(screen.getByRole("searchbox", { name: /search all learning/i }), "tree");

    expect(screen.getByRole("status")).toHaveTextContent(/results for “tree”/i);
    expect(screen.getByRole("link", { name: /open data structures/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /open algorithms 101/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Subjects: All" }));
    await user.click(screen.getByRole("radio", { name: "Data Structures" }));
    expect(screen.getByRole("button", { name: "Subjects: Data Structures" })).toHaveAttribute("aria-expanded", "false");
  });

  it("combines subject and type filters and provides an empty-state reset", async () => {
    const user = userEvent.setup(); window.history.pushState({}, "", "/browse"); render(<App />);
    await user.click(screen.getByRole("button", { name: "Subjects: All" }));
    await user.click(screen.getByRole("radio", { name: "Data Structures" }));
    await user.click(screen.getByRole("button", { name: "Courses" }));
    expect(screen.getByText("No results found")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show all learning" }));
    expect(screen.getByRole("link", { name: "Open Algorithms & Data Structures course" })).toBeInTheDocument();
  });

  it("builds a custom book path with a lesson, quiz, and tactile lab", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/browse");
    render(<App />);

    await user.click(screen.getByText("Build a custom path", { exact: true }));
    await user.type(screen.getByRole("textbox", { name: /custom learning goal/i }), "Atomic Habits");
    await user.click(screen.getByRole("button", { name: /book/i }));
    await user.click(screen.getByRole("button", { name: /build custom path/i }));

    expect(window.location.pathname).toBe("/topics/custom-atomic-habits");
    expect(screen.getByRole("heading", { level: 1, name: /^atomic habits$/i })).toBeInTheDocument();
    expect(screen.getByText(/custom book path/i)).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Path progress" })).toHaveAttribute("value", "0");
    expect(screen.getByRole("button", { name: /practice loop module/i })).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /open micro lesson/i }));
    expect(window.location.pathname).toBe("/feed");
    expect(window.location.search).toBe("?bite=custom-atomic-habits-bite");
    expect(screen.getByRole("heading", { name: /atomic habits in one focused sprint/i })).toBeInTheDocument();
    expect(screen.getByText(/what is the best next step for atomic habits/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /teach it back with one example/i }));
    expect(await screen.findByText(/nice.*8 xp/i)).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /^for you$/i }));
    await user.click(screen.getByRole("link", { name: /full course library/i }));
    await user.click(screen.getByRole("link", { name: /open atomic habits/i }));
    await user.click(screen.getByRole("link", { name: /practice build atomic habits recall loop/i }));
    expect(window.location.pathname).toBe("/play");
    expect(screen.getByRole("heading", { name: /build atomic habits recall loop/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /fill next practice card/i }));
    expect(screen.getByText(/cue ready/i)).toBeInTheDocument();
  });

  it("carries saved feed bites into the library and opens them from there", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/feed?bite=trees-bite");
    render(<App />);

    await user.click(screen.getByRole("button", { name: /save bite/i }));
    await user.click(screen.getByRole("link", { name: /^saved$/i }));

    expect(screen.getByText("1 saved idea")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /binary trees in one commute stop.*open lesson/i })).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /binary trees in one commute stop.*open lesson/i }));
    expect(window.location.pathname).toBe("/feed");
    expect(window.location.search).toBe("?bite=trees-bite");
  });

  it("keeps check rewards separate from recorded practice and course completion", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/courses/algorithms-data-structures/lessons/binary-search-invariants");
    render(<App />);

    const correctAnswer = screen.getByRole("radio", { name: /keep the target inside/i });
    await user.click(correctAnswer);
    const checkAnswer = within(correctAnswer.closest("article")!).getByRole("button", { name:"Check answer" });
    await user.click(checkAnswer);
    expect(checkAnswer).toBeDisabled();
    await user.click(checkAnswer);
    await user.click(within(screen.getByRole("navigation", { name: /^main$/i })).getByRole("link", { name: /^progress$/i }));

    expect(screen.getByText(/0 of 92 lessons complete/)).toBeInTheDocument();
    expect(screen.getByText("No practice yet")).toBeInTheDocument();
    expect(screen.queryByText("1,264")).not.toBeInTheDocument();
  });

  it("saves a session idea and removes it without recording practice", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/learn?lesson=binary-search-window&start=1");
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Save for later" }));
    expect(screen.getByRole("button", { name: "Remove from Saved" })).toHaveAttribute("aria-pressed", "true");
    await user.click(within(screen.getByRole("navigation", { name: /^main$/i })).getByRole("link", { name: /^saved$/i }));
    await user.click(within(document.querySelector("dialog")!).getByRole("button", { name: "Leave session", hidden: true }));
    expect(screen.getByText("1 saved idea")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /cut the search in half.*open session/i })).toHaveAttribute("href", "/learn?lesson=binary-search-window&start=1");
    await user.click(screen.getByRole("button", { name: /remove cut the search in half from saved/i }));
    expect(screen.getByText("Nothing saved yet.")).toBeInTheDocument();
    await user.click(within(screen.getByRole("navigation", { name: /^main$/i })).getByRole("link", { name: /^progress$/i }));
    expect(screen.getByText("No practice yet")).toBeInTheDocument();
  });

  it("loads bite-specific feed quizzes and advances through the bite queue", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/feed?bite=binary-search-bite");
    render(<App />);

    await user.click(screen.getByRole("link", { name: /binary trees in one commute stop/i }));

    expect(window.location.pathname).toBe("/feed");
    expect(window.location.search).toBe("?bite=trees-bite");
    expect(screen.getByRole("heading", { name: /binary trees in one commute stop/i })).toBeInTheDocument();
    expect(screen.getByText(/what controls the longest tree search path/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^tree height$/i }));
    expect(screen.getByText(/nice.*8 xp/i)).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /next bite/i }));
    expect(window.location.search).toBe("?bite=binary-search-bite");
    expect(screen.getByText(/which is faster on sorted data/i)).toBeInTheDocument();
  });

  it("lets a new learner sign in, choose objectives, and get a personalized browse plan", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/signin");
    render(<App />);

    await user.type(screen.getByLabelText(/name/i), "Jordan");
    await user.type(screen.getByLabelText(/email/i), "jordan@example.com");
    await user.click(screen.getByRole("button", { name: /algorithms and data structures objective/i }));
    await user.click(screen.getByRole("button", { name: /interview prep objective/i }));
    await user.click(screen.getByRole("button", { name: /build learning plan/i }));

    expect(window.location.pathname).toBe("/browse");
    expect(screen.getByText(/learning plan for jordan/i)).toBeInTheDocument();
    expect(screen.getByText(/algorithms and data structures/i)).toBeInTheDocument();
    expect(screen.getByText(/interview prep/i)).toBeInTheDocument();
  });

  it("edits a stored profile, discards canceled edits and restores the saved details", async () => {
    const user = userEvent.setup();
    localStorage.setItem("brainbuilder.learner-session", JSON.stringify({ name: "Jordan", email: "jordan@example.com", objectiveIds: ["algorithms"] }));
    const app = render(<App />);
    await user.click(screen.getByRole("link", { name: "Open profile" }));
    await user.click(screen.getByRole("button", { name: "Edit profile" }));
    await user.clear(screen.getByLabelText("Name")); await user.type(screen.getByLabelText("Name"), "Draft name");
    await user.click(screen.getByRole("button", { name: "Cancel changes" }));
    expect(screen.getByRole("heading", { name: "Jordan" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Edit profile" }));
    await user.clear(screen.getByLabelText("Email")); await user.type(screen.getByLabelText("Email"), "invalid");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email address");
    expect(screen.getByLabelText("Email")).toHaveFocus();
    await user.type(screen.getByLabelText("Name"), " Lee");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email address");
    await user.clear(screen.getByLabelText("Email")); await user.type(screen.getByLabelText("Email"), "jordan.lee@example.com");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "false");
    await user.click(screen.getByRole("button", { name: "Interview prep objective" }));
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(screen.getByText("jordan.lee@example.com")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("brainbuilder.learner-session")!)).toMatchObject({ objectiveIds: ["algorithms", "interview"] });
    app.unmount(); render(<App />);
    expect(screen.getByText("jordan.lee@example.com")).toBeInTheDocument();
  });

  it("opens settings, discards a draft, and persists animation preferences across reload", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/settings");
    const app = render(<App />);
    await user.click(screen.getByRole("link", { name: /Animation preferences Follow device/ }));
    await user.click(screen.getByRole("radio", { name: /Reduce animations/ }));
    await user.click(screen.getByRole("button", { name: "Cancel changes" }));
    expect(localStorage.getItem("brainbuilder.preferences.v1")).toBeNull();
    await user.click(screen.getByRole("link", { name: /Animation preferences Follow device/ }));
    expect(screen.getByRole("radio", { name: /Follow device/ })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: /Reduce animations/ }));
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(screen.getByRole("status")).toHaveTextContent("Preferences saved on this device.");
    expect(document.documentElement.dataset.bbReducedMotion).toBe("true");
    await user.click(screen.getByRole("radio", { name: /Follow device/ }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    app.unmount(); render(<App />);
    expect(screen.getByRole("radio", { name: /Reduce animations/ })).toBeChecked();
  });

  it("supports course enrollment, lesson completion, and progress tracking", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/courses/algorithms-data-structures");
    render(<App />);

    await user.click(screen.getByRole("button", { name: /enroll in course/i }));
    expect(screen.getByText(/enrolled/i)).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: /start first lesson/i }));

    expect(window.location.pathname).toBe("/courses/algorithms-data-structures/lessons/big-o-as-shape");
    expect(screen.getByText(/0\/\d+ lessons complete/i)).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /how the amount of work grows as input size changes/i }));
    await user.click(within(screen.getByRole("radio", { name: /how the amount of work grows as input size changes/i }).closest("article")!).getByRole("button", { name: "Check answer" }));
    await user.click(screen.getByRole("button", { name: /complete lesson/i }));

    expect(screen.getByText(/lesson complete/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /next lesson/i })).toHaveAttribute("href", "/courses/algorithms-data-structures/lessons/loops-and-growth");

    await user.click(within(screen.getByRole("navigation", { name: /^main$/i })).getByRole("link", { name: /^progress$/i }));
    expect(screen.getByText(/algorithms & data structures/i)).toBeInTheDocument();
    expect(screen.getByText(/1 of \d+ lessons complete/i)).toBeInTheDocument();
  });

  it("records only the completed capstone and keeps the remaining course lessons open", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/courses/algorithms-data-structures");
    render(<App />);

    await user.click(screen.getByRole("button", { name: /enroll in course/i }));
    await user.click(screen.getByText("Capstone Interview Arcade"));
    await user.click(screen.getByRole("link", { name: /capstone arcade/i }));

    expect(screen.getByRole("heading", { level: 1, name: /capstone arcade/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /complete lesson/i }));

    expect(screen.getByText(/lesson complete/i)).toBeInTheDocument();
    expect(screen.queryByText(/^course complete$/i)).toBeNull();
    await user.click(within(screen.getByRole("navigation", { name: /^main$/i })).getByRole("link", { name: /^progress$/i }));
    expect(screen.getByText(/1 of \d+ lessons complete/i)).toBeInTheDocument();
    expect(screen.queryByText(/certificate ready/i)).toBeNull();
    const enrollment = JSON.parse(localStorage.getItem("brainbuilder.course-enrollments")!)["algorithms-data-structures"];
    expect(Object.keys(enrollment.completedLessons)).toEqual(["capstone-arcade"]);
  });

  it("requires every checkpoint in a lesson before recording completion", async () => {
    const user = userEvent.setup();
    const course = buildAlgorithmsDataStructuresCourse();
    const lesson = course.units[0]!.lessons[0]!;
    const firstCheck = lesson.blocks.find(block => block.kind === "quiz")!;
    if (firstCheck.kind !== "quiz") throw new Error("Expected an assessment");
    lesson.blocks.push({ ...firstCheck, id: "additional-application-check", question: "Apply the rule to a second case", options: firstCheck.options.map(option => ({ ...option, label: `Second case: ${option.label}` })) });
    vi.spyOn(courseware, "buildAlgorithmsDataStructuresCourse").mockReturnValue(course);
    window.history.pushState({}, "", `/courses/${course.id}/lessons/${lesson.id}`);
    render(<App />);
    await user.click(screen.getByRole("button", { name: /enroll in course/i }));
    const correct = firstCheck.options.find(option => option.id === firstCheck.correctOptionId)!;
    await user.click(screen.getByRole("radio", { name: correct.label }));
    await user.click(within(screen.getByRole("radio", { name: correct.label }).closest("article")!).getByRole("button", { name: "Check answer" }));
    expect(screen.getByRole("button", { name: "Complete lesson" })).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: `Second case: ${correct.label}` }));
    await user.click(within(screen.getByRole("radio", { name: `Second case: ${correct.label}` }).closest("article")!).getByRole("button", { name: "Check answer" }));
    expect(screen.getByRole("button", { name: "Complete lesson" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Complete lesson" }));
    expect(screen.getByText("Lesson complete")).toBeInTheDocument();
    expect(localStorage.getItem("brainbuilder.coding.progress.v1")).toBeNull();
  });

  it("archives ambiguous legacy completion and keeps the original claims when confirming a lesson", async () => {
    const user = userEvent.setup();
    const course = buildAlgorithmsDataStructuresCourse();
    const ids = course.units.flatMap(unit => unit.lessons.map(lesson => lesson.id));
    const key = "brainbuilder.course-enrollments";
    localStorage.setItem(key, JSON.stringify({
      [course.id]: { status: "complete", completedLessons: Object.fromEntries(ids.map(id => [id, true])) }
    }));
    window.history.pushState({}, "", `/courses/${course.id}/lessons/capstone-arcade`);
    render(<App />);
    expect(screen.getByText(/earlier course completion could include skipped lessons/i)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Complete lesson" }));
    const saved = JSON.parse(localStorage.getItem(key)!)[course.id];
    expect(saved.completedLessons).toEqual({ "capstone-arcade": true });
    expect(saved.history).toEqual([expect.objectContaining({ reason: "legacy-completion-unverified", claimedLessonIds: ids })]);
  });

  it("retains partial legacy activity and keeps the new technique lessons open", () => {
    const course = buildAlgorithmsDataStructuresCourse();
    const oldLessons = course.units.flatMap(unit => unit.lessons).filter(lesson => !courseware.getTechniqueLesson(lesson.id));
    localStorage.setItem("brainbuilder.course-enrollments", JSON.stringify({ [course.id]: { status: "active", completedLessons: Object.fromEntries(oldLessons.map(lesson => [lesson.id, true])) } }));
    window.history.pushState({}, "", `/courses/${course.id}`);
    render(<App />);
    expect(screen.queryByText(/^course complete$/i)).toBeNull();
    expect(screen.getByRole("link", { name: /continue learning/i })).toHaveAttribute("href", `/courses/${course.id}/lessons/${courseware.techniqueLessons[0]!.id}`);
    expect(screen.getByText(`${oldLessons.length}/${course.units.flatMap(unit => unit.lessons).length} lessons complete`)).toBeInTheDocument();
  });

  it("routes the dedicated DP course and individual workshops before the algorithms course", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/courses/dynamic-programming");
    render(<App />);
    expect(await screen.findByRole("heading", { level: 1, name: "Dynamic programming" })).toBeInTheDocument();
    expect(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Learn" })).toHaveAttribute("aria-current", "page");
    expect(within(screen.getByRole("navigation", { name: "Mobile main" })).getByRole("button", { name: "Explore tab" })).toHaveAttribute("aria-current", "page");
    const first = courseware.dynamicProgrammingLessons[0]!;
    await user.click(screen.getByRole("link", { name: `Start: ${first.title}` }));
    expect(window.location.pathname).toBe(`/courses/dynamic-programming/lessons/${first.id}`);
    expect(await screen.findByRole("heading", { level: 1, name: first.title })).toBeInTheDocument();
    expect(within(screen.getByRole("navigation", { name: "Mobile main" })).getByRole("button", { name: "Explore tab" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("region", { name: "Incremental DP challenges" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("brainbuilder.course-enrollments") ?? "{}")).toEqual({});
  });

  it("opens the DP learning path from the existing course library", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/browse");
    render(<App />);
    await user.click(screen.getByRole("link", { name: "Open Dynamic programming course" }));
    expect(window.location.pathname).toBe("/courses/dynamic-programming");
    expect(await screen.findByRole("heading", { level: 1, name: "Dynamic programming" })).toBeInTheDocument();
  });
  it("explains when a feed save or removal lasts only for the current visit", async () => {
    const user = userEvent.setup();
    window.history.replaceState({}, "", "/feed?bite=trees-bite");
    render(<App />);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Storage full"); });
    await user.click(screen.getByRole("button", { name: /save bite/i }));
    expect(screen.getByRole("status", { name: "Saved learning status" })).toHaveTextContent("Saved for this visit. This browser could not save the change.");
    expect(screen.getByRole("button", { name: /save bite/i })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: /save bite/i }));
    expect(screen.getByRole("status", { name: "Saved learning status" })).toHaveTextContent("Removed for this visit. This browser could not save the change.");
    expect(screen.getByRole("button", { name: /save bite/i })).toHaveAttribute("aria-pressed", "false");
  });

});
