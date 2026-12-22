import { loadNativePreferences, saveNativePreferences } from "./settings/storage";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import * as courseware from "@brainbuilder/courseware";
import { buildLearningHome, codingProblems, quickGames } from "@brainbuilder/learning-model";
import MobileApp from "./MobileApp";
import { emptyWorkshop, finishMachine } from "@brainbuilder/learning-model";
import { changeWorkshop, forgetWorkshop, loadWorkshop } from "./workshop/storage";
import FortScene from "./games/FortScene";
import { loadNativeProfile, saveNativeProfile } from "./profile/storage";

jest.mock("./settings/storage", () => ({ loadNativePreferences: jest.fn().mockResolvedValue({ preferences: { version: 1, motion: "system" }, notice: "" }), saveNativePreferences: jest.fn().mockResolvedValue(undefined) }));

jest.mock("./profile/storage", () => ({ loadNativeProfile: jest.fn().mockResolvedValue({ profile: null, notice: "" }), saveNativeProfile: jest.fn().mockResolvedValue(undefined) }));

jest.mock("./adaptive/storage", () => ({ loadNativeLearning: jest.fn().mockImplementation(async () => ({ state: { version: 1, concepts: {}, xp: 0, completedSessions: 0, studyDates: [] }, custom: [] })), saveNativeLearning: jest.fn().mockResolvedValue(undefined) }));

jest.mock("./dp/storage", () => ({ ...jest.requireActual("./dp/storage"), loadNativeDP: jest.fn().mockImplementation(async () => ({ state: { version: 1, workshops: {}, drafts: {}, tracePositions: {} } })), saveNativeDP: jest.fn().mockResolvedValue(undefined) }));

/** Bench is a tab. Everything else is a place inside Explore. */
const places = { Browse: "Search everything", Play: "Games and worlds", Progress: "Progress", Learn: "Short lessons", "For you": "Open For you feed" } as const;
async function visit(app: Awaited<ReturnType<typeof render>>, place: keyof typeof places | "Home" | "Explore") {
  if (place === "Home") return fireEvent.press(app.getByLabelText("Bench tab"));
  await fireEvent.press(app.getByLabelText("Explore tab"));
  if (place !== "Explore") await fireEvent.press(app.getByLabelText(places[place]));
}

describe("Brainbuilder mobile app", () => {
  beforeEach(() => {
    forgetWorkshop();
    (loadNativePreferences as jest.Mock).mockResolvedValue({ preferences: { version: 1, motion: "system" }, notice: "" });
    (saveNativePreferences as jest.Mock).mockResolvedValue(undefined);
    (loadNativeProfile as jest.Mock).mockResolvedValue({ profile: null, notice: "" });
    (saveNativeProfile as jest.Mock).mockResolvedValue(undefined);
  });
  afterEach(() => {
    delete process.env.EXPO_PUBLIC_API_URL;
    jest.restoreAllMocks();
  });

  it("starts a chosen study plan in Learn and returns with its choices intact", async () => {
    const app=await render(<MobileApp/>);
    await visit(app, "Progress");
    await waitFor(()=>expect(app.getByLabelText("Study plans and recommendations")).toBeTruthy());
    await fireEvent.press(app.getByLabelText("Study plans and recommendations"));
    await waitFor(()=>expect(app.getByLabelText("10 min")).toBeTruthy());
    await fireEvent.press(app.getByLabelText("10 min"));
    const selected=app.getAllByLabelText(/^Why this idea:/)[3].props.accessibilityLabel;
    await fireEvent.press(app.getByLabelText(selected));
    await fireEvent.press(app.getByLabelText("Use in a study plan"));
    await fireEvent.press(app.getByLabelText("Start this plan"));
    await waitFor(()=>expect(app.getByText("Idea 1 of 4")).toBeTruthy());
    expect(app.getByRole("header",{name:selected.replace("Why this idea: ","")})).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Back to study plans"));
    await waitFor(()=>expect(app.getByLabelText("10 min").props.accessibilityState.selected).toBe(true));
    await fireEvent.press(app.getByLabelText("Back to progress"));
    await visit(app, "Learn");
    await waitFor(()=>expect(app.getByRole("header",{name:"Next steps"})).toBeTruthy());
    expect(app.queryByText("Idea 1 of 4")).toBeNull();
  });

  it("opens Help from Settings and follows an article to Motion", async () => {
    const app=await render(<MobileApp />);await fireEvent.press(app.getByLabelText("Open profile"));await waitFor(()=>expect(app.getByLabelText("Settings")).toBeTruthy());
    await fireEvent.press(app.getByLabelText("Settings"));await fireEvent.press(app.getByLabelText("Help and support"));await fireEvent.press(app.getByLabelText("Read Motion"));
    await fireEvent.press(app.getByLabelText("Open Motion"));expect(app.getByLabelText("Reduce animations")).toBeTruthy();
  });

  it("opens the inbox and reminder editor through settings", async () => {
    const app=await render(<MobileApp />); await fireEvent.press(app.getByLabelText("Open profile"));
    await waitFor(()=>expect(app.getByLabelText("Settings")).toBeTruthy()); await fireEvent.press(app.getByLabelText("Settings"));
    await fireEvent.press(app.getByLabelText("Notifications and reminders")); await waitFor(()=>expect(app.getByText("Inbox")).toBeTruthy());
    await fireEvent.press(app.getByLabelText("Reminders")); await waitFor(()=>expect(app.getByLabelText("In-app reminders")).toBeTruthy());
    await fireEvent.press(app.getByLabelText("Cancel changes"));expect(app.getByText("Inbox")).toBeTruthy();
  });

  it("opens on the bench with one machine to build next", async () => {
    const app = await render(<MobileApp />);
    await waitFor(() => expect(app.getByRole("button", { name: "Open the first box" })).toBeTruthy());
    expect(app.getByRole("header", { name: "The line" })).toBeTruthy();
    expect(app.queryByText(/build your learning plan/i)).toBeNull();
    expect(app.queryByText(/sort it: bubble sort/i)).toBeNull();
  });

  it("starts a machine from the bench and keeps the place when it's left", async () => {
    const app = await render(<MobileApp />);
    await waitFor(() => expect(app.getByRole("button", { name: "Open the first box" })).toBeTruthy());
    await fireEvent.press(app.getByRole("button", { name: "Open the first box" }));
    expect(app.queryByLabelText("Bench tab")).toBeNull();
    await fireEvent.press(app.getByRole("button", { name: "Run five peaches" }));
    await waitFor(() => expect(app.getByRole("button", { name: "Next" })).toBeTruthy());
    await fireEvent.press(app.getByRole("button", { name: "Next" }));
    await fireEvent.press(app.getByLabelText("Leave this machine. Your place is kept."));
    expect(app.getByRole("button", { name: "Carry on" })).toBeTruthy();
  });

  it("opens native coding practice from Explore, Learn, Browse, and Play and returns to the originating screen", async () => {
    const app = await render(<MobileApp />);
    for (const tab of ["Explore", "Learn", "Browse", "Play"] as const) {
      await visit(app, tab);
      await fireEvent.press(app.getByLabelText("Open coding practice"));
      await waitFor(() => expect(app.getByLabelText("Search coding problems")).toBeTruthy());
      expect(app.getByText("Coding problems")).toBeTruthy();
      await fireEvent.press(app.getByLabelText("Close coding practice"));
      expect(app.getByLabelText("Open coding practice")).toBeTruthy();
    }
  });

  it("opens each quick game without the labs and returns to Play", async () => {
    (loadNativePreferences as jest.Mock).mockResolvedValue({ preferences: { version: 1, motion: "reduced" }, notice: "" });
    const app = await render(<MobileApp />);
    await visit(app, "Play");
    for (const { id, title } of quickGames) {
      await fireEvent.press(app.getByLabelText(`Play ${title}`));
      expect(app.queryByText("Practice labs")).toBeNull();
      if (id === "fort") {
        expect(app.queryByLabelText("Play tab")).toBeNull();
        const [scene] = jest.mocked(FortScene).mock.calls.at(-1)!;
        expect(scene.dom?.scrollEnabled).toBe(false);
        expect(scene.reduced).toBe(true);
        await act(() => scene.onBack());
      } else {
        expect(app.getByRole("header", { name: title })).toBeTruthy();
        await fireEvent.press(app.getByLabelText("Back to Play"));
      }
      expect(app.getByText("Quick games")).toBeTruthy();
    }
    await fireEvent.press(app.getByLabelText("Play Island links"));
    await visit(app, "Home");
    await visit(app, "Play");
    expect(app.getByText("Quick games")).toBeTruthy();
  });

  it("opens and leaves an exploration world through the Play tab", async () => {
    const app = await render(<MobileApp />);
    await visit(app, "Play");
    await fireEvent.press(app.getByLabelText("Explore A watershed in motion"));
    expect(app.getByText("A watershed in motion")).toBeTruthy();
    expect(app.queryByText(/sort it: bubble sort/i)).toBeNull();

    await fireEvent.press(app.getByLabelText("All worlds"));
    expect(app.getByLabelText("Explore The weighted island network")).toBeTruthy();
    expect(app.getAllByText(/sort it: bubble sort/i).length).toBeGreaterThan(0);
  });

  it("opens the dedicated DP path from Explore, Learn and Browse and leaves without completing the main course", async () => {
    const app = await render(<MobileApp />);
    for (const tab of ["Explore", "Learn", "Browse"] as const) {
      await visit(app, tab);
      await fireEvent.press(app.getByLabelText("Open Dynamic programming course"));
      await waitFor(() => expect(app.getByText("Build the answer from smaller answers")).toBeTruthy());
      expect(app.getByText("16 lessons · 48 challenges · 0 lessons completed")).toBeTruthy();
      await fireEvent.press(app.getByRole("button", { name: "Close dynamic programming" }));
      expect(app.getByLabelText("Open Dynamic programming course")).toBeTruthy();
    }
    await visit(app, "Progress");
    expect(app.getByText(`0 of ${buildAlgorithmsDataStructuresCourse().units.flatMap(unit => unit.lessons).length} lessons complete`)).toBeTruthy();
  });

  it("takes a DP lesson into the matching coding editor and returns with its unsolved status intact", async () => {
    const lesson = courseware.dynamicProgrammingLessons.find(item => item.practiceProblemIds.length)!;
    const problem = codingProblems.find(item => item.id === lesson.practiceProblemIds[0])!;
    const app = await render(<MobileApp />);
    await visit(app, "Explore");
    await fireEvent.press(app.getByLabelText("Open Dynamic programming course"));
    await waitFor(() => expect(app.getByLabelText(`Open DP lesson ${lesson.title}`)).toBeTruthy());
    await fireEvent.press(app.getByLabelText(`Open DP lesson ${lesson.title}`));
    await fireEvent.press(app.getByRole("button", { name: `Practice ${problem.title}` }));
    await waitFor(() => expect(app.getByText(problem.title)).toBeTruthy());
    expect(app.getByText(`${problem.category} · ${problem.difficulty}`)).toBeTruthy();
    await fireEvent.press(app.getByRole("button", { name: "Learn" }));
    expect(app.getByRole("button", { name: "Open the DP challenge path" })).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Back to coding problems"));
    expect(app.getByText("0 solved · 0 saved for later")).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Close coding practice"));
    await waitFor(() => expect(app.getByText(lesson.stateMeaning)).toBeTruthy());
    expect(app.getByText("0/3 challenges passed · 0 first tries without help · 0 completed with help")).toBeTruthy();
  });

  it("retains browse search and filters through a path and a lesson", async () => {
    const app = await render(<MobileApp />); await visit(app, "Browse");
    await fireEvent.changeText(app.getByLabelText("Search all learning"), "tree");
    await fireEvent.press(app.getByLabelText("Paths")); await fireEvent.press(app.getByLabelText("Open Data Structures"));
    expect(app.getByText("Modules")).toBeTruthy(); await fireEvent.press(app.getByLabelText("Back to browse"));
    expect(app.getByLabelText("Search all learning").props.value).toBe("tree");
    expect(app.getByLabelText("Paths").props.accessibilityState.checked).toBe(true);
    await fireEvent.press(app.getByLabelText("Clear filters"));
    await fireEvent.changeText(app.getByLabelText("Search all learning"), "Cut the search in half");
    await fireEvent.press(app.getByLabelText("Lessons")); await fireEvent.press(app.getByLabelText("Open Cut the search in half"));
    await waitFor(() => expect(app.getByText("Cut the search in half")).toBeTruthy());
    await fireEvent.press(app.getByLabelText("Back to browse"));
    expect(app.getByLabelText("Search all learning").props.value).toBe("Cut the search in half");
  });

  it("takes a learner from course discovery to a guided lesson", async () => {
    const app = await render(<MobileApp />);

    await visit(app, "Browse");
    expect(app.getByRole("header", { name: "Browse" })).toBeTruthy();
    expect(app.queryByText(/build your learning plan/i)).toBeNull();
    expect(app.getByLabelText(/open algorithms & data structures course/i)).toBeTruthy();
    expect(app.queryByText(/big-o as shape/i)).toBeNull();

    await fireEvent.press(app.getByLabelText(/open algorithms & data structures course/i));
    expect(app.getByText(/course outline/i)).toBeTruthy();
    expect(app.getByText(/work through the path/i)).toBeTruthy();
    expect(app.getAllByText("Big-O as Shape").length).toBeGreaterThan(0);
    expect(app.queryByText(/learning loop/i)).toBeNull();

    await fireEvent.press(app.getByText("Big-O as Shape"));
    expect(app.getByText(/step-by-step/i)).toBeTruthy();
    await fireEvent.press(app.getByRole("button", { name: "Show learning guide" }));
    expect(app.getByText("Predict, watch, try, explain")).toBeTruthy();
    await fireEvent.press(app.getByRole("button", { name: "Hide learning guide" }));
    expect(app.queryByText("Predict, watch, try, explain")).toBeNull();
    expect(app.getByText(/lesson material/i)).toBeTruthy();
    expect(app.getAllByText("Big-O as Shape").length).toBeGreaterThan(0);
    expect(app.getByText("Next")).toBeTruthy();
  });

  it("opens the course from the home next-lesson card", async () => {
    const app = await render(<MobileApp />);

    await fireEvent.press(app.getByLabelText("Open profile"));
    await fireEvent.changeText(app.getByLabelText("Name"), "Alex");
    await fireEvent.changeText(app.getByLabelText("Email"), "alex@example.com");
    await fireEvent.press(app.getByLabelText("Build learning plan"));
    await fireEvent.press(app.getByLabelText(/open algorithms & data structures course/i));

    expect(app.getByText(/course outline/i)).toBeTruthy();
  });

  it("validates, saves and edits a local profile without changing goals on cancel", async () => {
    const app = await render(<MobileApp />);
    await fireEvent.press(app.getByLabelText("Open profile"));
    await waitFor(() => expect(app.getByLabelText("Name")).toBeTruthy());
    await fireEvent.changeText(app.getByLabelText("Name"), " Jordan ");
    await fireEvent.changeText(app.getByLabelText("Email"), "invalid");
    await fireEvent.press(app.getByLabelText("Build learning plan"));
    expect(app.getByText(/enter a valid email address/i)).toBeTruthy();
    await fireEvent.changeText(app.getByLabelText("Name"), "Jordan");
    expect(app.getByText(/enter a valid email address/i)).toBeTruthy();
    await fireEvent.changeText(app.getByLabelText("Email"), "jordan@example.com");
    expect(app.queryByText(/enter a valid email address/i)).toBeNull();
    await fireEvent.press(app.getByLabelText("Interview prep objective"));
    await fireEvent.press(app.getByLabelText("Build learning plan"));
    await waitFor(() => expect(saveNativeProfile).toHaveBeenLastCalledWith({ name: "Jordan", email: "jordan@example.com", objectiveIds: ["algorithms", "interview"] }));
    await visit(app, "Home");
    await fireEvent.press(app.getByLabelText("Open profile"));
    expect(app.getByText("Your profile")).toBeTruthy();
    await fireEvent.press(app.getByRole("button", { name: "Edit profile" }));
    await fireEvent.changeText(app.getByLabelText("Name"), "Draft name");
    expect(app.queryByText("Profile saved on this device.")).toBeNull();
    await fireEvent.press(app.getByRole("button", { name: "Cancel changes" }));
    expect(app.getByText("Jordan")).toBeTruthy();
    await fireEvent.press(app.getByRole("button", { name: "Edit profile" }));
    await fireEvent.changeText(app.getByLabelText("Name"), "Jordan Lee");
    await fireEvent.press(app.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(app.getByText("Jordan Lee")).toBeTruthy());
    const saved = (saveNativeProfile as jest.Mock).mock.calls.at(-1)![0];
    await app.unmount();
    (loadNativeProfile as jest.Mock).mockResolvedValue({ profile: saved, notice: "" });
    changeWorkshop(() => finishMachine(emptyWorkshop(), "peach-sorter", {}));
    const restored = await render(<MobileApp />);
    await waitFor(() => expect(restored.getByText(/jordan lee’s bench/i)).toBeTruthy());
  });

  it("keeps a failed-save warning visible while editing the visit-only profile", async () => {
    (loadNativeProfile as jest.Mock).mockResolvedValue({ profile: { name: "Jordan", email: "jordan@example.com", objectiveIds: ["algorithms"] }, notice: "" });
    (saveNativeProfile as jest.Mock).mockRejectedValue(new Error("Storage full"));
    const app = await render(<MobileApp />);
    await fireEvent.press(app.getByLabelText("Open profile"));
    await waitFor(() => expect(app.getByText("Your profile")).toBeTruthy());
    await fireEvent.press(app.getByLabelText("Edit profile"));
    await fireEvent.changeText(app.getByLabelText("Name"), "Jordan Lee");
    await fireEvent.press(app.getByLabelText("Save changes"));
    await waitFor(() => expect(app.getByText(/could not be saved/)).toBeTruthy());
    await fireEvent.press(app.getByLabelText("Edit profile"));
    expect(app.getByText(/could not be saved/)).toBeTruthy();
    expect(app.queryByText("Profile saved on this device.")).toBeNull();
  });

  it("cancels a preference draft and saves the selected motion setting separately", async () => {
    (loadNativePreferences as jest.Mock).mockResolvedValue({ preferences: { version: 1, motion: "system", dailyGoal: 4 }, notice: "" });
    const app = await render(<MobileApp />);
    await fireEvent.press(app.getByLabelText("Open profile"));
    await waitFor(() => expect(app.getByLabelText("Settings")).toBeTruthy());
    await fireEvent.press(app.getByLabelText("Settings"));
    await fireEvent.press(app.getByLabelText("Animation preferences"));
    await fireEvent.press(app.getByLabelText("Reduce animations"));
    await fireEvent.press(app.getByLabelText("Cancel changes"));
    expect(saveNativePreferences).not.toHaveBeenCalled();
    await fireEvent.press(app.getByLabelText("Animation preferences"));
    expect(app.getByLabelText("Follow device").props.accessibilityState.checked).toBe(true);
    await fireEvent.press(app.getByLabelText("Reduce animations"));
    await fireEvent.press(app.getByLabelText("Save changes"));
    await waitFor(() => expect(app.getByText("Preferences saved on this device.")).toBeTruthy());
    expect(saveNativePreferences).toHaveBeenLastCalledWith({ version: 1, motion: "reduced", dailyGoal: 4 });
    await fireEvent.press(app.getByLabelText("Follow device"));
    expect(app.queryByText("Preferences saved on this device.")).toBeNull();
    await fireEvent.press(app.getByLabelText("Cancel changes"));
    await fireEvent.press(app.getByLabelText("For you interests"));
    await waitFor(() => expect(app.getByText("What would you like to explore?")).toBeTruthy());
  });

  it("opens the matching native coding workspace from a course coding lab", async () => {
    const app = await render(<MobileApp />);
    await visit(app, "Browse");
    await fireEvent.press(app.getByLabelText(/open algorithms & data structures course/i));
    await fireEvent.press(app.getByText("Challenge: Two Sum"));
    for (let index = 0; index < 3; index++) await fireEvent.press(app.getByLabelText("Next material"));
    expect(app.getByText("Implement Two Sum")).toBeTruthy();
    expect(app.queryByText(/Open the web app to run/)).toBeNull();
    await fireEvent.press(app.getByLabelText("Open coding practice for this lesson"));
    await waitFor(() => expect(app.getByText("Find a Target Pair")).toBeTruthy());
    await fireEvent.press(app.getByRole("button", { name: "Editor" }));
    expect(app.getByLabelText("JavaScript code editor").props.value).toContain("function twoSum(");
  });

  it("maps a BST lab to its exact workspace when several problems link to the same lesson", async () => {
    const app = await render(<MobileApp />);
    await visit(app, "Browse");
    await fireEvent.press(app.getByLabelText(/open algorithms & data structures course/i));
    await fireEvent.press(app.getByText("Binary Search Tree: Insert & Search"));
    for (let index = 0; index < 4; index++) await fireEvent.press(app.getByLabelText("Next material"));
    expect(app.getByText("Walk the search path")).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Open coding practice for this lesson"));
    await waitFor(() => expect(app.getByText("Build a BST and Trace a Lookup")).toBeTruthy());
    await fireEvent.press(app.getByRole("button", { name: "Editor" }));
    expect(app.getByLabelText("JavaScript code editor").props.value).toContain("searchPath");
  });

  it("steps through material and opens a focused deep dive", async () => {
    const app = await render(<MobileApp />);

    await visit(app, "Browse");
    await fireEvent.press(app.getByLabelText(/open algorithms & data structures course/i));
    await fireEvent.press(app.getByText("Binary Search Invariants"));

    expect(app.getByText(/step-by-step/i)).toBeTruthy();
    expect(app.getByText(/binary search is not about guessing the middle/i)).toBeTruthy();
    await fireEvent.press(app.getByRole("button", { name: "Show learning guide" }));
    expect(app.getByText("Predict, watch, try, explain")).toBeTruthy();
    await fireEvent.press(app.getByRole("button", { name: "Hide learning guide" }));
    expect(app.queryByText("Predict, watch, try, explain")).toBeNull();
    await fireEvent.press(app.getByText("Next"));
    expect(app.getByText(/^binary search audio/i)).toBeTruthy();
    await fireEvent.press(app.getByText("Next"));
    expect(app.getByLabelText(/native binary search window/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText("Open deep dive"));
    expect(app.getByText(/Deep dive ·/)).toBeTruthy();
    expect(app.getByText(/concept deep dive/i)).toBeTruthy();
    expect(app.queryByText(/learning loop/i)).toBeNull();
  });

  it("keeps progress separate from course material", async () => {
    const app = await render(<MobileApp />);

    await visit(app, "Progress");
    await waitFor(()=>expect(app.getByText(/your first session starts the story/i)).toBeTruthy());
    expect(app.getByText(/algorithms & data structures/i)).toBeTruthy();
    expect(app.getByText(new RegExp(`0 of ${buildAlgorithmsDataStructuresCourse().units.flatMap(unit => unit.lessons).length} lessons complete`, "i"))).toBeTruthy();
    expect(app.queryByRole("header", { name: /course outline/i })).toBeNull();
  });

  it("keeps Play focused on skill-training games", async () => {
    const app = await render(<MobileApp />);

    await visit(app, "Play");
    expect(app.getByRole("header", { name: "Play" })).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Choose a practice lab"));
    expect(app.getAllByText(/sort it: bubble sort/i).length).toBeGreaterThan(0);
    expect(app.getByText(/trace tree height/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText("Choose a practice lab"));
    await fireEvent.press(app.getByLabelText("Select bar 1"));
    await fireEvent.press(app.getByLabelText("Select bar 2"));
    expect(app.getByText(/swaps: 1/i)).toBeTruthy();
  });

  it("teaches DP dependency order and Dijkstra frontier choice through games", async () => {
    const app = await render(<MobileApp />);

    await visit(app, "Play");
    await fireEvent.press(app.getByLabelText("Choose a practice lab"));
    await fireEvent.press(app.getByLabelText(/memoize the grid/i));
    expect(app.getByText(/base cases seeded/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("DP cell F3"));
    expect(app.getByText(/follow the frontier left to right/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("DP cell F2"));
    expect(app.getByText(/F2 unlocked/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText("Choose a practice lab"));
    await fireEvent.press(app.getByLabelText(/settle the frontier/i));
    await fireEvent.press(app.getByLabelText("Settle node A"));
    expect(app.getByText(/smallest known distance/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Settle node B"));
    expect(app.getByText(/B settled/i)).toBeTruthy();
  });

  it("teaches greedy commitment, cluster merging, and dependency peeling through advanced games", async () => {
    const app = await render(<MobileApp />);

    await visit(app, "Play");
    await fireEvent.press(app.getByLabelText("Choose a practice lab"));
    await fireEvent.press(app.getByLabelText(/schedule the intervals/i));
    await fireEvent.press(app.getByLabelText("Commit interval A"));
    await fireEvent.press(app.getByLabelText("Commit interval B"));
    expect(app.getByText(/before the committed meeting ends/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Commit interval E"));
    expect(app.getByText(/commits to D first/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Commit interval D"));
    await fireEvent.press(app.getByLabelText("Commit interval E"));
    expect(app.getByText(/schedule locked/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText("Choose a practice lab"));
    await fireEvent.press(app.getByLabelText(/merge the clusters/i));
    await fireEvent.press(app.getByLabelText("Process edge A + B"));
    expect(app.getByText(/components drop to four/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Process edge C + D"));
    await fireEvent.press(app.getByLabelText("Process edge B + C"));
    await fireEvent.press(app.getByLabelText("Process edge A + D"));
    expect(app.getByText(/form a cycle/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText("Choose a practice lab"));
    await fireEvent.press(app.getByLabelText(/peel the prerequisites/i));
    await fireEvent.press(app.getByLabelText("Peel node B"));
    expect(app.getByText(/unmet prerequisite/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Peel node A"));
    await fireEvent.press(app.getByLabelText("Peel node B"));
    await fireEvent.press(app.getByLabelText("Peel node C"));
    await fireEvent.press(app.getByLabelText("Peel node D"));
    await fireEvent.press(app.getByLabelText("Peel node E"));
    expect(app.getByText(/order complete/i)).toBeTruthy();
  });

  it("teaches DP redundancy, state naming, and recurrence assembly through games", async () => {
    const app = await render(<MobileApp />);

    await visit(app, "Play");
    await fireEvent.press(app.getByLabelText("Choose a practice lab"));
    await fireEvent.press(app.getByLabelText(/collapse the tree/i));
    await fireEvent.press(app.getByLabelText("Call fib(5)"));
    expect(app.getByText(/wait for its own children/i)).toBeTruthy();
    await fireEvent.press(app.getAllByLabelText("Call fib(1)")[0]!);
    expect(app.getByText(/the hard way/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Toggle the memo"));
    expect(app.getByText(/Memo on/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText("Choose a practice lab"));
    await fireEvent.press(app.getByLabelText(/name the state/i));
    expect(app.getByText(/bag of capacity W/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("(remaining capacity)"));
    expect(app.getAllByText(/Counterexample/i).length).toBeGreaterThan(0);
    await fireEvent.press(app.getByLabelText(/\(items considered so far, remaining capacity\)/i));
    expect(app.getByText(/both decisions/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText("Choose a practice lab"));
    await fireEvent.press(app.getByLabelText(/build the recurrence/i));
    await fireEvent.press(app.getByLabelText("Combine skip and take with max( ... )"));
    await fireEvent.press(app.getByLabelText("Skip term (ignore item i) dp[i-1][w]"));
    await fireEvent.press(app.getByLabelText("Take term reads dp[i-1][w - wt]"));
    await fireEvent.press(app.getByLabelText("Taking adds + val"));
    await fireEvent.press(app.getByLabelText("Run recurrence"));
    expect(app.getByText(/Every cell matches/i)).toBeTruthy();
  });

  it("hydrates learner data from the configured API", async () => {
    await loadWorkshop();
    changeWorkshop(() => finishMachine(emptyWorkshop(), "peach-sorter", {}));
    process.env.EXPO_PUBLIC_API_URL = "http://api.test";
    const liveHome = buildLearningHome("taylor");
    liveHome.user.name = "Taylor";
    let resolveFetch: (response: Response) => void = () => undefined;
    jest.spyOn(global, "fetch").mockImplementation(
      () => new Promise<Response>((resolve) => {
        resolveFetch = resolve;
      })
    );

    const app = await render(<MobileApp />);

    expect(app.getByText(/syncing live learning data/i)).toBeTruthy();
    resolveFetch({ ok: true, json: async () => liveHome } as Response);
    await waitFor(() => expect(app.getByText(/taylor’s bench/i)).toBeTruthy());
    expect(app.getByText(/synced to api/i)).toBeTruthy();
  });

  it("keeps course completion state visible in Progress", async () => {
    const app = await render(<MobileApp />);
    const course = buildAlgorithmsDataStructuresCourse();

    await visit(app, "Browse");
    await fireEvent.press(app.getByLabelText(/open algorithms & data structures course/i));
    await fireEvent.press(app.getByText("Start this course"));

    const lesson = course.units[0]!.lessons[0]!;
    for (let index = 0; index < lesson.blocks.length - 1; index += 1) {
      if (lesson.blocks[index]?.kind === "quiz") {
        const block = lesson.blocks[index];
        if (block.kind === "quiz") {
          await fireEvent.press(app.getByText(block.options.find((option) => option.id === block.correctOptionId)!.label));
          await fireEvent.press(app.getByRole("button", { name: "Check answer" }));
        }
      }
      await fireEvent.press(app.getByText("Next"));
    }
    await fireEvent.press(app.getByText("Complete lesson"));
    await fireEvent.press(app.getByLabelText("Back to course outline"));
    await fireEvent.press(app.getByRole("button", { name: "Continue learning" }));
    const next = course.units.flatMap(unit => unit.lessons)[1]!;
    expect(app.getByRole("header", { name: next.title })).toBeTruthy();
    await visit(app, "Progress");

    expect(app.getByText(new RegExp(`1 of ${course.units.flatMap(unit => unit.lessons).length} lessons complete`, "i"))).toBeTruthy();
  });

  it("opens the ordered foundations from a coding exercise and returns to practice without solving it", async () => {
    const app = await render(<MobileApp />);
    await visit(app, "Explore");
    await fireEvent.press(app.getByLabelText("Open coding practice"));
    await waitFor(() => expect(app.getByLabelText("Open Find a Target Pair")).toBeTruthy());
    await fireEvent.press(app.getByLabelText("Open Find a Target Pair"));
    await fireEvent.press(app.getByRole("button", { name: "Learn" }));
    const primary = courseware.getTechniqueLesson(courseware.getProblemTechniqueIds("pair-indices")[0])!;
    const plan = courseware.techniqueLearningPlan("pair-indices");
    for (const lesson of plan) expect(app.getByRole("button", { name: `Read ${lesson.title}` })).toBeTruthy();
    await fireEvent.press(app.getByRole("button", { name: `Read ${primary.title}` }));
    expect(app.getByText(primary.title)).toBeTruthy();
    expect(app.getByText(primary.recognition)).toBeTruthy();
    expect(app.getAllByRole("link").length).toBeGreaterThan(0);
    await fireEvent.press(app.getByLabelText("Practice Find a Target Pair"));
    await waitFor(() => expect(app.getByText("Find a Target Pair")).toBeTruthy());
    expect(app.queryByText(/Arrays · Easy · Solved/)).toBeNull();
  });

  it("shows every teaching paragraph and requires all native lesson checks", async () => {
    const course = buildAlgorithmsDataStructuresCourse();
    const lesson = course.units[0]!.lessons[0]!;
    const first = lesson.blocks.find(block => block.kind === "quiz")!;
    if (first.kind !== "quiz") throw new Error("Expected an assessment");
    const second = { ...first, id: "additional-native-check", question: "Apply it again", options: first.options.map(option => ({ ...option, label: `Second case: ${option.label}` })) };
    lesson.blocks = [
      { id: "three-teaching-paragraphs", title: "Read the complete explanation", kind: "text", modality: "read", body: ["First teaching paragraph.", "Second teaching paragraph.", "Third teaching paragraph."] },
      first, second,
      { id: "final-native-reflection", title: "Explain the rule", kind: "reflection", modality: "reflect", prompt: "Explain why the update is safe." }
    ];
    jest.spyOn(courseware, "buildAlgorithmsDataStructuresCourse").mockReturnValue(course);
    const app = await render(<MobileApp />);
    await visit(app, "Browse");
    await fireEvent.press(app.getByLabelText(/open algorithms & data structures course/i));
    await fireEvent.press(app.getByText("Start this course"));
    expect(app.getByText("First teaching paragraph.")).toBeTruthy();
    expect(app.getByText("Second teaching paragraph.")).toBeTruthy();
    expect(app.getByText("Third teaching paragraph.")).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Next material"));
    const correct = first.options.find(option => option.id === first.correctOptionId)!;
    await fireEvent.press(app.getByRole("radio", { name: correct.label }));
    await fireEvent.press(app.getByRole("button", { name:"Check answer" }));
    await fireEvent.press(app.getByLabelText("Next material"));
    await fireEvent.press(app.getByLabelText("Next material"));
    expect(app.getByRole("button", { name: "Complete lesson" }).props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(app.getByLabelText("Previous material"));
    await fireEvent.press(app.getByRole("radio", { name: `Second case: ${correct.label}` }));
    await fireEvent.press(app.getByRole("button", { name:"Check answer" }));
    await fireEvent.press(app.getByLabelText("Next material"));
    expect(app.getByRole("button", { name: "Complete lesson" }).props.accessibilityState.disabled).toBe(false);
    await fireEvent.press(app.getByRole("button", { name: "Complete lesson" }));
    await visit(app, "Progress");
    expect(app.getByText(new RegExp(`1 of ${course.units.flatMap(unit => unit.lessons).length} lessons complete`, "i"))).toBeTruthy();
  });
});
