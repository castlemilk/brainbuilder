/** Review this supplement independently; preserve earlier approved technique/DP runs. */
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { initRun, checkRun } from "./content-pipeline.mjs";

const refresh = process.argv.includes("--refresh");
const directory = resolve(process.argv.slice(2).find(arg => arg !== "--refresh") ?? "content-studio/runs/algorithm-intuition-20261006");
if (existsSync(directory) && !refresh) throw new Error("Choose a fresh run or explicitly refresh an unapproved revision.");
const bundle = await build({ entryPoints: ["packages/courseware/src/index.ts"], bundle: true, platform: "node", format: "esm", write: false });
const model = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);
const topics = model.intuitionTopics;
const usedIds = new Set(topics.flatMap(topic => topic.sourceIds));
const sources = [...model.techniqueSources, ...model.dynamicProgrammingSources, ...model.intuitionSources].filter(source => usedIds.has(source.id));
if (sources.length !== usedIds.size) throw new Error("Missing source records.");
const priorFacts = new Map();
for (const filename of readdirSync("content-studio/briefs")) {
  if (!filename.endsWith(".json") || filename === `${basename(directory)}.json`) continue;
  const brief = JSON.parse(readFileSync(`content-studio/briefs/${filename}`, "utf8"));
  for (const source of brief.sources ?? []) if (source.text) priorFacts.set(source.id, source.text);
}
const catalogHash = createHash("sha256").update(readFileSync("packages/learning-model/src/coding-public-catalog.json")).digest("hex");
const sourceNotes = readFileSync("docs/intuition-source-notes.md", "utf8");
const brief = {
  id: basename(directory), topic: "Build intuition for frontiers, balanced trees, choices and useful data structures", subject: "Algorithms and data structures",
  audience: "Beginning programmers who can count small integers, follow arrows and compare values. Each optional game starts with a concrete everyday analogy and maps the same objects back to a formal lesson. No timing or code experience is needed to operate the boards.",
  objectives: topics.map(topic => ({ id: topic.id, statement: topic.objective, prerequisites: topic.lessonIds })),
  sources: sources.map(source => ({ id: source.id, location: `${source.url} — ${source.section}`, text: priorFacts.get(source.id) ?? source.scope })),
  checkedSourceNotes: sourceNotes,
  design: "Everyday situation → exact algorithm bridge and analogy boundary → learner selects board objects → explained causal feedback. Three stages per topic: guided, changed-case application, then transfer. Reveals select an answer without passing it; an explicit check is required. Historical first attempts, wrong submissions and assistance survive replay/remount. These optional decisions do not award a course checkpoint or coding-runner completion.",
  provenance: { accessedAt: "2026-10-06", publicCatalogHash: catalogHash, examples: "Original hypothetical teaching examples, not provider text, media or private grading fixtures. Independent review recalculates every accepted selection.", media: "Interactive DOM/native tile boards with complete labels and connections. No new recorded video or audio is claimed." },
};
mkdirSync("content-studio/briefs", { recursive: true });
const briefPath = resolve(`content-studio/briefs/${brief.id}.json`);
writeFileSync(briefPath, JSON.stringify(brief, null, 2) + "\n");
const run = refresh ? JSON.parse(readFileSync(resolve(directory, "run.json"), "utf8")) : initRun(briefPath, directory);
if (refresh) writeFileSync(resolve(directory, "run.json"), JSON.stringify({ ...run, brief }, null, 2) + "\n");
function save(path, data) {
  const target = resolve(directory, path);
  if (refresh && existsSync(target) && data.revision) {
    const old = JSON.parse(readFileSync(target, "utf8"));
    const { revision: _old, ...before } = old, { revision: _new, ...after } = data;
    if (JSON.stringify(before) === JSON.stringify(after)) return;
    mkdirSync(resolve(directory, "history"), { recursive: true });
    writeFileSync(resolve(directory, "history", `${old.id}-r${old.revision}.json`), JSON.stringify(old, null, 2) + "\n");
    data = { ...data, revision: old.revision + 1 };
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, JSON.stringify(data, null, 2) + "\n");
}
const labels = puzzle => puzzle.answer.map(id => puzzle.board.tiles.find(tile => tile.id === id).label).join(" and ");
for (const task of run.tasks) {
  const topic = topics.find(item => item.id === task.objectiveId), first = topic.puzzles[0];
  const base = { id: task.id, skill: task.skill, revision: 1, objective: topic.objective, sourceIds: topic.sourceIds };
  if (task.skill === "micro-question-explainer") save(task.draft, { ...base, status: "draft", content: {
    title: topic.title, question: `How does ${topic.title.toLowerCase()} turn a familiar idea into a useful algorithm?`, explanation: `${topic.eli5}\n${topic.bridge}`, answer: `${topic.takeaway} ${topic.analogyLimit}`,
  } });
  else if (task.skill === "micro-worked-example") save(task.draft, { ...base, status: "draft", content: {
    title: first.title, question: first.prompt, explanation: `${first.board.caption} This is an original constructed teaching case.`,
    steps: [{ title: "Read the exact board", body: first.board.tiles.map(tile => `${tile.label}${tile.detail ? `: ${tile.detail}` : ""}`).join("; ") },
      { title: "Apply the rule", body: first.hint }, { title: "Check the result", body: first.explanation }],
    answer: `${labels(first)}. ${first.explanation}`,
  } });
  else if (task.skill === "micro-challenge") save(task.draft, { ...base, status: "draft", content: {
    title: `Three decisions: ${topic.title}`, question: first.prompt,
    explanation: "Select actual board objects in three increasingly demanding cases. Commit an answer before feedback. A hint or worked answer stays recorded through restart; success records only this bounded decision practice.",
    answer: topic.puzzles.map(puzzle => `${puzzle.title}: ${labels(puzzle)}. ${puzzle.explanation}`).join("\n"),
  }, games: topic.puzzles.map(puzzle => ({ kind: "intuition-board", ...puzzle })), hostContract: "IntuitionPuzzle serializable selection-board contract, not a MicroGame import. Actual board manipulation and exact-set evaluation are preserved in assembly and shared rules; no artificial choice/match/order trio is fabricated." });
  else {
    const reason = task.skill === "micro-visual-concept" ? `The ${topic.title} relationship is already directly inspectable and selectable in three fully labelled interactive boards (${first.board.caption}), with exact connections/amounts and a native text equivalent. A separate static image would repeat that board and cannot add a distinct explanatory relationship. The selected challenge draft owns this visual interaction.` :
      task.skill === "micro-comparison" ? `The bounded objective here is to ${topic.objective.charAt(0).toLowerCase()}${topic.objective.slice(1)}. Its everyday/formal correspondence and exact boundary already appear together in the selected explainer; the changed-board cases test conditions rather than declare a universal winner. A second comparison would duplicate that same distinction instead of add a new shared-operation decision.` :
      `The ${topic.title} learner changes a selection on a concrete board, receives causal remediation and can reveal a worked solution before explicitly checking it. Three distinct cases already expose the consequences. A separate branching character story would repeat these same decisions and make the real mechanism harder to locate; the selected challenge remains a complete playable activity.`;
    save(task.draft, { ...base, status: "skipped", reason });
  }
}
const runtimeFiles = ["packages/courseware/src/intuition-content.ts", "packages/courseware/src/intuition-sources.ts", "packages/courseware/src/intuition-types.ts", "packages/courseware/src/intuition.ts", "packages/courseware/src/index.ts", "apps/web/src/intuition/IntuitionWorkshop.tsx", "apps/web/src/intuition/intuition.css", "apps/web/src/App.tsx", "apps/web/src/dp/DynamicProgrammingCourse.tsx", "apps/mobile/src/intuition/NativeIntuitionWorkshop.tsx", "apps/mobile/src/intuition/storage.ts", "apps/mobile/src/MobileApp.tsx", "apps/mobile/src/dp/NativeDynamicProgrammingCourse.tsx", "scripts/export-algorithm-intuition.mjs", "scripts/validate-content-run.mjs"];
save("assembly.json", { version: 1, hostKind: "intuition", host: "Optional IntuitionTopic panels in both CourseLesson clients and the dedicated DP knapsack workshop. New host data and shared rules rather than an adaptive MicroLesson import pack.",
  lessons: topics.map(topic => ({ lessonId: topic.id, contentFrom: `${topic.id}--micro-question-explainer`, workedFrom: `${topic.id}--micro-worked-example`, gamesFrom: `${topic.id}--micro-challenge`, selectionReason: "An original analogy with a formal bridge and stated limit prepares three untimed decision boards. Worked explanations are shown only through help or after checking; completion is separate from runner and formal-course progress." })),
  reviewedMaterial: { topics, sources, publicCatalogHash: catalogHash, runtimeSources: Object.fromEntries(runtimeFiles.map(path => [path, readFileSync(path, "utf8")])),
    preservation: "The earlier 45 technique and 16 DP records remain unchanged. Existing coding exercises, videos and recognized-audio assets retain their reviewed exports." },
});
const checked = checkRun(directory);
console.log(JSON.stringify({ runDigest: checked.runDigest, tasks: checked.tasks.length, drafts: checked.tasks.filter(task => task.status === "draft").length, review: checked.review }));
