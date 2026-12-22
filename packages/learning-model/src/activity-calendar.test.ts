import { describe,it,expect } from "vitest";
import { activityCalendar,activityPath,practiceDay,shiftActivityMonth,validActivityDate } from "./activity-calendar";
import { emptyAdaptiveState,recordMicroLesson } from "./adaptive";
const at=(date:string)=>new Date(`${date}T12:00:00`).getTime();
describe("learning calendar",()=>{
  it("aligns Monday-first leap months and crosses years using calendar arithmetic",()=>{
    const cal=activityCalendar(emptyAdaptiveState(),"2024-02",at("2024-03-15"));expect(cal.leading).toBe(3);expect(cal.days).toHaveLength(29);expect(cal.days[28].date).toBe("2024-02-29");expect(shiftActivityMonth("2026-01",-1)).toBe("2025-12");expect(shiftActivityMonth("2025-12",1)).toBe("2026-01");expect(validActivityDate("2026-02-29")).toBe(false);
  });
  it("bounds browsing to current month and at least twelve months, extending for older retained records",()=>{
    const state={...emptyAdaptiveState(),studyDates:["2020-01-02"]};const cal=activityCalendar(state,"2020-01",at("2026-11-13"));expect(cal.minMonth).toBe("2020-01");expect(cal.canPrevious).toBe(false);expect(cal.canNext).toBe(true);expect(activityCalendar(state,"2027-01",at("2026-11-13")).month).toBe("2026-11");expect(activityCalendar(emptyAdaptiveState(),undefined,at("2026-11-13")).minMonth).toBe("2025-12");
  });
  it("keeps exact and minimum counts distinct, deduplicates dates and suppresses future activity",()=>{
    const state=recordMicroLesson({...emptyAdaptiveState(),studyDates:["2026-11-09","2026-11-09","2026-11-14"]},"idea",0,"again",at("2026-11-13"));const before=JSON.stringify(state),cal=activityCalendar(state,"2026-11",at("2026-11-13"));expect(cal.history.map(d=>d.date)).toEqual(["2026-11-13","2026-11-09"]);expect(cal.history[0]).toMatchObject({count:1,exact:true,countLabel:"1 practice"});expect(cal.history[1]).toMatchObject({count:1,exact:false,countLabel:"At least 1 practice"});expect(cal.days.find(d=>d.date==="2026-11-14")).toMatchObject({future:true,practiced:false,count:0});expect(JSON.stringify(state)).toBe(before);
  });
  it("filters by month without inferring lesson or session events",()=>{
    let state=recordMicroLesson(emptyAdaptiveState(),"idea",1,"okay",at("2026-10-31"));state=recordMicroLesson(state,"idea",0,"again",at("2026-11-01"));state=recordMicroLesson(state,"idea",0,"again",at("2026-11-01"));const cal=activityCalendar(state,"2026-11",at("2026-11-13"));expect(cal.monthHistory).toHaveLength(1);expect(cal.monthHistory[0].countLabel).toBe("2 practices");expect(practiceDay(state,"2026-11-02")).toMatchObject({count:0,practiced:false,exact:true});
  });
  it("refreshes today across midnight while retaining a deliberately browsed month",()=>{
    const state={...emptyAdaptiveState(),studyDates:["2026-10-31"]};expect(activityCalendar(state,"2026-10",at("2026-11-01"))).toMatchObject({month:"2026-10",today:"2026-11-01"});expect(activityCalendar(state,undefined,at("2026-10-31")).month).toBe("2026-10");expect(activityCalendar(state,undefined,at("2026-11-01")).month).toBe("2026-11");
  });
  it("preserves day origin, month and filter in real links",()=>{expect(activityPath({view:"history",month:"2026-10",scope:"month",date:"2026-10-31"})).toBe("/activity/day/2026-10-31?month=2026-10&scope=month&from=history");expect(activityPath({view:"history",month:"2026-10",scope:"month"})).toBe("/activity/history?month=2026-10&scope=month");});
});
