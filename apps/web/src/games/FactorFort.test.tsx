import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { FortGame } from "./fort/FortGame";

beforeEach(() => {
  vi.stubGlobal("WebGL2RenderingContext", undefined);
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "performance"] });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const button = (name: string | RegExp) => screen.getByRole("button", { name });
function play(...moves: (string | RegExp)[]) {
  for (const name of moves) fireEvent.click(button(name));
}
function advance(ms: number) {
  act(() => { vi.advanceTimersByTime(ms); });
}

it("lets players build, upgrade and sell towers on the tactical map without WebGL", () => {
  const onBack = vi.fn();
  render(<FortGame onBack={onBack} reduced />);
  expect(screen.queryByRole("navigation", { name: "Camera" })).toBeNull();
  play("Crystal 5", "Build tower 5 at site 2");
  expect(button("Tower 5, level 1, site 2")).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByLabelText("60 gold")).toBeVisible();
  play(/^Upgrade/);
  expect(button("Tower 5, level 2, site 2")).toBeVisible();
  expect(screen.getByLabelText("10 gold")).toBeVisible();
  play(/^Sell/);
  expect(screen.getByLabelText("120 gold")).toBeVisible();
  expect(button("Build tower 5 at site 2")).toBeVisible();
  play("Tower 2, level 1, site 1", /^Sell/);
  expect(button("Start wave")).toBeDisabled();
  play("Back to Games");
  expect(onBack).toHaveBeenCalledOnce();
});

it("pauses live targets, checks a spell's factor and recharges on steps or resumed time", () => {
  const { unmount } = render(<FortGame onBack={vi.fn()} reduced />);
  play("Start wave");
  advance(100);
  play("Pause");
  advance(30_000);
  play(/^Cast 3 on slime 4,/);
  expect(screen.getByRole("status")).toHaveTextContent("4 isn’t a multiple of 3");
  const charge = screen.getByRole("meter", { name: "Spell charge" });
  expect(charge).toHaveAttribute("aria-valuenow", "100");
  fireEvent.keyDown(window, { key: "2" });
  expect(button("Crystal 2")).toHaveAttribute("aria-pressed", "true");
  play(/^Cast 2 on slime 4,/);
  expect(screen.getByRole("status")).toHaveTextContent("2 × 2 = 4");
  expect(screen.queryByRole("button", { name: /on slime 4,/ })).toBeNull();
  expect(charge).toHaveAttribute("aria-valuenow", "0");
  play("Step half a second");
  expect(charge).toHaveAttribute("aria-valuenow", "40");
  play("Double speed", "Resume");
  advance(400);
  expect(charge).toHaveAttribute("aria-valuenow", "100");
  play("How to play");
  expect(screen.getByRole("heading", { name: "Defend the fort" })).toHaveFocus();
  advance(30_000);
  expect(screen.getByRole("dialog", { name: "How to play" })).toBeVisible();
  play("Got it");
  expect(button("Pause")).toBeVisible();
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it("retries the failed wave with the previous wave's gold, towers and remaining lives", () => {
  render(<FortGame onBack={vi.fn()} reduced />);
  play("Start wave");
  advance(30_000);
  expect(screen.getByText(/9, 15 broke through/)).toBeVisible();
  play("Next wave", "Start wave");
  advance(30_000);
  expect(screen.getByRole("heading", { name: "The fort fell" })).toBeVisible();
  play("Retry wave");
  expect(screen.getByText("Wave 2 / 5")).toBeVisible();
  expect(screen.getByLabelText("170 gold")).toBeVisible();
  expect(screen.getByLabelText("3 lives")).toBeVisible();
  expect(button("Tower 2, level 1, site 1")).toBeVisible();
  play("Build tower 3 at site 2", "Crystal 5", "Build tower 5 at site 5", "Start wave");
  advance(30_000);
  expect(screen.getByRole("heading", { name: "Wave 2 cleared" })).toBeVisible();
});

it("defends all five waves through the boss and starts a fresh game", () => {
  render(<FortGame onBack={vi.fn()} reduced />);
  const waves = [
    ["Build tower 3 at site 2"],
    ["Crystal 5", "Build tower 5 at site 5"],
    ["Crystal 7", "Build tower 7 at site 4", "Tower 3, level 1, site 2", /^Upgrade/],
    ["Tower 2, level 1, site 1", /^Upgrade/],
    ["Tower 5, level 1, site 5", /^Upgrade/, "Tower 7, level 1, site 4", /^Upgrade/],
  ];
  for (const [i, moves] of waves.entries()) {
    play(...moves, "Start wave");
    advance(30_000);
    if (i < waves.length - 1) {
      expect(screen.getByRole("heading", { name: `Wave ${i + 1} cleared` })).toBeVisible();
      play("Next wave");
    }
  }
  const result = screen.getByRole("dialog", { name: "Wave results" });
  expect(result).toHaveTextContent("Fort defended!");
  expect(result).toHaveTextContent("105 = 3 × 5 × 7");
  expect(result).toHaveTextContent("46 stopped · 5 lives left");
  play("Play again");
  expect(screen.getByText("Wave 1 / 5")).toBeVisible();
  expect(screen.getByLabelText("120 gold")).toBeVisible();
  expect(button("Build tower 3 at site 2")).toBeVisible();
});

it("checks custom slime numbers, plays a wave of sevens and returns to a campaign on another island", () => {
  render(<FortGame onBack={vi.fn()} reduced />);
  play("Islands and wave builder", "Foxglove Bay", "Wave builder");
  const numbers = screen.getByRole("textbox", { name: /Slime numbers/ });
  fireEvent.change(numbers, { target: { value: "11" } });
  expect(numbers).toBeInvalid();
  expect(numbers).toHaveAccessibleDescription(/No tower can hit 11/);
  expect(button("Use wave")).toBeDisabled();

  fireEvent.change(numbers, { target: { value: "21,35,49" } });
  expect(numbers).toBeValid();
  expect(button("Use wave")).toBeEnabled();
  play("Use wave", "Crystal 7");
  expect(button("Islands and wave builder")).toHaveTextContent("Foxglove Bay");
  expect(screen.getByText("Wave 1 / 1")).toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent("Tower 7 hits 21, 35, 49");
  play("Build tower 7 at site 4", /^Upgrade/, "Start wave");
  advance(30_000);
  const result = screen.getByRole("dialog", { name: "Wave results" });
  expect(result).toHaveTextContent("3 stopped · 5 lives left");
  expect(result).toHaveTextContent("7 × 7");

  play("Edit wave");
  expect(screen.getByRole("heading", { name: "Choose an island" })).toHaveFocus();
  expect(screen.getByRole("textbox", { name: /Slime numbers/ })).toHaveValue("21, 35, 49");
  expect(button("Foxglove Bay")).toHaveAttribute("aria-pressed", "true");
  play("Tern Narrows", "Campaign", "Play island");
  expect(button("Islands and wave builder")).toHaveTextContent("Tern Narrows");
  expect(screen.getByText("Wave 1 / 5")).toBeVisible();
  expect(screen.getByLabelText("120 gold")).toBeVisible();
  expect(screen.getByLabelText("Slime 4")).toBeVisible();
  expect(button("Start wave")).toBeEnabled();
});

it("freezes a running wave while editing and resumes the same battle on cancel", () => {
  render(<FortGame onBack={vi.fn()} reduced />);
  play("Build tower 3 at site 2", "Start wave");
  advance(100);
  const target = button(/^Cast 3 on slime 4,/);
  play("Islands and wave builder", "Foxglove Bay", "Wave builder");
  expect(screen.getByText("Starting here replaces the current run.")).toBeVisible();
  const numbers = screen.getByRole("textbox", { name: /Slime numbers/ });
  fireEvent.keyDown(numbers, { key: "7" });
  fireEvent.keyDown(numbers, { key: " ", code: "Space" });
  advance(30_000);
  play("Cancel");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(button("Islands and wave builder")).toHaveTextContent("Tidemark Isle");
  expect(button(/^Cast 3 on slime 4,/)).toBe(target);
  expect(button("Tower 3, level 1, site 2")).toBeVisible();
  expect(button("Pause")).toBeVisible();
  advance(30_000);
  expect(screen.getByRole("dialog", { name: "Wave results" })).toHaveTextContent("6 stopped · 5 lives left");
});

it("lets a player test a crystal for free before a wave without charging a spell", () => {
  render(<FortGame onBack={vi.fn()} reduced />);
  play("Test crystal 3 on 4");
  expect(screen.getByRole("status")).toHaveTextContent("4 ÷ 3 leaves 1 over");
  play("Crystal 2", "Test crystal 2 on 4");
  expect(screen.getByRole("status")).toHaveTextContent("2 × 2 = 4");
  expect(screen.getByLabelText("120 gold")).toBeVisible();
  const queue = screen.getByRole("list", { name: "Slimes in this wave" });
  queue.scrollLeft = 84;
  play("Start wave");
  expect(queue.scrollLeft).toBe(0);
  expect(screen.getByLabelText("Slime 4")).toHaveAttribute("aria-current", "step");
  expect(screen.queryByRole("button", { name: /Test crystal/ })).toBeNull();
  expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
  advance(100);
  expect(screen.getByLabelText("Slime 9")).toHaveAttribute("aria-current", "step");
});
