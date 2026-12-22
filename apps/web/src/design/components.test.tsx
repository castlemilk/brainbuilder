import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ActionLink, Button, ChoiceGroup, SearchField } from "./components";

it("blocks repeated activation while busy without replacing its label", async () => {
  const click=vi.fn(),user=userEvent.setup(); const app=render(<Button loading onClick={click}>Save report</Button>);
  expect(screen.getByRole("button",{name:"Save report"})).toBeDisabled();
  expect(screen.getByRole("button")).toHaveAttribute("aria-busy","true");
  await user.click(screen.getByRole("button")); expect(click).not.toHaveBeenCalled();
  app.rerender(<Button onClick={click}>Save report</Button>); await user.click(screen.getByRole("button")); expect(click).toHaveBeenCalledOnce();
});
it("retains navigation semantics and only intercepts an ordinary same-tab click", async () => {
  const navigate=vi.fn(),user=userEvent.setup(); render(<ActionLink href="/learn" onNavigate={navigate}>Start session</ActionLink>);
  const link=screen.getByRole("link"); await user.click(link); expect(navigate).toHaveBeenCalledWith("/learn"); navigate.mockClear();
  // Cancel the synthetic navigation after the component has observed the modified event.
  link.addEventListener("click",event=>event.preventDefault());
  await user.keyboard("{Control>}"); await user.click(link); await user.keyboard("{/Control}");
  expect(navigate).not.toHaveBeenCalled(); expect(link).toHaveAttribute("href","/learn");
});
it("moves choice focus and selection with arrows and skips disabled choices", async () => {
  const change=vi.fn(),user=userEvent.setup(); render(<ChoiceGroup label="Period" choices={[{value:"a",label:"Day"},{value:"b",label:"Week",disabled:true},{value:"c",label:"Month"}]} value="a" onChange={change}/>);
  screen.getByRole("button",{name:"Day"}).focus(); await user.keyboard("{ArrowRight}"); expect(change).toHaveBeenLastCalledWith("c"); expect(screen.getByRole("button",{name:"Month"})).toHaveFocus();
  await user.keyboard("{Home}"); expect(change).toHaveBeenLastCalledWith("a"); expect(screen.getByRole("button",{name:"Day"})).toHaveFocus();
});
it("clears a search and returns focus without submitting its surrounding form", async () => {
  const submit=vi.fn(),user=userEvent.setup(); render(<form onSubmit={event=>{event.preventDefault();submit();}}><SearchField label="Find a subject" defaultValue="Algorithms" description="Search available subjects."/></form>);
  const input=screen.getByRole("searchbox",{name:"Find a subject"}); expect(input).toHaveAccessibleDescription("Search available subjects.");
  await user.click(screen.getByRole("button",{name:"Clear find a subject"})); expect(input).toHaveValue(""); expect(input).toHaveFocus(); expect(submit).not.toHaveBeenCalled();
});
