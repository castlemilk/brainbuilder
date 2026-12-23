import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { finishMachine, emptyWorkshop, machines } from "@brainbuilder/learning-model";
import * as FileSystem from "expo-file-system/legacy";
import Surface from "./Surface";
import type { SurfaceProps } from "./Surface";

jest.mock("expo-file-system/legacy", () => ({ documentDirectory: "file:///phone/", readDirectoryAsync: jest.fn(), readAsStringAsync: jest.fn(), writeAsStringAsync: jest.fn(async () => {}), moveAsync: jest.fn(async () => {}), deleteAsync: jest.fn(async () => {}) }));
jest.mock("expo-font", () => ({ useFonts: () => [true, null] }));
jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
const page = Surface as unknown as jest.Mock<null, [SurfaceProps]>;
const latest = () => page.mock.lastCall![0];

/** A phone that already has these files on it. */
async function open(files: Record<string, unknown> = {}) {
  jest.mocked(FileSystem.readDirectoryAsync).mockResolvedValue(Object.keys(files).map((key) => `${key}.json`));
  jest.mocked(FileSystem.readAsStringAsync).mockImplementation(async (uri) => JSON.stringify(files[decodeURIComponent(uri.split("/").pop()!).replace(/\.json$/, "")]));
  const Phone = require("./Shell").default as typeof import("./Shell").default;
  await render(<Phone />);
  await waitFor(() => screen.getByRole("tab", { name: "Bench" }));
}
const day = 864e5, today = { version: 1, first: Date.now() - 9 * day, started: Date.now(), last: Date.now(), away: 0 };

it("meets somebody new with one machine to build, and opens it over the whole screen", async () => {
  await open();
  await fireEvent.press(screen.getByRole("button", { name: "Build the first machine" }));
  expect(latest()).toMatchObject({ at: { url: `/build/${machines[0].id}` }, showing: true, canGoBack: true });
  expect(screen.queryByRole("tab", { name: "Bench" })).toBeNull();
  // The bench stays where it is until there's something to see.
  expect(screen.getByText("There’s an empty head on the bench")).toBeTruthy();
  await act(async () => { await latest().onDrawn(latest().at.id); });
  expect(screen.queryByText("There’s an empty head on the bench")).toBeNull();
  await act(async () => { await latest().onMove({ do: "back" }); });
  expect(screen.getByText("There’s an empty head on the bench")).toBeTruthy();
  expect(latest().showing).toBe(false);
});

it("keeps what a page did, on the phone and on the bench", async () => {
  await open();
  await fireEvent.press(screen.getByRole("tab", { name: "For you" }));
  await act(async () => {
    await latest().onDrawn(latest().at.id);
    await latest().onKeep("brainbuilder.visits.v1", JSON.stringify(today));
    await latest().onKeep("brainbuilder.workshop.v1", JSON.stringify(finishMachine(emptyWorkshop(), machines[0].id, { name: "Peachy", casing: "mint" })));
  });
  await fireEvent.press(screen.getByRole("tab", { name: "Bench" }));
  await waitFor(() => expect(screen.getAllByText("Peachy").length).toBeGreaterThan(0));
  await waitFor(() => expect(FileSystem.moveAsync).toHaveBeenCalledWith({ from: expect.stringContaining("brainbuilder.workshop.v1.json.pending"), to: expect.stringContaining("brainbuilder.workshop.v1.json") }));
});

it("moves between tabs, and a second press on one changes nothing", async () => {
  await open();
  for (const [name, url] of [["For you", "/feed"], ["Shelf", "/shelf"], ["Explore", "/explore"]] as const) {
    await fireEvent.press(screen.getByRole("tab", { name }));
    expect(latest().at.url).toBe(url);
    expect(screen.getByRole("tab", { name, selected: true })).toBeTruthy();
    const { id } = latest().at;
    await fireEvent.press(screen.getByRole("tab", { name }));
    expect(latest().at.id).toBe(id);
  }
});
