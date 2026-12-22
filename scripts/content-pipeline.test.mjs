import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
  cpSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initRun, checkRun } from "./content-pipeline.mjs";

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "brainbuilder-pipeline-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const put = (path, data) =>
    writeFileSync(join(root, path), JSON.stringify(data));
  const brief = {
    id: "test",
    topic: "Search",
    subject: "Computing",
    audience: "Beginner",
    objectives: [
      {
        id: "choose",
        statement: "Choose under a stated condition",
        prerequisites: [],
      },
    ],
    sources: [
      {
        id: "source",
        location: "Supplied material",
        text: "The supporting condition and fact.",
      },
    ],
  };
  const library = {
    version: 1,
    orchestrator: "author",
    reviewer: "reviewer",
    generators: [{ skill: "micro-question-explainer", format: "Question" }],
  };
  put("brief.json", brief);
  put("library.json", library);
  for (const skill of ["author", "reviewer", "micro-question-explainer"]) {
    mkdirSync(join(root, "skills", skill), { recursive: true });
    writeFileSync(
      join(root, "skills", skill, "SKILL.md"),
      `Instructions for ${skill}`,
    );
  }
  const run = join(root, "run");
  const {
    tasks: [task],
  } = initRun(join(root, "brief.json"), run, join(root, "library.json"));
  const draft = {
    id: task.id,
    skill: task.skill,
    revision: 1,
    status: "draft",
    sourceIds: ["source"],
    objective: brief.objectives[0].statement,
    content: {
      title: "Choose a tool",
      question: "Which tool under this condition?",
      explanation: "This property meets the condition.",
      answer: "Use this tool because of that property.",
    },
  };
  const writeDraft = (value) =>
    writeFileSync(join(run, task.draft), JSON.stringify(value));
  writeDraft(draft);
  const check = (review = false) => checkRun(run, review, join(root, "skills"));
  const approve = (verdict = "approved") =>
    writeFileSync(
      join(run, "review.json"),
      JSON.stringify({
        version: 1,
        reviewer: "reviewer",
        runDigest: check().runDigest,
        decisions: [
          {
            taskId: task.id,
            verdict,
            reason: "The condition, property and conclusion agree.",
            evidence: ["Supplied material: property under the condition"],
          },
        ],
      }),
    );
  return { root, run, task, draft, writeDraft, check, approve };
}
test("requires every task and a substantive answer before review", (t) => {
  const f = fixture(t);
  rmSync(join(f.run, f.task.draft));
  assert.throws(() => f.check(), /Missing draft/);
  f.writeDraft({ ...f.draft, content: { ...f.draft.content, answer: " " } });
  assert.throws(() => f.check(), /Unresolved content/);
});
test("review approvals become stale after content or skill instructions change", (t) => {
  const f = fixture(t);
  f.approve();
  assert.equal(f.check(true).review, "current and approved");
  f.writeDraft({
    ...f.draft,
    revision: 2,
    content: { ...f.draft.content, answer: "A changed conclusion." },
  });
  assert.throws(() => f.check(true), /stale/);
  f.approve();
  writeFileSync(
    join(f.root, "skills", "micro-question-explainer", "SKILL.md"),
    "Revised teaching contract",
  );
  assert.throws(() => f.check(true), /stale/);
});
test("explicit skips need a reason and a reviewed skip decision", (t) => {
  const f = fixture(t);
  f.writeDraft({ ...f.draft, status: "skipped", content: undefined });
  assert.throws(() => f.check(), /Skip needs a reason/);
  f.writeDraft({
    ...f.draft,
    status: "skipped",
    reason: "This objective has no meaningful comparison.",
    content: undefined,
  });
  f.approve();
  assert.throws(() => f.check(true), /Unresolved review/);
  f.approve("skipped");
  assert.equal(f.check(true).tasks[0].status, "skipped");
});
test("an approval cannot conceal unfinished essential media or a missing pack review", (t) => {
  const f = fixture(t);
  f.writeDraft({
    ...f.draft,
    media: {
      status: "needed",
      alt: "Comparison diagram",
      caption: "Notice the difference",
      brief: "Draw the compared states",
    },
  });
  f.approve();
  assert.throws(() => f.check(true), /media is unresolved/);
  f.writeDraft(f.draft);
  writeFileSync(join(f.run, "pack.json"), '{"lessons":[]}');
  assert.throws(() => f.check(), /Pack needs unique lesson IDs/);
});
test("assembly rejects missing, duplicate and skipped draft references", (t) => {
  const f = fixture(t);
  f.writeDraft({ ...f.draft, games: [{ kind: "choice" }] });
  writeFileSync(
    join(f.run, "pack.json"),
    JSON.stringify({ lessons: [{ id: "lesson" }] }),
  );
  assert.throws(() => f.check(), /assembly.json/);
  const put = (lessons) =>
    writeFileSync(join(f.run, "assembly.json"), JSON.stringify({ lessons }));
  const mapping = {
    lessonId: "lesson",
    contentFrom: f.task.id,
    gamesFrom: f.task.id,
    selectionReason: "One coherent example.",
  };
  put([]);
  assert.throws(() => f.check(), /exactly once/);
  put([mapping, mapping]);
  assert.throws(() => f.check(), /exactly once/);
  put([{ ...mapping, contentFrom: "nonexistent" }]);
  assert.throws(() => f.check(), /completed content/);
  put([mapping]);
  f.writeDraft({
    ...f.draft,
    status: "skipped",
    reason: "Insufficient evidence",
  });
  assert.throws(() => f.check(), /completed content/);
  f.writeDraft({ ...f.draft, games: [{ kind: "choice" }] });
  f.approve();
  assert.throws(() => f.check(true), /Pack needs approved/);
});
test("changing the registry snapshot cannot silently drop an assigned skill", (t) => {
  const f = fixture(t);
  const path = join(f.run, "run.json");
  const run = JSON.parse(readFileSync(path));
  run.library.generators.push({ skill: "another-format", format: "Another" });
  writeFileSync(path, JSON.stringify(run));
  assert.throws(() => f.check(), /cover every objective/);
});

function supportSkill(f, name = "micro-content-design") {
  const directory = join(f.root, "skills", name);
  mkdirSync(join(directory, "references"), { recursive: true });
  writeFileSync(join(directory, "SKILL.md"), "Resolve one useful question.");
  writeFileSync(
    join(directory, "references", "guide.md"),
    "Explain why the answer follows.",
  );
  return directory;
}
function dependencies(f, skill, names) {
  writeFileSync(
    join(f.root, "skills", skill, "dependencies.json"),
    JSON.stringify({ skills: names }),
  );
}
function preparation(f, value) {
  const path = join(f.run, "run.json");
  const run = JSON.parse(readFileSync(path));
  run.library.preparation = value;
  writeFileSync(path, JSON.stringify(run));
}

test("the preparation role preserves the six existing format tasks", (t) => {
  const f = fixture(t);
  const library = JSON.parse(
    readFileSync(new URL("../content-studio/library.json", import.meta.url)),
  );
  assert.deepEqual(library.preparation, ["micro-content-design"]);
  writeFileSync(join(f.root, "library-v2.json"), JSON.stringify(library));
  const next = initRun(
    join(f.root, "brief.json"),
    join(f.root, "next-run"),
    join(f.root, "library-v2.json"),
  );
  assert.equal(next.tasks.length, 6);
  assert.deepEqual(
    next.tasks.map((task) => task.id),
    [
      "choose--micro-question-explainer",
      "choose--micro-worked-example",
      "choose--micro-visual-concept",
      "choose--micro-comparison",
      "choose--micro-interactive-story",
      "choose--micro-challenge",
    ],
  );
  assert.equal(
    next.tasks.some((task) => task.skill === "micro-content-design"),
    false,
  );
});

test("old run snapshots follow current declared dependencies and stale after design resources change", (t) => {
  const f = fixture(t);
  const before = readFileSync(join(f.run, "run.json"), "utf8");
  const design = supportSkill(f);
  dependencies(f, "author", ["micro-content-design"]);
  dependencies(f, "reviewer", ["micro-content-design"]);
  f.approve();
  assert.equal(f.check(true).review, "current and approved");
  writeFileSync(join(design, "SKILL.md"), "Changed formula.");
  assert.throws(() => f.check(true), /stale/);
  f.approve();
  writeFileSync(
    join(design, "references", "guide.md"),
    "Changed visual guidance.",
  );
  assert.throws(() => f.check(true), /stale/);
  assert.equal(readFileSync(join(f.run, "run.json"), "utf8"), before);
  f.approve();
  assert.equal(f.check(true).tasks.length, 1);
});

test("empty preparation cannot bypass required dependencies and missing skills fail closed", (t) => {
  const f = fixture(t);
  preparation(f, []);
  dependencies(f, "author", ["micro-content-design"]);
  assert.throws(() => f.check(), /Missing skill: micro-content-design/);
  const design = supportSkill(f);
  f.approve();
  writeFileSync(join(design, "SKILL.md"), "Changed required design.");
  assert.throws(() => f.check(true), /stale/);
});

test("declared preparation is hashed without extra drafts or review decisions", (t) => {
  const f = fixture(t);
  const design = supportSkill(f);
  preparation(f, ["micro-content-design"]);
  f.approve();
  assert.equal(f.check(true).tasks.length, 1);
  writeFileSync(join(design, "SKILL.md"), "Updated preparation.");
  assert.throws(() => f.check(true), /stale/);
});

test("unrelated skills do not invalidate custom pipelines", (t) => {
  const f = fixture(t);
  const design = supportSkill(f);
  f.approve();
  writeFileSync(join(design, "SKILL.md"), "Unrelated changes.");
  assert.equal(f.check(true).review, "current and approved");
});

test("invalid preparation lists are rejected during initialization and checking", (t) => {
  const f = fixture(t);
  const library = JSON.parse(readFileSync(join(f.root, "library.json")));
  for (const invalid of [
    null,
    "micro-content-design",
    ["../outside"],
    ["design", "design"],
    [4],
  ]) {
    const path = join(f.root, "invalid-library.json");
    writeFileSync(path, JSON.stringify({ ...library, preparation: invalid }));
    assert.throws(
      () =>
        initRun(join(f.root, "brief.json"), join(f.root, "invalid-run"), path),
      /preparation/,
    );
    preparation(f, invalid);
    assert.throws(() => f.check(), /preparation/);
  }
});

test("transitive dependencies are tracked and invalid or cyclic declarations are rejected", (t) => {
  const f = fixture(t);
  supportSkill(f);
  const evidence = supportSkill(f, "source-guidance");
  dependencies(f, "author", ["micro-content-design"]);
  dependencies(f, "micro-content-design", ["source-guidance"]);
  f.approve();
  writeFileSync(join(evidence, "SKILL.md"), "A changed source rule.");
  assert.throws(() => f.check(true), /stale/);
  dependencies(f, "source-guidance", ["author"]);
  assert.throws(() => f.check(), /Cyclic skill dependency/);
  dependencies(f, "source-guidance", ["../outside"]);
  assert.throws(() => f.check(), /unique safe skill names/);
});


test("comparison prose is accepted without unnecessary slides", (t) => {
  const f = fixture(t);
  const runPath = join(f.run, "run.json");
  const run = JSON.parse(readFileSync(runPath));
  const old = run.tasks[0];
  const task = {...old, id:"choose--micro-comparison", skill:"micro-comparison"};
  run.tasks = [task];
  run.library.generators = [{skill:task.skill,format:"Comparison"}];
  writeFileSync(runPath, JSON.stringify(run));
  supportSkill(f, task.skill);
  f.writeDraft({...f.draft,id:task.id,skill:task.skill});
  assert.equal(f.check().tasks[0].skill, "micro-comparison");
});

test("artwork reviews bind the original and actual web/mobile bundle bytes", (t) => {
  const f = fixture(t);
  f.writeDraft({...f.draft,games:[{kind:"choice"}]});
  const key = "chance-table";
  const original = Buffer.from([137,80,78,71,13,10,26,10,0]);
  writeFileSync(join(f.run,"art.png"), original);
  const files = [
    `assets/learning-art/source/${key}-v1.png`,
    `apps/web/public/images/art/${key}-v1-320.webp`,
    `apps/web/public/images/art/${key}-v1-960.webp`,
    `apps/mobile/assets/learning-art/${key}-v1.png`,
  ];
  for (const file of files) {
    const full = join(f.root, file);
    mkdirSync(full.slice(0,full.lastIndexOf("/")), {recursive:true});
    writeFileSync(full, original);
  }
  writeFileSync(join(f.run,"pack.json"),JSON.stringify({lessons:[{id:"lesson",presentation:{artwork:key}}]}));
  const assembly = {artwork:[{key,path:"art.png"}],lessons:[{lessonId:"lesson",contentFrom:f.task.id,gamesFrom:f.task.id,selectionReason:"A complete example."}]};
  const put = () => writeFileSync(join(f.run,"assembly.json"), JSON.stringify(assembly));
  put();
  const check = review => checkRun(f.run,review,join(f.root,"skills"),f.root);
  const digest = check(false).runDigest;
  const reviewPath = join(f.run,"review.json");
  const review = {version:1, reviewer:"reviewer",decisions:[{taskId:f.task.id,verdict:"approved",reason:"Reviewed source and artwork.",evidence:["Fixture bundle"]}]};
  review.runDigest = digest;
  review.pack = {verdict:"approved",reason:"Reviewed original and rendered derivatives."};
  writeFileSync(reviewPath,JSON.stringify(review));
  assert.equal(check(true).review,"current and approved");
  writeFileSync(join(f.root,files[1]), "changed derivative");
  assert.throws(()=>check(true), /stale/);
  writeFileSync(join(f.root,files[0]), "different original");
  assert.throws(()=>check(false), /does not match/);
  assembly.artwork[0].path = "run.json";
  put();
  assert.throws(()=>check(false), /original PNG/);
});

test("actual parser and assembly checks reject dropped fields and a missing explainer", async (t) => {
  const {validateContentRun} = await import("./validate-content-run.mjs");
  const directory = mkdtempSync(join(tmpdir(),"brainbuilder-parser-test-"));
  t.after(()=>rmSync(directory,{recursive:true,force:true}));
  cpSync(new URL("../content-studio/runs/linear-search-v1/",import.meta.url), directory,{recursive:true});
  const packPath = join(directory,"pack.json");
  const pack = JSON.parse(readFileSync(packPath));
  delete pack.lessons[0].presentation;
  writeFileSync(packPath,JSON.stringify(pack));
  await assert.rejects(validateContentRun(directory), /lost or changed the selected explainer/);
  const run = JSON.parse(readFileSync(join(directory,"run.json")));
  const draftPath = join(directory,run.tasks[0].draft);
  const draft = JSON.parse(readFileSync(draftPath));
  draft.content.unrenderedAnswer = "The parser would silently drop this.";
  writeFileSync(draftPath,JSON.stringify(draft));
  await assert.rejects(validateContentRun(directory), /Parser would discard|explainer|presentation/i);
});
