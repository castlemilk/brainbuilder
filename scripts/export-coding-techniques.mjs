import { build } from "esbuild";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const result = await build({ entryPoints: [resolve(root, "packages/courseware/src/techniques.ts")], bundle: true, platform: "node", format: "esm", write: false });
const model = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
const catalogBytes = readFileSync(resolve(root, "packages/learning-model/src/coding-public-catalog.json"));
const courseId = "algorithms-data-structures";
const document = {
  version: 1, courseId, catalogHash: createHash("sha256").update(catalogBytes).digest("hex"),
  exampleProvenance: "Original constructed teaching examples. Both language patterns are executed against the declared expected result in courseware tests.",
  sources: model.techniqueSources,
  lessons: model.techniqueLessons.map(lesson => ({ ...lesson, path: `/courses/${courseId}/lessons/${lesson.id}`, problemIds: model.techniqueProblemIds(lesson.id) })),
  coverage: JSON.parse(catalogBytes).map(problem => ({ problemId: problem.id, title: problem.title, category: problem.category, lessonIds: model.getProblemTechniqueIds(problem.id), path: `/practice/${problem.id}` }))
};
const destination = resolve(root, "apps/web/public/learning");
mkdirSync(destination, { recursive: true });
writeFileSync(resolve(destination, "coding-techniques.json"), `${JSON.stringify(document, null, 2)}\n`);
console.log(`Exported ${document.lessons.length} technique lessons covering ${document.coverage.length} exercises.`);
