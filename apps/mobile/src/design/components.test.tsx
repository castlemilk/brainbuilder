import { render, fireEvent } from "@testing-library/react-native";
import { Button, ChoiceGroup, SearchField } from "./components";

it("keeps busy native actions named and disabled", async () => {
  const press=jest.fn(),app=await render(<Button label="Save report" loading onPress={press}/>);
  expect(app.getByRole("button",{name:"Save report"}).props.accessibilityState).toEqual({busy:true,disabled:true});
  await fireEvent.press(app.getByRole("button")); expect(press).not.toHaveBeenCalled();
});
it("reports the selected choice and keeps disabled choices inert", async () => {
  const change=jest.fn(),app=await render(<ChoiceGroup label="Timing" choices={[{value:"due",label:"Due now"},{value:"future",label:"Upcoming",disabled:true}]} value="due" onChange={change}/>);
  expect(app.getByLabelText("Due now").props.accessibilityState.selected).toBe(true);
  await fireEvent.press(app.getByLabelText("Upcoming")); expect(change).not.toHaveBeenCalled();
  await fireEvent.press(app.getByLabelText("Due now")); expect(change).toHaveBeenCalledWith("due");
});
it("clears the controlled query without altering its owner", async () => {
  const change=jest.fn(),app=await render(<SearchField label="Find a subject" value="Algorithms" onChange={change}/>);
  await fireEvent.press(app.getByLabelText("Clear find a subject")); expect(change).toHaveBeenCalledWith("");
  await app.rerender(<SearchField label="Find a subject" value="" onChange={change} error="Subjects unavailable"/>);
  expect(app.getByText("Subjects unavailable")).toBeTruthy(); expect(app.queryByLabelText("Clear find a subject")).toBeNull();
});
