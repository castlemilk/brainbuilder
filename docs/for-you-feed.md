# For you

`/feed` is a stack of full screens. Each one says or shows a single idea in a few seconds, and a swipe, a push on the wheel or an arrow key brings the next. There's no end to reach in a day and nothing to finish.

## What's on a screen

| Screen | Where it comes from |
| --- | --- |
| A film of a diagram or a worked example, which plays itself and can be held still | `walk` blocks and the older lessons' steps |
| A 3D machine from the bench, running | Each machine's "watch" beat, until it's been built |
| Something to move | `model` blocks |
| A question with an answer in it | Hooks |
| A common mistake, turned over | `trap` blocks |
| A word, a short idea, a picture with parts | Terms, short lessons, `figure` blocks |
| Two questions, pick one | `tastes`, which is how it learns what somebody likes without a form |
| A game | `topicGames`, for the few topics that have one |
| Something from before | Course ideas that are due, machines that have drifted, a lesson half read |

Every screen of learning links to its lesson.

## How the next one's picked

- `packages/learning-model/src/posts.ts` picks. It has no page code in it and no randomness: the same day and the same history give the same order.
- Most screens are learning. A game comes no sooner than the fifth screen and at most one in six, and only for a topic or subject that's just gone by. "Leave games out" turns them off.
- Kinds, subjects and topics are spaced out. One screen in five comes from outside what somebody has picked.
- One thing at a time comes back from before, at least six screens apart, or twelve after two weeks away.
- Older, harder lessons wait until the rest has gone by, unless somebody likes the subject.
- The heart adds a subject to the same interests the Interests page shows. What's already gone by stays, and the rest is picked again.
- Saved under `brainbuilder.posts.v1`: what's been on screen for a second or more, and whether games are wanted. Going Back from a lesson finds the same screen. A new visit starts with things that haven't been seen.

## How it moves

`apps/web/src/feed/swipe.ts`. Fingers use the browser's own scroll snapping. A wheel or a trackpad moves one screen for each push, however long it coasts. Arrow keys, Page Up and Down and space work unless a slider or a text box has them. Screens that aren't showing are inert. With reduced motion, nothing plays until it's asked to.

## Arriving

`packages/learning-model/src/visits.ts` works out what kind of visit it is. A visit ends after four hours away.

| Visit | What the bench does | Why |
| --- | --- | --- |
| Nothing done yet | One machine to build and one question to guess at | Making something beats choosing something |
| Same day | The next step, a peek at For you, the line | |
| Another day | One question from last time, first | A day later is when recalling something helps it stick |
| Two weeks or more | "Nothing's been lost", one easy question, one machine to retune, and the rest can wait | A pile of overdue things is a reason to leave |

Nothing counts missed days.

## The phone app and Explore

The phone app's For you tab still uses the earlier stream described here, until the new one moves over. On the web, the feed's old Explore and Courses tabs are gone. Looking around by subject happens in Explore, and old links (`/feed?view=discover&subject=Science`) open it on that subject. The rest of this section is about the phone app.

Learners choose subjects and/or individual course collections, including imported material. They may skip setup or reopen Your interests. Applying interests starts a fresh mix. Cancel preserves the active feed. More/Less from this course is one replaceable, reversible vote per collection; feedback affects future batches, preserving delivered cards and their positions.

The shared `for-you.ts` recommender prioritizes interests, explicit feedback, due microlearning practice and weak concepts. Recent exposure, repeated ideas, repeated subjects/courses and consecutive formats reduce ranking. One slot in five allows discovery outside chosen interests when material is available. Downvoted collections are eligible in at most one slot in ten when alternatives exist, including when preferred material must enter review. Ties use catalogue order. These are transparent rules, not a trained model or a content-generation service.

Cards cover text and imagery, horizontal reading, directed interactive stories and practice challenges. Eligible cards are used once before the eligible pool restarts; per-card repeat counts label review even if feedback changes the eligible pool. Continuous scrolling uses available authored inventory. It does not claim an unlimited supply of newly generated lessons.

A bounded session retains 120 delivered cards and the active position across a lesson visit. The rendered window normally keeps 24 cards; scrolling past a focused old card transfers web focus to the stream before eviction. Catalogue-sized identity sets and counts prevent duplicates and label reviews. The session is replaced after interests or catalogue structure changes. Earlier controls expose retained session history.

Preferences use `brainbuilder.for-you.v1`, separate from learning progress. Interests, up to 200 course votes and the last 100 distinct card exposures persist on the device. No cross-device sync, account personalization or server tracking is implied. Web falls back to visit memory when storage is unavailable. Native serializes writes to a pending file and recovers that file if replacement was interrupted. Unreadable native storage is preserved; new preferences stay in memory with a visible notice.

Only micro lessons with an explicit adaptive lesson identity receive practice-based ranking. Legacy course IDs cannot accidentally inherit that progress. Reading, watching, voting and exploratory challenges award no XP or mastery. Study this idea opens the underlying lesson that owns assessment and saved progress.

Verification: shared recommender tests; web interest, feedback, navigation, focus, persistence-failure and position-restoration tests; native interest and storage recovery tests; web build and iOS/Android exports. Browser visual and real-device gesture testing are outside this change.
