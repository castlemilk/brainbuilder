# For you

`/feed` opens on **today's five**: five small things to play, picked for one person, with a reason on each card and an end. `/feed?view=more` is the longer stream described further down.

## Today's five

- `packages/learning-model/src/tray.ts` picks the cards. It has no page code in it and no randomness: the same person gets the same five all day.
- `apps/web/src/tray/sources.ts` says what could go on it. New things come from the course kit's hooks and the short lessons. Things that come back are course ideas that are due, machines that have drifted and words somebody opened. One card carries on with something half done.
- At most two cards bring something back, and only one after two weeks away. One card in the five comes from outside what somebody has picked.
- There's no interests form to start. While there's little to go on, one card asks which of two questions they'd rather have answered. That adds a subject to the same interests the Interests page shows. "Less like this" takes one away.
- Saved under `brainbuilder.tray.v1`. Changing interests deals the unplayed cards again.

## Arriving

`packages/learning-model/src/visits.ts` works out what kind of visit it is. A visit ends after four hours away.

| Visit | What the bench does | Why |
| --- | --- | --- |
| Nothing done yet | One machine to build and one question to guess at | Making something beats choosing something |
| Same day | The next step, today's five, the line | |
| Another day | One question from last time, first | A day later is when recalling something helps it stick |
| Two weeks or more | "Nothing's been lost", one easy question, one machine to retune, and the rest can wait | A pile of overdue things is a reason to leave |

Nothing counts missed days.

## The longer stream

This is `/feed?view=more` on the web and the For you tab in the phone app. Explore (`/feed?view=discover`) retains strict subject filtering. Courses (`/feed?view=courses`) and course links retain authored order and explicit opt-in review.

Learners choose subjects and/or individual course collections, including imported material. They may skip setup or reopen Your interests. Applying interests starts a fresh mix. Cancel preserves the active feed. More/Less from this course is one replaceable, reversible vote per collection; feedback affects future batches, preserving delivered cards and their positions.

The shared `for-you.ts` recommender prioritizes interests, explicit feedback, due microlearning practice and weak concepts. Recent exposure, repeated ideas, repeated subjects/courses and consecutive formats reduce ranking. One slot in five allows discovery outside chosen interests when material is available. Downvoted collections are eligible in at most one slot in ten when alternatives exist, including when preferred material must enter review. Ties use catalogue order. These are transparent rules, not a trained model or a content-generation service.

Cards cover text and imagery, horizontal reading, directed interactive stories and practice challenges. Eligible cards are used once before the eligible pool restarts; per-card repeat counts label review even if feedback changes the eligible pool. Continuous scrolling uses available authored inventory. It does not claim an unlimited supply of newly generated lessons.

A bounded session retains 120 delivered cards and the active position across a lesson visit. The rendered window normally keeps 24 cards; scrolling past a focused old card transfers web focus to the stream before eviction. Catalogue-sized identity sets and counts prevent duplicates and label reviews. The session is replaced after interests or catalogue structure changes. Earlier controls expose retained session history.

Preferences use `brainbuilder.for-you.v1`, separate from learning progress. Interests, up to 200 course votes and the last 100 distinct card exposures persist on the device. No cross-device sync, account personalization or server tracking is implied. Web falls back to visit memory when storage is unavailable. Native serializes writes to a pending file and recovers that file if replacement was interrupted. Unreadable native storage is preserved; new preferences stay in memory with a visible notice.

Only micro lessons with an explicit adaptive lesson identity receive practice-based ranking. Legacy course IDs cannot accidentally inherit that progress. Reading, watching, voting and exploratory challenges award no XP or mastery. Study this idea opens the underlying lesson that owns assessment and saved progress.

Verification: shared recommender tests; web interest, feedback, navigation, focus, persistence-failure and position-restoration tests; native interest and storage recovery tests; web build and iOS/Android exports. Browser visual and real-device gesture testing are outside this change.
