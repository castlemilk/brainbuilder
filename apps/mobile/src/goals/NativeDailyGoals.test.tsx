import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { emptyAdaptiveState, recordMicroLesson } from "@brainbuilder/learning-model";
import { PreferencesProvider } from "../settings/Preferences";
import { loadNativePreferences, saveNativePreferences } from "../settings/storage";
import { NativeDailyGoals } from "./NativeDailyGoals";
jest.mock("../settings/storage",()=>({loadNativePreferences:jest.fn(),saveNativePreferences:jest.fn()}));
const props={state:emptyAdaptiveState(),ready:true,unavailable:false,onBack:jest.fn(),onLearn:jest.fn(),onHelp:jest.fn()};
beforeEach(()=>{jest.clearAllMocks();jest.mocked(loadNativePreferences).mockResolvedValue({preferences:{version:1,motion:"reduced"},notice:""});jest.mocked(saveNativePreferences).mockResolvedValue();});
it("discards a draft, explicitly saves its replacement and retains motion",async()=>{
  const app=await render(<PreferencesProvider><NativeDailyGoals {...props}/></PreferencesProvider>);await waitFor(()=>expect(app.getByText("0 of 1 practice")).toBeTruthy());
  await fireEvent.press(app.getByLabelText("Change goal"));await fireEvent.press(app.getByLabelText("4 practices"));await fireEvent.press(app.getByLabelText("Back to daily goals"));expect(app.getByText("0 of 1 practice")).toBeTruthy();expect(saveNativePreferences).not.toHaveBeenCalled();
  await fireEvent.press(app.getByLabelText("Change goal"));await fireEvent.press(app.getByLabelText("2 practices"));await fireEvent.press(app.getByLabelText("Save goal"));await waitFor(()=>expect(app.getByText("Daily goal saved.")).toBeTruthy());expect(app.getByText("0 of 2 practices")).toBeTruthy();expect(saveNativePreferences).toHaveBeenCalledWith({version:1,motion:"reduced",dailyGoal:2});
});
it("shows a real reached goal, opens learning-day detail, returns and launches practice",async()=>{
  const state=recordMicroLesson(emptyAdaptiveState(),"idea",0,"again"),app=await render(<PreferencesProvider><NativeDailyGoals {...props} state={state}/></PreferencesProvider>);await waitFor(()=>expect(app.getByText("Daily goal reached")).toBeTruthy());await fireEvent.press(app.getByLabelText("Learning streak"));expect(app.getByText("1 consecutive learning day")).toBeTruthy();expect(app.getByText("Last seven days")).toBeTruthy();await fireEvent.press(app.getByLabelText("Back to daily goals"));expect(app.getByText("Daily goal reached")).toBeTruthy();await fireEvent.press(app.getByLabelText("Choose an idea"));expect(props.onLearn).toHaveBeenCalledTimes(1);
});
it("uses visit-only feedback on write failure and distinguishes unknown/loading from zero",async()=>{
  jest.mocked(saveNativePreferences).mockRejectedValue(new Error("blocked"));const app=await render(<PreferencesProvider><NativeDailyGoals {...props}/></PreferencesProvider>);await waitFor(()=>expect(app.getByText("0 of 1 practice")).toBeTruthy());await fireEvent.press(app.getByLabelText("Change goal"));await fireEvent.press(app.getByLabelText("2 practices"));await fireEvent.press(app.getByLabelText("Save goal"));await waitFor(()=>expect(app.getByText("Daily goal applies for this visit.")).toBeTruthy());expect(app.getByText(/Preferences apply for this visit, but could not be saved/)).toBeTruthy();
  await app.rerender(<PreferencesProvider><NativeDailyGoals {...props} ready={false}/></PreferencesProvider>);expect(app.queryByText("0 of 2 practices")).toBeNull();expect(app.getByRole("progressbar",{name:/Loading daily goals/})).toBeTruthy();await app.rerender(<PreferencesProvider><NativeDailyGoals {...props} unavailable/></PreferencesProvider>);expect(app.getByText("Practice records unavailable")).toBeTruthy();expect(app.queryByText("0 of 2 practices")).toBeNull();await fireEvent.press(app.getByLabelText("Open Help"));expect(props.onHelp).toHaveBeenCalledTimes(1);
});
