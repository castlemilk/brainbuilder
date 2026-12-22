import { build } from "esbuild";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const bundle = await build({ entryPoints: ["packages/courseware/src/index.ts"], bundle: true, platform: "node", format: "esm", write: false });
const model = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);
const sourceIds = new Set(model.intuitionTopics.flatMap(topic => topic.sourceIds));
const sources = [...model.techniqueSources, ...model.dynamicProgrammingSources, ...model.intuitionSources].filter(source => sourceIds.has(source.id));
const document = {
  version: 1,
  exampleProvenance: "Original teaching analogies and constructed decision boards. Each analogy has an explicit formal bridge and limit. Guided practice, completion and unassisted first attempts remain separate; these games do not record a coding exercise as solved.",
  publicCatalogHash: createHash("sha256").update(readFileSync("packages/learning-model/src/coding-public-catalog.json")).digest("hex"),
  sources,
  topics: model.intuitionTopics.map(topic => ({ ...topic,
    paths: [...topic.lessonIds.map(id => `/courses/algorithms-data-structures/lessons/${id}`), ...(topic.dpLessonIds ?? []).map(id => `/courses/dynamic-programming/lessons/${id}`)] })),
};
const destination = resolve("apps/web/public/learning");
mkdirSync(destination, { recursive: true });
writeFileSync(resolve(destination, "algorithm-intuition.json"), JSON.stringify(document, null, 2) + "\n");
console.log(`Exported ${document.topics.length} intuition games and ${document.topics.reduce((sum, topic) => sum + topic.puzzles.length, 0)} decision boards.`);
