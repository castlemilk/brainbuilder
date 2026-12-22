import { describe, it, expect } from "vitest";
import { dailyGoalSnapshot, offsetStudyDate } from "./daily-goals";
import { emptyAdaptiveState, localStudyDate, readAdaptiveState, recordMicroLesson } from "./adaptive";
import { activityRecordIsReadable } from "./achievements";
import { readLearningPreferences } from "./preferences";
const at = (date: string) => new Date(`${date}T12:00:00`).getTime();
describe("daily practice and learning days", () => {
  it("counts actual confidence completions including repeats, independently of score and XP", () => {
    let state = recordMicroLesson(emptyAdaptiveState(), "idea", 0, "again", at("2026-11-13"));
    state = recordMicroLesson(state, "idea", 0, "again", at("2026-11-13"));
    expect(dailyGoalSnapshot(state, 2, at("2026-11-13"))).toMatchObject({ count: 2, exact: true, reached: true, current: 1 });
    expect(dailyGoalSnapshot(state, 4, at("2026-11-13"))).toMatchObject({ count: 2, reached: false, current: 1 });
    expect(readAdaptiveState(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });
  it("preserves old records as lower bounds and never invents historical counts", () => {
    const state = { ...emptyAdaptiveState(), studyDates: ["2026-11-12", "2026-11-13"] };
    expect(dailyGoalSnapshot(state, 2, at("2026-11-13"))).toMatchObject({count:1,exact:false,reached:false,current:2});
    const next=recordMicroLesson(state,"idea",1,"okay",at("2026-11-13"));
    expect(dailyGoalSnapshot(readAdaptiveState(next),2,at("2026-11-13"))).toMatchObject({count:2,exact:false,reached:true});
    const tomorrow=recordMicroLesson(next,"idea",1,"okay",at("2026-11-14"));
    expect(dailyGoalSnapshot(tomorrow,2,at("2026-11-14"))).toMatchObject({count:1,exact:true,reached:false});
  });
  it("keeps yesterday's streak available today, then resets across a missed day", () => {
    const state={...emptyAdaptiveState(),studyDates:["2026-11-10","2026-11-11","2026-11-12"]};
    expect(dailyGoalSnapshot(state,1,at("2026-11-13"))).toMatchObject({current:3,longest:3,practicedToday:false,count:0,exact:true});
    expect(dailyGoalSnapshot(state,1,at("2026-11-14"))).toMatchObject({current:0,longest:3});
  });
  it("deduplicates, ignores future/invalid dates and handles leap/year/DST calendar boundaries", () => {
    expect(offsetStudyDate("2024-03-01",-1)).toBe("2024-02-29");
    expect(offsetStudyDate("2026-01-01",-1)).toBe("2025-12-31");
    const state={...emptyAdaptiveState(),studyDates:["2026-10-03","2026-10-04","2026-10-04","2026-10-05","2027-01-01","2026-02-30"]};
    const snapshot=dailyGoalSnapshot(state,4,at("2026-10-05"));
    expect(snapshot).toMatchObject({current:3,longest:3,count:1,exact:false});
    expect(snapshot.week).toHaveLength(7);expect(snapshot.week.filter(d=>d.practiced)).toHaveLength(3);
    expect(snapshot.today).toBe(localStudyDate(at("2026-10-05")));
  });
  it("retains no more than 365 dates/count entries and rejects malformed aggregates without losing legacy compatibility", () => {
    let state=emptyAdaptiveState();for(let i=0;i<370;i++)state=recordMicroLesson(state,"idea",0,"again",at(offsetStudyDate("2025-01-01",i)));
    expect(state.studyDates).toHaveLength(365);expect(Object.keys(state.dailyPractice!)).toHaveLength(365);
    expect(activityRecordIsReadable(state)).toBe(true);
    expect(activityRecordIsReadable({...emptyAdaptiveState(),dailyPractice:{"2026-11-13":{count:1,exact:true}}})).toBe(false);
    for(const bad of [null,[],{"2026-11-13":{count:1.5,exact:true}},{"2026-02-30":{count:1,exact:true}},{"2026-11-13":{count:1,exact:"yes"}}])expect(activityRecordIsReadable({...state,dailyPractice:bad})).toBe(false);
    expect(activityRecordIsReadable(emptyAdaptiveState())).toBe(true);
  });
  it("defaults legacy targets without replacing motion and rejects unsupported goals", () => {
    expect(readLearningPreferences({version:1,motion:"reduced"})).toEqual({version:1,motion:"reduced"});
    expect(readLearningPreferences({version:1,motion:"reduced",dailyGoal:4})).toEqual({version:1,motion:"reduced",dailyGoal:4});
    expect(()=>readLearningPreferences({version:1,motion:"system",dailyGoal:3})).toThrow();
  });
});
