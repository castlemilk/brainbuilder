# Coding practice

Brainbuilder has one original coding curriculum shared by the Vite web app and Expo native apps. Open **Coding practice** from Home, Play or the algorithms course. Web exercises have shareable `/practice/:problemId` URLs. The phone app shows the same workspace.

Each exercise includes a precise function contract, constraints, runnable examples, progressive hints, learning objectives, an approach explanation, a walkthrough, complexity analysis, related course lessons, and complete JavaScript/Python reference solutions. Learners can filter by category, difficulty, completion or bookmarks. Reference solutions are available for study; revealing one does not award completion.

The catalog contains 58 original exercises across 17 topics: arrays, hashing, strings, stacks and queues, linked lists, binary trees, binary search trees, heaps, graphs, searching, sorting, recursion and backtracking, dynamic programming, greedy algorithms, tries, union find, and advanced structures. There are 13 Easy, 33 Medium, and 12 Hard exercises. All 47 existing course lessons have related practice, and all 12 existing coding labs open their matching exercise.

The browser editor uses CodeMirror 6 with syntax highlighting, completion, bracket matching, code folding, line numbers, indentation, search, and undo/redo. Ctrl/Command Enter runs examples; Ctrl/Command Shift Enter submits all tests. Escape followed by Tab leaves the editor. Narrow screens switch between study material and code/tests. Native uses a keyboard-aware text editor with a coding keyboard toolbar, indentation, selection, and undo/redo. Both editors preserve a separate draft for each exercise and language.

**Run examples** checks the visible examples. **Submit solution** runs the entire trusted suite, including private cases. A problem is marked solved only after a complete successful submission for the current code and language. Editing, changing language, navigating away, or cancelling invalidates pending results. Progress and bookmarks remain device-local; they are not synced between web and native accounts.

## Development

Install workspace dependencies with `npm install`. With Docker running:

```sh
npm run runner:build
npm run dev:runner
```

In a second terminal, run `npm run dev:web`. The existing Go API serves both the learning RPC endpoints and the code execution endpoints. Cluster installation and operational limits are documented in the execution deployment guide.

Web development proxies `/api/code` to `http://127.0.0.1:8080` by default. `VITE_API_URL` overrides that target. Production web calls the same-origin reverse proxy. The phone asks the hosted Brainbuilder site, from the app rather than the page, because a page inside an app can't ask across to a site; `EXPO_PUBLIC_API_URL` overrides it for a development server accessible from the device. Learning material and editing remain available when the runner is offline; execution shows a recoverable error.

## Curriculum source

`packages/learning-model/src/coding-catalog.json` is the local canonical authoring and trusted test source and is excluded from Git. The generated `coding-public-catalog.json` excludes every private test input and expected result. Apps import only the public catalog. The public backend image contains no test catalog. Deployment strips the trusted source to function names and tests and provisions it separately through an API-only Secret mount. Keep the public catalog generator and reference validation checks passing whenever changing material.

Regenerate with `node packages/learning-model/scripts/generate-coding-public.mjs`, or verify parity with `--check`. Run `npm test -w packages/learning-model` to validate the material, course mappings and both reference languages. A public checkout runs the 116 visible cases and reports the private parity check as skipped. With the trusted catalogue provisioned, the same command checks parity and runs all 377 cases, including the 261 private ones.

The server accepts a problem id, language, source, and `sample`/`submit` mode at `POST /api/code/run`. Tests and expected outputs are chosen on the server. It never executes learner code inside the API or app process. Public cases and private cases use separate disposable execution containers so private arguments cannot reach public output through a shared worker. Private diagnostics and stdout are not returned.

Execution uses network-denied non-root containers with a read-only root filesystem, dropped capabilities, seccomp, a small temporary filesystem, concurrency/rate limits, process limits, and time/memory/output limits. Production creates jobs in a dedicated restricted Kubernetes namespace. The cluster currently uses standard containers sharing the node kernel; a configured gVisor/Kata RuntimeClass can provide an additional isolation boundary. The deployment guide documents this limit and the required network-policy enforcement.

## Problems the page checks itself

Problems in `packages/learning-model/src/here` aren't known to the server. They carry their own cases, and usually a big one that a slow way can't finish in a fair number of steps, so the page can say "right, but slow". `older.ts` adds cases to some of the first 58 for practice rounds; the server's check is still what marks those as solved. Every new problem needs a slow, plain version in `here.test.ts` to be compared with, and an answer in TypeScript, Java, C++ and Go in `packages/courseware/src/answers/here`. `node packages/courseware/scripts/check-answers.mjs` runs them all in the real languages.

## Languages

Every problem and every algorithm in the explorer can be written in JavaScript, TypeScript, Python, Java, C++ or Go. The choice is kept as `brainbuilder.code-language`, and each language has its own draft.

| Language | Runs and draws in the page | "Check it" on the server |
| --- | --- | --- |
| JavaScript, Python | Yes | Yes |
| TypeScript | Yes, with its types rubbed out | Yes, sent as JavaScript with its types rubbed out |
| Java, C++, Go | Yes | Yes, once the server has been released with them. The page asks `GET /api/code/health` which languages the server takes, and until it lists these three it says so and shows no button |

The page runs all six with its own interpreters (`packages/courseware/src/runner`). There's no compiler, so types aren't checked, and only the parts of each language that these problems need are there. Anything else gets a plain message that names it.

On the server they're compiled and run for real. `docs/code-execution.md` says how, and how to check them.

The worked answers for the four newer languages are in `packages/courseware/src/answers`, and the explorer's code is in `packages/courseware/src/explorer/code`. `node --experimental-strip-types --no-warnings scripts/check-answers.mjs` in `packages/courseware` compiles every one with the real tools and runs it against every example. Run it after changing any of them. It needs `javac`, `g++`, `go` and `tsc`.
