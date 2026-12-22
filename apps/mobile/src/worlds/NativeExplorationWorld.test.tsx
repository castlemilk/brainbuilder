import { act, fireEvent, render } from "@testing-library/react-native";
import { Dimensions } from "react-native";
import {
  NativeExplorationWorld,
  NativeWorldsGallery,
} from "./NativeExplorationWorld";

describe("native exploration worlds", () => {

  it("retains the selected station and route when text size changes", async () => {
    const previous = Dimensions.get("window");
    const app = await render(<NativeExplorationWorld worldId="network" />);
    await fireEvent.press(app.getByLabelText("Map node Wetland"));
    await fireEvent.press(app.getByLabelText("Travel to Wetland · 4"));
    try {
      await act(() => Dimensions.set({ window: { ...previous, fontScale: 1.8 } }));
      expect(app.getByLabelText("Map node Wetland").props.accessibilityState.selected).toBe(true);
      expect(app.getByText(/Current route cost: 4/)).toBeTruthy();
    } finally {
      await act(() => Dimensions.set({ window: previous }));
      await app.unmount();
    }
  });
  it("offers accessible world cards and runs the watershed missions", async () => {
    const select = jest.fn();
    const gallery = await render(<NativeWorldsGallery onSelect={select} />);
    await fireEvent.press(gallery.getByLabelText("Explore A watershed in motion"));
    expect(select).toHaveBeenCalledWith("watershed");

    const allWorlds = jest.fn();
    const app = await render(
      <NativeExplorationWorld worldId="watershed" onBack={allWorlds} />,
    );
    for (const label of [
      "Evaporate surface water",
      "Condense vapor into droplets",
      "Let precipitation fall",
      "Send water over the land as runoff",
      "Next mission",
      "Let precipitation fall",
      "Infiltrate water into the soil",
      "Store water in groundwater",
    ])
      await fireEvent.press(app.getByLabelText(label));
    expect(app.getByText("World complete")).toBeTruthy();
    await fireEvent.press(app.getByLabelText("All worlds"));
    expect(allWorlds).toHaveBeenCalledTimes(1);
  });

  it("shows weighted edges and lets a learner recover from a suboptimal route", async () => {
    const app = await render(<NativeExplorationWorld worldId="network" />);
    await fireEvent.press(app.getByLabelText("Travel to Market · 2"));
    await fireEvent.press(app.getByLabelText("Travel to Observatory · 8"));
    expect(app.getByText(/least-cost open route is 7/)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Undo last bridge"));
    expect(app.getByText(/Current route cost: 2/)).toBeTruthy();
    expect(app.getByText(/Wetland ↔ Ridge · 1/)).toBeTruthy();
  });

  it("inspects freely and offers exactly one action for a reachable destination", async () => {
    const app = await render(<NativeExplorationWorld worldId="network" />);
    await fireEvent.press(app.getByLabelText("Map node Observatory"));
    expect(app.getByText("No open bridge connects your current station to this destination.")).toBeTruthy();
    expect(app.getByText(/Current route cost: 0/)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Map node Wetland"));
    expect(app.getAllByLabelText("Travel to Wetland · 4")).toHaveLength(1);
    await fireEvent.press(app.getByLabelText("Travel to Wetland · 4"));
    expect(app.getByText(/Current route cost: 4/)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("About this world"));
    expect(app.getByLabelText("About this world").props.accessibilityState.expanded).toBe(true);
    expect(app.getByText(/Current route cost: 4/)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("About this world"));
    await fireEvent.press(app.getByText("Show station guide"));
    expect(app.getByLabelText("Select Ridge")).toBeTruthy();
  });
});
