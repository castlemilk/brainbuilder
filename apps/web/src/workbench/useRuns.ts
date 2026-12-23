import { drawer, run, same, type Language, type Trace } from "@brainbuilder/courseware/runner";
import { useEffect, useMemo, useState } from "react";
import type { Example, Work } from "./work";

export type Verdict = { example: Example; right?: boolean; result?: unknown; trouble?: Trace["trouble"] };
/**
 * Runs the code here in the page every time it settles, with no server. The one being watched keeps its steps, and the
 * others only their answers.
 */
export function useRuns(work: Work, language: Language, code: string, watching: Example) {
  const [settled, setSettled] = useState({ code, language, asked: false });
  useEffect(() => {
    if (settled.code === code && settled.language === language) return;
    const timer = window.setTimeout(() => setSettled({ code, language, asked: false }), 700);
    return () => window.clearTimeout(timer);
  }, [code, language, settled]);
  const call = work.call[settled.language], untouched = work.empty && settled.code.trim() === work.start[settled.language].trim();
  const trace = useMemo(() => run(settled.language, settled.code, { name: call, args: watching.args }), [settled, call, watching]);
  const verdicts = useMemo<readonly Verdict[]>(() => [...work.examples, ...(work.examples.includes(watching) ? [] : [watching])].map((example) => {
    // If one never ends, the others won't either, and there's no need to wait for each of them to prove it.
    const { result, trouble } = example === watching || trace.trouble?.kind === "long" || trace.trouble?.kind === "spelling" ? trace : run(settled.language, settled.code, { name: call, args: example.args }, { quiet: true, limit: 200_000 });
    if (untouched) return { example };
    return { example, ...(trouble ? { trouble, ...(example.expected && { right: false }) } : { result, ...(example.expected && { right: same(result, example.expected.value) }) }) };
  }), [settled, call, watching, work, trace, untouched]);
  // While a line's half written there's nothing to draw, so the last run that worked stays up.
  const [last, setLast] = useState<{ trace: Trace; code: string }>();
  const good = trace.steps.length > 0;
  useEffect(() => { if (good) setLast({ trace, code: settled.code }); }, [good, trace, settled.code]);
  const drawn = good ? trace : last?.trace ?? trace, drawnCode = good ? settled.code : last?.code ?? settled.code;
  const draw = useMemo(() => drawer(drawn, drawnCode), [drawn, drawnCode]);
  return { trace, drawn, old: !good, draw, verdicts, waiting: settled.code !== code || settled.language !== language, asked: settled.asked, untouched: Boolean(untouched), runNow: () => setSettled({ code, language, asked: true }) };
}
