/** Snapshot authored portable lessons for source-backed content review. No model/API calls. */
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { initRun, checkRun } from "./content-pipeline.mjs";

const refresh = process.argv.includes("--refresh");
const directory = resolve(process.argv.slice(2).find(arg => arg !== "--refresh") ?? "content-studio/runs/coding-techniques-20261005");
const result = await build({ entryPoints: ["packages/courseware/src/techniques.ts"], bundle: true, platform: "node", format: "esm", write: false });
const { techniqueLessons, techniqueSources, getProblemTechniqueIds } = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
const catalogBytes = readFileSync("packages/learning-model/src/coding-public-catalog.json");
const catalogHash = createHash("sha256").update(catalogBytes).digest("hex");
const supportingFacts = {
  "public-catalog": `Public catalog SHA256 ${catalogHash}. Exercise constraints define directed edge order, ASCII characters, strict BST duplicates, nonnegative weights, inclusive ranges and copied-input contracts. Hidden grading data is excluded. Teaching examples are original constructed cases, verified separately by executing both language patterns.`,
  "princeton-basics": "FIFO queues return the oldest item; LIFO stacks return the most recent item. Linked lists follow next references. A resizing array grows geometrically; the allocation cost is spread over preceding inserts. Local pointer changes can alter list order without searching the list when the node is already known.",
  "princeton-hash": "Hash functions map keys to indices, collisions require resolution, and equal keys require equal hashes. Uniform distribution and controlled load underpin expected fast lookup. Membership, counts and canonical string signatures adapt this key-value operation contract; hashing a string also requires reading its characters.",
  "princeton-pq": "A binary heap stores a complete heap-ordered tree in an array. Insert repairs the parent path; removing the extreme repairs a child path. Each path is logarithmic in heap size. A bounded minheap can retain the largest values; a priority queue can merge multiple sorted streams by selecting their next heads.",
  "princeton-bst": "Every key in a node's left subtree is smaller and every right-subtree key larger. Search and insert follow one comparison path and their cost depends on tree height, which can be linear without balancing. The whole-subtree ordering rule implies inherited ancestor bounds, not just parent comparisons.",
  "princeton-trie": "Trie keys follow character-labelled paths; terminal values distinguish complete keys from prefixes. Prefix collection first finds the prefix path and then traverses its descendants. The cost includes the characters inspected and any words produced.",
  "princeton-graph": "Adjacency lists store incident edges. Depth-first search explores a path before returning; breadth-first search uses a FIFO frontier and discovers vertices in increasing unweighted distance. Visit tracking prevents repeated exploration. Traversing adjacency lists costs O(V+E).",
  "princeton-directed": "Directed edges have distinct source and destination. A topological order places each source before its destination and exists only for a DAG. Directed-cycle detection and dependency ordering must follow directed adjacency, rather than adding reverse edges.",
  "princeton-shortest-paths": "Relaxing an edge compares the existing destination distance with source distance plus edge weight. Dijkstra selects an unsettled minimum and is valid with nonnegative edges. A priority queue changes minimum selection cost; a direct scan gives a distinct O(V²+E) implementation.",
  "princeton-sorting": "Quicksort partitions an array around a pivot and recursively sorts the remaining subarrays. Partition and recursion must agree on bounds. Pivot choices determine recursion balance; unlucky repeated choices can cause quadratic work. Duplicate keys require a partition rule that still makes progress.",
  "princeton-union-find": "Two elements are connected exactly when their parent paths reach the same root. Union changes one root's parent only when roots differ. Weighting attaches the smaller tree below the larger; compression shortens visited parent paths. The combined sequence of operations has a very slowly growing amortized bound, rather than a guaranteed constant bound per individual find.",
  "mit-algorithms": "Dynamic programming defines a subproblem state, a recurrence, base cases, and an evaluation order that makes required smaller states available. Memoization caches repeated recursive states; bottom-up tables follow dependencies. Paired prefix states model edit distance; capacity states model knapsack, with item availability encoded in the state or loop direction.",
  "mit-greedy": "For maximum-cardinality compatible interval scheduling, choose the earliest finishing remaining interval. It can replace the first interval of an optimal schedule because it finishes no later; the compatible remainder is not reduced. This exchange proof does not automatically apply to weighted interval scheduling.",
  "fenwick-reference": "In a one-based Fenwick representation, a node accumulates a block ending at its index. Removing the least significant set bit walks disjoint prefix blocks; adding it visits containing blocks for point updates. Inclusive range totals subtract two prefixes. Setting a new value requires updating by new minus old. Each walk uses logarithmically many blocks.",
  "ecma-map": "ECMAScript Map preserves key insertion order and requires average sublinear access in the number of stored entries. The standard does not require a specific data structure or guarantee constant time. A conventional hashing analysis can separately state expected constant lookup under its assumptions."
};
const brief = {
  id: "coding-techniques-20261005", topic: "Techniques for every Brainbuilder coding exercise", subject: "Algorithms and data structures",
  audience: "Learners who can read a loop and a function but need to derive algorithms before coding. Required prior lessons are linked explicitly; reading and retries are learning activity rather than evidence of unassisted mastery.",
  objectives: techniqueLessons.map(lesson => ({ id: lesson.id, statement: lesson.objectives[0], prerequisites: lesson.prerequisites })),
  sources: techniqueSources.map(source => ({ id: source.id, location: `${source.url} — ${source.section}`, text: supportingFacts[source.id] })),
  provenance: { catalogHash, examples: "Original constructed instructional inputs, independently executed in JavaScript and Python; no copied provider media or prose.", accessedAt: "2026-10-05" }
};
const briefPath = resolve("content-studio/briefs/coding-techniques-20261005.json");
mkdirSync(resolve("content-studio/briefs"), { recursive: true });
if (existsSync(directory) && !refresh) throw new Error("Keep the existing reviewed run; use --refresh for targeted revisions or choose a new output directory for another authoring pass.");
writeFileSync(briefPath, `${JSON.stringify(brief, null, 2)}\n`);
const run = refresh ? JSON.parse(readFileSync(resolve(directory, "run.json"), "utf8")) : initRun(briefPath, directory);
const { tasks } = run;
if (refresh) writeFileSync(resolve(directory, "run.json"), `${JSON.stringify({ ...run, brief }, null, 2)}\n`);
const save = (path, data) => {
  const target = resolve(directory, path);
  if (refresh && existsSync(target) && data.revision) {
    const previous = JSON.parse(readFileSync(target, "utf8"));
    const { revision: _oldRevision, ...oldContent } = previous;
    const { revision: _newRevision, ...newContent } = data;
    if (JSON.stringify(oldContent) === JSON.stringify(newContent)) return;
    mkdirSync(resolve(directory, "history"), { recursive: true });
    writeFileSync(resolve(directory, "history", `${previous.id}-r${previous.revision}.json`), `${JSON.stringify(previous, null, 2)}\n`);
    data = { ...data, revision: previous.revision + 1 };
  }
  writeFileSync(target, `${JSON.stringify(data, null, 2)}\n`);
};
for (const task of tasks) {
  const lesson = techniqueLessons.find(item => item.id === task.objectiveId);
  const envelope = { id: task.id, skill: task.skill, revision: 1, sourceIds: lesson.sourceIds, objective: lesson.objectives[0] };
  const question = `What does ${lesson.example.functionName} return for the constructed worked input, and why?`;
  const explanation = `Constructed input: ${JSON.stringify(lesson.example.args)}. ${lesson.why} ${lesson.invariant}`;
  const answer = `Result: ${JSON.stringify(lesson.example.expected)}. ${lesson.invariant}`;
  if (task.skill === "micro-question-explainer") {
    save(task.draft, { ...envelope, status: "draft", content: { title: lesson.title, question: lesson.title, explanation: lesson.why, answer: `${lesson.summary} ${lesson.invariant}` } });
  } else if (task.skill === "micro-worked-example") {
    save(task.draft, { ...envelope, status: "draft", content: { title: lesson.title, question, explanation, answer, steps: lesson.steps } });
  } else if (task.skill === "micro-challenge") {
    const check = lesson.check;
    const correct = check.options.find(option => option.id === check.correctOptionId);
    save(task.draft, { ...envelope, status: "draft", content: { title: `Apply: ${lesson.title}`, question: check.question, explanation: correct.feedback, answer: `${correct.label}. ${correct.feedback}` },
      games: [{ kind: "choice", prompt: check.question, options: check.options.map(option => option.label), answer: check.options.indexOf(correct), explanation: correct.feedback }],
      feedback: Object.fromEntries(check.options.map(option => [option.id, option.feedback])) });
  } else {
    const reasons = {
      "micro-comparison": `The objective applies ${lesson.title.toLowerCase()} to a concrete state transition. Its costs and alternatives are addressed beside the worked pattern (${lesson.pitfalls[0]}); a separate comparison entry would repeat that explanation without another decision to resolve.`,
      "micro-visual-concept": `The exact states for ${lesson.title.toLowerCase()} are exposed in the worked steps and both code patterns. A separate static picture would duplicate those values; no image is required to follow the state invariant (${lesson.invariant}).`,
      "micro-interactive-story": `The learner can step through ${lesson.title.toLowerCase()} and make a fresh application decision in the existing lesson. Additional story branches would repeat the same deterministic transition and remediation, rather than teach a distinct consequence.`
    };
    save(task.draft, { ...envelope, status: "skipped", reason: reasons[task.skill] });
  }
}
save("assembly.json", { version: 1, host: "CourseLesson text/code-trace/quiz blocks; not a MicroLesson import pack", lessons: techniqueLessons.map(lesson => ({ lessonId: lesson.id, contentFrom: `${lesson.id}--micro-question-explainer`, workedFrom: `${lesson.id}--micro-worked-example`, checkFrom: `${lesson.id}--micro-challenge`, selectionReason: "Teach the mechanism, demonstrate an executed case, then check a changed case with misconception feedback." })), reviewedMaterial: { sources: techniqueSources, lessons: techniqueLessons } });
save("curriculum.json", { version: 1, catalogHash, lessons: techniqueLessons, coverage: JSON.parse(catalogBytes).map(problem => ({ problemId: problem.id, lessonIds: getProblemTechniqueIds(problem.id) })) });
console.log(JSON.stringify(checkRun(directory), null, 2));
