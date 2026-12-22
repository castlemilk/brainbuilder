import { useState } from "react";
import { render,screen,waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe,it,expect,vi } from "vitest";
import { HelpPage } from "./HelpPage";
describe("Help screens",()=>{
 it("keeps a query/category through an article and recovers from empty search",async()=>{function Host(){const[page,setPage]=useState("index");return <HelpPage page={page} onNavigate={path=>setPage(path==="/help"?"index":path.slice(6))}/>;}const user=userEvent.setup();render(<Host/>);await user.type(screen.getByRole("searchbox",{name:"Search help"}),"reminders");await user.click(screen.getByRole("button",{name:"Your device"}));await user.click(screen.getByRole("link",{name:"Read Reminders"}));expect(screen.getByText(/Push notifications, email and lock-screen/)).toBeInTheDocument();await user.click(screen.getByRole("link",{name:/^Help$/}));expect(screen.getByRole("searchbox")).toHaveValue("reminders");expect(screen.getByRole("button",{name:"Your device"})).toHaveAttribute("aria-pressed","true");await user.clear(screen.getByRole("searchbox"));await user.type(screen.getByRole("searchbox"),"unknown answer");await user.click(screen.getByRole("button",{name:"Show all help"}));expect(screen.getByRole("searchbox")).toHaveValue("");expect(screen.getByRole("searchbox")).toHaveFocus();});
 it("reviews, edits and clears a report and exposes a mail draft without sending",async()=>{const user=userEvent.setup();render(<HelpPage page="support" onNavigate={()=>{}}/>);await user.click(screen.getByRole("button",{name:"Review report"}));expect(screen.getByRole("alert")).toHaveTextContent(/Describe what happened/);await user.type(screen.getByRole("textbox",{name:"What happened?"}),"A lesson stops after the diagram.");await user.click(screen.getByRole("radio",{name:"Learning content"}));await user.click(screen.getByRole("button",{name:"Review report"}));const text=(screen.getByRole("textbox",{name:"Report text"}) as HTMLTextAreaElement).value;const url=new URL(screen.getByRole("link",{name:"Email report"}).getAttribute("href")!);expect(url.pathname).toBe("ben.ebsworth@gmail.com");expect(url.searchParams.get("body")).toBe(text);await user.click(screen.getByRole("button",{name:"Copy report"}));await screen.findByText("Report copied. Nothing was sent.");await user.click(screen.getByRole("button",{name:"Edit report"}));expect(screen.getByRole("textbox",{name:"What happened?"})).toHaveValue("A lesson stops after the diagram.");await user.click(screen.getByRole("button",{name:"Review report"}));await user.click(screen.getByRole("button",{name:"Clear report"}));expect(screen.getByRole("textbox",{name:"What happened?"})).toHaveValue("");});
 it("keeps report text available when clipboard access fails",async()=>{const user=userEvent.setup();vi.spyOn(navigator.clipboard,"writeText").mockRejectedValue(Error("denied"));render(<HelpPage page="support" onNavigate={()=>{}}/>);await user.type(screen.getByRole("textbox",{name:"What happened?"}),"Cannot open the lesson.");await user.click(screen.getByRole("button",{name:"Review report"}));await user.click(screen.getByRole("button",{name:"Copy report"}));await waitFor(()=>expect(screen.getByRole("status")).toHaveTextContent(/Copy was unavailable/));expect(screen.getByRole("textbox",{name:"Report text"})).toHaveFocus();expect((screen.getByRole("textbox",{name:"Report text"}) as HTMLTextAreaElement).value).toContain("Cannot open the lesson.");});

  it("focuses the invalid field, associates the message and restores focus when editing", async () => {
    const user = userEvent.setup();
    render(<HelpPage page="support" onNavigate={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Review report" }));
    const input = screen.getByRole("textbox", { name: "What happened?" });
    expect(input).toHaveFocus();
    expect(input).toHaveAccessibleDescription(/Describe what happened/);
    await user.type(input, "Nothing loads.");
    await user.click(screen.getByRole("button", { name: "Review report" }));
    expect(screen.getByRole("textbox", { name: "Report text" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Edit report" }));
    expect(screen.getByRole("textbox", { name: "What happened?" })).toHaveFocus();
  });

  it("selects categories from the keyboard and keeps a long search query", async () => {
    const user = userEvent.setup();
    render(<HelpPage page="index" onNavigate={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "All" }));
    await user.keyboard("{End}");
    expect(screen.getByRole("button", { name: "Your device" })).toHaveFocus();
    expect(screen.queryByRole("link", { name: "Read Saved learning" })).toBeNull();
    await user.click(screen.getByRole("searchbox"));
    await user.paste("x".repeat(180));
    expect(screen.getByRole("searchbox")).toHaveValue("x".repeat(180));
    expect(screen.getByRole("status")).toHaveTextContent(/^0 articles$/);
  });
});
