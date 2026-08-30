import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { buildAlgorithmsDataStructuresCourse } from "@brainbuilder/courseware";
import { buildLearningHome } from "@brainbuilder/learning-model";
import MobileApp from "./MobileApp";

describe("Brainbuilder mobile app", () => {
  afterEach(() => {
    delete process.env.EXPO_PUBLIC_API_URL;
    jest.restoreAllMocks();
  });

  it("keeps home focused on the next learning action", async () => {
    const app = await render(<MobileApp />);

    expect(app.getByText(/build your learning plan/i)).toBeTruthy();
    expect(app.getByText(/daily goal/i)).toBeTruthy();
    expect(app.getByText(/browse a course, follow the sequence/i)).toBeTruthy();
    expect(app.queryByText(/why binary search is o\(log n\)/i)).toBeNull();
    expect(app.queryByText(/sort it: bubble sort/i)).toBeNull();
  });

  it("takes a learner from course discovery to a guided lesson", async () => {
    const app = await render(<MobileApp />);

    await fireEvent.press(app.getByLabelText("Browse tab"));
    expect(app.getByText(/find your next skill/i)).toBeTruthy();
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
    expect(app.getByText(/lesson material/i)).toBeTruthy();
    expect(app.getAllByText("Big-O as Shape").length).toBeGreaterThan(0);
    expect(app.getByText("Next")).toBeTruthy();
  });

  it("steps through material and opens a focused deep dive", async () => {
    const app = await render(<MobileApp />);

    await fireEvent.press(app.getByLabelText("Browse tab"));
    await fireEvent.press(app.getByLabelText(/open algorithms & data structures course/i));
    await fireEvent.press(app.getByText("Binary Search Invariants"));

    expect(app.getByText(/step-by-step/i)).toBeTruthy();
    expect(app.getByText(/binary search is not about guessing the middle/i)).toBeTruthy();
    await fireEvent.press(app.getByText("Next"));
    expect(app.getByText(/binary search audio/i)).toBeTruthy();
    await fireEvent.press(app.getByText("Next"));
    expect(app.getByLabelText(/native binary search window/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText("Open deep dive"));
    expect(app.getByText("DEEP DIVE")).toBeTruthy();
    expect(app.getByText(/concept deep dive/i)).toBeTruthy();
    expect(app.queryByText(/learning loop/i)).toBeNull();
  });

  it("keeps progress separate from course material", async () => {
    const app = await render(<MobileApp />);

    await fireEvent.press(app.getByLabelText("Progress tab"));
    expect(app.getByText(/alex's streak/i)).toBeTruthy();
    expect(app.getByText(/algorithms & data structures/i)).toBeTruthy();
    expect(app.getByText(/0\/47 lessons complete/i)).toBeTruthy();
    expect(app.queryByText(/course outline/i)).toBeNull();
  });

  it("keeps Play focused on skill-training games", async () => {
    const app = await render(<MobileApp />);

    await fireEvent.press(app.getByLabelText("Play tab"));
    expect(app.getByText(/train the idea/i)).toBeTruthy();
    expect(app.getAllByText(/sort it: bubble sort/i).length).toBeGreaterThan(0);
    expect(app.getByText(/trace tree height/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText("Select bar 1"));
    await fireEvent.press(app.getByLabelText("Select bar 2"));
    expect(app.getByText(/swaps: 1/i)).toBeTruthy();
  });

  it("teaches DP dependency order and Dijkstra frontier choice through games", async () => {
    const app = await render(<MobileApp />);

    await fireEvent.press(app.getByLabelText("Play tab"));
    await fireEvent.press(app.getByLabelText(/memoize the grid/i));
    expect(app.getByText(/base cases seeded/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("DP cell F3"));
    expect(app.getByText(/follow the frontier left to right/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("DP cell F2"));
    expect(app.getByText(/F2 unlocked/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText(/settle the frontier/i));
    await fireEvent.press(app.getByLabelText("Settle node A"));
    expect(app.getByText(/smallest known distance/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Settle node B"));
    expect(app.getByText(/B settled/i)).toBeTruthy();
  });

  it("teaches greedy commitment, cluster merging, and dependency peeling through advanced games", async () => {
    const app = await render(<MobileApp />);

    await fireEvent.press(app.getByLabelText("Play tab"));
    await fireEvent.press(app.getByLabelText(/schedule the intervals/i));
    await fireEvent.press(app.getByLabelText("Commit interval A"));
    await fireEvent.press(app.getByLabelText("Commit interval B"));
    expect(app.getByText(/before the committed meeting ends/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Commit interval E"));
    expect(app.getByText(/commits to D first/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Commit interval D"));
    await fireEvent.press(app.getByLabelText("Commit interval E"));
    expect(app.getByText(/schedule locked/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText(/merge the clusters/i));
    await fireEvent.press(app.getByLabelText("Process edge A + B"));
    expect(app.getByText(/components drop to four/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Process edge C + D"));
    await fireEvent.press(app.getByLabelText("Process edge B + C"));
    await fireEvent.press(app.getByLabelText("Process edge A + D"));
    expect(app.getByText(/form a cycle/i)).toBeTruthy();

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

    await fireEvent.press(app.getByLabelText("Play tab"));
    await fireEvent.press(app.getByLabelText(/collapse the tree/i));
    await fireEvent.press(app.getByLabelText("Call fib(5)"));
    expect(app.getByText(/wait for its own children/i)).toBeTruthy();
    await fireEvent.press(app.getAllByLabelText("Call fib(1)")[0]!);
    expect(app.getByText(/the hard way/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Toggle the memo"));
    expect(app.getByText(/Memo on/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText(/name the state/i));
    expect(app.getByText(/bag of capacity W/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("(remaining capacity)"));
    expect(app.getAllByText(/Counterexample/i).length).toBeGreaterThan(0);
    await fireEvent.press(app.getByLabelText(/\(items considered so far, remaining capacity\)/i));
    expect(app.getByText(/both decisions/i)).toBeTruthy();

    await fireEvent.press(app.getByLabelText(/build the recurrence/i));
    await fireEvent.press(app.getByLabelText("Combine skip and take with max( ... )"));
    await fireEvent.press(app.getByLabelText("Skip term (ignore item i) dp[i-1][w]"));
    await fireEvent.press(app.getByLabelText("Take term reads dp[i-1][w - wt]"));
    await fireEvent.press(app.getByLabelText("Taking adds + val"));
    await fireEvent.press(app.getByLabelText("Run recurrence"));
    expect(app.getByText(/Every cell matches/i)).toBeTruthy();
  });

  it("hydrates learner data from the configured API", async () => {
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
    await waitFor(() => expect(app.getByText(/good morning, taylor/i)).toBeTruthy());
    expect(app.getByText(/synced to api/i)).toBeTruthy();
  });

  it("keeps course completion state visible in Progress", async () => {
    const app = await render(<MobileApp />);
    const course = buildAlgorithmsDataStructuresCourse();

    await fireEvent.press(app.getByLabelText("Browse tab"));
    await fireEvent.press(app.getByLabelText(/open algorithms & data structures course/i));
    await fireEvent.press(app.getByText("Start this course"));
    await fireEvent.press(app.getByText("Big-O as Shape"));

    const lesson = course.units[0]!.lessons[0]!;
    for (let index = 0; index < lesson.blocks.length - 1; index += 1) {
      if (lesson.blocks[index]?.kind === "quiz") {
        const block = lesson.blocks[index];
        if (block.kind === "quiz") {
          await fireEvent.press(app.getByText(block.options.find((option) => option.id === block.correctOptionId)!.label));
        }
      }
      await fireEvent.press(app.getByText("Next"));
    }
    await fireEvent.press(app.getByText("Complete lesson"));
    await fireEvent.press(app.getByLabelText("Back to course outline"));
    await fireEvent.press(app.getByLabelText("Progress tab"));

    expect(app.getByText(/1\/47 lessons complete/i)).toBeTruthy();
  });
});
