import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProbabilityLab } from "./ProbabilityLab";

async function clickMany(user: ReturnType<typeof userEvent.setup>, name: string, count: number) {
  for (let i = 0; i < count; i++) await user.click(screen.getByRole("button", { name }));
}

async function solveProbability(user: ReturnType<typeof userEvent.setup>) {
  await clickMany(user, "Add teal counter", 2);
  await clickMany(user, "Add coral counter", 2);
  await user.click(screen.getByRole("button", { name: "Check this bag" }));
  await user.click(screen.getByRole("button", { name: "Next challenge" }));
  await clickMany(user, "Add teal counter", 6);
  await clickMany(user, "Add coral counter", 2);
  await user.click(screen.getByRole("button", { name: "Check this bag" }));
  await user.click(screen.getByRole("button", { name: "Next challenge" }));
  await user.click(screen.getByRole("button", { name: "2/3 · two thirds" }));
  await user.click(screen.getByRole("button", { name: "Check prediction" }));
}

describe("Build the odds web lab", () => {
  it("uses accessible +/- controls, accepts equivalent compositions, and completes once", async () => {
    const user = userEvent.setup();
    const next = vi.fn();
    render(<ProbabilityLab number={1} total={1} onNext={next} />);
    expect(screen.getByRole("button", { name: "Remove teal counter" })).toBeDisabled();
    await solveProbability(user);
    await user.dblClick(screen.getByRole("button", { name: "Continue" }));
    expect(next).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("rejects an empty bag and preserves guided evidence through reveal and reset", async () => {
    const user = userEvent.setup();
    const next = vi.fn();
    render(<ProbabilityLab number={1} total={1} onNext={next} />);
    await user.click(screen.getByRole("button", { name: "Check this bag" }));
    expect(screen.getByRole("status")).toHaveTextContent(/empty bag/i);
    await user.click(screen.getByRole("button", { name: "Show a hint" }));
    await user.click(screen.getByRole("button", { name: "Reveal solution" }));
    expect(screen.getByRole("status")).toHaveTextContent(/Solution:.*equal counts/i);
    await user.click(screen.getByRole("button", { name: "Add teal counter" }));
    await user.click(screen.getByRole("button", { name: "Restart this challenge" }));
    expect(screen.getByText("Guided practice")).toBeInTheDocument();
    expect(screen.queryByText(/Solution:.*equal counts/i)).not.toBeInTheDocument();
    expect(next).not.toHaveBeenCalled();
  });

  it("requires an explicit third-round prediction and gives a reasoned correction", async () => {
    const user = userEvent.setup();
    const next = vi.fn();
    render(<ProbabilityLab number={1} total={1} onNext={next} />);
    await clickMany(user, "Add teal counter", 1);
    await clickMany(user, "Add coral counter", 1);
    await user.click(screen.getByRole("button", { name: "Check this bag" }));
    await user.click(screen.getByRole("button", { name: "Next challenge" }));
    await clickMany(user, "Add teal counter", 3);
    await clickMany(user, "Add coral counter", 1);
    await user.click(screen.getByRole("button", { name: "Check this bag" }));
    await user.click(screen.getByRole("button", { name: "Next challenge" }));
    expect(screen.queryByRole("button", { name: "Continue" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "1/2 · one half" }));
    await user.click(screen.getByRole("button", { name: "Check prediction" }));
    expect(screen.getByRole("status")).toHaveTextContent(/2\/3/);
    expect(screen.queryByRole("button", { name: "Continue" })).not.toBeInTheDocument();
  });
});
