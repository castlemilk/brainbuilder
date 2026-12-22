import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { BackHandler, Dimensions, Platform } from "react-native";
import { NativeFort } from "./NativeFort";
import { NativeQuickGame } from "./NativeQuickGame";

async function press(...labels: (string | RegExp)[]) {
  for (const label of labels) await fireEvent.press(screen.getByLabelText(label));
}

it("handles Android back only for the lifetime of the fort", async () => {
  const remove = jest.fn();
  const onBack = jest.fn();
  const listener = jest.spyOn(BackHandler, "addEventListener").mockReturnValue({ remove });
  const platform = jest.replaceProperty(Platform, "OS", "android");
  try {
    const game = await render(<NativeFort onBack={onBack} />);
    const [event, handleBack] = listener.mock.calls[0];
    expect(event).toBe("hardwareBackPress");
    expect(handleBack({ type: event, timeStamp: 1 })).toBe(true);
    expect(onBack).toHaveBeenCalledTimes(1);
    await game.unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  } finally {
    platform.restore();
    listener.mockRestore();
  }
});

it("tests the actual design, shows a clash, and carries the symbol into a new flavour", async () => {
  const top = jest.fn();
  await render(<NativeQuickGame game="shelf" onBack={jest.fn()} onTop={top} />);
  await press("Test design");
  expect(screen.getByText(/Vale is also orange/)).toBeTruthy();
  await press("Teal");
  expect(screen.getByLabelText("Kite, yours, teal, sun, stripe")).toBeTruthy();
  await press("Test design", "Next round", "Peak");
  expect(screen.getByLabelText("Kite, yours, grey, peak, plain")).toBeTruthy();
  await press("Test design", "Next round", "Peak", "Stripe", "Test design");
  expect(screen.getAllByRole("button", { name: /^Can [123], / })).toHaveLength(3);
  expect(screen.queryByText(/^(Kite|Pico|Vale|Yours)$/)).toBeNull();
  expect(screen.queryByLabelText(/^(Kite|Pico|Vale),|yours/i)).toBeNull();
  expect(screen.queryByLabelText("Test design")).toBeNull();
  expect(screen.queryByLabelText("Peak")).toBeNull();
  await press(/^Can 1, /);
  expect(screen.queryByLabelText("Play again")).toBeNull();
  await press("Can 3, teal, peak, stripe", "Play again");
  expect(screen.getByText("Round 1 of 3")).toBeTruthy();
  expect(top).toHaveBeenCalledTimes(3);
});

it("keeps a berry label, leaf and checks through a large-text shelf test", async () => {
  const previous = Dimensions.get("window");
  await render(<NativeQuickGame game="shelf" onBack={jest.fn()} onTop={jest.fn()} />);
  await press("Berry");
  try {
    await act(() => Dimensions.set({ window: { ...previous, width: 320, fontScale: 1.8 } }));
    expect(screen.getByLabelText("Berry").props.accessibilityState.selected).toBe(true);
    await press("Test design", "Next round", "Leaf", "Test design", "Next round");
    await press("Peak", "Checks", "Test design");
    expect(screen.getByText(/original Kite used a leaf/)).toBeTruthy();
    await press("Leaf");
    expect(screen.getByLabelText("Kite, yours, berry, leaf, checks")).toBeTruthy();
    await press("Test design", "Can 3, berry, leaf, checks");
    expect(screen.getByLabelText("Play again")).toBeTruthy();
  } finally {
    await act(() => Dimensions.set({ window: previous }));
  }
});

it("narrows a sorted delivery and requires evidence before accepting a missing order", async () => {
  await render(<NativeQuickGame game="parcels" onBack={jest.fn()} onTop={jest.fn()} />);
  await press("Open parcel 3");
  expect(screen.getByLabelText("Parcel 2, ruled out").props.accessibilityState.disabled).toBe(true);
  await press("Open parcel 4", "Next round", "Open parcel 4", "Open parcel 2", "Open parcel 3", "Next round");
  await press("Order is missing");
  expect(screen.queryByLabelText("Play again")).toBeNull();
  await press("Open parcel 5", "Open parcel 7", "Open parcel 8", "Order is missing", "Play again");
  expect(screen.getByText("Find order 29")).toBeTruthy();
});

it("keeps built bridges and cost as Dynamic Type switches the map to named routes", async () => {
  const previous = Dimensions.get("window");
  await render(<NativeQuickGame game="islands" onBack={jest.fn()} onTop={jest.fn()} />);
  await press("Hint", "Reset", /Build bridge from A to C/);
  try {
    await act(() => Dimensions.set({ window: { ...previous, width: 320, fontScale: 1.8 } }));
    expect(screen.getByLabelText(/Built bridge from A to C/).props.accessibilityState.disabled).toBe(true);
    expect(screen.getByText("Total cost 1")).toBeTruthy();
    await press(/Build bridge from B to D/, /Build bridge from A to B/, "Next round");
    await press(/Build bridge from A to D/, /Build bridge from B to D/, /Build bridge from A to B/);
    expect(screen.getByText(/form a loop/)).toBeTruthy();
    await press(/Build bridge from C to E/, /Build bridge from B to E/, "Next round");
    await press(/Build bridge from B to C/, /Build bridge from A to D/, /Build bridge from C to E/,
      /Build bridge from B to D/, /Build bridge from E to F/);
    expect(screen.getByLabelText("Play again")).toBeTruthy();
  } finally {
    await act(() => Dimensions.set({ window: previous }));
  }
});
