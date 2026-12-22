import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { machines, optionOrder, type AnyMachine, type Control } from "@brainbuilder/learning-model";
import { BuildPage } from "./BuildPage";
import { stateAt, type AnyBeat } from "./lesson";
import { getWorkshop } from "./store";
import { getProgress } from "../adaptive/store";

type Move = { control: Control<unknown>; option?: string; value?: number };
const moves = (controls: Control<unknown>[], only?: readonly string[]): (Move & { action: unknown })[] => controls.filter((control) => !only || only.includes(control.id)).flatMap((control): (Move & { action: unknown })[] => {
  if (control.kind === "button") return control.disabled ? [] : [{ control, action: control.action }];
  if (control.kind === "pick") return control.options.filter((option) => !option.chosen).map((option) => ({ control, option: option.label, action: option.action }));
  return Array.from({ length: Math.round((control.max - control.min) / control.step) + 1 }, (_, i) => control.min + i * control.step).map((value) => ({ control, value, action: control.set(value) }));
});
function solve(machine: AnyMachine, start: unknown, beat: Extract<AnyBeat, { kind: "play" }>) {
  const seen = new Set([JSON.stringify(start)]);
  let edge: { state: unknown; path: Move[] }[] = [{ state: start, path: [] }];
  while (edge.length) {
    const next: typeof edge = [];
    for (const { state, path } of edge) for (const move of moves(machine.controls(state), beat.controls)) {
      const after = machine.act(state, move.action);
      const step = { state: after, path: [...path, move] };
      if (beat.goal(after)) return step;
      const key = JSON.stringify(after);
      if (!seen.has(key)) { seen.add(key); next.push(step); }
    }
    edge = next;
  }
  throw new Error("No way through");
}

// No WebGL here, which is the point: every machine has to work from its plain controls alone.
beforeEach(() => { localStorage.clear(); vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null); });

describe("building a machine without 3D", () => {
  it.each(machines.map((machine) => [machine.title, machine] as const))("%s can be built with the plain controls, start to shelf", async (_, machine) => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<BuildPage machineId={machine.id} onNavigate={onNavigate} />);
    let state = machine.create();
    for (const beat of machine.beats as readonly AnyBeat[]) {
      if (beat.setup) state = beat.setup(state);
      expect(await screen.findByRole("heading", { level: 1, name: beat.title })).toBeInTheDocument();
      if (beat.kind === "watch") { await user.click(screen.getByRole("button", { name: beat.label })); for (const action of beat.run) state = machine.act(state, action); await screen.findByText(beat.after); }
      if (beat.kind === "play") {
        const { state: after, path } = solve(machine, state, beat);
        for (const move of path) {
          if (move.control.kind === "dial") fireEvent.change(screen.getByRole("slider", { name: move.control.label }), { target: { value: String(move.value) } });
          else {
            const name = move.control.kind === "pick" ? move.option! : /^\d+$/.test(move.control.label) ? `Look under column ${move.control.label}` : move.control.label;
            await waitFor(() => expect(screen.getByRole("button", { name })).toBeEnabled());
            await user.click(screen.getByRole("button", { name }));
          }
        }
        state = after;
        await screen.findByText(beat.done);
      }
      if (beat.kind === "predict" || beat.kind === "elsewhere") {
        const group = screen.getByRole("group", { name: beat.question.ask });
        await user.click(within(group).getByRole("button", { name: beat.question.options[beat.question.answer(state)] }));
        await screen.findByText(beat.question.right);
        expect(within(group).getByText("Right answer")).toBeInTheDocument();
        if (beat.kind === "predict") for (const action of beat.run) state = machine.act(state, action);
      }
      if (beat.kind === "open") for (const [i, level] of beat.levels.entries()) { await user.click(screen.getByRole("button", { name: i ? "Go deeper" : "Take the lid off" })); expect(screen.getByRole("heading", { name: level.title })).toBeInTheDocument(); }
      await user.click(await screen.findByRole("button", { name: /^(Next|Finish it)$/ }));
    }
    await user.type(screen.getByLabelText("Name for this machine"), "Mine");
    await user.click(screen.getByRole("radio", { name: "Mint" }));
    await user.click(screen.getByRole("button", { name: "Put it on the shelf" }));
    expect(await screen.findByRole("heading", { level: 1, name: machine.ability })).toHaveFocus();
    expect(getWorkshop().machines[machine.id]).toMatchObject({ name: "Mine", casing: "mint", beat: machine.beats.length });
    expect(getWorkshop().machines[machine.id]!.builtAt).toBeGreaterThan(0);
    expect(getProgress().studyDates).toHaveLength(1);
    await user.click(screen.getByRole("link", { name: "Back to the bench" }));
    expect(onNavigate).toHaveBeenCalledWith("/");
  }, 30_000);
});

describe("a lesson", () => {
  it("picks up where it stopped", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<BuildPage machineId="peach-sorter" onNavigate={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Run five peaches" }));
    await user.click(await screen.findByRole("button", { name: "Next" }));
    unmount();
    render(<BuildPage machineId="peach-sorter" onNavigate={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 1, name: "Make it notice softness too" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back a step" }));
    expect(screen.getByRole("heading", { level: 1, name: "It’s choosing by colour" })).toBeInTheDocument();
  });
  it("explains a wrong answer and still moves on", async () => {
    const user = userEvent.setup();
    localStorage.setItem("brainbuilder.workshop.v1", JSON.stringify({ version: 1, mind: "", machines: { "undo-tube": { startedAt: 1, beat: 2, casing: "mint", retunes: 0 } } }));
    render(<BuildPage machineId="undo-tube" onNavigate={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Yes, with the right moves" }));
    expect(await screen.findByText(/B is sitting on A/)).toBeInTheDocument();
    expect(screen.getByText("Not this one")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Next" })).toBeInTheDocument();
  });
  it("says so when there's no such machine", () => {
    render(<BuildPage machineId="toaster" onNavigate={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
  it("never puts answers in an order that gives them away", () => {
    const places = machines.flatMap((machine) => (machine.beats as readonly AnyBeat[]).flatMap((beat, i) => (beat.kind === "predict" || beat.kind === "elsewhere" ? [optionOrder(beat.question.options, beat.question.ask).indexOf(beat.question.answer(stateAt(machine, i)))] : [])));
    for (const place of [0, 1, 2]) expect(places.filter((one) => one === place).length).toBeGreaterThan(3);
  });
});
