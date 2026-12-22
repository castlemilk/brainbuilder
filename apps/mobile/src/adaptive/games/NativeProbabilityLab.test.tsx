// @ts-nocheck
import { act, fireEvent, render } from "@testing-library/react-native";
import { Dimensions } from "react-native";
import { NativeProbabilityLab } from "./NativeProbabilityLab";

/** @param {{ getByLabelText: (label: string) => any }} app @param {string} label @param {number} count */
async function pressMany(app, label, count) {
  for (let i = 0; i < count; i++) await fireEvent.press(app.getByLabelText(label));
}

describe("native Build the odds lab", () => {

  it("retains a checked bag when text size changes", async () => {
    const previous = Dimensions.get("window");
    const next = jest.fn();
    const app = await render(<NativeProbabilityLab onNext={next} />);
    await fireEvent.press(app.getByLabelText("Add teal counter"));
    await fireEvent.press(app.getByLabelText("Add coral counter"));
    await fireEvent.press(app.getByLabelText("Check this bag"));
    try {
      await act(() => Dimensions.set({ window: { ...previous, fontScale: 1.8 } }));
      expect(app.getByLabelText("Teal counters: 1")).toBeTruthy();
      expect(app.getByLabelText("Coral counters: 1")).toBeTruthy();
      expect(app.getByLabelText("Next challenge").props.accessibilityState.disabled).toBe(false);
      expect(next).not.toHaveBeenCalled();
    } finally {
      await act(() => Dimensions.set({ window: previous }));
      await app.unmount();
    }
  });
  it("uses the same counter reducer and completes with a single callback", async () => {
    const next = jest.fn();
    const app = await render(<NativeProbabilityLab onNext={next} />);
    await pressMany(app, "Add teal counter", 2);
    await pressMany(app, "Add coral counter", 2);
    await fireEvent.press(app.getByLabelText("Check this bag"));
    await fireEvent.press(app.getByLabelText("Next challenge"));
    await pressMany(app, "Add teal counter", 6);
    await pressMany(app, "Add coral counter", 2);
    await fireEvent.press(app.getByLabelText("Check this bag"));
    await fireEvent.press(app.getByLabelText("Next challenge"));
    await fireEvent.press(app.getByLabelText("2/3 · two thirds"));
    await fireEvent.press(app.getByLabelText("Check prediction"));
    await fireEvent.press(app.getByLabelText("Continue"));
    await fireEvent.press(app.getByLabelText("Continue"));
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(true);
  });

  it("rejects an empty bag and keeps reveal and mistake evidence after reset", async () => {
    const next = jest.fn();
    const app = await render(<NativeProbabilityLab onNext={next} />);
    await fireEvent.press(app.getByLabelText("Check this bag"));
    await fireEvent.press(app.getByLabelText("Show a hint"));
    await fireEvent.press(app.getByLabelText("Reveal solution"));
    expect(app.getByText(/Solution:.*equal counts/i)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Add teal counter"));
    await fireEvent.press(app.getByLabelText("Restart this challenge"));
    expect(app.getByText("Guided practice")).toBeTruthy();
    expect(app.queryByText(/Solution:.*equal counts/i)).toBeNull();
    expect(next).not.toHaveBeenCalled();
  });

  it("keeps a wrong third-round selection recoverable", async () => {
    const next = jest.fn();
    const app = await render(<NativeProbabilityLab onNext={next} />);
    await pressMany(app, "Add teal counter", 1);
    await pressMany(app, "Add coral counter", 1);
    await fireEvent.press(app.getByLabelText("Check this bag"));
    await fireEvent.press(app.getByLabelText("Next challenge"));
    await pressMany(app, "Add teal counter", 3);
    await pressMany(app, "Add coral counter", 1);
    await fireEvent.press(app.getByLabelText("Check this bag"));
    await fireEvent.press(app.getByLabelText("Next challenge"));
    await fireEvent.press(app.getByLabelText("1/2 · one half"));
    await fireEvent.press(app.getByLabelText("Check prediction"));
    expect(app.getAllByText(/2\/3/).length).toBeGreaterThan(0);
    expect(next).not.toHaveBeenCalled();
  });
});
