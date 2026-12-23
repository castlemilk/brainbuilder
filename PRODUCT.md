# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Busy adult learners and interview candidates who need focused learning in short sessions between work, errands, commuting, or other commitments.

## Product Purpose

Brainbuilder helps learners turn a topic, book, skill, or technical subject into a guided learning path. Success means a learner can make useful progress in a short session, check their understanding, and build durable recall through practice and teach-back.

## Positioning

Brainbuilder's differentiator is a tactile learning loop: concepts move from a mental model into visual explanation, hands-on practice, a quick check, and teach-back rather than stopping at passive reading or flashcards.

## Operating Context

Learners may use Brainbuilder at a desk, on a bus, or between commitments. The product supports quick microlearning sessions as well as deeper guided paths, interactive course lessons, practice labs, quizzes, progress tracking, and review from a saved library.

## Capabilities and Constraints

- Learners can create guided paths for any topic, book, or skill.
- The current shared course demonstrates algorithms and data structures through text, audio, diagrams, simulations, code traces, quizzes, coding labs, projects, and reflections.
- Web and native mobile are first-class surfaces for the same product and learning model.
- The local-first prototype remains usable without the API; the Go API is an optional sync layer.
- Learner sessions, enrollments, and local learning progress are persisted on-device where supported.
- Future work must preserve the product's existing learning terminology and real interactive behavior rather than introducing decorative controls.

## Brand Commitments

- The product name is Brainbuilder.
- The experience should make serious learning approachable without becoming childish or static.

## Evidence on Hand

- Web application: `apps/web/src/App.tsx`
- Native mobile application: `apps/mobile/src/phone/Shell.tsx`, which shows the pages in `apps/web/src`
- Shared course content: `packages/courseware/src/index.ts`
- Shared learner model: `packages/learning-model/src/index.ts`
- Local API: `backend/cmd/server/main.go`
- Existing product design context: `.impeccable.md`
- No testimonials, customer proof, or marketing claims are present; future work must not fabricate them.

## Product Principles

- Make meaningful progress possible in a short session.
- Convert abstract ideas into concrete practice and feedback.
- Keep learning paths useful across topics, books, skills, and technical subjects.
- Treat web and mobile as first-class ways to continue the same learning journey.
- Prefer honest product states and real actions over static promises.

## Accessibility & Inclusion

The product must remain usable for learners across age levels and contexts. Preserve readable contrast, visible keyboard focus, thumb-friendly controls, reduced-motion support, meaningful loading and error states, and access to critical functionality on mobile.
