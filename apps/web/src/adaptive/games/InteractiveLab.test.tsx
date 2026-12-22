import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, afterEach } from "vitest";
import { useState } from "react";
import { microLessons } from "@brainbuilder/learning-model";
import { InteractiveLab } from "./InteractiveLab";
import { ConnectionBoard, SequenceBoard } from "./ManipulationBoards";
vi.mock("./ThreeLabScene", () => ({
  default: () => <p>All game controls are available without 3D.</p>,
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const searchRounds = [
  [21, "right", 55, "left", 34, "found"],
  [21, "right", 55, "right", 89, "found"],
  [21, "left", 8, "found"],
];
async function solveSearch(user: ReturnType<typeof userEvent.setup>) {
  for (let round = 0; round < searchRounds.length; round++) {
    for (const step of searchRounds[round])
      await user.click(
        screen.getByRole("button", {
          name:
            typeof step === "number"
              ? `Inspect ${step}`
              : step === "right"
                ? "Keep larger values"
                : step === "left"
                  ? "Keep smaller values"
                  : "Found the target",
        }),
      );
    if (round < 2)
      await user.click(screen.getByRole("button", { name: "Next challenge" }));
  }
}
describe("hands-on lab journeys", () => {
  it("moves keyboard focus from inspected values to decisions and new rounds", async () => {
    const user = userEvent.setup();
    render(<InteractiveLab id="search" number={1} total={3} onNext={vi.fn()} />);
    const button = (name: string) => screen.getByRole("button", { name });
    await user.click(button("Inspect 21"));
    expect(button("Keep smaller values")).toHaveFocus();
    await user.click(button("Keep larger values"));
    expect(button("Inspect 34")).toHaveFocus();
    await user.click(button("Inspect 55"));
    await user.keyboard("{Enter}");
    expect(screen.getByText("1 candidate remains")).toBeVisible();
    expect(button("Inspect 34")).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.click(button("Found the target"));
    expect(button("Next challenge")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(button("Inspect 3")).toHaveFocus();
  });
  it("finishes search with controls alone and commits only once", async () => {
    const user = userEvent.setup();
    const next = vi.fn();
    render(<InteractiveLab id="search" number={1} total={3} onNext={next} />);
    expect(
      screen.getByRole("button", { name: "Keep larger values" }),
    ).toBeDisabled();
    await solveSearch(user);
    await user.dblClick(screen.getByRole("button", { name: "Continue" }));
    expect(next).toHaveBeenCalledExactlyOnceWith(true);
  });
  it("preserves guided scoring through a restart", async () => {
    const user = userEvent.setup();
    const next = vi.fn();
    render(<InteractiveLab id="water" number={1} total={3} onNext={next} />);
    await user.click(screen.getByRole("button", { name: "Let rain fall" }));
    await user.click(
      screen.getByRole("button", { name: "Restart this challenge" }),
    );
    for (const name of [
      "Warm the pond",
      "Cool the vapor",
      "Let rain fall",
      "Collect runoff",
      "Continue",
    ])
      await user.click(screen.getByRole("button", { name }));
    expect(next).toHaveBeenCalledExactlyOnceWith(false);
  });
  it("supports stack construction and removal through all rounds", async () => {
    const user = userEvent.setup();
    const next = vi.fn();
    render(<InteractiveLab id="stack" number={1} total={3} onNext={next} />);
    for (const name of [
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
      await user.click(screen.getByRole("button", { name }));
    expect(next).toHaveBeenCalledWith(true);
  });
});
function SequenceHarness() {
  const [order, setOrder] = useState<string[]>([]);
  return (
    <>
      <SequenceBoard
        items={["Rain", "Cloud", "Vapor"]}
        order={order}
        onChange={setOrder}
        disabled={false}
      />
      <output aria-label="Draft order">{order.join(",")}</output>
    </>
  );
}
function ConnectionHarness() {
  const game = microLessons[0].games[1];
  if (game.kind !== "match") throw new Error();
  const [pairs, setPairs] = useState<Record<string, string>>({});
  return (
    <>
      <ConnectionBoard
        game={game}
        pairs={pairs}
        onChange={setPairs}
        disabled={false}
      />
      <output aria-label="Draft pairs">{JSON.stringify(pairs)}</output>
    </>
  );
}
function enablePointers() {
  vi.stubGlobal(
    "PointerEvent",
    class extends MouseEvent {
      pointerId: number;
      constructor(type: string, init: PointerEventInit) {
        super(type, init);
        this.pointerId = init.pointerId ?? 1;
      }
    },
  );
}
describe("direct manipulation", () => {
  it("places, reorders and removes tiles with keyboard-equivalent buttons and keeps focus", async () => {
    const user = userEvent.setup();
    render(<SequenceHarness />);
    await user.click(screen.getByRole("button", { name: "Rain" }));
    await user.click(screen.getByRole("button", { name: "Cloud" }));
    await user.click(
      screen.getByRole("button", { name: "Move Cloud earlier" }),
    );
    expect(screen.getByLabelText("Draft order")).toHaveTextContent(
      "Cloud,Rain",
    );
    await user.click(
      screen.getByRole("button", { name: "Remove step 1: Cloud" }),
    );
    expect(screen.getByRole("button", { name: "Cloud" })).toHaveFocus();
  });
  it("commits pointer drops and leaves canceled drags unchanged", () => {
    enablePointers();
    const { container } = render(<SequenceHarness />);
    const handle = container.querySelector<HTMLButtonElement>(
      ".sequence-bank .game-drag-handle",
    )!;
    const slot = container.querySelector<HTMLElement>(
      '[data-sequence-index="0"]',
    )!;
    Object.defineProperty(document, "elementFromPoint", {
      configurable: true,
      value: vi.fn(() => slot),
    });
    fireEvent.pointerDown(handle, {
      pointerId: 1,
      clientX: 10,
      clientY: 10,
      button: 0,
    });
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 40, clientY: 60 });
    fireEvent.pointerCancel(handle, { pointerId: 1 });
    fireEvent.pointerUp(handle, { pointerId: 1, clientX: 40, clientY: 60 });
    expect(screen.getByLabelText("Draft order").textContent).toBe("");
    fireEvent.pointerDown(handle, {
      pointerId: 2,
      clientX: 10,
      clientY: 10,
      button: 0,
    });
    fireEvent.pointerMove(handle, { pointerId: 2, clientX: 40, clientY: 60 });
    fireEvent.pointerUp(handle, { pointerId: 2, clientX: 40, clientY: 60 });
    expect(screen.getByLabelText("Draft order")).toHaveTextContent("Rain");
  });
  it("moves focus to meanings after selection and lets pairs be reassigned", async () => {
    const user = userEvent.setup();
    render(<ConnectionHarness />);
    await user.click(screen.getByRole("button", { name: "Sorted order" }));
    expect(document.activeElement).toHaveAttribute("data-meaning");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Sorted order" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.click(
      screen.getByRole("button", { name: "Makes discarding a half safe" }),
    );
    await user.click(screen.getByRole("button", { name: "Search window" }));
    await user.click(
      screen.getByRole("button", {
        name: "Makes discarding a half safe, paired with Sorted order",
      }),
    );
    expect(screen.getByLabelText("Draft pairs")).toHaveTextContent(
      '"Search window":"Makes discarding a half safe"',
    );
    expect(screen.getByLabelText("Draft pairs")).not.toHaveTextContent(
      '"Sorted order"',
    );
  });
  it("draws a connection from a pointer drop using the same pair state", () => {
    enablePointers();
    const { container } = render(<ConnectionHarness />);
    const handle =
      container.querySelector<HTMLButtonElement>(".connection-port")!;
    const target = container.querySelector<HTMLElement>(
      '[data-meaning-index="0"]',
    )!;
    Object.defineProperty(document, "elementFromPoint", {
      configurable: true,
      value: vi.fn(() => target),
    });
    fireEvent.pointerDown(handle, {
      pointerId: 1,
      clientX: 10,
      clientY: 10,
      button: 0,
    });
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 150, clientY: 10 });
    fireEvent.pointerUp(handle, { pointerId: 1, clientX: 150, clientY: 10 });
    expect(screen.getByLabelText("Draft pairs")).toHaveTextContent(
      '"Sorted order":',
    );
    expect(container.querySelectorAll(".connection-wire")).toHaveLength(1);
  });
});
