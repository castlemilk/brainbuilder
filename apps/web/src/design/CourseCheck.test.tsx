import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import type { QuizBlock } from "@brainbuilder/courseware";
import { CourseCheck } from "./CourseCheck";
const block:QuizBlock={id:"check",kind:"quiz",modality:"practice",title:"Check",question:"Which half?",options:[{id:"left",label:"Exclude the lower half"},{id:"right",label:"Exclude the upper half"}],correctOptionId:"left",feedback:"Keep the target.",incorrectFeedback:"That removes the target.",xp:10};
it("keeps selection ungraded until explicit check and permits a new checked attempt",async()=>{
 const user=userEvent.setup(),answer=vi.fn();const view=render(<CourseCheck block={block} onAnswer={answer}/>);
 const check=screen.getByRole("button",{name:"Check answer"});expect(check).toBeDisabled();await user.click(screen.getByRole("radio",{name:"Exclude the upper half"}));expect(answer).not.toHaveBeenCalled();await user.click(check);expect(answer).toHaveBeenLastCalledWith("check","right");
 view.rerender(<CourseCheck block={block} onAnswer={answer} result={{correct:false,xpAwarded:0,feedback:block.incorrectFeedback!}}/>);expect(screen.getByRole("status")).toHaveTextContent("That removes the target.");expect(check).toBeDisabled();
 await user.click(screen.getByRole("radio",{name:"Exclude the lower half"}));expect(screen.getByRole("status")).not.toHaveTextContent("That removes the target.");expect(answer).toHaveBeenCalledTimes(1);await user.click(check);expect(answer).toHaveBeenLastCalledWith("check","left");
});
