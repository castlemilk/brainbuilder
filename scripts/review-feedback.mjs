import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const artifactDir = resolve(root, "artifacts/review");
const detectorPath = resolve(root, ".agents/skills/impeccable/scripts/detect.mjs");

mkdirSync(artifactDir, { recursive: true });

const review = spawnSync(process.execPath, ["scripts/review.mjs"], {
  cwd: root,
  stdio: "inherit"
});

const detector = spawnSync(process.execPath, [detectorPath, "--json", "apps/web/src/App.tsx", "apps/web/src/index.css"], {
  cwd: root,
  encoding: "utf8"
});

let findings = [];
const detectorComplete = detector.status === 0 || detector.status === 2;
try {
  findings = JSON.parse(detector.stdout || "[]");
} catch {
  findings = [];
}

const warnings = findings.filter((finding) => finding.severity === "warning");
const advisoryCount = findings.filter((finding) => finding.severity === "advisory").length;
const ruleCounts = findings.reduce((counts, finding) => {
  counts[finding.antipattern] = (counts[finding.antipattern] ?? 0) + 1;
  return counts;
}, {});

const feedback = `# Brainbuilder UI Feedback Packet

Generated: ${new Date().toISOString()}

## Evidence
- Screenshot tour: [report.md](./report.md)
- Screenshot digest: [digest.md](./digest.md)
- Viewports: desktop 1440x960 and mobile 390x844
- Target files: \`apps/web/src/App.tsx\`, \`apps/web/src/index.css\`

## Technical Audit Input
- Detector status: ${detectorComplete ? "complete" : "failed"}
- Warnings: ${warnings.length}
- Advisories: ${advisoryCount}
- Rule counts: ${Object.entries(ruleCounts).map(([rule, count]) => `\`${rule}\` ${count}`).join(", ") || "none"}

## Critique Protocol
- Assessment A: review hierarchy, product specificity, learning-loop clarity, responsive composition, and interaction states from the screenshots before reading detector output.
- Assessment B: use this detector summary plus the screenshot report to verify accessibility, responsive, performance, theming, and integrity concerns independently.
- Synthesis: fix only verified, high-impact findings in one batch; recapture the same viewports once for confirmation.
`;

writeFileSync(resolve(artifactDir, "feedback.md"), feedback);

if (!detectorComplete) {
  process.stderr.write(detector.stderr || "Detector failed.\n");
}

process.exitCode = review.status || (detectorComplete ? 0 : detector.status || 1);
