# Writing practice problems

New problems live in sets under `packages/learning-model/src/here/sets`. The page checks these itself. A set is three files that share a name:

| File | What's in it |
| --- | --- |
| `packages/learning-model/src/here/sets/<set>.ts` | The problems, as an array of `make({…})`. `../make.ts` says what every field is |
| `packages/learning-model/src/here/sets/<set>.slow.ts` | For each problem, a maker of small random cases and the slowest, plainest way to answer it. The quick answer has to agree with it 400 times |
| `packages/courseware/src/answers/here/<set>.ts` | The answer in TypeScript, Java, C++ and Go. JavaScript and Python are in the problem |

Read `../rows.ts`, `../order.ts` and `../linked.ts` first. They're the standard to match, in how they're written as much as in what they do.

## What makes a good one

- It's ours. The kind of problem can be a well-known one. The story, the title, the words, the numbers and the code are written here from scratch. Never copy a question, a title, a test or an answer from anywhere, and don't reuse another site's story.
- The title and `ask` say what's wanted and never how. No “pointer”, “window”, “hash”, “map”, “stack”, “heap”, “binary search”, “dynamic”, “prefix”, “greedy” or “recursion” in either.
- `exactly` leaves nothing to guess: empty input, ties, order of the answer, repeats, what's never given. If more than one answer could be right, add a rule so that only one is.
- Two examples, each with a reason that shows the sum being done. At least five more cases, each testing something that could go wrong, with a different label.
- `big` is a case that the slow way can't finish: about 1,500 to 3,000 things where the answer should be linear, fewer where it isn't. Leave it out if the obvious way is as good as it gets.
- `hints` lead there in three steps: a question that points at the waste, the idea, then how to do it. The first one shouldn't give it away.
- `why` explains why it works, and why it's safe, in 350 to 1,100 characters. Say what goes wrong with the obvious way. Say what trips people up.
- `steps` walks through the first example with its real numbers, in at least four steps.
- `approach` is the interview course's name for what it wants, if it wants one: `hash`, `pointers`, `window`, `totals`, `stack`, `search`, `intervals`, `links`, `trees`, `heap`, `graph`, `tryall`, `build` (dynamic programming) or `greedy`. Leave it out if it's only careful looping.
- `lessons` are ids of real lessons in the algorithms course, the closest first.

## How it should sound

A friend who's good at this, talking. Short sentences and everyday words. Contractions. British spelling. Real things: parcels, bookings, bridges, biscuits. Say “you”. No dashes used as punctuation (never “—”), no bold, no backticks and no `[[…]]` in these files. Use ’ and “ ”, a proper minus sign (−3) in prose, and commas in big numbers. No “simply”, “just”, “obviously”, “efficient”, “optimal”, “leverage”. Never call something easy.

## The code

- Something you could write on a whiteboard and explain: clear names, one idea to a line, no line over 100 characters, at most one semicolon to a line outside a `for`, no semicolons in Python. No cleverness that saves a line.
- Never change what you were given, unless the problem's about changing links (`changes: true`).
- Don't lean on library calls that do the job being asked for.
- The page runs all six languages with small interpreters of its own, so keep to what the other answers use. If something ordinary isn't supported, write it another way.
- `null` in a list isn't something Java, C++ and Go can hold in an array of numbers. Choose inputs and outputs they can all carry: numbers, text, true or false, lists, lists of lists, and trees or chains of `Node`. A tree is `+Node` in an answer. A chain writes out its own `Node` with `value` and `next`, as `drop-from-end` does. A class with calls is a list of calls, as `minimum-stack` has with `Op`.
- In Go, start an output list with `[]int{}` so that an empty one isn't nil. Tabs, as gofmt writes them.
- In Java and C++, leave out imports and includes.
- The worked answer in each language has to be the same idea as the others.

## Checking

From the root, for one set:

```sh
(cd packages/learning-model && npx vitest run src/here src/coding.test.ts -t "<id>|odd ones|complete material|could read")
(cd packages/courseware && npx vitest run src/practice -t "<id>")
(cd packages/courseware && node scripts/check-answers.mjs --set <set>)
```

The last one compiles every answer with the real tools and runs every case. It prints nothing but totals when all's well. `gofmt would change …` means the Go needs tidying.
