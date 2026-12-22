# Brainbuilder Home uplift

The 12 November 2026 uplift brings the approved **Compact session + path list** composition to native Home and web `/`, implemented native first. An ivory canvas, live Fraunces headings, one tactile selection sculpture and a clear teal action make the next session easy to find. Courses, coding practice and For you remain real destinations. The finish review disposition is **SHIP**, with no material fixes.

## Entry behavior and scope

“Start this session” opens **Cut the search in half**, the existing `binary-search-window` micro lesson, directly. Web uses `/learn?lesson=binary-search-window&start=1`; native selects that lesson in Learn. “Choose another idea” opens the general Learn entry. The three path rows open Algorithms & Data Structures, Dynamic programming and Coding practice; For you opens discovery.

Native’s profile control opens Progress; web opens Progress for a learner with a saved plan and plan setup otherwise. Native keeps optional plan setup or the saved plan summary below Home. Existing navigation remains available. The uplift covers Home and native entry into a focused session; catalogue, learning, progress, editor, lab and saved-material layouts retain their existing treatments.

Phone layouts use one column; tablet and wide web place the session beside the path list. Enlarged native text restores a column, with the session art above its title. Native supports system dark appearance; web v1 uses the light palette.

## Previews

The [approved composition](../.impeccable/mocks/today/compact-session-v1.png) is the second of three generated studies. All seven required final captures were accepted:

| Native iOS | Responsive web |
| --- | --- |
| [Phone](../.impeccable/review/today-uplift/phone-ios.png) | [Desktop, 1440px](../.impeccable/review/today-uplift/web-desktop.png) |
| [Tablet](../.impeccable/review/today-uplift/tablet-ios.png) | [Mobile, 390px](../.impeccable/review/today-uplift/web-mobile.png) |
| [Dark phone](../.impeccable/review/today-uplift/phone-dark-ios.png) | [Small, 320px](../.impeccable/review/today-uplift/web-small.png) |
| [Tablet with large text](../.impeccable/review/today-uplift/tablet-large-text-ios.png) | |

## Assets and fonts

Built-in `image_gen` produced three composition studies and the transparent sculpture. Exact prompts are embedded in the PNGs and retained in adjacent JSON sidecars. The sculpture is decorative brand artwork, separate from teaching diagrams.

- [Generated source, 1536 × 1024](../assets/learning-art/source/selection-window-v1.png) and [exact prompt sidecar](../assets/learning-art/source/selection-window-v1.json).
- Shipped 960 × 640 transparent PNGs: [native](../apps/mobile/assets/learning-art/selection-window-v1.png) and [web](../apps/web/public/images/art/selection-window-v1.png).
- [Asset manifest](../assets/learning-art/today-uplift-v1.json) records dimensions, hashes, provenance and exports. The [approved study sidecar](../.impeccable/mocks/today/compact-session-v1.json) records its prompt and approval.

Fonts are self-hosted: native Fraunces loads through `expo-font`, while native body copy remains system type. Web bundles Fraunces and Outfit TTFs. OFL license files accompany the fonts in `apps/mobile/assets/fonts/` and `apps/web/public/fonts/`. Upstream sources are the official Google Fonts directories for [Fraunces](https://github.com/google/fonts/tree/main/ofl/fraunces) and [Outfit](https://github.com/google/fonts/tree/main/ofl/outfit).

## Verification

Completed verification: 23 focused native tests, 39 focused web tests, web production build, iOS Release simulator build and Android production export. iPhone 17 Pro, iPad Pro 11-inch, native dark appearance and accessibility-large text were inspected; browser entry was checked at 1440, 390 and 320 CSS pixels. Android was exported but was not run on a device.

See the [finish review](../.impeccable/review/today-uplift/finish-review.md), [scoped surface contract](../.impeccable/surfaces/today-uplift.md) and appended Home v1 section in [DESIGN.md](../DESIGN.md) for the accepted visual scope and implementation values.
