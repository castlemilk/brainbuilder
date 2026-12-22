# Achievements and milestones

Achievements now extends Progress on web and native with six activity milestones, All/Earned/Next filters and details explaining actual criteria, current recorded activity and working practice actions. The independent [finish review](../.impeccable/review/achievements-milestones/finish-review.md) records **ship**, with no material fixes.

## Behavior

| Milestone | Recorded threshold |
| --- | --- |
| First practice | One idea with a recorded attempt |
| First session | One completed micro session |
| Five ideas practiced | Five distinct attempted idea IDs |
| Back to an idea | One idea with at least two attempts; same-day repeats count |
| Three learning days | Three distinct valid calendar dates; consecutive days are not required |
| Five sessions finished | Five completed micro sessions |

A correct answer is not required to record activity. Progress caps at the target; detail also reports the actual uncapped count. Milestones describe activity, not lasting understanding. They derive from adaptive practice currently stored on this device, without a separate award key, award history, earned timestamp or cloud sync. Demo XP/streaks, bookmarks, course completion and feed viewing do not award these milestones; the micro-practice scope is explicit in the interface.

Web achievement routes keep Progress selected and retain filters in the URL through detail/back. Native uses a local Progress child and retains filters through detail/back, appearance and text changes. Both retain the existing six destinations. Reached detail opens View practice in Progress; pending detail opens Choose an idea in Learn. Empty filters offer working Learn/reset actions, and missing web details recover to the list.

Unreadable activity shows Milestones unavailable with Help, without presenting zero awards. The shared health gate validates activity structure and real calendar dates. Existing web/native storage owners preserve raw unreadable data and prevent affected overwrites; native keeps readable parsed parts and shows labeled loading during the actual pending read. Legacy version-one records missing activity fields remain conservatively unavailable and preserved. No migration or reset is introduced.

## Design

Short Fraunces headings, Outfit web/system native body, inherited ivory/sage/teal light roles and native semantic dark roles continue compact Home. Fine divided rows have natural height, status words accompany outlined icons, and detail uses a factual linear measure. Flat 12-unit controls retain quiet 48-unit and primary 52-unit minima. Full native system scaling remains enabled; enlarged narrow title bases (18/26), enlarged wider bases (24/32) and regular bases (32/40) keep the heading legible. Stable local ownership retains filters while leaf transitions reset the actual parent scroll owner.

The built-in imagegen [study](../.impeccable/mocks/achievements/achievements-milestones-v1.png) retains its [exact embedded/adjacent prompt](../.impeccable/mocks/achievements/achievements-milestones-v1.prompt.txt) and [provenance](../.impeccable/mocks/achievements/achievements-milestones-v1.json). It guides the incumbent world; generated alternate navigation and illustrative counts are excluded from runtime authority. No new runtime bitmap ships.

## Verification

Final [validation](../.impeccable/review/achievements-milestones/validation.json) records 102 focused passing tests (49 web, 39 native, 14 shared model), both type checks, web production, normal iOS Release and Android export. The [manifest](../.impeccable/review/achievements-milestones/capture-manifest.json) records 72 decoded and hashed final PNGs: 36 web and 36 native, covered by 13 contact sheets.

Web evidence spans 1440×1000, 390×844 and 320×844: empty All/Earned, mixed and earned filters, partial/reached detail, retained filter/back, all reached/empty Next, unreadable records/Help and missing-detail recovery. Each width also completes an actual unseeded canonical binary session with three games and confidence, then reaches Progress and 2 of 6 milestones.

iOS Simulator evidence covers iPhone 17 Pro portrait and iPad Pro 11 M5 portrait/landscape on iOS 26.5. It includes light/dark, large/accessibility-extra-large text, live filter retention, detail/action reachability, unavailable and real pending loading. Two selected native cases passed, one per device with zero failures. Raw landscape screenshots retain orientation; contact previews normalize it for reading.

The separate native review bundle controls module inputs and its own configuration. Its actual-session case clones an authored binary lesson ID to select standard choice, then uses real choice/match/order/confidence actions to derive 2 of 6 milestones. It does not mock completion or achievement outcomes. Other review states use real model records; the loader holds the actual read. Storage/schema rejection is tested independently. Source-model imports avoid an older distribution require target. No real learner files were seeded or cleared; normal bundles exclude review controls.

The main owner opened all 13 contact sheets and four critical originals in one batch. No material visual issue required a fix or confirmation. The independent finish review inspected final evidence and returned ship. One web source detector returned []; no native or repeat detector ran. The model same-day fixture was corrected to local timestamps after straddling midnight; optional native callbacks no longer schedule unused teardown timers, a test-only type flag was removed, and mobile capture selectors were corrected for the actual navigation button. Incomplete earlier captures are excluded. The task-local exact-output compiler wrapper did not change system/project configuration or shared caches.

## Delivery and limits

The task-owned capture host stopped, the separate review app was removed from both isolated simulators, and light/large/portrait was restored. The latest normal Release was installed/launched on the original phone with app data preserved. Existing Vite preview, unrelated services and dirty work remain. No commit or deployment is included.

Physical devices, Android runtime, VoiceOver, maximum OS text and performance remain unverified; accessibility-extra-large is not maximum text. Milestones remain derived device-local activity, without historical award persistence or migration of malformed legacy activity.

The [DESIGN continuation](../DESIGN.md) preserves the entire 99,795-byte incumbent prefix and historical global sidecar. [Scoped extensions](../.impeccable/review/achievements-milestones/design-scoped.json) and the [documentation receipt](../.impeccable/review/achievements-milestones/documenter-receipt.md) record this boundary.
