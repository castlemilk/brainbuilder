import { algorithmChapters } from "@brainbuilder/courseware/kit";
import { entries } from "@brainbuilder/courseware/explorer";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Check, glyphs, languageNames, languageOrder, LanguagePicker, topicIds, topicName } from ".";

describe("icons", () => {
  it("gives every chapter and every algorithm its own picture", () => {
    for (const one of [...algorithmChapters, ...entries]) expect(topicIds, one.id).toContain(one.id);
    expect(new Set(topicIds.map(topicName)).size).toBe(topicIds.length);
  });
  it("stays quiet beside words, and says its name when it's alone", () => {
    const { container } = render(<><Check /><Check aria-label="Solved" /></>);
    expect(container.querySelectorAll("svg[aria-hidden=true]")).toHaveLength(1);
    expect(screen.getByRole("img", { name: "Solved" })).toBeInTheDocument();
  });
  it("draws every one with real numbers", () => {
    const { container } = render(<>{Object.values(glyphs).flat().map(([One, name]) => <One key={name} />)}</>);
    for (const path of container.querySelectorAll("path")) expect(path.getAttribute("d")).toMatch(/^M[\d\sMmLlHhVvCcSsQqTtAaZz.,-]+$/);
  });
});
describe("LanguagePicker", () => {
  it("opens to every language, picks one, and closes with Escape back on its button", () => {
    const pick = vi.fn(); render(<LanguagePicker language="go" onPick={pick} />);
    const key = screen.getByRole("button", { name: "Language: Go" });
    expect(key).toHaveAttribute("aria-expanded", "false"); fireEvent.click(key);
    expect(screen.getAllByRole("radio").map((one) => (one as HTMLInputElement).labels![0].textContent)).toEqual(languageOrder.map((one) => languageNames[one]));
    expect(screen.getByRole("radio", { name: "Go" })).toHaveFocus();
    fireEvent.click(screen.getByRole("radio", { name: "C++" })); expect(pick).toHaveBeenCalledWith("cpp");
    fireEvent.keyDown(screen.getByRole("radio", { name: "Go" }), { key: "Escape" });
    expect(screen.queryByRole("radio")).toBeNull(); expect(key).toHaveFocus();
  });
});
