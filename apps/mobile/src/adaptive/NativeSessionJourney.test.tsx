import { fireEvent, render, waitFor, act } from "@testing-library/react-native";
import { emptyAdaptiveState, type MicroLesson } from "@brainbuilder/learning-model";
import { NativeMicroLearning } from "./NativeMicroLearning";
import { loadNativeLearning, saveNativeLearning } from "./storage";
jest.mock("./storage",()=>({loadNativeLearning:jest.fn(),saveNativeLearning:jest.fn()}));
const lesson:MicroLesson={id:"session-review-check",subject:"Review",title:"A small practice record",idea:"Practice first, then reflect.",example:"Try three checks.",takeaway:"Return after a gap.",games:[0,1,2].map(i=>({kind:"choice" as const,prompt:`Check ${i+1}`,options:["Ready","Not yet"],answer:0,explanation:"Ready is the correct option."}))};
beforeEach(()=>{jest.clearAllMocks();jest.mocked(loadNativeLearning).mockResolvedValue({state:emptyAdaptiveState(),custom:[lesson]});jest.mocked(saveNativeLearning).mockResolvedValue(undefined);});
async function reachReflection(guided=false){const app=await render(<NativeMicroLearning initialLessonId={lesson.id}/>);await waitFor(()=>expect(app.getByLabelText("Try it in a game")).toBeTruthy());await fireEvent.press(app.getByLabelText("Try it in a game"));for(let i=0;i<3;i++){if(guided&&i===1)await fireEvent.press(app.getByLabelText("Show explanation"));await fireEvent.press(app.getByLabelText(guided&&i===0?"Not yet":"Ready"));await fireEvent.press(app.getByLabelText("Check my answer"));await fireEvent.press(app.getByLabelText("Continue"));}return app;}
it("completes once, records confidence and check count, and opens a real review session",async()=>{const app=await reachReflection();await fireEvent.press(app.getByLabelText("I can explain it — Give it more time"));await waitFor(()=>expect(app.getByText("Progress saved on this device.")).toBeTruthy());expect(app.getByText("3 of 3 checks without help")).toBeTruthy();expect(app.getByText("I can explain it")).toBeTruthy();expect(saveNativeLearning).toHaveBeenCalledTimes(1);expect(jest.mocked(saveNativeLearning).mock.calls[0][0].state.completedSessions).toBe(1);await fireEvent.press(app.getByLabelText("See my next steps"));expect(app.getByRole("header",{name:"Next steps"})).toBeTruthy();await fireEvent.press(app.getByLabelText(new RegExp(`^Practice ${lesson.title}`)));expect(app.getByText("The idea")).toBeTruthy();});
it("distinguishes guided answers and waits for persistence before reporting its outcome",async()=>{let reject!:()=>void;jest.mocked(saveNativeLearning).mockImplementation(()=>new Promise((_,fail)=>{reject=()=>fail(Error("Review write failure"));}));const app=await reachReflection(true);await fireEvent.press(app.getByLabelText("Still fuzzy — Review again soon"));expect(app.getByText("1 of 3 checks without help")).toBeTruthy();expect(app.getByText("Saving progress…")).toBeTruthy();expect(app.queryByText("Progress saved on this device.")).toBeNull();await act(async()=>reject());await waitFor(()=>expect(app.getByText("Progress is available for this visit. This device could not save the change.")).toBeTruthy());await fireEvent.press(app.getByLabelText("See my next steps"));expect(app.getByText(/Your progress is available this visit/)).toBeTruthy();expect(app.queryByText(/Progress saved on this device/)).toBeNull();});
/* The frames are held back by hand, so a slow computer can't let one through before the session closes. */
it("drops the scroll it had planned when the session closes",async()=>{
  const waiting=new Map<number,FrameRequestCallback>();let number=0;
  const ask=jest.spyOn(global,"requestAnimationFrame").mockImplementation(callback=>{waiting.set(++number,callback);return number;}),drop=jest.spyOn(global,"cancelAnimationFrame").mockImplementation(frame=>{if(frame!=null)waiting.delete(frame);});
  const onTop=jest.fn(),letGo=()=>{const ready=[...waiting.values()];waiting.clear();ready.forEach(callback=>callback(0));};
  try{
    const app=await render(<NativeMicroLearning initialLessonId={lesson.id} onTop={onTop}/>);await waitFor(()=>expect(app.getByLabelText("Try it in a game")).toBeTruthy());
    await act(async()=>letGo());expect(onTop).toHaveBeenCalled();onTop.mockClear();
    await fireEvent.press(app.getByLabelText("Try it in a game"));expect(waiting.size).toBeGreaterThan(0);
    await app.unmount();letGo();expect(onTop).not.toHaveBeenCalled();
  }finally{ask.mockRestore();drop.mockRestore();}
});
