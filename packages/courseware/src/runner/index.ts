import type { Call, RunOptions, Trace } from "./record";
import { runJavaScript } from "./javascript";
import { runPython } from "./python";

export * from "./record";
export { runJavaScript } from "./javascript";
export { runPython } from "./python";
export type Language = "javascript" | "python";
export const run = (language: Language, code: string, call: Call, options?: RunOptions): Trace => (language === "python" ? runPython : runJavaScript)(code, call, options);
export * from "./draw";
