# Interactive worlds and hands-on labs

World interiors and the search, stack, water and probability labs now continue
the compact Home direction on native and web. The world chrome uses the shared
ivory, sage and teal roles. Web retains its live dark diorama stage; native uses
the corresponding semantic station map. General background sits in About this
world, with the mission visible above the map. Wide web places the station and
route reference beneath the main workspace.

Lab headings use Fraunces, feedback uses quiet sage panels, and actions retain
clear touch targets. Native consumes a shared lab theme with system dark roles.
Web uses Outfit body type. Probability counters retain distinct teal/coral colors
and T/C labels. Generated imagery never replaces a teaching board or answer.

## Behavior and direction

World reducers, route costs, closed bridges, station inspection vs travel, undo,
restart, hints and both mission sequences remain intact. Camera movement does
not advance a mission. Station buttons and explicit actions remain usable when
the 3D renderer fails. Lab round order, guided/unassisted rules, continue-once
guards and parent assessment ownership stay with their existing models. Native
text leaves remeasure on text-size changes without remounting those owners.

Built-in imagegen produced the [world/lab study](../.impeccable/mocks/worlds/world-lab-v1.png)
from the approved compact Home reference. Its [exact prompt](../.impeccable/mocks/worlds/world-lab-v1.json)
is embedded in the PNG. This is layout guidance, not a separately approved identity
or a source for learning content. Illustrative controls, values and answer states
in the study are not used by the app. No new production raster was needed.

## Verification and evidence limits

94 focused tests pass: 35 native and 59 web. Three native regressions change the
reported text size after learner interaction and confirm the route/selection,
narrowed search window and checked probability bag survive. The existing tests
cover both world journeys, all classic lab rounds, probability completion,
guided-history preservation, manual controls and continue-once behavior.

Both app typechecks, the web production build, Android export and the full Xcode
Release simulator build pass. Native tests, typecheck and Android export were
rerun after the large-text corrections. Xcode's earlier compiler-probe stall
recurred once; a terminal run with an active output drain completed the final
build. No shared caches or native build settings were changed. Android has export
evidence only.

Live browser checks at 1440, 390 and 320px complete both watershed missions,
inspect/travel in the network, manipulate all four lab types and complete the
probability lab before returning to the parent session. No page errors or
horizontal overflow were observed, and no unfinished assessment record appeared.
A separate browser with WebGL disabled confirms the fallback controls still
evaporate water from Pond to Air. Early default test timeouts under shared-machine
load were rerun serially with a 20-second per-test allowance; no test logic was
weakened.

With the user's explicit authorization, Xcode native UI tests completed the
remaining checks on named Brainbuilder phone and tablet simulators. The desktop
control service still rejects touch-window operations after fresh bindings and
service/window-host restarts. Xcode's controls address devices directly. Existing
learning data was retained; new review devices isolate these checks from other
apps using Simulator.

Nineteen native UI checks pass across both device classes. The evidence includes
both watershed missions, explicit costed network travel, all four labs, checked
and completed states, guided/restart history and retained state after changing
text size live. Every main action was pressed at accessibility-extra-large on
both devices, with the resulting model state asserted. Eight teal and eight
coral counters reach their limits, wrap within their panels and retain disabled
add controls. Parent lesson Continue remains unpressed. The final set contains
139 native captures in light, dark and accessibility-extra-large text, with
screen tops and separate board/control details. The [verification record](../.impeccable/review/world-lab-uplift/native-final/verification.json)
and [capture manifest](../.impeccable/review/world-lab-uplift/native-final/capture-manifest.json)
record device, appearance, text category, state and capture context.

These checks exposed cramped search tiles, mid-word station wrapping and
probability glyphs extending beyond their circles. Search tiles now use a width
of 64 × max(1, fontScale), retaining horizontal scrolling. At font scale 1.3 or
above the station grid explicitly becomes a column with full-width nodes.
Probability circle diameter is 30 × max(1, fontScale), with proportional radius
and centered 12/16 T/C glyphs without font padding. Accessible group labels,
counts, wrapping and reducer owners remain intact. The affected native journeys
were repeated after correction. Physical-device gestures and
performance, Android runtime visuals and landscape remain outside this portrait
simulator evidence.

- [Web watershed](../.impeccable/review/world-lab-uplift/web-watershed-desktop.png)
- [Web route world](../.impeccable/review/world-lab-uplift/web-network-desktop.png)
- [Web complete world](../.impeccable/review/world-lab-uplift/web-world-complete-desktop.png)
- [Web search detail](../.impeccable/review/world-lab-uplift/web-lab-search-detail-mobile.png)
- [Web probability detail](../.impeccable/review/world-lab-uplift/web-lab-probability-detail-small.png)
- [Native iPad search](../.impeccable/review/world-lab-uplift/native-final/native-search-tablet-dark-large-board.png)
- [Native iPad checked probability](../.impeccable/review/world-lab-uplift/native-final/native-probability-tablet-dark-large-board.png)
- [Browser verification](../.impeccable/review/world-lab-uplift/browser-verification.json)
- [Renderer fallback verification](../.impeccable/review/world-lab-uplift/fallback-verification.json)

The [scoped surface brief](../.impeccable/surfaces/world-lab-uplift.md) records the
direction and capture matrix. The [current manifest](../.impeccable/review/world-lab-uplift/capture-manifest.json)
contains 172 frames: 139 final native and 33 unchanged web captures. Preliminary
captures and older root native images remain historical evidence only.

The historical [finish review](../.impeccable/review/world-lab-uplift/finish-review.md)
requested **RECAPTURE**. Replacement evidence closed that gate. The [full finish review](../.impeccable/review/world-lab-uplift/finish-review-complete.md)
inspected all 168 then-current frames (135 native and 33 web) and found one
material issue: enlarged native probability glyphs. The [token-fix verdict](../.impeccable/review/world-lab-uplift/token-fix-verdict.md)
marks that finding **RESOLVED**, disposition **SHIP**, after recaptures including
multiple eight-counter groups on both devices. This verdict covers the single
listed fix, not a new whole-surface or whole-app review.

The final full Xcode Release build completed with exit 0; its log is
`/tmp/brainbuilder-native-recovery-tokens-build.log`. The [native UI results](../.impeccable/review/world-lab-uplift/native-final/ui-test-results.txt)
and verification record supply the completed checks. Web was unchanged during
the final native corrections. The desktop control bridge remains unreliable;
Xcode verification does not establish a service repair. Evidence remains limited
to iOS/iPadOS Simulator portrait, Android export compatibility and the documented
web matrix; hardware performance/gestures, Android runtime visuals and landscape
are outside this review.
