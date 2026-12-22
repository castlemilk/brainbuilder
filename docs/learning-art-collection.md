# Brainbuilder illustration collection

Generated with the built-in imagegen tool: nine original 1536 × 1024 PNGs, nine calls, no retries. The miniature paper and ceramic style extends the existing warm learning sketchbook.

## Asset map

| Asset | Use | Original | Web | Mobile |
| --- | --- | --- | --- | --- |
| discovery-atlas | Home, Browse, learning workspace, onboarding, and unknown subjects | [PNG](../assets/learning-art/source/discovery-atlas-v1.png) | [WebP](../apps/web/public/images/art/discovery-atlas-v1-960.webp) | [PNG](../apps/mobile/assets/learning-art/discovery-atlas-v1.png) |
| software-logic | Software lesson and game thumbnails, course covers, path cards, and feed header | [PNG](../assets/learning-art/source/software-logic-v1.png) | [WebP](../apps/web/public/images/art/software-logic-v1-960.webp) | [PNG](../apps/mobile/assets/learning-art/software-logic-v1.png) |
| science-world | Science lesson and game thumbnails | [PNG](../assets/learning-art/source/science-world-v1.png) | [WebP](../apps/web/public/images/art/science-world-v1-960.webp) | [PNG](../apps/mobile/assets/learning-art/science-world-v1.png) |
| design-studio | Design lesson and game thumbnails | [PNG](../assets/learning-art/source/design-studio-v1.png) | [WebP](../apps/web/public/images/art/design-studio-v1-960.webp) | [PNG](../apps/mobile/assets/learning-art/design-studio-v1.png) |
| history-archive | History lesson and game thumbnails | [PNG](../assets/learning-art/source/history-archive-v1.png) | [WebP](../apps/web/public/images/art/history-archive-v1-960.webp) | [PNG](../apps/mobile/assets/learning-art/history-archive-v1.png) |
| play-workbench | Practice arcade and concept games headers, lab entry thumbnails | [PNG](../assets/learning-art/source/play-workbench-v1.png) | [WebP](../apps/web/public/images/art/play-workbench-v1-960.webp) | [PNG](../apps/mobile/assets/learning-art/play-workbench-v1.png) |
| saved-library | Learning shelf artwork | [PNG](../assets/learning-art/source/saved-library-v1.png) | [WebP](../apps/web/public/images/art/saved-library-v1-960.webp) | [PNG](../apps/mobile/assets/learning-art/saved-library-v1.png) |
| growing-understanding | Progress header and session completion | [PNG](../assets/learning-art/source/growing-understanding-v1.png) | [WebP](../apps/web/public/images/art/growing-understanding-v1-960.webp) | [PNG](../apps/mobile/assets/learning-art/growing-understanding-v1.png) |
| material-workshop | Personal material studio header | [PNG](../assets/learning-art/source/material-workshop-v1.png) | [WebP](../apps/web/public/images/art/material-workshop-v1-960.webp) | [PNG](../apps/mobile/assets/learning-art/material-workshop-v1.png) |

## Production usage

- Web covers use 320px and 960px WebP derivatives (quality 82); thumbnails use the 320px version. All 18 web files together are about 481 KiB.
- Native uses 720px PNGs via static requires, so illustrations work offline on iOS and Android.
- Originals are preserved without alteration. Derivatives were only resized and format-optimized with cwebp and sips.
- Artwork is decorative: no instructional labels, answers, or factual diagrams are embedded. Lucide and Ionicons remain the control icon families.
- Covers reserve their dimensions. Collection images load lazily; primary page artwork loads eagerly. Unknown subjects use discovery art.
- Keep the full 3:2 composition for covers. Square thumbnails use a central crop and may omit secondary objects.

## Exact prompts

The complete prompt for every built-in call, source checksum, and final derivative path is in [manifest.json](../assets/learning-art/manifest.json).
