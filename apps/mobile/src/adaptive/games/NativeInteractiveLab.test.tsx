import { act, fireEvent, render } from "@testing-library/react-native";
import { Dimensions } from "react-native";
import { NativeInteractiveLab } from "./NativeInteractiveLab";
describe("native hands-on labs", () => {

  it("retains the narrowed search window when text size changes", async () => {
    const previous = Dimensions.get("window");
    const next = jest.fn();
    const app = await render(<NativeInteractiveLab id="search" onNext={next} />);
    await fireEvent.press(app.getByLabelText("Inspect 21"));
    await fireEvent.press(app.getByLabelText("Keep larger values"));
    try {
      await act(() => Dimensions.set({ window: { ...previous, fontScale: 1.8 } }));
      expect(app.getByText(/3 candidates remain/)).toBeTruthy();
      expect(app.getByLabelText("Inspect 21").props.accessibilityState.disabled).toBe(true);
      expect(next).not.toHaveBeenCalled();
    } finally {
      await act(() => Dimensions.set({ window: previous }));
      await app.unmount();
    }
  });
  it("solves search with touch controls and records completion once", async () => {
    const next = jest.fn();
    const app = await render(
      <NativeInteractiveLab id="search" onNext={next} />,
    );
    for (const round of [
      [21, "right", 55, "left", 34, "found"],
      [21, "right", 55, "right", 89, "found"],
      [21, "left", 8, "found"],
    ]) {
      for (const step of round)
        await fireEvent.press(
          app.getByLabelText(
            typeof step === "number"
              ? `Inspect ${step}`
              : step === "right"
                ? "Keep larger values"
                : step === "left"
                  ? "Keep smaller values"
                  : "Found the target",
          ),
        );
      const advance = app.queryByLabelText("Next challenge");
      if (advance) await fireEvent.press(advance);
    }
    await fireEvent.press(app.getByLabelText("Continue"));
    await fireEvent.press(app.getByLabelText("Continue"));
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(true);
  });
  it("keeps hints in the score after restarting the water journey", async () => {
    const next = jest.fn();
    const app = await render(<NativeInteractiveLab id="water" onNext={next} />);
    for (const label of [
      "Show a hint",
      "Restart this challenge",
      "Warm the pond",
      "Cool the vapor",
      "Let rain fall",
      "Collect runoff",
      "Continue",
    ])
      await fireEvent.press(app.getByLabelText(label));
    expect(next).toHaveBeenCalledWith(false);
  });
  it("constructs all target stacks using the same shared rules", async () => {
    const next = jest.fn();
    const app = await render(<NativeInteractiveLab id="stack" onNext={next} />);
    for (const label of [
      "Pop top tile",
      "Check my stack",
      "Next challenge",
      "Push Leaf",
      "Push Ocean",
      "Check my stack",
      "Next challenge",
      "Pop top tile",
      "Pop top tile",
      "Push Leaf",
      "Check my stack",
      "Continue",
    ])
      await fireEvent.press(app.getByLabelText(label));
    expect(next).toHaveBeenCalledWith(true);
  });
});
