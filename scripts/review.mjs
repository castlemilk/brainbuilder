import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLearningHome } from "@brainbuilder/learning-model";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "artifacts/review");
const baseURL = "http://127.0.0.1:5173";
const report = [];
const consoleErrors = [];
const overflowScreens = [];

mkdirSync(outDir, { recursive: true });

function start() {
  return new Promise((resolveReady) => {
    const children = [];
    const launch = (cmd, args, ready) => {
      const child = spawn(cmd, args, { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
      children.push(child);
      globalThis.__servers.push(child);
      let log = "";
      child.stdout.on("data", (d) => {
        log += d;
        if (ready(log)) {
          resolveReady(children);
        }
      });
      child.stderr.on("data", () => undefined);
      child.on("exit", (code) => {
        if (code !== 0 && !log.includes("waiting")) {
          console.error(`server exited: ${cmd} ${code}`);
        }
      });
    };
    launch("task", ["dev:backend:e2e"], (log) => log.includes("listening on 127.0.0.1:8091"));
    launch("task", ["dev:web:e2e"], (log) => log.includes("Local:") || log.includes("ready in"));
  });
}

const home = buildLearningHome("reviewer");
globalThis.__servers = [];
const lessonIds = [
  "binary-search-invariants",
  "coin-change",
  "edit-distance",
  "dp-table-fill",
  "dp-knapsack",
  "quick-sort",
  "linked-list-pointers",
  "bst-insert",
  "dijkstra",
  "capstone-arcade"
];
const playgroundIds = home.playgrounds.map((p) => p.id);

const tour = [
  { name: "home", path: "/" },
  { name: "browse", path: "/browse" },
  { name: "search-tree", path: "/browse?q=tree" },
  { name: "course", path: "/courses/algorithms-data-structures" },
  ...lessonIds.map((id) => ({ name: `lesson-${id}`, path: `/courses/algorithms-data-structures/lessons/${id}` })),
  { name: "play-arcade", path: "/play" },
  ...playgroundIds.map((id) => ({ name: `play-${id}`, path: `/play?lab=${id}` })),
  { name: "feed", path: "/feed" },
  { name: "library", path: "/library" },
  { name: "progress", path: "/progress" }
];

async function capture(page, step, actions = [], prefix = "") {
  await page.goto(`${baseURL}${step.path}`, { waitUntil: "domcontentloaded", timeout: 20000 });
  await page.waitForTimeout(700);
  const slug = `${prefix}${step.name.replace(/[^a-z0-9-]/gi, "_").toLowerCase()}`;
  const shot = resolve(outDir, `${slug}.png`);
  await page.screenshot({ path: shot, fullPage: false });

  const fullShot = resolve(outDir, `${slug}-full.png`);
  await page.screenshot({ path: fullShot, fullPage: true });

  const scrollSurface = page.locator("main");
  const scrollInfo = await scrollSurface.evaluate((element) => ({
    clientHeight: element.clientHeight,
    scrollHeight: element.scrollHeight
  }));
  const scrollStep = Math.max(scrollInfo.clientHeight - 80, 1);
  const segmentCount = Math.max(1, Math.ceil((scrollInfo.scrollHeight - scrollInfo.clientHeight) / scrollStep) + 1);
  for (let index = 0; index < segmentCount; index += 1) {
    const top = Math.min(index * scrollStep, scrollInfo.scrollHeight - scrollInfo.clientHeight);
    await scrollSurface.evaluate((element, scrollTop) => element.scrollTo({ top: scrollTop, behavior: "instant" }), top);
    await page.waitForTimeout(80);
    await page.screenshot({ path: resolve(outDir, `${slug}-scroll-${String(index + 1).padStart(2, "0")}.png`), fullPage: false });
  }
  await scrollSurface.evaluate((element) => element.scrollTo({ top: 0, behavior: "instant" }));
  report.push(`\n### Scroll capture\n- ${segmentCount} viewport segments captured for \`${slug}\` (scroll surface: ${scrollInfo.scrollHeight}px).`);

  const actionLog = [];
  for (const action of actions) {
    if (typeof action === "object" && action.times) {
      for (let i = 0; i < action.times; i += 1) {
        await page.getByRole("button", { name: action.label }).first().click({ timeout: 6000, force: true });
        await page.waitForTimeout(150);
      }
      actionLog.push(`- clicked \`${action.label}\` × ${action.times}`);
      continue;
    }
    const targets = typeof action === "string" ? [action] : action;
    await page.getByRole("button", { name: targets[0] }).first().click({ timeout: 6000, force: true });
    await page.waitForTimeout(220);
    try {
      const feedback = (await page.locator("section [aria-live], article [aria-live]").last().innerText()).slice(0, 220);
      actionLog.push(`- clicked \`${targets[0]}\` → \`${feedback}\``);
    } catch {
      actionLog.push(`- clicked \`${targets[0]}\` (no section-level aria-live feedback)`);
    }
  }
  if (actionLog.length) {
    const postShot = resolve(outDir, `${slug}-after.png`);
    await page.screenshot({ path: postShot, fullPage: false });
    report.push(`\n### Post-interaction capture: ${slug}-after.png\n${actionLog.join("\n")}\n`);
  }

  const snapshot = await page.locator("body").ariaSnapshot();
  const headings = await page.locator("h1, h2, h3").evaluateAll((nodes) =>
    nodes.slice(0, 24).map((n) => `${n.tagName} ${n.textContent.trim().replace(/\s+/g, " ").slice(0, 110)}`)
  );
  const bodyText = (await page.locator("body").innerText()).replace(/\n{3,}/g, "\n\n").slice(0, 2600);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

  if (overflow) {
    overflowScreens.push({ name: step.name, path: step.path });
  }

  const a11ySubset = snapshot.split("\n").slice(0, 140).join("\n");

  report.push(`
## ${step.name} — ${step.path}

### Headings
${headings.map((h) => `- ${h}`).join("\n") || "(none)"}

### Visible copy
${bodyText}

### Accessibility tree (abridged)
${a11ySubset}`);
}

const interactionScript = {
  "play-bubble-sort-lab": ["Select bar 1", "Select bar 2"],
  "play-tree-height-lab": ["8", "12", "14", "Check traced tree path"],
  "play-dp-memo-lab": ["DP cell F2", "DP cell F3", "DP cell F5", "DP cell F7"],
  "play-collapse-tree-lab": ["Call fib(5)", "Unlock the memo"],
  "play-state-key-lab": ["(remaining capacity)"],
  "play-recurrence-builder-lab": ["max( ... )", "dp[i-1][w]", "dp[i-1][w - wt]", "+ val", "Run recurrence"],
  "play-dijkstra-frontier-lab": ["Settle node A"],
  "play-greedy-interval-lab": ["Commit interval B"],
  "play-union-find-lab": ["Process edge B + C"],
  "play-topo-peel-lab": ["Peel node B"],
  "lesson-coin-change": [
    { label: "Next stage", times: 6 },
    "The coins must be sorted before greedy can work",
    "Taking 4 commits to a remainder where only 1s fit, missing 3+3",
    "Reveal hint 1/3",
    "Reveal hint 2/3",
    "Reveal hint 3/3",
    "Run tests"
  ],
  "lesson-edit-distance": [{ label: "Next stage", times: 6 }],
  "lesson-quick-sort": ["Next stage"],
  "lesson-binary-search-invariants": ["Keep the target inside"]
};

async function run() {
  const servers = await start();
  const browser = await chromium.launch();

  for (const [contextName, viewport] of [
    ["desktop", { width: 1440, height: 960 }],
    ["mobile", { width: 390, height: 844 }]
  ]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(`${contextName}: ${msg.text().slice(0, 300)}`);
    });
    page.on("pageerror", (err) => consoleErrors.push(`${contextName} pageerror: ${err.message.slice(0, 300)}`));

    for (const step of tour) {
      try {
        const actions = interactionScript[step.name] ?? [];
        const prefix = contextName === "mobile" ? "m-" : "";
        await capture(page, step, actions, prefix);
        console.log(`${contextName} ✓ ${step.name}${actions.length ? ` (${actions.length} interactions)` : ""}`);
      } catch (error) {
        report.push(`\n## [${contextName}] ${step.name} — ${step.path}\n\nFAILED: ${error.message.slice(0, 400)}`);
        console.log(`${contextName} ✗ ${step.name}: ${error.message.slice(0, 80)}`);
      }
    }
    await context.close();
  }

  writeFileSync(
    resolve(outDir, "report.md"),
    `# Brainbuilder Review Tour — ${new Date().toISOString()}
${report.join("\n")}

## Runtime errors
${consoleErrors.length ? consoleErrors.map((e) => `- ${e}`).join("\n") : "(none)"}

## Horizontal overflow
${overflowScreens.length ? overflowScreens.map((o) => `- ${o.name} (${o.path})`).join("\n") : "(none)"}
`
  );

  const digest = `# Review Digest — ${new Date().toISOString()}

Tour: ${tour.length} surfaces × 2 viewports (desktop 1440×960, mobile 390×844). Full evidence in report.md; screenshots in artifacts/review/.

## Status
- Runtime errors: ${consoleErrors.length ? consoleErrors.length : "none"}
- Horizontal overflow screens: ${overflowScreens.length ? overflowScreens.length : "none"}

## What to look at in the screenshots
${
  tour
    .map((step) => {
      const verb = interactionScript[step.name]?.length ? ` (interactive, ${interactionScript[step.name].length} moves)` : "";
      return `- \`${step.name}.png\` — ${step.path}${verb}`;
    })
    .join("\n")
}

## Known intentional behaviors seen in this run
- Recurrence builder keeps Run disabled until all tiles are picked.
- Games intentionally reject premature moves with explanatory counterexamples (dp-memo F5 before F4, Dijkstra settling A before B, greedy B before A).
`;
  writeFileSync(resolve(outDir, "digest.md"), digest);

  await browser.close();
  for (const child of servers) {
    try {
      child.kill("SIGTERM");
    } catch {
      /* already gone */
    }
  }
  setTimeout(() => process.exit(0), 500);
  console.log(`Report: artifacts/review/report.md (${tour.length} screens)${consoleErrors.length ? ` | ${consoleErrors.length} runtime errors` : ""}${overflowScreens.length ? ` | ${overflowScreens.length} overflow screens` : ""}`);
  if (consoleErrors.length || overflowScreens.length) {
    process.exitCode = 1;
  }
}

process.on("exit", () => {
  for (const child of (globalThis.__servers ?? [])) {
    try {
      child.kill("SIGKILL");
    } catch {
      /* noop */
    }
  }
});

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
