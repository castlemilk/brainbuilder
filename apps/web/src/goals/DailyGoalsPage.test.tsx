import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it } from "vitest";
import { adaptiveStorageKey, learningPreferencesKey, emptyAdaptiveState, recordMicroLesson, localStudyDate } from "@brainbuilder/learning-model";
import App from "../App";
beforeEach(()=>{localStorage.clear();sessionStorage.clear();window.history.replaceState({},"","/progress");});
it("opens from Progress, cancels drafts, saves a goal and retains it after reload without losing motion",async()=>{
  localStorage.setItem(learningPreferencesKey,JSON.stringify({version:1,motion:"reduced"}));const user=userEvent.setup(),app=render(<App/>);
  await user.click(screen.getByRole("link",{name:/^Daily goal/}));expect(screen.getByText("0 of 1 practice")).toBeInTheDocument();
  await user.click(screen.getByRole("link",{name:/Change goal/}));await user.click(screen.getByRole("radio",{name:"4 practices"}));await user.click(screen.getByRole("link",{name:"Back to daily goals"}));expect(screen.getByText("0 of 1 practice")).toBeInTheDocument();
  await user.click(screen.getByRole("link",{name:/Change goal/}));await user.click(screen.getByRole("radio",{name:"2 practices"}));await user.click(screen.getByRole("button",{name:"Save goal"}));expect(screen.getByText("Daily goal saved.")).toBeInTheDocument();expect(screen.getByText("0 of 2 practices")).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem(learningPreferencesKey)!)).toEqual({version:1,motion:"reduced",dailyGoal:2});app.unmount();render(<App/>);expect(screen.getByText("0 of 2 practices")).toBeInTheDocument();
});
it("shows reached goals, a seven-day streak record, and an actual practice action",async()=>{
  localStorage.setItem(adaptiveStorageKey,JSON.stringify(recordMicroLesson(emptyAdaptiveState(),"binary-search-window",0,"again")));window.history.replaceState({},"","/goals");const user=userEvent.setup();render(<App/>);expect(screen.getByText("Daily goal reached")).toBeInTheDocument();await user.click(screen.getByRole("link",{name:/Learning streak/}));expect(screen.getByRole("heading",{name:"1 consecutive learning day"})).toBeInTheDocument();expect(screen.getByRole("list",{name:"Last seven learning days"}).children).toHaveLength(7);await user.click(screen.getByRole("link",{name:"Go to the bench"}));expect(screen.getByRole("heading",{name:"Your bench"})).toBeInTheDocument();
});
it("labels incomplete old counts and preserves corrupt activity and preferences",async()=>{
  const today=localStudyDate(Date.now());localStorage.setItem(adaptiveStorageKey,JSON.stringify({...emptyAdaptiveState(),studyDates:[today]}));localStorage.setItem(learningPreferencesKey,"broken");window.history.replaceState({},"","/goals");const user=userEvent.setup(),app=render(<App/>);expect(screen.getByText("At least 1 of 1 practice")).toBeInTheDocument();await user.click(screen.getByRole("link",{name:/Change goal/}));await user.click(screen.getByRole("radio",{name:"4 practices"}));await user.click(screen.getByRole("button",{name:"Save goal"}));expect(screen.getByText("Daily goal applies for this visit.")).toBeInTheDocument();expect(localStorage.getItem(learningPreferencesKey)).toBe("broken");app.unmount();localStorage.setItem(adaptiveStorageKey,"broken");render(<App/>);expect(screen.getByRole("heading",{name:"Practice records unavailable"})).toBeInTheDocument();expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();expect(localStorage.getItem(adaptiveStorageKey)).toBe("broken");
});
