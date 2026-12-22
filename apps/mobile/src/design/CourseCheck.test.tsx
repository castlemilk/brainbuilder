import { fireEvent, render } from "@testing-library/react-native";
import type { QuizBlock } from "@brainbuilder/courseware";
import { CourseCheck } from "./CourseCheck";
import { LessonPosition } from "./reference-components";
const block:QuizBlock={id:"check",kind:"quiz",modality:"practice",title:"Check",question:"Which half?",options:[{id:"left",label:"Exclude the lower half"},{id:"right",label:"Exclude the upper half"}],correctOptionId:"left",feedback:"Keep the target.",incorrectFeedback:"That removes the target.",xp:10};
it("exposes radio selection without assessment until explicit check, and supports another attempt",async()=>{
 const answer=jest.fn();const app=await render(<CourseCheck block={block} onAnswer={answer}/>);
 await fireEvent.press(app.getByRole("radio",{name:"Exclude the upper half"}));expect(answer).not.toHaveBeenCalled();expect(app.getByRole("radio",{name:"Exclude the upper half"}).props.accessibilityState.checked).toBe(true);await fireEvent.press(app.getByRole("button",{name:"Check answer"}));expect(answer).toHaveBeenLastCalledWith("check","right");
 await app.rerender(<CourseCheck block={block} onAnswer={answer} result={{correct:false,xpAwarded:0,feedback:block.incorrectFeedback!}}/>);expect(app.getByText("That removes the target.")).toBeTruthy();
 await fireEvent.press(app.getByRole("radio",{name:"Exclude the lower half"}));expect(app.queryByText("That removes the target.")).toBeNull();await fireEvent.press(app.getByRole("button",{name:"Check answer"}));expect(answer).toHaveBeenLastCalledWith("check","left");
});
it("names the current authored position without marking completion",async()=>{
 const app=await render(<LessonPosition steps={["Read the idea","Check the reasoning"]} current={1} compact label="Material position"/>);expect(app.getByRole("progressbar").props.accessibilityValue).toMatchObject({min:1,max:2,now:2,text:"Step 2 of 2: Check the reasoning"});expect(app.getByText("Step 2 of 2 · Check the reasoning")).toBeTruthy();
});
