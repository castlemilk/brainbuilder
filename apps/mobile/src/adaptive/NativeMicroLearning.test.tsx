import { fireEvent, render } from "@testing-library/react-native";
import { microLessons } from "@brainbuilder/learning-model";
import { NativeGame } from "./NativeMicroLearning";

describe("native concept games", () => {
  it("checks predictions and provides corrective feedback", async () => {
    const next = jest.fn(); const game = microLessons[0].games[0];
    const app = await render(<NativeGame game={game} onNext={next} />);
    await fireEvent.press(app.getByLabelText("Only the first item")); await fireEvent.press(app.getByLabelText("Check my answer"));
    expect(app.getByText(game.explanation)).toBeTruthy();
    await fireEvent.press(app.getByLabelText("Continue")); expect(next).toHaveBeenCalledWith(false);
  });
  it("matches concepts to meanings using native tap controls", async () => {
    const next = jest.fn(); const game = microLessons[0].games[1]; if (game.kind !== "match") throw new Error();
    const app = await render(<NativeGame game={game} onNext={next} />);
    for (const pair of game.pairs) { await fireEvent.press(app.getByLabelText(pair.term)); await fireEvent.press(app.getByLabelText(pair.meaning)); }
    await fireEvent.press(app.getByLabelText("Check my answer")); await fireEvent.press(app.getByLabelText("Continue")); expect(next).toHaveBeenCalledWith(true);
  });
  it("builds sequences and allows a misplaced step to be removed", async () => {
    const next = jest.fn(); const game = microLessons[0].games[2]; if (game.kind !== "order") throw new Error();
    const app = await render(<NativeGame game={game} onNext={next} />);
    await fireEvent.press(app.getByLabelText(game.items[1])); await fireEvent.press(app.getByLabelText(`Remove step 1: ${game.items[1]}`));
    for (const item of game.items) await fireEvent.press(app.getByLabelText(item));
    await fireEvent.press(app.getByLabelText("Check my answer")); await fireEvent.press(app.getByLabelText("Continue")); expect(next).toHaveBeenCalledWith(true);
  });
});
