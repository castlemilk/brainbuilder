import { askSite, siteAddress } from "../lib/outside";
import { plainFrom, type Language } from "@brainbuilder/courseware/runner";
import { checkedLanguages, codingProblems, runCodingProblem, type CodingProblem, type CheckedLanguage, type CodingRunResult } from "@brainbuilder/learning-model";
import { ArrowRight, Check, X } from "../design/icons/glyphs";
import { useEffect, useRef, useState } from "react";
import { ActionLink, Button } from "../design/components";
import { languageNames } from "../design/icons";
import type { Navigate } from "../lib/navigation";
import { isSuccessfulSubmission } from "./storage";

/** Where the code checker answers, when that isn’t the address this page came from. */
const checker = () => (import.meta.env.VITE_CODE_API_URL || import.meta.env.VITE_API_URL || siteAddress()) as string | undefined;
const away = "The full check runs on our server, and this page can’t reach it. Your code’s kept, and the examples still run here.";
/** The server knows five languages. TypeScript is JavaScript once the types are rubbed out. */
const asSent = (language: Language): CheckedLanguage => language === "typescript" ? "javascript" : language;
/** A server that hasn't had Java, C++ and Go added yet says so. Until it answers, only offer what every one of them can do. */
const always: readonly string[] = ["javascript", "python"];
/** The check that counts. It has cases nobody's shown, so it's marked on the server and nowhere else. */
export function FullCheck({ problem, language, code, onSolved, onNavigate }: { problem: CodingProblem; language: Language; code: string; onSolved: () => void; onNavigate: Navigate }) {
  const [state, setState] = useState<{ code: string; running?: true; result?: CodingRunResult; error?: string }>(), request = useRef<AbortController | null>(null), latest = useRef({ code, language });
  const [able, setAble] = useState(always), taken = able.includes(asSent(language)), asked = always.includes(asSent(language));
  latest.current = { code, language };
  useEffect(() => {
    if (asked) return;
    const controller = new AbortController();
    void checkedLanguages(checker(), { fetcher: askSite, signal: controller.signal }).then((languages) => { if (languages && !controller.signal.aborted) setAble(languages); });
    return () => controller.abort();
  }, [asked]);
  useEffect(() => () => request.current?.abort(), []);
  // Changing the code makes any answer about the old code worthless, whether it's back yet or not.
  useEffect(() => { request.current?.abort("changed"); request.current = null; setState(undefined); }, [code, language]);
  async function check() {
    if (request.current) return;
    if (!taken) return;
    let plain = code; if (language === "typescript") try { plain = plainFrom(code); } catch (problem) { setState({ code, error: (problem as Error).message }); return; }
    const controller = new AbortController(), sent = { code, language }, timer = setTimeout(() => controller.abort("timeout"), 65_000);
    request.current = controller; setState({ code, running: true });
    const stale = () => latest.current.code !== sent.code || latest.current.language !== sent.language;
    try {
      const result = await runCodingProblem(checker(), { problemId: problem.id, language: asSent(language), code: plain, mode: "submit" }, { fetcher: askSite, signal: controller.signal });
      if (stale() || controller.signal.aborted) return;
      setState({ code, result });
      if (isSuccessfulSubmission("submit", result) && result.total === problem.testCount) onSolved();
    } catch (failure) {
      if (stale() || controller.signal.reason === "changed") return;
      setState({ code, error: controller.signal.aborted ? (controller.signal.reason === "timeout" ? "That took too long to come back. Your code’s kept, so try again." : "Stopped.") : failure instanceof TypeError || (failure instanceof Error && /returned (404|405)|invalid result/.test(failure.message)) ? away : failure instanceof Error ? failure.message : away });
    } finally { clearTimeout(timer); if (request.current === controller) request.current = null; }
  }
  const { running, result, error } = state ?? {}, won = result && isSuccessfulSubmission("submit", result) && result.total === problem.testCount, next = codingProblems[codingProblems.findIndex((one) => one.id === problem.id) + 1];
  // The checker answers for every case and gives one reason for all of them: the code never got as far as running.
  const refused = result?.status === "error" && result.error && result.results.length ? result.error : undefined;
  const missed = result?.results.find((one) => !one.passed);
  if (!taken) return <p className="wb-small wb-nocheck">The full check doesn’t take {languageNames[language]} at the moment, so this can’t be marked as solved in it. JavaScript, TypeScript and Python can. Every example still runs here.</p>;
  return <>
    {running ? <Button variant="secondary" onClick={() => request.current?.abort("stopped")}><X size={19} aria-hidden="true" />Stop checking</Button> : <Button variant="secondary" onClick={() => { void check(); }}><Check size={20} aria-hidden="true" />Check it</Button>}
    {(running || error || result) && <div className="practice-verdict" data-won={won || undefined} aria-live="polite">
      {running && <p>Trying it on all {problem.testCount} cases, including {problem.hiddenTestCount} you haven’t seen.</p>}
      {error && <p role="alert">{error}</p>}
      {result && (won ? <><p><strong>Solved.</strong> It got all {result.total} right.</p>{next && <ActionLink href={`/practice/${next.id}`} onNavigate={onNavigate}>Next problem<ArrowRight size={19} aria-hidden="true" /></ActionLink>}</>
        : refused ? <><p><strong>It didn’t compile.</strong> The checker is stricter than this page, and it stopped here:</p><pre className="practice-refusal">{refused}</pre></>
        : <p><strong>{result.passed} of {result.total} right.</strong> {result.error ?? (missed ? (missed.hidden ? `It missed “${missed.label}”, one of the cases you can’t see. Look at the limits in the task for a clue.` : `It missed “${missed.label}”. Pick that one and watch what happens.`) : "")}</p>)}
    </div>}
  </>;
}
