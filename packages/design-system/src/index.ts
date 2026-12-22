import tokens from "./tokens.json";
export * from "./element-studies";
export * from "./reference-content";

/** Platform-neutral authority. Generate CSS with npm run design:tokens. */
export const foundation = tokens;
export const learningLight = tokens.color.light;
export const learningDark = tokens.color.dark;
export type LearningTheme = { [K in keyof typeof learningLight]: string };
export type ActionVariant = "primary" | "secondary" | "quiet";
export type Choice<T extends string = string> = { value: T; label: string; disabled?: boolean };

export const designPrinciples = [
  { title: "The learning comes first", detail: "Keep the next action and the learning material visible. Use divided rows for collections and one surface for a focused session." },
  { title: "One clear decision", detail: "Use one primary action in a local decision area. Use secondary actions for alternatives and quiet actions for navigation." },
  { title: "Text has room", detail: "Let labels wrap. Grow controls with their content and stack paired choices when text gets larger." },
  { title: "State tells the truth", detail: "Explain what was saved, what is unavailable and how to recover. Show local learning records without claiming mastery or sync." },
] as const;
