import { figureIn, insideTheEarth, type Block } from "@brainbuilder/courseware/kit";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BlockView } from "./Blocks";
import { CourseProvider, termMap } from "./context";
import { FigureView } from "./Figures";

const blocks = insideTheEarth.lessons.flatMap((lesson) => lesson.sections.flatMap((section) => [...section.blocks]));
const block = <K extends Block["kind"]>(kind: K, id: string) => blocks.find((one) => one.kind === kind && "id" in one && one.id === id) as Extract<Block, { kind: K }>;
const show = (one: Block) => render(<CourseProvider value={{ terms: termMap(insideTheEarth.terms) }}><BlockView block={one} /></CourseProvider>);

describe("drawings of the Earth", () => {
  it("draws every step of every one, with something said for people who can't see it", () => {
    for (const one of blocks) { const figure = figureIn(one); if (!figure || !["earth", "waves", "ground"].includes(figure.kind)) continue;
      figure.frames.forEach((_, frame) => { const { container, unmount } = render(<FigureView figure={figure} frame={frame} />); expect(container.innerHTML).not.toMatch(/NaN|undefined|Infinity/); expect(container.querySelector(".sr-only")!.textContent!.length).toBeGreaterThan(figure.label.length + 5); unmount(); }); }
  });
  it("shows a flat slice with names on it where there's no 3D, and says what's lit", () => {
    show(block("walk", "layers"));
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    for (const name of ["Crust", "Mantle", "Outer core", "Inner core"]) expect(screen.getByText(name)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(screen.getByText(/The crust is lit/)).toBeInTheDocument();
  });
  it("takes the lift down until it's somewhere liquid", () => {
    show(block("model", "ride"));
    const dial = screen.getByRole("slider", { name: "How far down" });
    fireEvent.change(dial, { target: { value: "2000" } });
    expect(screen.getByText(/2,000 km down, in the mantle: hot/)).toBeInTheDocument(); expect(screen.queryByText("Got it.")).toBeNull();
    fireEvent.change(dial, { target: { value: "3500" } });
    expect(screen.getByText(/3,500 km down, in the outer core: liquid/)).toBeInTheDocument(); expect(screen.getByText("Got it.")).toBeInTheDocument();
  });
  it("finds the core from its shadow", () => {
    show(block("model", "find-core"));
    const dial = screen.getByRole("slider", { name: "Size of the core" });
    expect(screen.getByText(/Real ones go quiet sooner/)).toBeInTheDocument();
    fireEvent.change(dial, { target: { value: "4500" } }); expect(screen.getByText(/Real ones carry on further/)).toBeInTheDocument(); expect(screen.queryByText("Got it.")).toBeNull();
    fireEvent.change(dial, { target: { value: "3500" } }); expect(screen.getByText(/That matches the real Earth/)).toBeInTheDocument(); expect(screen.getByText("Got it.")).toBeInTheDocument();
  });
  it("bends the fence by as much as it says", () => {
    show(block("model", "wind"));
    fireEvent.change(screen.getByRole("slider"), { target: { value: "200" } });
    expect(screen.getByText("Bent by 7.0 m")).toBeInTheDocument(); expect(screen.getByText(/7\.0 metres of movement is waiting/)).toBeInTheDocument();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "0" } }); expect(screen.queryByText(/^Bent by/)).toBeNull();
  });
});
