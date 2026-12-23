import type { QuickGameId } from "@brainbuilder/learning-model";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import App from "../App";

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

async function openGame(game: QuickGameId) {
  window.history.replaceState({}, "", `/play?game=${game}`);
  const user = userEvent.setup();
  render(<App />);
  await act(() => vi.dynamicImportSettled());
  const back = await screen.findByRole("link", { name: "Back to Games" });
  expect(back).toHaveAttribute("href", "/play");
  async function play(...moves: (string | RegExp)[]) {
    for (const name of moves) await user.click(screen.getByRole("button", { name }));
  }
  return { user, play, back };
}

it("lets a designer test, correct and extend Kite’s identity without WebGL", async () => {
  vi.stubGlobal("WebGL2RenderingContext", undefined);
  const { user, play, back } = await openGame("shelf");
  expect(screen.queryByRole("button", { name: "Turn cans" })).toBeNull();
  await play(/violet/i, "Test design");
  expect(screen.getByRole("img", { name: /Kite, yours, violet/i })).toBeVisible();
  expect(screen.getByText(/Pico is also violet/i)).toBeVisible();
  expect(screen.queryByRole("button", { name: "Next round" })).toBeNull();
  await play("Hint");
  expect(screen.getByText(/Which two colours are left/i)).toBeVisible();
  await play(/teal/i, "Test design", "Next round", /peak/i, "Test design", "Next round");
  await play(/peak/i, /stripe/i, "Test design");
  expect(screen.queryByRole("img", { name: /Kite/i })).toBeNull();
  await play(/^Can 1/);
  expect(screen.getByText(/new flavour had stripes/i)).toBeVisible();
  await play(/^Can 3/);
  expect(screen.getByRole("img", { name: /Kite, yours, teal, peak, stripe/i })).toBeVisible();
  expect(screen.getByText(/peak ties the two flavours/i)).toBeVisible();
  await play("Play again");
  expect(screen.getByRole("button", { name: /orange/i })).toHaveAttribute("aria-pressed", "true");
  await user.click(back);
  expect(window.location.search).toBe("");
  expect(screen.getByRole("link", { name: /shelf appeal/i })).toHaveAttribute("href", "/play?game=shelf");
});

it("keeps keyboard focus in the search range and requires proof of a missing order", async () => {
  const { user, play } = await openGame("parcels");
  const slot = (n: number) => `Open parcel ${n}`;
  screen.getByRole("button", { name: slot(3) }).focus();
  await user.keyboard("{Enter}");
  expect(screen.getByRole("button", { name: "Parcel 1, ruled out" })).toBeDisabled();
  expect(screen.getByRole("button", { name: slot(4) })).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(screen.getByRole("button", { name: "Next round" })).toHaveFocus();
  await user.keyboard("{Enter}");
  await play(slot(4), slot(2), slot(3), "Next round", "Order is missing");
  expect(screen.getByText(/could still hold order 76/i)).toBeVisible();
  await play(slot(5), slot(7), slot(8), "Order is missing");
  expect(screen.getByText(/order 76 is missing/i)).toBeVisible();
  await play("Play again");
  expect(screen.getByText(/find order 29/i)).toBeVisible();
});

it("rejects a cycle without charging for it, then accepts either cheapest link on a tie", async () => {
  const { play } = await openGame("islands");
  const bridge = ([a, b]: string) => new RegExp(`^Build bridge from ${a} to ${b},`);
  await play(bridge("AC"), "Reset");
  expect(screen.getByText("Total cost 0")).toBeVisible();
  await play(bridge("AC"), bridge("BD"), bridge("AB"), "Next round");
  await play(bridge("AD"), bridge("BD"), bridge("AB"));
  expect(screen.getByText(/form a loop/i)).toBeVisible();
  expect(screen.getByText("Total cost 3")).toBeVisible();
  await play(bridge("CE"), bridge("BE"), "Next round");
  await play(bridge("BC"), bridge("AD"), bridge("CE"), bridge("BD"), bridge("EF"));
  expect(screen.getByText(/all 6 islands connected for 13/i)).toBeVisible();
  await play("Play again");
  expect(screen.getByText("Total cost 0")).toBeVisible();
});
