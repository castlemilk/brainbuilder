import { readFile, writeFile } from "node:fs/promises";

const source = new URL("../src/coding-catalog.json", import.meta.url);
const destination = new URL("../src/coding-public-catalog.json", import.meta.url);
const privateCatalog = JSON.parse(await readFile(source, "utf8"));
const publicCatalog = privateCatalog.map((problem) => ({
  ...problem,
  testCount: problem.tests.length,
  hiddenTestCount: problem.tests.filter((test) => test.hidden).length,
  tests: problem.tests.filter((test) => !test.hidden),
}));
const serialized = `${JSON.stringify(publicCatalog, null, 2)}\n`;
if (process.argv.includes("--check")) {
  if (await readFile(destination, "utf8") !== serialized) {
    console.error("Learner coding catalog is stale. Run node packages/learning-model/scripts/generate-coding-public.mjs.");
    process.exitCode = 1;
  } else {
    console.log(`Verified ${publicCatalog.length} learner problems; private test cases excluded.`);
  }
} else {
  await writeFile(destination, serialized);
  console.log(`Generated ${publicCatalog.length} learner problems; private test cases excluded.`);
}
