import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  statSync,
} from "node:fs";
import { dirname, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const studio = resolve(root, "content-studio");
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const nonempty = (v) => typeof v === "string" && !!v.trim();
const safeId = (v) =>
  typeof v === "string" &&
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) &&
  v.length <= 100;
const insist = (condition, message) => {
  if (!condition) throw new Error(message);
};
const within = (base, path) => {
  insist(
    nonempty(path) && !isAbsolute(path),
    "Artifact paths must be relative.",
  );
  const result = resolve(base, path);
  insist(
    !relative(base, result).startsWith(".."),
    "Artifact path leaves its run.",
  );
  return result;
};
const save = (path, data) =>
  writeFileSync(path, JSON.stringify(data, null, 2) + "\n", { flag: "wx" });
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const skillList = (value, label) => {
  insist(
    Array.isArray(value) &&
      value.every(safeId) &&
      new Set(value).size === value.length,
    `${label} must contain unique safe skill names.`,
  );
  return value;
};

export function initRun(
  briefPath,
  directory,
  libraryPath = resolve(studio, "library.json"),
) {
  const brief = json(briefPath);
  const library = json(libraryPath);
  skillList(
    library.preparation === undefined ? [] : library.preparation,
    "Library preparation",
  );
  insist(
    safeId(brief.id) &&
      [brief.topic, brief.audience, brief.subject].every(nonempty),
    "Brief needs id, topic, audience and subject.",
  );
  insist(
    Array.isArray(brief.objectives) &&
      brief.objectives.length > 0 &&
      brief.objectives.every(
        (o) =>
          safeId(o.id) &&
          nonempty(o.statement) &&
          Array.isArray(o.prerequisites) &&
          o.prerequisites.every(nonempty),
      ),
    "Brief needs objectives with IDs, statements and prerequisites.",
  );
  insist(
    new Set(brief.objectives.map((o) => o.id)).size === brief.objectives.length,
    "Objective IDs must be unique.",
  );
  insist(
    Array.isArray(brief.sources) &&
      brief.sources.length > 0 &&
      brief.sources.every(
        (s) => safeId(s.id) && nonempty(s.location) && nonempty(s.text),
      ),
    "Brief needs source IDs, exact locations and supporting text.",
  );
  insist(
    new Set(brief.sources.map((s) => s.id)).size === brief.sources.length,
    "Source IDs must be unique.",
  );
  insist(
    Number.isInteger(library.version) &&
      library.version > 0 &&
      Array.isArray(library.generators) &&
      library.generators.length > 0 &&
      library.generators.every((g) => safeId(g.skill) && nonempty(g.format)),
    "Library needs a version and registered generators.",
  );
  insist(
    new Set(library.generators.map((g) => g.skill)).size ===
      library.generators.length,
    "Generator names must be unique.",
  );
  insist(
    !existsSync(directory),
    "Run directory already exists; choose a new run to preserve its history.",
  );
  const tasks = brief.objectives.flatMap((objective) =>
    library.generators.map(({ skill }) => ({
      id: `${objective.id}--${skill}`,
      objectiveId: objective.id,
      skill,
      draft: `drafts/${objective.id}--${skill}.json`,
    })),
  );
  mkdirSync(resolve(directory, "drafts"), { recursive: true });
  save(resolve(directory, "run.json"), { version: 1, brief, library, tasks });
  return { directory, tasks };
}

/** Structural and review-freshness checks. Factual and pedagogical judgments belong to the reviewer. */
export function checkRun(
  directory,
  requireReview = false,
  skillsDirectory = resolve(studio, "skills"),
  bundleRoot = root,
) {
  const runPath = resolve(directory, "run.json");
  const run = json(runPath);
  insist(
    run.version === 1 && Array.isArray(run.tasks) && run.tasks.length > 0,
    "Run has no tasks.",
  );
  const expected = run.brief.objectives.flatMap((o) =>
    run.library.generators.map((g) => `${o.id}--${g.skill}`),
  );
  insist(
    new Set(run.tasks.map((t) => t.id)).size === expected.length &&
      run.tasks.length === expected.length &&
      expected.every((id) => run.tasks.some((t) => t.id === id)),
    "Run must cover every objective and registered skill exactly once.",
  );
  const inputs = [{ path: "run.json", sha256: hash(readFileSync(runPath)) }];
  const visited = new Set();
  const visiting = new Set();
  const visitSkill = (skill) => {
    insist(safeId(skill), "Invalid skill name.");
    insist(!visiting.has(skill), `Cyclic skill dependency: ${skill}`);
    if (visited.has(skill)) return;
    visiting.add(skill);
    const folder = within(skillsDirectory, skill);
    // Hash instructions and referenced resources, so changed guidance invalidates earlier reviews.
    const walk = (dir) => {
      for (const entry of readdir(dir)) {
        const path = resolve(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (entry.isFile())
          inputs.push({
            path: `skills/${relative(skillsDirectory, path)}`,
            sha256: hash(readFileSync(path)),
          });
      }
    };
    insist(existsSync(resolve(folder, "SKILL.md")), `Missing skill: ${skill}`);
    walk(folder);
    const dependencies = resolve(folder, "dependencies.json");
    if (existsSync(dependencies))
      for (const dependency of skillList(
        json(dependencies).skills,
        `Dependencies for ${skill}`,
      ))
        visitSkill(dependency);
    visiting.delete(skill);
    visited.add(skill);
  };
  for (const skill of [
    run.library.orchestrator,
    run.library.reviewer,
    ...skillList(
      run.library.preparation === undefined ? [] : run.library.preparation,
      "Library preparation",
    ),
    ...run.library.generators.map((g) => g.skill),
  ])
    visitSkill(skill);
  const drafts = run.tasks.map((task) => {
    insist(
      task.id === `${task.objectiveId}--${task.skill}`,
      "Task identity does not match its objective and skill.",
    );
    const file = within(directory, task.draft);
    insist(existsSync(file), `Missing draft: ${task.id}`);
    const bytes = readFileSync(file);
    inputs.push({ path: task.draft, sha256: hash(bytes) });
    const draft = JSON.parse(bytes);
    const objective = run.brief.objectives.find(
      (o) => o.id === task.objectiveId,
    );
    insist(
      draft.id === task.id &&
        draft.skill === task.skill &&
        Number.isInteger(draft.revision) &&
        draft.revision > 0 &&
        draft.objective === objective.statement,
      `Draft identity/objective mismatch: ${task.id}`,
    );
    insist(
      Array.isArray(draft.sourceIds) &&
        draft.sourceIds.length > 0 &&
        draft.sourceIds.every((id) =>
          run.brief.sources.some((s) => s.id === id),
        ),
      `Draft needs known source IDs: ${task.id}`,
    );
    insist(
      ["draft", "skipped"].includes(draft.status),
      `Invalid draft status: ${task.id}`,
    );
    if (draft.status === "skipped")
      insist(nonempty(draft.reason), `Skip needs a reason: ${task.id}`);
    else {
      insist(
        draft.content &&
          ["title", "question", "explanation", "answer"].every((key) =>
            nonempty(draft.content[key]),
          ),
        `Unresolved content: ${task.id}`,
      );
      insist(
        draft.content.question.length <= 300 &&
          draft.content.title.length <= 120 &&
          draft.content.explanation.length <= 1500 &&
          draft.content.answer.length <= 1500,
        `Content exceeds host bounds: ${task.id}`,
      );
      const slides = (items) =>
        Array.isArray(items) &&
        items.length >= 2 &&
        items.length <= 8 &&
        items.every(
          (s) =>
            nonempty(s.title) &&
            s.title.length <= 120 &&
            nonempty(s.body) &&
            s.body.length <= 1500,
        );
      if (draft.content.steps !== undefined)
        insist(slides(draft.content.steps), `Invalid worked steps: ${task.id}`);
      if (draft.slides !== undefined)
        insist(slides(draft.slides), `Invalid slides: ${task.id}`);
      if (task.skill === "micro-worked-example")
        insist(
          slides(draft.content.steps),
          `Worked example needs steps: ${task.id}`,
        );
      // Comparisons may be clear in prose; the format skill makes slides optional.
      if (task.skill === "micro-interactive-story")
        insist(
          draft.story &&
            Array.isArray(draft.story.scenes) &&
            draft.story.scenes.length > 0,
          `Story needs authored scenes: ${task.id}`,
        );
      if (task.skill === "micro-challenge")
        insist(
          Array.isArray(draft.games) && draft.games.length > 0,
          `Challenge needs evaluation content: ${task.id}`,
        );
      if (task.skill === "micro-visual-concept")
        insist(
          draft.media,
          `Visual needs media or a production brief: ${task.id}`,
        );
      if (draft.media) {
        insist(
          ["ready", "needed"].includes(draft.media.status) &&
            nonempty(draft.media.alt) &&
            nonempty(draft.media.caption),
          `Media needs status, alt and caption: ${task.id}`,
        );
        if (draft.media.status === "ready") {
          const mediaPath = within(directory, draft.media.path);
          insist(
            existsSync(mediaPath) && statSync(mediaPath).isFile(),
            `Missing ready media: ${task.id}`,
          );
          inputs.push({
            path: draft.media.path,
            sha256: hash(readFileSync(mediaPath)),
          });
        } else
          insist(
            nonempty(draft.media.brief),
            `Needed media requires a production brief: ${task.id}`,
          );
      }
    }
    return draft;
  });
  const packPath = resolve(directory, "pack.json");
  if (existsSync(packPath))
    inputs.push({ path: "pack.json", sha256: hash(readFileSync(packPath)) });
  const mappingPath = resolve(directory, "assembly.json");
  if (existsSync(packPath)) {
    const pack = json(packPath);
    insist(
      Array.isArray(pack.lessons) &&
        pack.lessons.length > 0 &&
        pack.lessons.every((l) => safeId(l.id)) &&
        new Set(pack.lessons.map((l) => l.id)).size === pack.lessons.length,
      "Pack needs unique lesson IDs.",
    );
    insist(existsSync(mappingPath), "Pack needs assembly.json mapping.");
    const assembly = json(mappingPath);
    if (assembly.artwork !== undefined) {
      insist(Array.isArray(assembly.artwork), "Assembly artwork must be an array.");
      const keys = new Set();
      for (const asset of assembly.artwork) {
        insist(safeId(asset.key) && !keys.has(asset.key), "Assembly artwork keys must be unique.");
        keys.add(asset.key);
        const assetPath = within(directory, asset.path);
        insist(existsSync(assetPath) && statSync(assetPath).isFile(), "Missing assembly artwork.");
        const original = readFileSync(assetPath);
        insist(original.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])), "Assembly artwork must reference its original PNG.");
        inputs.push({ path: asset.path, sha256: hash(original) });
        // Bind approval to the bytes learners actually see, not only to a source-file claim.
        for (const bundledPath of [
          `assets/learning-art/source/${asset.key}-v1.png`,
          `apps/web/public/images/art/${asset.key}-v1-320.webp`,
          `apps/web/public/images/art/${asset.key}-v1-960.webp`,
          `apps/mobile/assets/learning-art/${asset.key}-v1.png`,
        ]) {
          const file = resolve(bundleRoot, bundledPath);
          insist(existsSync(file) && statSync(file).isFile(), `Missing bundled artwork: ${bundledPath}`);
          const bytes = readFileSync(file);
          if (bundledPath.startsWith('assets/')) insist(bytes.equals(original), `Artwork original does not match its bundle: ${asset.key}`);
          inputs.push({path:`bundle/${bundledPath}`, sha256:hash(bytes)});
        }
      }
      for (const lesson of pack.lessons) if (lesson.presentation?.artwork)
        insist(keys.has(lesson.presentation.artwork), `Missing artwork provenance: ${lesson.id}`);
    } else {
      insist(!pack.lessons.some(l => l.presentation?.artwork), "Packed artwork needs assembly.artwork provenance.");
    }
    insist(
      Array.isArray(assembly.lessons) &&
        assembly.lessons.length === pack.lessons.length &&
        new Set(assembly.lessons.map((l) => l.lessonId)).size ===
          pack.lessons.length,
      "Assembly must map each packed lesson exactly once.",
    );
    for (const mapping of assembly.lessons) {
      insist(
        pack.lessons.some((l) => l.id === mapping.lessonId),
        "Assembly refers to an unknown packed lesson.",
      );
      const sourceDraft = (id) =>
        drafts.find((d) => d.id === id && d.status === "draft");
      insist(
        sourceDraft(mapping.contentFrom)?.content &&
          Array.isArray(sourceDraft(mapping.gamesFrom)?.games),
        "Assembly must refer to completed content and game drafts.",
      );
      insist(
        nonempty(mapping.selectionReason),
        "Assembly needs a selection reason.",
      );
      if (mapping.presentationFrom !== undefined)
        insist(
          Array.isArray(mapping.presentationFrom) &&
            mapping.presentationFrom.every((id) => sourceDraft(id)),
          "Assembly presentation sources must be completed drafts.",
        );
    }
  }
  if (existsSync(mappingPath))
    inputs.push({
      path: "assembly.json",
      sha256: hash(readFileSync(mappingPath)),
    });
  const digest = hash(
    JSON.stringify(inputs.sort((a, b) => a.path.localeCompare(b.path))),
  );
  if (requireReview) {
    const review = json(resolve(directory, "review.json"));
    insist(
      review.version === 1 &&
        review.reviewer === run.library.reviewer &&
        review.runDigest === digest,
      "Review is missing or stale; review the current drafts, sources, skills and pack.",
    );
    insist(
      Array.isArray(review.decisions) &&
        review.decisions.length === drafts.length &&
        new Set(review.decisions.map((d) => d.taskId)).size === drafts.length,
      "Review must cover each task exactly once.",
    );
    for (const draft of drafts) {
      const decision = review.decisions.find((d) => d.taskId === draft.id);
      insist(
        decision &&
          nonempty(decision.reason) &&
          Array.isArray(decision.evidence) &&
          decision.evidence.length > 0 &&
          decision.evidence.every(nonempty),
        `Review needs a reason and evidence: ${draft.id}`,
      );
      insist(
        decision.verdict ===
          (draft.status === "skipped" ? "skipped" : "approved"),
        `Unresolved review: ${draft.id}`,
      );
      insist(
        draft.media?.status !== "needed",
        `Essential media is unresolved: ${draft.id}`,
      );
    }
    if (existsSync(packPath))
      insist(
        review.pack?.verdict === "approved" &&
          nonempty(review.pack.reason) &&
          existsSync(mappingPath),
        "Pack needs approved assembly/parser review and assembly.json mapping.",
      );
  }
  return {
    runDigest: digest,
    tasks: drafts.map((d) => ({ id: d.id, skill: d.skill, status: d.status })),
    pack: existsSync(packPath),
    review: requireReview ? "current and approved" : "not checked",
  };
}

import { readdirSync } from "node:fs";
const readdir = (dir) =>
  readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const [command, first, second] = process.argv.slice(2);
    insist(
      first && ["init", "check"].includes(command),
      "Usage: node scripts/content-pipeline.mjs init BRIEF.json RUN_DIRECTORY | check RUN_DIRECTORY [--review]",
    );
    if (command === "init") insist(second, "Supply a new run directory.");
    const result = command === "init"
      ? initRun(resolve(first), resolve(second))
      : checkRun(resolve(first), second === "--review");
    if (command === "check") {
      const { validateContentRun } = await import("./validate-content-run.mjs");
      result.validation = await validateContentRun(resolve(first));
    }
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
