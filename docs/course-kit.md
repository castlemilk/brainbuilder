# Writing a course with the kit

A course is a file of data. You write it, and the kit draws it: the course page, the lessons, the word cards, the diagrams, the questions and the reminders. See every piece working in the design book (`npm run build:design-book --workspace @brainbuilder/web`, or `/design-system` in development), under Courses, Diagrams and Arriving.

Two courses show the pattern:

- **Finding things fast** (`finding-things-fast.ts`), six lessons. The one to copy. It uses all fourteen pieces and all ten kinds of diagram, and it ties to three machines.
- **Where the rain goes** (`where-the-rain-goes.ts`), two lessons. It checks that the kit holds for a subject with no code in it.

## Where things are

| What | Where |
| --- | --- |
| Types, checks, progress, worked-out drawings | `packages/courseware/src/kit` |
| What each piece is for | `packages/courseware/src/kit/guide.ts` |
| Courses | `packages/courseware/src/kit/courses` |
| How it's drawn on the web | `apps/web/src/design/course` |
| Course and lesson pages | `apps/web/src/courses` |
| Pictures | `packages/design-system/assets/course` |

## A lesson, step by step

1. **Write the promise first.** It finishes "By the end you can…". If you can't check it with a question, change it.
2. **Pick one situation** and stay in it. A cloakroom, a cabinet, a hill. New ideas are hard enough without a new story each time.
3. **Three to five sections.** Open with something to guess or poke at. Show how it works with an explainer. Let people try it. Give it its proper name last.
4. **Something to do in every section.** `courseFaults` fails a section that only talks.
5. **Two or three keeps.** Each is one idea and one question. They come back the next day, then after longer and longer gaps while they're answered right.

## Words

Text can carry `**strong**`, `` `code` `` and `[[term]]`, or `[[term|as it reads here]]`. A term opens a card: what it means in one sentence, then one more thing worth knowing. Mark it once in a section, where it first matters. Every word that's marked has to be in the course's `terms`, and every term has to be used.

Write to one person. Short sentences, everyday words, and the name for a thing after the thing itself.

## Diagrams

Give a diagram one frame for each step, and nothing in the page has to know how it moves. When a number can be worked out, work it out: `halvingFrames`, `scanFrames` and `storm` run the thing they explain, so the drawing and the words can't disagree. When a number comes from somewhere, name the source in the course's `sources`.

Three drawings are about the Earth. `earth` is a 3D globe that turns, opens up, takes a probe down and shows where plates meet; where there's no WebGL, a flat slice stands in. `waves` traces an earthquake's waves through the real speeds at each depth (`kit/earth.ts`), so the quiet ring falls where it really does. `ground` is a slice of ground that moves along by step. The land and the plate edges are in `kit/atlas.ts`.

Meaning never rests on colour alone. Marks change shape, get a tick or a cross, or are said in words for screen readers.

## Adding it to the app

Add the course to `kitCourses` in `kit/index.ts`. It then shows up in Explore, Courses, search, For you and the reminders. Add a hook in `hooks.ts` if the course has a surprising question that stands on its own.

`npm test --workspace @brainbuilder/courseware` checks every course for missing words, questions without a right answer, unused terms, diagrams with too few frames and sections with nothing to do.

## Short lessons

A short lesson is one idea in about two minutes, with no course round it. There are sixteen in `packages/courseware/src/kit/short`, and they use the same pieces. The shape is fixed, and `short.test.ts` checks it:

1. **The picture and a question.** The first block is a `check` or a `guess` that makes sense with nothing before it. For You shows that same question on its own.
2. **How it works.** One explainer or model, with `feed` on it if it stands alone.
3. **Something to try,** in a new situation.
4. **One keep.** When the lesson comes back for review, it's only this question, with the whole lesson a press away.

Its id is the id of the lesson in `packages/learning-model/src/micro-content.ts`, so old links, saved lessons, reviews and the phone app keep working. The web takes its title and wording from the kit. `ShortLessonPage` draws it, and `short-session.ts` decides what a `/learn` link opens. Lessons somebody imports, and single concept games, still use the older player.

Anything said about children names its source in `sources`, and the page shows it.

## Older lessons

The 92 algorithm lessons keep their content and use the same lesson page, word cards and questions. They can move to the kit one at a time.

## Pieces that stand on their own

A piece of a lesson can also be a screen in For you. Give it `feed: {}`, or `feed: { title, lead }` when the lesson's own title or the section before it is needed to make sense of it. Walkthroughs, figures, models, traps and depth switches can do this. It works when the piece says one thing, needs nothing from the paragraph above it and fits a phone screen, so leave it off tables and side-by-side comparisons. Terms and hooks go in by themselves.

## The interview course

`packages/courseware/src/kit/interviews` is a kit course with practice built round it. Its page isn't the usual course page: it shows one next step, and each approach with its problems.

- `patterns.ts` lists the approaches: the name an interviewer uses, the lesson that teaches it here, the lessons to do first, and problems from easiest to hardest.
- `unseen.ts` holds questions that never say what they're about. Each has the approach that fits, why the tempting ones don't, what gave it away, what it costs, and often a change that flips the answer.
- `talks.ts` holds what there is to say about each problem: what to ask, the slow way, the plan, the cost, and the whole thing said out loud.
- `practice.ts` decides what comes next and when things come back. It's saved on the device under `brainbuilder.interviews.v1`.

To add an approach, add its lesson, its entry in `patterns.ts`, at least three unseen questions, and a talk for each problem. `interviews.test.ts` says what's missing. A `program` block shows a problem's own tested answer in whichever language the reader writes.

## A game, if there's a good one

Most lessons have no game, and nothing in a lesson asks for one or shows a gap without one. When a game teaches the same idea, add the lesson's topic to it in `packages/learning-model/src/games.ts` (`kit:course/lesson`, `lesson:id`, `short:id` or `machine:id`). The offer then appears at the end of the lesson and now and then in For you.
