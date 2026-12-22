import { buildLearningHome } from "@brainbuilder/learning-model";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { PlayPage } from "../components/PlayPage";

it("waits for a lab choice and keeps coding and concept games within reach", () => {
  const home = buildLearningHome("taylor");
  const onNavigate = vi.fn();
  render(<PlayPage home={home} onNavigate={onNavigate} />);
  expect(screen.queryByRole("heading", { name: home.playgrounds[0].title })).toBeNull();
  expect(screen.queryByRole("button", { name: "Select bar 1" })).toBeNull();
  expect(screen.getByRole("link", { name: "Open coding practice" })).toHaveAttribute("href", "/practice");
  expect(screen.getByRole("link", { name: "Explore concept games" })).toHaveAttribute(
    "href",
    "/learn?view=games",
  );
  fireEvent.click(screen.getByText("Choose a lab"));
  fireEvent.click(screen.getByRole("link", { name: home.playgrounds[0].title }));
  expect(onNavigate).toHaveBeenCalledWith(`/play?lab=${home.playgrounds[0].id}`);
});

it("closes the lab picker and starts a new activity when two labs use the same interaction", () => {
  const home = buildLearningHome("taylor");
  const first = home.playgrounds.find((lab) => lab.interaction === "swap-bars")!;
  const second = { ...first, id: "another-sort", title: "Another sorting practice" };
  const props = { home: { ...home, playgrounds: [first, second] }, onNavigate: vi.fn() };
  const { rerender } = render(<PlayPage {...props} labId={first.id} />);
  const firstBar = () => screen.getByRole("button", { name: "Select bar 1" });
  fireEvent.click(firstBar());
  expect(firstBar()).toHaveAttribute("aria-pressed", "true");

  const summary = screen.getByText("Choose a lab").closest("summary")!;
  fireEvent.click(summary);
  const destination = screen.getByRole("link", { name: /Another sorting practice/ });
  expect(destination).toHaveAttribute("href", "/play?lab=another-sort");
  fireEvent.click(destination);
  expect(props.onNavigate).toHaveBeenCalledWith("/play?lab=another-sort");
  expect(summary.closest("details")).not.toHaveAttribute("open");
  expect(summary).toHaveFocus();

  rerender(<PlayPage {...props} labId={second.id} />);
  expect(screen.getByRole("heading", { name: second.title })).toBeVisible();
  expect(firstBar()).toHaveAttribute("aria-pressed", "false");
});

it.each(["10", "14"])("counts edges for a longest path ending at %s", (leaf) => {
  render(<PlayPage home={buildLearningHome("taylor")} labId="tree-height-lab" onNavigate={vi.fn()} />);
  const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  click("8");
  click("4");
  click("Check traced tree path");
  expect(screen.getByText(/follow the branch through 12/)).toBeVisible();

  click("4");
  click("12");
  click(leaf);
  click("Check traced tree path");
  expect(screen.getByText(/height 2.*2 edges.*3 nodes/)).toBeVisible();
});

it("keeps the requested lab unselected when its deep link is broken", () => {
  const home = buildLearningHome("taylor");
  const onNavigate = vi.fn();
  const { rerender } = render(<PlayPage home={home} labId="unlisted-lab" onNavigate={onNavigate} />);
  expect(screen.getByRole("heading", { name: "Practice labs", level: 1 })).toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent("This lab is unavailable");
  expect(screen.queryByRole("button", { name: "Select bar 1" })).toBeNull();
  expect(screen.getByRole("link", { name: "Back to Play" })).toHaveAttribute("href", "/play");
  fireEvent.click(screen.getByText("Choose a lab"));
  const choice = screen.getByRole("link", { name: /Trace tree height/ });
  expect(choice).not.toHaveAttribute("aria-current");
  fireEvent.click(choice);
  expect(onNavigate).toHaveBeenCalledWith("/play?lab=tree-height-lab");
  rerender(<PlayPage home={{ ...home, playgrounds: [] }} labId="missing" onNavigate={onNavigate} />);
  expect(screen.getByRole("status")).toHaveTextContent("No practice labs");
  expect(screen.queryByText("Choose a lab")).toBeNull();
});

it("offers ordinary world links and lets Escape close the lab list without navigating", () => {
  const home = buildLearningHome("taylor");
  const onNavigate = vi.fn();
  const custom = { ...home.playgrounds[0], id: "a&b / 2" };
  render(<PlayPage home={{ ...home, playgrounds: [custom] }} onNavigate={onNavigate} />);
  const world = screen.getByRole("link", { name: "Explore The weighted island network" });
  expect(world).toHaveAttribute("href", "/play?world=network");
  const summary = screen.getByText("Choose a lab").closest("summary")!;
  fireEvent.click(summary);
  const choice = screen.getByRole("link", { name: /Sort it/ });
  expect(choice).toHaveAttribute("href", "/play?lab=a%26b%20%2F%202");
  choice.focus();
  fireEvent.keyDown(choice, { key: "Escape" });
  expect(summary.parentElement).not.toHaveAttribute("open");
  expect(summary).toHaveFocus();
  expect(onNavigate).not.toHaveBeenCalled();
  fireEvent.click(world);
  expect(onNavigate).toHaveBeenCalledWith("/play?world=network");
});

it("keeps a broken world link on the hub without starting a lab", () => {
  const home = buildLearningHome("taylor");
  render(<PlayPage home={home} worldId="missing" onNavigate={vi.fn()} />);
  expect(screen.getByRole("status")).toHaveTextContent("That world isn’t available");
  expect(screen.getByRole("link", { name: "Explore The weighted island network" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: home.playgrounds[0].title })).toBeNull();
});
