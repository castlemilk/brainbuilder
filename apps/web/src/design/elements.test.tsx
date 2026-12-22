import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { searchWindowStudy as study } from "@brainbuilder/design-system";
import { ElementsWorkshop } from "./ElementsWorkshop";
import { HintDisclosure, TaskCheck } from "./elements";
beforeEach(()=>{Object.defineProperty(window,"matchMedia",{configurable:true,writable:true,value:vi.fn(query=>({matches:false,media:query,addEventListener:vi.fn(),removeEventListener:vi.fn()}))});});

it("follows a valid narrowing trace, reaches the target and resets without reordering", async()=>{
  const user=userEvent.setup();render(<ElementsWorkshop/>);
  const values=()=>Array.from(document.querySelectorAll(".bb-number-tile")).map(e=>Number(e.textContent));
  expect(values()).toEqual([...study.values]);
  let low=0,high=study.values.length-1;
  for(let i=0;i<study.frames.length-1;i++){
    const frame=study.frames[i],mid=Math.floor((low+high)/2);
    expect([frame.low,frame.high,frame.mid]).toEqual([low,high,mid]);
    expect(screen.getByRole("heading",{name:frame.title})).toBeVisible();
    const value=study.values[mid];if(value<study.target)low=mid+1;else if(value>study.target)high=mid-1;
    await user.click(screen.getByRole("button",{name:"Next comparison"}));
    expect(values()).toEqual([...study.values]);
  }
  expect(screen.getByRole("heading",{name:"Found 14"})).toBeVisible();
  expect(document.querySelector('[data-found=true]')).toHaveTextContent("14");
  await user.click(screen.getByRole("button",{name:"Back"}));expect(screen.getByRole("heading",{name:"Compare 14 with 14"})).toBeVisible();
  await user.click(screen.getByRole("button",{name:"Next comparison"}));await user.click(screen.getByRole("button",{name:"Start again"}));
  expect(screen.getByRole("heading",{name:"Compare 8 with 14"})).toBeVisible();
});
it("keeps hints and study choices through appearance and reduced-motion changes",async()=>{
  const user=userEvent.setup();render(<ElementsWorkshop/>);
  await user.click(screen.getByRole("button",{name:"Why start at 8?"}));await user.click(screen.getByRole("checkbox",{name:"Follow the search window"}));
  await user.click(screen.getByRole("button",{name:"Dark"}));await user.click(screen.getByRole("checkbox",{name:"Reduce motion in this preview"}));
  expect(document.querySelector(".bb-elements")).toHaveAttribute("data-bb-motion","reduced");
  expect(screen.getByRole("button",{name:"Why start at 8?"})).toHaveAttribute("aria-expanded","true");
  expect(screen.getByRole("checkbox",{name:"Follow the search window"})).toBeChecked();
});
it("exposes an associated checkbox description, native Space behavior and disabled state",async()=>{
  const user=userEvent.setup(),change=vi.fn();const app=render(<TaskCheck label="Read a hint" detail="Keep the reasoning nearby." onCheckedChange={change}/>);
  const input=screen.getByRole("checkbox",{name:"Read a hint"});expect(input).toHaveAccessibleDescription("Keep the reasoning nearby.");
  input.focus();await user.keyboard(" ");expect(change).toHaveBeenCalledWith(true);
  app.rerender(<TaskCheck label="Read a hint" disabled checked onCheckedChange={change}/>);await user.click(input);expect(change).toHaveBeenCalledTimes(1);
});
it("keeps disclosure focus, hides closed content and honors non-collapsible single mode",async()=>{
  const user=userEvent.setup();render(<HintDisclosure items={[{id:"a",title:"One hint",content:"First explanation."},{id:"b",title:"Another hint",content:"Second explanation."}]} defaultOpen={["a"]} collapsible={false}/>);
  const first=screen.getByRole("button",{name:"One hint"});first.focus();await user.keyboard(" ");
  expect(first).toHaveAttribute("aria-expanded","true");await user.click(screen.getByRole("button",{name:"Another hint"}));
  expect(first).toHaveAttribute("aria-expanded","false");expect(screen.getByRole("region",{name:"Another hint"})).toBeVisible();
  expect(screen.queryByRole("region",{name:"One hint"})).toBeNull();
});
