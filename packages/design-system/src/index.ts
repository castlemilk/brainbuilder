import tokens from "./tokens.json";
import logoDrawing from "./logo.json";
export * from "./element-studies";
export * from "./reference-content";
export * from "./workshop";

/** Platform-neutral authority. Generate CSS with npm run design:tokens. */
export const foundation = tokens;
/** One drawing of the mark, shared by the web and native logo components. */
export const logo = logoDrawing;
export const learningLight = tokens.color.light;
export const learningDark = tokens.color.dark;
export type LearningTheme = { [K in keyof typeof learningLight]: string };
export type ActionVariant = "primary" | "secondary" | "quiet";
export type Choice<T extends string = string> = { value: T; label: string; disabled?: boolean };

export const designPrinciples = [
  { title: "Press red, watch yellow", detail: "Red is always something you press or turn. Yellow is what moves, lights up or gets finished. White is the machine, and blue is the bench it stands on." },
  { title: "Let them break it", detail: "Show the machine working first, then hand over the control that can make it fail. Explain after they’ve seen it happen." },
  { title: "One thing to do next", detail: "Each screen has one red key. Everything else is white or a link." },
  { title: "Depth is inside", detail: "A deeper explanation opens the same machine. It never sends anyone to a separate article." },
  { title: "Say only what’s true", detail: "A machine runs because its checks were passed. Nothing on the shelf is awarded for turning up, and nothing is taken away for a week off." },
] as const;
