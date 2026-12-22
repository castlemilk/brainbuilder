import { useEffect } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ExplorationWorld } from "./ExplorationWorld";

vi.mock("./WorldDiorama", () => ({
  default: ({ onUnavailable }: { onUnavailable?: () => void }) => {
    useEffect(() => {
      onUnavailable?.();
    }, [onUnavailable]);
    return <div data-testid="fake-diorama" />;
  },
}));

describe("ExplorationWorld", () => {
  it("keeps mission controls playable when the renderer fails", async () => {
    render(<ExplorationWorld worldId="watershed" onBack={() => {}} />);

    await waitFor(() => expect(screen.getByText(/3D preview is unavailable here/)).toBeVisible());
    expect(screen.queryByRole("button", { name: "Map controls" })).toBeNull();
    expect(screen.queryByText(/rotate or zoom/i)).toBeNull();
    expect(screen.getByRole("progressbar", { name: "Mission progress" })).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByRole("button", { name: /Pond/ })).toBeVisible();
    expect(screen.getByRole("button", { name: "Evaporate surface water" })).toBeEnabled();
  });

  it("records help while leaving the actual mission decisions to the model", async () => {
    render(<ExplorationWorld worldId="watershed" onBack={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: /Show a hint/ }));
    expect(await screen.findByText(/Hint: start at Pond/)).toBeVisible();
  });

  it("shows one continuation after a solved mission", async () => {
    render(<ExplorationWorld worldId="watershed" onBack={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: "Evaporate surface water" }));
    fireEvent.click(screen.getByRole("button", { name: "Condense vapor into droplets" }));
    fireEvent.click(screen.getByRole("button", { name: "Let precipitation fall" }));
    fireEvent.click(screen.getByRole("button", { name: "Send water over the land as runoff" }));

    expect(await screen.findByText("Mission complete")).toBeVisible();
    expect(screen.getAllByRole("button", { name: "Next mission" })).toHaveLength(1);
  });

  it("offers one contextual open-bridge action after inspecting a destination", async () => {
    render(<ExplorationWorld worldId="network" onBack={() => {}} />);

    const marketButtons = screen.getAllByRole("button", { name: /Market/ });
    fireEvent.click(marketButtons[marketButtons.length - 1]);

    const travelToMarket = screen.getAllByRole("button", { name: /Travel to Market · 2/ });
    expect(travelToMarket).toHaveLength(1);
    expect(travelToMarket[0]).toHaveTextContent("Open bridge from current location");

    fireEvent.click(travelToMarket[0]);
    expect(screen.getByText(/Current route: Harbor → Market/)).toBeVisible();
  });
});
