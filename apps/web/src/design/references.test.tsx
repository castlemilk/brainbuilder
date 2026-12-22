import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { ReferenceLibrary } from "./ReferenceLibrary";
import { AnswerGroup, LessonPosition } from "./reference-components";

beforeEach(()=>{Object.defineProperty(window,"matchMedia",{configurable:true,writable:true,value:vi.fn(query=>({matches:false,media:query,addEventListener:vi.fn(),removeEventListener:vi.fn()}))});});

it("requires explicit assessment, explains a misconception, resets and accepts the correct half",async()=>{
  const user=userEvent.setup();render(<ReferenceLibrary/>);
  const check=screen.getByRole("button",{name:"Check answer"});expect(check).toBeDisabled();
  await user.click(screen.getByRole("radio",{name:"10, 12, 14 and 16"}));
  expect(screen.queryByText("Keep the target in the window")).toBeNull();
  await user.click(check);expect(screen.getByText(/That would discard 14 itself/)).toBeVisible();
  expect(screen.getByRole("radio",{name:"2, 4, 6 and 8"})).toBeDisabled();
  await user.click(screen.getByRole("button",{name:"Reset example"}));
  expect(screen.getByRole("radio",{name:"10, 12, 14 and 16"})).not.toBeChecked();
  await user.click(screen.getByRole("radio",{name:"2, 4, 6 and 8"}));await user.click(check);
  expect(screen.getByText("That’s the half to exclude")).toBeVisible();
  expect(screen.getByText(/lower bound moves to index 4/)).toBeVisible();
});

it("retains assessed choice, hint and step through appearance changes without persistence",async()=>{
  const user=userEvent.setup();const save=vi.spyOn(Storage.prototype,"setItem");render(<ReferenceLibrary/>);
  await user.click(screen.getByRole("radio",{name:"Only 8"}));await user.click(screen.getByRole("button",{name:"Check answer"}));
  await user.click(screen.getByRole("button",{name:"Why the other answers fall short"}));await user.click(screen.getByRole("button",{name:"Next step"}));await user.click(screen.getByRole("button",{name:"Dark"}));
  expect(screen.getByRole("radio",{name:"Only 8"})).toBeChecked();
  expect(screen.getByRole("button",{name:"Why the other answers fall short"})).toHaveAttribute("aria-expanded","true");
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext","Step 2 of 3: Predict");expect(save).not.toHaveBeenCalled();save.mockRestore();
});

it("keeps descriptions associated and makes disabled choices unavailable",async()=>{
  const user=userEvent.setup(),onChange=vi.fn();render(<AnswerGroup label="Example choice" description="Choose one." options={[{value:"a",label:"Available",description:"A useful detail."},{value:"b",label:"Unavailable",disabled:true}]} value="" onChange={onChange}/>);
  expect(screen.getByRole("group",{name:"Example choice"})).toHaveAccessibleDescription("Choose one.");
  expect(screen.getByRole("radio",{name:"Available"})).toHaveAccessibleDescription("A useful detail.");
  await user.click(screen.getByRole("radio",{name:"Unavailable"}));expect(onChange).not.toHaveBeenCalled();
});

it("represents sequence position honestly and handles invalid reference indices",()=>{
  const view=render(<LessonPosition steps={["Read","Predict","Explain"]} current={99}/>);expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext","Step 3 of 3: Explain");
  view.rerender(<LessonPosition steps={["Read","Predict"]} current={NaN}/>);expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext","Step 1 of 2: Read");
  view.rerender(<LessonPosition steps={[]} current={0}/>);expect(screen.queryByRole("progressbar")).toBeNull();
});
