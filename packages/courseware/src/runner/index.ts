import type { Call, RunOptions, Trace } from "./record";
import { runJavaScript } from "./javascript";
import { runPython } from "./python";
import { cpp, go, java } from "./typed/tongue";
import { plainFrom } from "./typed/typescript";

export * from "./record";
export { runJavaScript } from "./javascript";
export { runPython } from "./python";
export { plainFrom };
/** Every language that runs line by line in the page. */
export const languages = ["javascript", "python", "typescript", "java", "cpp", "go"] as const;
export type Language = (typeof languages)[number];
const tongues = { java, cpp, go };
export function run(language: Language, code: string, call: Call, options?: RunOptions): Trace {
  switch (language) {
    case "python": return runPython(code, call, options);
    case "javascript": return runJavaScript(code, call, options);
    case "typescript": return runJavaScript(code, call, options, undefined, plainFrom);
    default: return runJavaScript(code, call, options, tongues[language]);
  }
}
export * from "./draw";
