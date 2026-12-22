import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { partIds, parts } from "@brainbuilder/design-system";
import { DesignBook } from "../book/DesignBook";
import { BenchCard, CasingPicker, Dial, Lamp, ShelfTile, StepTube } from "./Machines";

beforeEach(() => {
  Object.defineProperty(window, "matchMedia", { configurable: true, value: vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })) });
});

it("gives a dial a real slider with a name and a spoken value", () => {
  function Example() { const [value, setValue] = useState(4); return <Dial label="Softness counts" value={value} onChange={setValue} format={(n) => `${n} times`} />; }
  render(<Example />);
  const slider = screen.getByRole("slider", { name: "Softness counts" });
  expect(slider).toHaveAttribute("aria-valuetext", "4 times");
  fireEvent.change(slider, { target: { value: "9" } });
  expect(slider).toHaveAttribute("aria-valuetext", "9 times");
  expect(screen.getByRole("status")).toHaveTextContent("9 times");
});

it("says each machine state in words as well as colour", () => {
  render(<><Lamp state="boxed" /><Lamp state="building" /><Lamp state="running" /><Lamp state="drifting" /></>);
  for (const label of ["In its box", "On the bench", "Running", "Drifting"]) expect(screen.getByText(label)).toBeVisible();
});

it("reports a position in the lesson, not a score", () => {
  render(<StepTube steps={7} current={2} />);
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "Step 3 of 7");
});

it("lets the learner pick a casing from the keyboard", async () => {
  const onChange = vi.fn();
  render(<CasingPicker value="chalk" onChange={onChange} />);
  const group = screen.getByRole("group", { name: "Casing colour" });
  await userEvent.click(within(group).getByRole("radio", { name: "Mint" }));
  expect(onChange).toHaveBeenCalledWith("mint");
});

it("keeps shelf machines as real links and leaves modified clicks to the browser", () => {
  const go = vi.fn();
  render(<ShelfTile part="stack" title="Undo tube" state="drifting" href="/shelf/stack" onNavigate={go} />);
  const link = screen.getByRole("link", { name: /Undo tube/ });
  fireEvent.click(link);
  expect(go).toHaveBeenCalledWith("/shelf/stack");
  link.addEventListener("click", (event) => event.preventDefault());
  fireEvent.click(link, { metaKey: true });
  expect(go).toHaveBeenCalledTimes(1);
});

it("puts one action on the bench card", async () => {
  const onAction = vi.fn();
  render(<BenchCard part="scale" title="Teach it to choose" action={{ label: "Carry on", onAction }}>One dial fixes it.</BenchCard>);
  await userEvent.click(screen.getByRole("button", { name: "Carry on" }));
  expect(onAction).toHaveBeenCalledTimes(1);
});

it("shows every part, and falls back to pictures when 3D can't start", async () => {
  render(<DesignBook />);
  expect(await screen.findByText(/3D isn’t available/, undefined, { timeout: 15_000 })).toBeVisible();
  const picker = screen.getByRole("group", { name: "Pick a part" });
  for (const id of partIds) expect(within(picker).getByRole("button", { name: parts[id].name })).toBeEnabled();
  await userEvent.click(within(picker).getByRole("button", { name: "Drawers" }));
  expect(screen.getByRole("heading", { level: 2, name: "Drawers" })).toBeVisible();
  expect(screen.getByRole("img", { name: parts.drawers.alt })).toBeVisible();
});
