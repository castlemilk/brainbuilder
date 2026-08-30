#!/usr/bin/env node
/**
 * Course material audit — the deterministic half of the course critique walkthrough.
 * Usage: node scripts/audit.mjs [--json]
 * Exit codes: 0 = clean, 2 = findings, 1 = crash.
 */
import { registerHooks } from "node:module";

// tsc emits extensionless relative imports into dist; teach this run to resolve them.
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (specifier.startsWith("./") || specifier.startsWith("../")) {
        return nextResolve(`${specifier}.js`, context);
      }
      throw error;
    }
  }
});

const { buildAlgorithmsDataStructuresCourse, getLessonLearningGuide } = await import("../dist/index.js");

const args = process.argv.slice(2);
const asJson = args.includes("--json");

const findings = [];
const seenTextBodies = new Map();
const seenQuizFeedback = new Map();
const pendingAnswerPosition = [];
let quizCount = 0;

function add(rule, severity, location, message) {
  findings.push({ rule, severity, location, message });
}

function wordCount(value) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function isFallbackGuideText(value) {
  return value.startsWith("Use one tiny input") || /^Treat .+ as a contract/.test(value) || value.startsWith("The common failure is moving too fast");
}

const course = buildAlgorithmsDataStructuresCourse();
const lessons = course.units.flatMap((unit) => unit.lessons.map((lesson) => ({ unit: unit.title, lesson })));

for (const { unit, lesson } of lessons) {
  const at = `${lesson.id} (${unit})`;

  if (lesson.summary.trim().length < 45) {
    add("summary-thin", "P3", at, `Summary is only ${lesson.summary.trim().length} chars; aim for a full promise of the lesson.`);
  }

  const hasAudio = lesson.blocks.some((block) => block.kind === "audio");
  if (!hasAudio) {
    add("missing-audio", "P3", at, "Lesson has no audio brief; multi-modal coverage is incomplete.");
  }

  const guide = getLessonLearningGuide(lesson);
  for (const [field, value] of Object.entries(guide)) {
    if (isFallbackGuideText(value)) {
      add("guide-generic-fallback", "P2", at, `Guide field "${field}" uses the generated fallback; author it for this lesson.`);
    }
  }

  for (const block of lesson.blocks) {
    const blockAt = `${block.id} in ${at}`;

    if (block.kind === "text") {
      if (block.body.length > 4) {
        add("text-wall", "P3", blockAt, `${block.body.length} paragraphs; keep reads chunked to four or fewer.`);
      }
      for (const paragraph of block.body) {
        if (paragraph.length > 320) {
          add("text-wall", "P3", blockAt, `Paragraph runs ${paragraph.length} chars; split it for scanning.`);
        }
        const key = paragraph.trim();
        if (seenTextBodies.has(key) && seenTextBodies.get(key) !== lesson.id) {
          add("duplicate-text-body", "P2", blockAt, `Identical paragraph already used in ${seenTextBodies.get(key)}.`);
        } else {
          seenTextBodies.set(key, lesson.id);
        }
      }
    }

    if (block.kind === "audio" && wordCount(block.script) < 25) {
      add("audio-short", "P3", blockAt, `Audio script is only ${wordCount(block.script)} words; narrate a real model.`);
    }

    if (block.kind === "simulation" && block.successCriteria.trim().length < 30) {
      add("simulation-thin-criteria", "P3", blockAt, "Simulation success criteria is too thin to teach against.");
    }

    if (block.kind === "code-trace" && block.tracePoints.length < 4) {
      add("code-trace-thin", "P3", blockAt, `Only ${block.tracePoints.length} trace points; a trace needs a full loop.`);
    }

    if (block.kind === "reflection" && /^Where would .* fail if the invariant was false\?$/.test(block.prompt)) {
      add("reflection-generic", "P3", blockAt, "Reflection uses the generated fallback prompt; make it lesson-specific.");
    }

    if (block.kind === "quiz") {
      quizCount += 1;
      if (/^What keeps .* reliable\?$/.test(block.question)) {
        add("quiz-generic-question", "P1", blockAt, "Question uses the generated fallback pattern; write a specific question.");
      }
      const correctOption = block.options.find((option) => option.id === block.correctOptionId);
      if (correctOption && !block.question.toLowerCase().includes("invariant") && /^Name the invariant and preserve it$/.test(correctOption.label)) {
        add("quiz-answer-key-mismatch", "P0", blockAt, `Correct option "Name the invariant and preserve it" does not answer "${block.question}".`);
      }
      if (block.feedback === "Right. The operation works because the invariant survives each step.") {
        add("quiz-generic-feedback", "P2", blockAt, "Correct feedback is the shared default; teach why THIS answer wins.");
      }
      if (block.incorrectFeedback.trim().length < 60) {
        add("quiz-thin-incorrect-feedback", "P2", blockAt, `Incorrect feedback is ${block.incorrectFeedback.trim().length} chars; redirect the specific misconception.`);
      }
      const first = block.options[0];
      if (first && first.id === block.correctOptionId) {
        pendingAnswerPosition.push(blockAt);
      }
      for (const option of block.options) {
        if (option.id !== block.correctOptionId && option.label.trim().length < 12) {
          add("quiz-distractor-implausible", "P2", blockAt, `Distractor "${option.label}" is too thin to be a believable competitor.`);
        }
      }
      const feedbackKey = block.incorrectFeedback.trim();
      if (seenQuizFeedback.has(feedbackKey) && seenQuizFeedback.get(feedbackKey) !== block.id) {
        add("quiz-feedback-duplicate", "P3", blockAt, `Incorrect feedback reused from ${seenQuizFeedback.get(feedbackKey)}.`);
      } else {
        seenQuizFeedback.set(feedbackKey, block.id);
      }
    }

    if (block.kind === "lab" && block.renderer.component === "coding-lab") {
      if (!block.starterCode || !block.testCases || block.testCases.length === 0) {
        add("coding-lab-missing-tests", "P1", blockAt, "Coding lab renders as a generic stage; it needs starter code and runnable tests.");
      } else {
        if (block.testCases.length < 3) {
          add("coding-lab-thin-tests", "P1", blockAt, `Only ${block.testCases.length} test case(s); three or more covers happy path, edge, and trap.`);
        }
        if (!block.hints || block.hints.length < 3) {
          add("coding-lab-missing-hints", "P2", blockAt, "Coding lab lacks the full three-step hint ladder.");
        }
      }
    }
  }
}

const counts = findings.reduce((acc, finding) => {
  acc[finding.severity] = (acc[finding.severity] ?? 0) + 1;
  return acc;
}, {});

// A first-position correct answer is only a gaming risk when it is the dominant pattern.
if (quizCount > 0 && pendingAnswerPosition.length / quizCount > 0.6) {
  for (const location of pendingAnswerPosition) {
    add("quiz-answer-position", "P2", location, `${Math.round((pendingAnswerPosition.length / quizCount) * 100)}% of quizzes put the correct answer first; rotate positions.`);
  }
}

if (asJson) {
  console.log(JSON.stringify({ course: course.id, lessonCount: lessons.length, findingCount: findings.length, counts, findings }, null, 2));
} else {
  console.log(`Course material audit: ${course.id} — ${lessons.length} lessons`);
  console.log(`Findings: ${findings.length} (${Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join(", ") || "none"})`);
  for (const finding of findings) {
    console.log(`  [${finding.severity}] ${finding.rule} — ${finding.location}: ${finding.message}`);
  }
}

process.exit(findings.length > 0 ? 2 : 0);
