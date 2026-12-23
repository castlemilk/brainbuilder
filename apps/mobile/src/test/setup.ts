// Expo builds a DOM component as a page of its own, so Jest only ever sees the phone's side of it. A test can still
// play the page's part, through the props this was given.
jest.mock("../phone/Surface", () => jest.fn(() => null));
