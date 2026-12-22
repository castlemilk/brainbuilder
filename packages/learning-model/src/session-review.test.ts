import { describe,it,expect } from "vitest";
import { completionDescription,reviewStatus,sessionResultLabel,type SessionResult } from "./session-review";
import { emptyAdaptiveState,recordMicroLesson } from "./adaptive";
describe("session review",()=>{
 it("reports first-attempt checks without turning confidence into correctness",()=>{const result:SessionResult={lessonId:"test",title:"Test",score:1/3,checks:3,confidence:"confident",dueAt:0};expect(sessionResultLabel(result)).toBe("1 of 3 checks without help");expect(sessionResultLabel({...result,checks:1,score:0})).toBe("0 of 1 check without help");expect(completionDescription(2)).toContain("2 ideas");});
 it("distinguishes new, scheduled and due ideas using the actual scheduling boundary",()=>{const state=recordMicroLesson(emptyAdaptiveState(),"test",1,"confident",1000),p=state.concepts.test;expect(reviewStatus()).toBe("New idea");expect(reviewStatus(p,p.dueAt-1)).toMatch(/^Review /);expect(reviewStatus(p,p.dueAt)).toBe("Review ready");});
});
