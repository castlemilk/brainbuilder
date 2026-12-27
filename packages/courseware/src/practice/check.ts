import { run, same, type Language, type Trouble } from "../runner";

export type CheckCase = { label: string; args: readonly unknown[]; expected: unknown };
/** A case too big for a slow way. `answer` is a good answer in the same language, so the two are counted alike. */
export type BigCase = { says: string; args: () => unknown[] };
export type CaseVerdict = { label: string; right: boolean; result?: unknown; expected: unknown; args: readonly unknown[]; trouble?: Trouble };
export type BigVerdict = { says: string; right: boolean; /** Right so far, but doing far more than it has to. */ slow?: boolean; /** How many times the work a good answer does. More than this means it was stopped. */ times: number; stopped?: boolean; trouble?: Trouble };
export type CheckResult = { cases: CaseVerdict[]; big?: BigVerdict; /** Every case, and the big one if there is one. */ passed: boolean };

/** Doing ten times the work is still the same way of doing it. Doing hundreds of times isn't. */
export const fairly = 14;
/** Runs every case here in the page. Nothing's sent anywhere. */
export function checkHere({ language, code, name, cases, big, answer }: { language: Language; code: string; name: string; cases: readonly CheckCase[]; big?: BigCase; answer: string }): CheckResult {
  const found: CaseVerdict[] = [];
  for (const { label, args, expected } of cases) {
    const { result, trouble } = run(language, code, { name, args }, { quiet: true, limit: 200_000 });
    found.push({ label, args, expected, right: !trouble && same(result, expected), ...(trouble ? { trouble } : { result }) });
    // Code that can't be read, or never ends, does the same every time.
    if (trouble && trouble.kind !== "running") break;
  }
  const right = found.length === cases.length && found.every((one) => one.right);
  if (!right || !big) return { cases: found, passed: right };
  const args = big.args(), good = run(language, answer, { name, args }, { quiet: true, limit: 20_000_000 }), limit = good.work * fairly + 5_000;
  const theirs = run(language, code, { name, args }, { quiet: true, limit }), times = Math.max(1, Math.round(theirs.work / good.work));
  const stopped = theirs.trouble?.kind === "long", slow = stopped || theirs.work > limit, fits = !theirs.trouble && same(theirs.result, good.result);
  return { cases: found, big: { says: big.says, right: fits && !slow, times, ...(slow && { slow }), ...(stopped && { stopped }), ...(theirs.trouble && !stopped && { trouble: theirs.trouble }) }, passed: fits && !slow };
}
