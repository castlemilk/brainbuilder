import { StrictMode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { emptyReminders } from "@brainbuilder/learning-model";
import { reminderRepository } from "./storage";
import { NotificationsPage } from "./NotificationsPage";
vi.mock("./storage",()=>({reminderRepository:{load:vi.fn(),save:vi.fn()}}));
describe("notification controls",()=>{
 beforeEach(()=>{vi.clearAllMocks();vi.mocked(reminderRepository.load).mockResolvedValue({state:emptyReminders(),notice:""});vi.mocked(reminderRepository.save).mockResolvedValue(undefined);});
 it("validates, saves an explicit schedule, and discards an unsaved draft",async()=>{const user=userEvent.setup(),navigate=vi.fn();render(<NotificationsPage reminders onNavigate={navigate}/>);await screen.findByRole("heading",{name:"Reminders"});await user.click(screen.getByRole("switch",{name:"In-app reminders"}));for(const day of ["Monday","Tuesday","Wednesday","Thursday","Friday"])await user.click(screen.getByRole("checkbox",{name:day}));await user.click(screen.getByRole("button",{name:"Save changes"}));expect(screen.getByRole("alert")).toHaveTextContent(/at least one day/);expect(reminderRepository.save).not.toHaveBeenCalled();await user.click(screen.getByRole("checkbox",{name:"Saturday"}));await user.clear(screen.getByRole("textbox",{name:"Reminder time"}));await user.type(screen.getByRole("textbox",{name:"Reminder time"}),"09:30");await user.click(screen.getByRole("button",{name:"Save changes"}));await screen.findByText("Reminders saved on this device.");expect(vi.mocked(reminderRepository.save).mock.calls[0][0].schedule).toMatchObject({enabled:true,days:[6],time:"09:30"});await user.click(screen.getByRole("checkbox",{name:"Sunday"}));await user.click(screen.getByRole("button",{name:"Cancel changes"}));expect(navigate).toHaveBeenCalledWith("/notifications");expect(reminderRepository.save).toHaveBeenCalledTimes(1);});
 it("filters unread, marks read, dismisses and starts real learning",async()=>{const user=userEvent.setup(),navigate=vi.fn(),state=emptyReminders();state.items=[{id:"one",due:Date.now()-1000,read:false}];vi.mocked(reminderRepository.load).mockResolvedValue({state,notice:""});render(<NotificationsPage reminders={false} onNavigate={navigate}/>);await screen.findByRole("heading",{name:"Learning reminder"});await user.click(screen.getByRole("button",{name:"Mark as read"}));await user.click(screen.getByRole("button",{name:"Unread"}));expect(screen.getByText("All caught up")).toBeInTheDocument();await user.click(screen.getByRole("button",{name:"All"}));await user.click(screen.getByRole("button",{name:"Start a session"}));expect(navigate).toHaveBeenCalledWith("/learn");await user.click(screen.getByRole("button",{name:"Dismiss"}));expect(screen.getByText("No reminders yet")).toBeInTheDocument();await waitFor(()=>expect(vi.mocked(reminderRepository.save).mock.calls.at(-1)?.[0].items).toEqual([]));});
 it("explains storage failure without claiming a saved schedule",async()=>{const user=userEvent.setup();vi.mocked(reminderRepository.save).mockRejectedValue(Error("full"));render(<NotificationsPage reminders onNavigate={()=>{}}/>);await screen.findByRole("switch");await user.click(screen.getByRole("switch"));await user.click(screen.getByRole("button",{name:"Save changes"}));await screen.findByText(/Changes apply for this visit/);expect(screen.queryByText("Reminders saved on this device.")).not.toBeInTheDocument();});

  it("accepts a compact time from a phone number pad and uses keyboard filters", async () => {
    const state = emptyReminders();
    state.items = [{ id: "read", due: Date.now(), read: true }];
    vi.mocked(reminderRepository.load).mockResolvedValue({ state, notice: "" });
    const user = userEvent.setup();
    const app = render(<NotificationsPage reminders onNavigate={vi.fn()} />);
    await user.click(await screen.findByRole("switch"));
    const input = screen.getByRole("textbox", { name: "Reminder time" });
    await user.clear(input);
    await user.type(input, "0830");
    await user.tab();
    expect(input).toHaveValue("08:30");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Reminders saved on this device.");
    expect(vi.mocked(reminderRepository.save).mock.calls[0][0].schedule.time).toBe("08:30");
    app.rerender(<NotificationsPage reminders={false} onNavigate={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "All" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Unread" })).toHaveFocus();
    expect(screen.getByText("All caught up")).toBeVisible();
  });

  it("offers one route to reminders when empty and reveals schedule fields only when enabled", async () => {
    const user = userEvent.setup();
    const app = render(<NotificationsPage reminders={false} onNavigate={vi.fn()} />);
    await screen.findByRole("heading", { name: "No reminders yet" });
    expect(screen.queryByRole("group", { name: "Inbox filter" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("link").filter(link => link.getAttribute("href") === "/settings/reminders")).toHaveLength(1);
    app.rerender(<NotificationsPage reminders onNavigate={vi.fn()} />);
    expect(screen.queryByRole("textbox", { name: "Reminder time" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("switch"));
    expect(screen.getByRole("textbox", { name: "Reminder time" })).toHaveValue("18:00");
    expect(screen.getAllByRole("checkbox")).toHaveLength(7);
  });

  it("allows an enabled reminder to be switched off after an invalid time edit", async () => {
    const user = userEvent.setup();
    const state = emptyReminders();
    state.schedule = { ...state.schedule, enabled: true, since: Date.now(), time: "17:15" };
    vi.mocked(reminderRepository.load).mockResolvedValue({ state, notice: "" });
    render(<NotificationsPage reminders onNavigate={vi.fn()} />);
    const input = await screen.findByRole("textbox", { name: "Reminder time" });
    await user.clear(input);
    await user.type(input, "2599");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(input).toHaveFocus();
    expect(input).toHaveAccessibleDescription(/00:00 to 23:59/);
    expect(reminderRepository.save).not.toHaveBeenCalled();
    await user.click(screen.getByRole("switch"));
    expect(input).toBeDisabled();
    expect(input).toHaveValue("17:15");
    expect(screen.queryByRole("alert")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByText("Reminders saved on this device.");
    expect(vi.mocked(reminderRepository.save).mock.calls[0][0].schedule).toMatchObject({ enabled: false, time: "17:15" });
  });

  it("collects a due reminder once when React remounts the inbox", async () => {
    const state = emptyReminders();
    state.schedule = { enabled: true, days: [0, 1, 2, 3, 4, 5, 6], time: "00:00", since: 0 };
    vi.mocked(reminderRepository.load).mockResolvedValue({ state, notice: "" });
    render(<StrictMode><NotificationsPage reminders={false} onNavigate={vi.fn()} /></StrictMode>);
    await screen.findByRole("heading", { name: "Learning reminder" });
    expect(reminderRepository.save).toHaveBeenCalledTimes(1);
  });

  it("shares one session action and keeps focus when removing reminders", async () => {
    const state = emptyReminders();
    state.items = [
      { id: "new", due: Date.now(), read: false },
      { id: "old", due: Date.now() - 86400000, read: false },
    ];
    vi.mocked(reminderRepository.load).mockResolvedValue({ state, notice: "" });
    const user = userEvent.setup();
    render(<NotificationsPage reminders={false} onNavigate={vi.fn()} />);
    await screen.findByRole("button", { name: "Start a session" });
    const dismissals = screen.getAllByRole("button", { name: "Dismiss" });
    expect(dismissals).toHaveLength(2);
    await user.click(dismissals[0]);
    expect(screen.getByRole("listitem")).toHaveFocus();
    await user.click(dismissals[1]);
    expect(screen.getByRole("heading", { name: "Inbox" })).toHaveFocus();
  });
});
