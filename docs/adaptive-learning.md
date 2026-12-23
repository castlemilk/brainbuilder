# Adaptive microlearning

The shared learning model now includes six authored micro lessons and 18 games across software engineering, science, design and history. Web and Expo consume the same content, validation, scoring and review scheduler.

## Learning flow

Select a 2, 5 or 10 minute session (one, two or four ideas, capped by available material). Due concepts lead the queue, followed by new ideas and reinforcement. Read a concise explanation and worked example, play prediction/matching/sequencing games, then explain the takeaway in your own words and choose a confidence level. Showing an explanation counts as guided practice rather than unaided recall. There is no time penalty.

Scoring is a transparent heuristic, not a validated psychometric estimate. A successful review needs at least 70% unaided accuracy and confidence above “Still fuzzy.” Successful scheduled reviews expand spacing up to 30 days; mistakes pull review forward to ten minutes. Successful practice before a review is due does not increase mastery, extend spacing or award extra XP. Each completed idea saves immediately. An unfinished idea must be restarted if the session is left.

Web progress and custom material use device-local browser storage. The phone app keeps each thing in its own file in Expo's document directory (`apps/mobile/src/phone/keep.ts`) and shares it with the pages it shows. A file it can't read is left alone rather than written over. What the first phone app saved is carried over once, by `carry-over.ts`. There is no account-based cross-device sync for this new module; web export and native sharing can move lesson material between devices.

## Material and ChatGPT

My material provides a structured prompt for the learner's own ChatGPT conversation. Paste the resulting JSON, review content and accepted answers, then import. Both apps validate the full library before writing, enforce unique IDs and bounded fields, and reject invalid answer sets. The limit is 20 custom lessons and 100,000 serialized characters in the accumulated pack. Generated material still needs factual review against its source.

The web app feature-detects document.modelContext and registers:

- `brainbuilder_read_learning_context`: read available lessons, progress and recommendations.
- `brainbuilder_stage_learning_material`: validate and stage generated material in the visible import interface. The learner reviews and imports it; this action does not award progress.

This enables ChatGPT/Codex in a supported built-in browser to interact with Brainbuilder. It is not an app-initiated inference API, nor a promise that every browser or plan supports site tools. ChatGPT subscriptions do not include independently billed API usage. No API key is embedded and this implementation makes no paid model calls.

Official references: https://learn.chatgpt.com/docs/webmcp and https://help.openai.com/en/articles/9039756.

## Playback repair

The old feed Play button only toggled a UI boolean, and the tree bite reused a static binary-search SVG. The replacement player computes real binary-search frames, narrates them using browser speech when available, advances visually without speech, and provides pause, previous/next, reset, replay and target selection. Tree bites use an interactive tree and a matching path trace. Narration availability depends on installed browser/device voices; failures are visible and visual stepping remains usable.

## Sites and mobile

The existing Vite app is published as a private Sites SPA. `.openai/hosting.json` points to the registered site and the root `dist` deployment directory. `npm run build:site` builds the existing web app and stages its static output there. A clean copy of the source is used for publishing so unrelated working-tree staging is preserved.

The Expo app shows these same pages, with everything they need inside it. Native source/export validation does not publish an App Store or Play Store update.
