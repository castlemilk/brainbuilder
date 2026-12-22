/** Snapshot the original DP path and all format decisions for independent review. */
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { initRun, checkRun } from "./content-pipeline.mjs";

const refresh = process.argv.includes("--refresh");
const directory = resolve(process.argv.slice(2).find(arg => arg !== "--refresh") ?? "content-studio/runs/dynamic-programming-20261005");
const bundle = await build({ entryPoints: ["packages/courseware/src/dynamic-programming.ts"], bundle: true, platform: "node", format: "esm", write: false });
const { dynamicProgrammingLessons: lessons, dynamicProgrammingSources: sources, dynamicProgrammingStages: stages } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);
const catalogHash = createHash("sha256").update(readFileSync("packages/learning-model/src/coding-public-catalog.json")).digest("hex");
const facts = {
  "mit-dp-foundations": "Lecture 19 pp2–3: memoization computes each distinct subproblem once; tabulation follows a topological dependency order; Fibonacci can retain two preceding values. The lesson conventions explicitly define F(0)=0 and F(1)=1 rather than silently adopting a different indexed base. Counting stairs has a different empty-state meaning. Constructed traces and changed-case challenges are independently calculated.",
  "mit-dp-prefixes": "Lecture 21 pp1,3–6: prefixes or suffixes can define smaller sequence states; two string positions create a product state space; capacity must be part of the knapsack state. Numeric capacities yield pseudo-polynomial costs. Unit-cost edit distance minimizes insertion/deletion/substitution cost; the printed maximum typo is not propagated. Boolean feasibility, counts and extrema have different neutral and unreachable values.",
  "mit-knapsack": "Recitation21 pp1–3: include/exclude choices use a state with the remaining item range and capacity. Taking an item moves to the next item range, so 0/1 availability must be preserved. O(nW) states/constant transition cost is pseudo-polynomial in numeric capacity. Original lesson traces derive a prefix-row version and independently compare descending compressed 0/1 updates with ascending unlimited reuse.",
  "mit-dp-2020": "Lecture16 pp1–3,8: common subsequence preserves order but allows skipped characters; states pair sequence positions, match extends a diagonal, mismatch chooses a skip. A state must retain the information required by its transition; constraining or expanding it can make smaller subproblems sufficient. The original path uses prefix lengths for LCS with independently calculated borders. Its exact minimum-coin cases are original derivations; this lecture's alternating coin game is not cited as coin change.",
  "mit-dp-reconstruction": "Lecture20 pp1,4–5: cost is the number of subproblems multiplied by work per state; computing a scalar optimum differs from recovering decisions. Parent choices can recover a solution. The original LCS lesson retains its full prefix table and states a deterministic tie policy; rolling rows alone do not store the information required by that direct backtracking procedure.",
  "mit-dp-costs": "2020 Recitation19 p1: a capacity W may take logarithmically many bits to encode, while a DP indexed by all capacities depends on numeric W. O(nW) therefore need not be polynomial in binary input length. The path counts its actual allocated states and transitions separately, without claiming measured runtime or ignoring reconstruction/output costs.",
};
const brief = {
  id: "dynamic-programming-20261005", topic: "Derive dynamic programming through progressively harder decisions", subject: "Algorithms: Dynamic Programming",
  audience: "Learners who can read a function, loop and array. Four stages move from a state/base case to dependencies, choices and independent implementation. Earlier lessons are explicit prerequisites. Table paging is a worked demonstration; graded decisions preserve first attempts, retries and help and do not claim lasting mastery.",
  objectives: lessons.map(lesson => ({ id: lesson.id, statement: lesson.objectives[0], prerequisites: lesson.prerequisites })),
  sources: sources.map(source => ({ id: source.id, location: `${source.url} — ${source.section}`, text: facts[source.id] })),
  provenance: { accessedAt: "2026-10-05", catalogHash, cases: "All teaching and challenge inputs are original instructional cases, not measurement or private grading data." },
};
const briefPath = resolve("content-studio/briefs/dynamic-programming-20261005.json");
mkdirSync(resolve("content-studio/briefs"), { recursive: true });
if (existsSync(directory) && !refresh) throw new Error("Retain this reviewed run; use --refresh for targeted revisions or choose a new directory.");
writeFileSync(briefPath, `${JSON.stringify(brief, null, 2)}\n`);
const run = refresh ? JSON.parse(readFileSync(resolve(directory, "run.json"), "utf8")) : initRun(briefPath, directory);
if (refresh) writeFileSync(resolve(directory, "run.json"), `${JSON.stringify({ ...run, brief }, null, 2)}\n`);
function save(path, value) {
  const target = resolve(directory, path);
  if (refresh && existsSync(target) && value.revision) {
    const previous = JSON.parse(readFileSync(target, "utf8"));
    const { revision: oldRevision, ...oldValue } = previous;
    const { revision: _revision, ...nextValue } = value;
    if (JSON.stringify(oldValue) === JSON.stringify(nextValue)) return;
    mkdirSync(resolve(directory, "history"), { recursive: true });
    writeFileSync(resolve(directory, "history", `${previous.id}-r${oldRevision}.json`), `${JSON.stringify(previous, null, 2)}\n`);
    value = { ...value, revision: oldRevision + 1 };
  }
  mkdirSync(resolve(target, ".."), { recursive: true });
  writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`);
}
const xml = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
function diagram(lesson) {
  const step = lesson.trace[lesson.trace.length - 1], board = step.board;
  const rowWidth = Math.max(140, ...board.rowLabels.map(label => String(label).length * 9 + 16));
  const columnWidth = Math.max(110, ...board.columnLabels.map(label => String(label).length * 8 + 24));
  const cellCenter = (columnWidth - 6) / 2;
  const width = rowWidth + board.columnLabels.length * columnWidth + 20, height = 115 + board.rowLabels.length * 42;
  const texts = [`<text x="12" y="24" font-size="17" font-weight="bold">${xml(step.title)}</text>`, '<text x="12" y="49" font-size="12">→ current state; * used dependency; ? not filled</text>'];
  board.columnLabels.forEach((label, column) => texts.push(`<text x="${rowWidth + column * columnWidth + cellCenter}" y="85" text-anchor="middle" font-size="13">${xml(label)}</text>`));
  board.cells.forEach((row, r) => {
    texts.push(`<text x="12" y="${113 + r * 42}" font-size="13">${xml(board.rowLabels[r])}</text>`);
    row.forEach((value, c) => {
      const current = board.activeCells?.some(([ar, ac]) => ar === r && ac === c), dependency = board.dependencyCells?.some(([dr, dc]) => dr === r && dc === c);
      texts.push(`<rect x="${rowWidth + c * columnWidth}" y="${92 + r * 42}" width="${columnWidth - 6}" height="36" rx="5" fill="${current ? '#e4d9fa' : dependency ? '#dceee9' : '#fff9eb'}" stroke="#746855"/>`);
      texts.push(`<text x="${rowWidth + c * columnWidth + cellCenter}" y="${114 + r * 42}" font-size="14" text-anchor="middle">${current ? '→ ' : dependency ? '* ' : ''}${xml(value === null ? '?' : value)}</text>`);
    });
  });
  const path = `media/${lesson.id}.svg`;
  mkdirSync(resolve(directory, "media"), { recursive: true });
  writeFileSync(resolve(directory, path), `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img"><title>${xml(lesson.title)}</title><desc>${xml(board.caption)}. ${xml(step.explanation)}</desc><rect width="100%" height="100%" fill="#f8f1e1"/><g font-family="system-ui,sans-serif" fill="#292317">${texts.join("")}</g></svg>\n`);
  return { path, step, board };
}
const comparisons = {
  "dp-memoization": { question: "When should the same recurrence be evaluated on demand or in table order?", explanation: "Both memoized recursion and bottom-up tabulation reuse the same subproblem definition and base cases. Memoization follows demanded states and carries a recursive call stack; tabulation explicitly iterates a valid dependency order and can avoid that stack. Fibonacci requests essentially every smaller index, so an iterative table works naturally. A sparse reachable state space can favor on-demand computation, while deep recursion can exceed a runtime's stack limit.", answer: "Use memoization when on-demand state exploration simplifies the recurrence and recursion depth is acceptable; use tabulation when a clear dependency order and iterative evaluation suit the state space. Neither changes the mathematical recurrence or repairs an invalid state." },
  "dp-rolling": { question: "What changes when a full Fibonacci table is replaced by two registers?", explanation: "For the scalar Fibonacci value, each update reads only the preceding two values. A full table retains all earlier answers with O(n) entries; two registers keep the same O(n) additions in O(1) entries, provided both old values are read before overwriting. The registers no longer offer random access to discarded earlier values. Arithmetic-bit costs are separate from counting retained entries.", answer: "Two registers suffice for this scalar recurrence because its live dependency width is two. Keep a full table or additional recovery information when later operations need discarded states; compression is a consequence of dependencies, not a universal DP rule." },
  "dp-loop-direction": { question: "Why do descending and ascending capacity updates answer different availability rules?", explanation: "Constructed comparison: one item weighs 2, is worth 5, and capacity is 4. Descending updates use the previous item layer and return 5 for an at-most-once item. Ascending updates may read an entry improved by that very item and return 10 for unlimited reuse. Both traverse capacity entries; the decisive criterion is whether a transition may use the current item again, not which loop style looks simpler.", answer: "Descend capacities for this compressed 0/1 state; ascend when the intended recurrence permits unlimited reuse. The shared input yields 5 versus 10 because item availability changed. A two-dimensional item-layer table can make the distinction explicit before compression." },
  "dp-edits": { question: "What distinguishes a longest shared subsequence from cheapest string edits?", explanation: "Constructed comparison: 'ab' and 'cab' share subsequence 'ab' of length 2, while transforming the first string into the second costs one insertion. Both problems pair prefix lengths. LCS maximizes retained matching length, with zero empty borders; unit-cost edits minimize insertion/deletion/substitution costs, with prefix-length empty borders. Equal coordinates do not make their values interchangeable.", answer: "Use the objective to choose the recurrence and borders: preserve the longest shared ordered sequence for LCS, or pay the fewest unit-cost edits for transformation. Here the respective outputs are 2 and 1, answering different questions." },
  "dp-reconstruct": { question: "When is a scalar LCS length insufficient?", explanation: "A length-only rolling-row implementation retains the optimum value but discards earlier table entries. Returning an actual matching subsequence also requires recovering decisions. The direct backtracking method in this lesson retains the full prefix table and defines how equal alternatives are resolved. Other reconstruction algorithms can trade memory for additional computation; a plain two-row length calculation does not automatically supply their decisions.", answer: "For the direct backtracking procedure, retain the table or explicit decision records and follow an optimal predecessor path. Treat a returned subsequence and its length as separate output contracts; do not claim that a scalar optimum already reconstructs the chosen solution." },
  "dp-complexity": { question: "Is numeric capacity the same size measure as its binary encoding?", explanation: "With n items and numeric capacity W, a usual capacity DP performs O(nW) work. The integer W itself needs only O(log(W+1)) bits to encode. A capacity increase can therefore multiply the indexed state space much faster than it increases the written input length. This explains why the same algorithm is called pseudo-polynomial rather than unconditionally polynomial in binary input size.", answer: "Count work in numeric W explicitly and distinguish it from encoding length. O(nW) can be useful for bounded capacities, but the word 'polynomial' requires stating the size measure; the lesson's constructed state counts are calculations, not benchmarks." },
};
const visuals = new Map(lessons.map(lesson => [lesson.id, diagram(lesson)]));
const questions = {
  "dp-state": "Why does the empty stair-climbing state count as one way instead of zero?",
  "dp-overlap": "Why does a smaller recursive argument still lead to repeated Fibonacci work?",
  "dp-memoization": "How can a stored zero be distinguished from a state that has never been computed?",
  "dp-tabulation": "Which stair-route cell can be computed next when the allowed moves are 1 or 3?",
  "dp-rolling": "Which two Fibonacci values must survive when an earlier table entry is discarded?",
  "dp-ending-here": "Why can the best subarray ending at the current element differ from the best seen anywhere?",
  "dp-min-coins": "Why must minimum-coin DP try every reachable final coin rather than always take the largest?",
  "dp-grid": "How does a blocked grid cell change the count of paths through its neighbors?",
  "dp-knapsack": "Why must an at-most-once knapsack transition read the previous item layer?",
  "dp-loop-direction": "How can reversing a capacity loop prevent a single item from being used twice?",
  "dp-word-boundaries": "Why is a dictionary word insufficient unless the preceding prefix is also reachable?",
  "dp-lcs": "How can skipping a character preserve a subsequence when contiguous matching would fail?",
  "dp-edits": "Why do empty-prefix edit costs differ from empty-prefix common-subsequence lengths?",
  "dp-reconstruct": "How can an optimal table value be traced back to an actual common subsequence?",
  "dp-complexity": "Why does a numeric capacity create more DP states than its encoded bit length suggests?",
  "dp-capstone": "How must boolean word segmentation change when the objective becomes the fewest words?",
};
const resolutions = {
  "dp-state": "There is exactly one route from stair zero to itself: take no moves. Its count is one because adding a legal final move to that empty route must create one route. A zero base would incorrectly erase routes that start there; negative stair positions still contribute zero.",
  "dp-overlap": "Different recursion branches reach the same Fibonacci index, so decreasing the argument guarantees termination but does not prevent overlap. For example, F(k-1) itself asks for F(k-2), which the parent also asks for. Cache by index to evaluate each distinct state once rather than repeat its whole subtree.",
  "dp-memoization": "Use key membership to distinguish absent from computed. A stored zero is the valid answer F(0), so testing truthiness would incorrectly treat it as missing. Save only completed results under the full state key and return them on later requests.",
  "dp-tabulation": "Compute an unfilled ways[i] only after ways[i-1] and, when i is at least three, ways[i-3] are available. Increasing i meets both dependencies because allowed moves are positive. A predecessor below zero contributes no route; ways[0]=1 starts the table. This is the 1-or-3 stair recurrence, not Fibonacci's 1-or-2 dependency.",
  "dp-rolling": "Keep F(i-2) and F(i-1) before the update. Compute their sum before overwriting either register, then shift to F(i-1) and F(i). Older values can be discarded for this scalar answer because no later transition reads them; requests for discarded states would need additional storage.",
  "dp-ending-here": "An ending-here segment must contain the current element; the best overall segment may end earlier. Compute the better of starting here and extending the previous ending-here segment, then compare that local answer with the saved global maximum. A negative element can lower the local answer while the global best stays unchanged.",
  "dp-min-coins": "Every exact solution has a final coin, so checking all legal final coins covers every possible solution. Read each smaller exact amount, discard unreachable predecessors and minimize one plus their counts. Taking only the largest coin can leave a costly remainder: for [1,3,4] and target six, 3+3 beats 4+1+1.",
  "dp-grid": "A blocked cell contributes zero paths because no valid route can enter it. Later cells sum the counts from their valid above and left neighbors, so routes that would pass through the obstacle disappear while alternative routes remain. The start contributes one only if it is unblocked, and missing neighbors contribute zero.",
  "dp-knapsack": "The previous item layer contains solutions that cannot already include the current item. Taking it once adds its value to a smaller-capacity state from that layer, while skipping reads the same-capacity previous-layer state. Reading a current-layer predecessor can allow the same item to be selected again and changes the problem.",
  "dp-loop-direction": "Descending capacities leave every lower predecessor in the old item layer until it is read. This preserves at-most-once use with one array. An ascending sweep can read a lower cell just improved by the current item and take it again, which represents unlimited reuse instead.",
  "dp-word-boundaries": "A final dictionary word completes a valid segmentation only when the prefix before it is already completely segmentable. Require both ok[start] and membership of text[start:end]. The empty prefix is reachable; a matching suffix following an unreachable prefix cannot make the entire prefix valid.",
  "dp-lcs": "A subsequence permits gaps while preserving order, so a mismatch can skip the final character of either prefix and retain the larger result. A match extends the diagonal by one. A contiguous substring cannot retain characters across such a gap and therefore needs a different state and transition.",
  "dp-edits": "Transforming a prefix of length i into an empty string requires i deletions, and building a length-j prefix from empty requires j insertions. An empty prefix shares no characters with anything, so LCS borders are zero instead. Edit costs minimize paid operations; LCS lengths maximize retained matches.",
  "dp-reconstruct": "Follow optimal predecessors backward: emit a matching final character and move diagonally; otherwise move toward the larger neighbor, choosing above on a tie in this lesson. Stop at an empty prefix and reverse the characters collected from last to first. Keeping the full table supplies the decisions required by this direct recovery procedure.",
  "dp-complexity": "A capacity-indexed table visits numeric capacities zero through W, producing O(nW) work. Writing W in binary needs only O(log(W+1)) bits. Doubling the numeric capacity can nearly double the work while adding only one encoding bit, so this cost is pseudo-polynomial in binary input size.",
  "dp-capstone": "Replace boolean reachability with the minimum number of words for each prefix. Set count[0]=0 and other cells unreachable. For every dictionary word ending here with a reachable preceding prefix, minimize one plus that prefix's count. Increase the prefix length to respect dependencies and return -1 when the full prefix remains unreachable.",
};
for (const task of run.tasks) {
  const lesson = lessons.find(item => item.id === task.objectiveId);
  const envelope = { id: task.id, skill: task.skill, revision: 1, sourceIds: lesson.sourceIds, objective: lesson.objectives[0] };
  const mechanism = { title: lesson.title, question: questions[lesson.id], explanation: `${lesson.why} State: ${lesson.stateMeaning} Recurrence: ${lesson.recurrence} Base: ${lesson.baseCases} Order: ${lesson.evaluationOrder}`, answer: resolutions[lesson.id] };
  if (task.skill === "micro-question-explainer") save(task.draft, { ...envelope, status: "draft", content: mechanism });
  else if (task.skill === "micro-worked-example") save(task.draft, { ...envelope, status: "draft", content: { title: lesson.title, question: `What does ${lesson.example.functionName} return for the constructed teaching input, and why?`, explanation: `Input: ${JSON.stringify(lesson.example.args)}. ${lesson.stateMeaning} ${lesson.recurrence} ${lesson.baseCases}`, steps: lesson.trace.map(step => ({ title: step.title, body: step.explanation })), answer: `Verified result: ${JSON.stringify(lesson.example.expected)}. ${lesson.invariant}` } });
  else if (task.skill === "micro-challenge") {
    const choice = lesson.challenges.find(challenge => challenge.kind === "choice");
    if (!choice) throw new Error(`No representable challenge in ${lesson.id}`);
    save(task.draft, { ...envelope, status: "draft", content: { title: choice.title, question: choice.prompt, explanation: choice.context.join(" "), answer: choice.solution.join(" ") }, games: [{ kind: "choice", prompt: choice.prompt, options: choice.options.map(option => option.label), answer: choice.options.findIndex(option => option.id === choice.correctOptionId), explanation: choice.successFeedback }] });
  } else if (task.skill === "micro-visual-concept") {
    const { path, board, step } = visuals.get(lesson.id);
    save(task.draft, { ...envelope, status: "draft", content: { title: lesson.title, question: questions[lesson.id], explanation: `${lesson.stateMeaning} ${lesson.why} ${step.explanation}`, answer: resolutions[lesson.id] }, media: { status: "ready", path, alt: `${board.caption}. Rows ${JSON.stringify(board.rowLabels)}, columns ${JSON.stringify(board.columnLabels)}, values ${JSON.stringify(board.cells)}. ${step.explanation}`, caption: step.explanation } });
  } else if (task.skill === "micro-comparison" && comparisons[lesson.id]) save(task.draft, { ...envelope, status: "draft", content: { title: lesson.title, ...comparisons[lesson.id] } });
  else save(task.draft, { ...envelope, status: "skipped", reason: task.skill === "micro-comparison" ? `The objective ${lesson.objectives[0]} is resolved through its state transition and changed-case application. The existing pitfall (${lesson.pitfalls[0]}) supplies the relevant boundary; a standalone alternatives card would repeat that boundary without adding a new decision for this objective.` : `The ${lesson.id} trace already changes exact labelled states under Previous/Next, and its three challenges expose prediction, remediation, help and continuation. A second story would repeat those state changes and branch consequences; the selected table/workshop host supplies the relevant interaction and a reachable explained solution.` });
}
save("assembly.json", { version: 1, host: "Dedicated portable DPLesson table traces and staged choice/integer-cell workshop, not a MicroLesson import pack", lessons: lessons.map(lesson => ({ lessonId: lesson.id, contentFrom: `${lesson.id}--micro-question-explainer`, workedFrom: `${lesson.id}--micro-worked-example`, checkFrom: `${lesson.id}--micro-challenge`, presentationFrom: [`${lesson.id}--micro-visual-concept`], selectionReason: "Explain the state and causal recurrence, demonstrate exact labelled dependencies, then evaluate three changed cases with persistent attempt/help evidence before full code practice." })), reviewedMaterial: { sources, stages, lessons, workshopRules: readFileSync("packages/courseware/src/dp-workshop.ts", "utf8") } });
const checked = checkRun(directory);
console.log(JSON.stringify({ runDigest: checked.runDigest, tasks: checked.tasks.length, drafts: checked.tasks.filter(task => task.status === "draft").length, review: checked.review }));
