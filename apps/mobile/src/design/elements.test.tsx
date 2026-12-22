import { fireEvent, render } from "@testing-library/react-native";
import { NativeElementsWorkshop } from "./ElementsWorkshop";
import { HintDisclosure, TaskCheck } from "./elements";
jest.mock("../settings/Preferences",()=>({useReducedMotion:()=>false}));

it("retains example state through component sections and can restart the search",async()=>{
  const app=await render(<NativeElementsWorkshop/>);
  await fireEvent.press(app.getByLabelText("Next comparison"));await fireEvent.press(app.getByLabelText("Next comparison"));await fireEvent.press(app.getByLabelText("Next comparison"));
  expect(app.getByRole("header",{name:"Found 14"})).toBeTruthy();
  await fireEvent.press(app.getByLabelText("Supporting hints"));await fireEvent.press(app.getByLabelText("Why start at 8?"));
  await fireEvent.press(app.getByLabelText("Study choices"));await fireEvent.press(app.getByLabelText("Follow the search window"));
  await fireEvent.press(app.getByLabelText("Reduce motion in this preview"));await fireEvent.press(app.getByLabelText("Learning object"));
  expect(app.getByRole("header",{name:"Found 14"})).toBeTruthy();
  await fireEvent.press(app.getByLabelText("Start again"));expect(app.getByRole("header",{name:"Compare 8 with 14"})).toBeTruthy();
  await fireEvent.press(app.getByLabelText("Supporting hints"));expect(app.getByLabelText("Why start at 8?").props.accessibilityState.expanded).toBe(true);
  await fireEvent.press(app.getByLabelText("Study choices"));expect(app.getByLabelText("Follow the search window").props.accessibilityState.checked).toBe(true);
});
it("exposes checked state and blocks a disabled native choice",async()=>{
  const change=jest.fn(),app=await render(<TaskCheck label="Read a hint" checked={false} onCheckedChange={change}/>);
  await fireEvent.press(app.getByRole("checkbox"));expect(change).toHaveBeenCalledWith(true);
  await app.rerender(<TaskCheck label="Read a hint" checked disabled onCheckedChange={change}/>);await fireEvent.press(app.getByRole("checkbox"));expect(change).toHaveBeenCalledTimes(1);
});
it("hides collapsed hints and retains single-mode behavior",async()=>{
  const app=await render(<HintDisclosure items={[{id:"a",title:"One hint",content:"First explanation."},{id:"b",title:"Another hint",content:"Second explanation."}]} defaultOpen={["a"]} collapsible={false} reduceMotion/>);
  await fireEvent.press(app.getByLabelText("One hint"));expect(app.getByText("First explanation.")).toBeTruthy();
  await fireEvent.press(app.getByLabelText("Another hint"));expect(app.queryByText("First explanation.")).toBeNull();expect(app.getByText("Second explanation.")).toBeTruthy();
});
