import { checkHere, type CheckResult } from "@brainbuilder/courseware/practice";
import type { Language } from "@brainbuilder/courseware/runner";
import { casesHere, type CodingProblem } from "@brainbuilder/learning-model";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "../design/components";
import { Rich } from "../design/course";
import { Check } from "../design/icons/glyphs";
import { answerFor, shownValue } from "../workbench/work";

/** Checks an answer on this device, with cases that aren't on the page and one that's too big for a slow way. */
export function useHereCheck(problem: CodingProblem) {
  const [result, setResult] = useState<CheckResult>(), [busy, setBusy] = useState(false), timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const clear = () => { window.clearTimeout(timer.current); setBusy(false); setResult(undefined); };
  function check(language: Language, code: string, onPassed?: () => void) {
    setBusy(true);
    // A breath first, so the page can say it's checking before it's busy doing it.
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { const next = checkHere({ language, code, name: problem.functionName, answer: answerFor(problem, language).answer, ...casesHere(problem)! }); setResult(next); setBusy(false); if (next.passed) onPassed?.(); }, 30);
  }
  return { result, busy, check, clear };
}
export function HereCheck({ problem, language, code, onPassed, children }: { problem: CodingProblem; language: Language; code: string; onPassed?: () => void; /** What to do once it's right. */ children?: ReactNode }) {
  const { result, busy, check, clear } = useHereCheck(problem);
  // What was said about the old code says nothing about the new.
  useEffect(clear, [code, language]); // eslint-disable-line react-hooks/exhaustive-deps
  return <><Button variant="secondary" disabled={busy} onClick={() => check(language, code, onPassed)}><Check size={20} aria-hidden="true" />{busy ? "Checking…" : "Check it"}</Button>
    <div className="iv-live" aria-live="polite">{result && <HereVerdict result={result}>{children}</HereVerdict>}</div></>;
}
export function HereVerdict({ result, children }: { result: CheckResult; children?: ReactNode }) {
  const { cases, big, passed } = result, missed = cases.find((one) => !one.right), right = cases.filter((one) => one.right).length;
  return <div className="practice-verdict" data-won={passed || undefined}>
    {passed ? <><p><strong>Right.</strong> All {cases.length} cases{big ? `, and it was quick enough on ${big.says}` : ""}.</p>{children}</>
      : missed?.trouble && missed.trouble.kind !== "running" ? <p><strong>{missed.trouble.kind === "long" ? "It never finishes." : "It can’t run yet."}</strong> {missed.trouble.line ? `Line ${missed.trouble.line}. ` : ""}<Rich flat>{missed.trouble.says}</Rich></p>
      : missed ? <><p><strong>{right} of {cases.length} right.</strong> It missed “{missed.label}”.</p><dl className="iv-missed"><div><dt>Given</dt><dd><code>{missed.args.map(shownValue).join(" and ")}</code></dd></div><div><dt>It gave back</dt><dd>{missed.trouble ? <Rich flat>{missed.trouble.says}</Rich> : <code>{shownValue(missed.result)}</code>}</dd></div><div><dt>It should be</dt><dd><code>{shownValue(missed.expected)}</code></dd></div></dl></>
      : big?.slow ? <><p><strong>Right, but slow.</strong> It got all {cases.length} small ones. On {big.says} it did {big.stopped ? `more than ${big.times}` : big.times} times the work a quick answer does.</p><p>Look for what it’s doing again and again.</p></>
      : <p><strong>Nearly.</strong> It got the small ones, and went wrong on {big?.says}.{big?.trouble && <> <Rich flat>{big.trouble.says}</Rich></>}</p>}
  </div>;
}
