// Expo builds DOM components as a separate web bundle. Jest renders only the
// native host. Tests can exercise the bridge using the props passed to this mock.
jest.mock("../games/FortScene", () => jest.fn(() => null));
jest.mock("../workshop/MachineScene", () => jest.fn(() => null));
