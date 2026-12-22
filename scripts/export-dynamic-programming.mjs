import { build } from "esbuild";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const result = await build({ entryPoints: [resolve(root, "packages/courseware/src/dynamic-programming.ts")], bundle: true, platform: "node", format: "esm", write: false });
const model = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
const catalog = readFileSync(resolve(root, "packages/learning-model/src/coding-public-catalog.json"));
const problemIds = new Set(model.dynamicProgrammingLessons.flatMap(lesson => lesson.practiceProblemIds));
const document = {
  version: 1, courseId: "dynamic-programming", path: "/courses/dynamic-programming",
  catalogHash: createHash("sha256").update(catalog).digest("hex"),
  exampleProvenance: "Original constructed teaching cases, executed in both JavaScript and Python. Challenge solutions and traces independently reviewed; no private grading cases used.",
  stages: model.dynamicProgrammingStages, sources: model.dynamicProgrammingSources,
  lessons: model.dynamicProgrammingLessons.map(lesson => ({ ...lesson, path: `/courses/dynamic-programming/lessons/${lesson.id}` })),
  coverage: JSON.parse(catalog).filter(problem => problemIds.has(problem.id)).map(problem => ({ problemId: problem.id, title: problem.title, path: `/practice/${problem.id}`, lessonIds: model.dpLearningPathForProblem(problem.id).map(lesson => lesson.id) })),
};
const destination = resolve(root, "apps/web/public/learning");
mkdirSync(destination, { recursive: true });
writeFileSync(resolve(destination, "dynamic-programming.json"), `${JSON.stringify(document, null, 2)}\n`);
console.log(`Exported ${document.lessons.length} DP lessons, ${document.lessons.reduce((sum, lesson) => sum + lesson.challenges.length, 0)} progressive challenges, and ${document.coverage.length} code exercises.`);
