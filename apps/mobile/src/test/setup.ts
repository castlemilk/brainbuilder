// The phone runs its own screens in Hermes, which has less of `Intl` than Node. A test that leans on the rest would pass
// here and stop the app opening on a phone.
for (const missing of ["ListFormat", "RelativeTimeFormat", "PluralRules", "DisplayNames", "Segmenter", "Locale", "DurationFormat"]) delete (Intl as unknown as Record<string, unknown>)[missing];

// Expo builds a DOM component as a page of its own, so Jest only ever sees the phone's side of it. A test can still
// play the page's part, through the props this was given.
jest.mock("../phone/Surface", () => jest.fn(() => null));
