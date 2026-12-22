# Course and lesson adoption

The reference patterns now serve real course outlines, course checks and dynamic-programming workshops in web and native.

- [Course outline](http://127.0.0.1:5173/courses/algorithms-data-structures)
- [Course lesson](http://127.0.0.1:5173/courses/algorithms-data-structures/lessons/big-o-as-shape)
- [Dynamic programming path](http://127.0.0.1:5173/courses/dynamic-programming)
- [DP workshop](http://127.0.0.1:5173/courses/dynamic-programming/lessons/dp-state)

Course outlines use flat divided lesson rows, an explicit next-lesson indication and the shared transparent sequence artwork. Reading and assessment use the existing type/spacing roles. Web course position and native material position describe location; they do not mark completion. DP challenge/trace state remains with the existing workshop owner and storage model.

`AnswerGroup` and `LessonPosition` now have native counterparts, reexported through the native design components. Web uses real radio inputs; native uses a named radiogroup with checked/disabled radio choices. Both retain visible choices and growing/wrapping labels. Native option descriptions use `accessibilityHint`; the web-only `describedBy` prop associates consumer feedback by id. `compact` position supports long authored courses; `hideLabel` allows a visible question heading to supply hierarchy while the group retains its accessible name.

`CourseCheck` lives in each platform’s design directory. Selecting an option creates a local draft; only **Check answer** calls the existing course scorer. A new selection hides stale feedback until checked. The scorer, reward rules and all-checks completion gate stay with their existing owners. Native retains an explicit accessibility announcement of assessed feedback. DP already had explicit submission and now uses the same answer vocabulary. Current DP cells use action/on-action, dependencies use selection/ink, and written cell roles remain visible.

Web lesson and DP chrome bridge legacy color expressions to the shared semantic roles. The bindings are scoped to these surfaces, follow both appearances and do not introduce palette entries. Native retains growing LearningText and uncapped scaling; long content scrolls. Existing custom global navigation and specialized teaching renderers remain outside this component migration.

Built-in imagegen generated [direction.png](direction.png) using the exact [prompt](prompt.json). It guides composition only. Its invented course statuses, serif button labels and inconsistent DP seed/index explanation are excluded from runtime. Authored courseware, real counts, scorers and tables remain the teaching authority. The shared reference artwork is used decoratively and was not regenerated or modified.

The [verification record](../../../.impeccable/review/course-component-adoption/README.md) bounds the evidence: 71 web and 40 native tests; web build, native/web types, token parity/contrast, iOS Release and Android export passed. The reviewer inspected all 86 raw web/iOS captures and requested documentation reconciliation only; final rescoring remains pending. The [documenter receipt](../../../.impeccable/review/course-component-adoption/documenter-receipt.md) records that reconciliation and source integrity. Android runtime, hardware, screen-reader, maximum-text, zoom and performance remain unverified. The inherited custom six-destination native navigation remains a migration limitation.
