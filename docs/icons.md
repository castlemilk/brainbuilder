# Icons

Everything is in `apps/web/src/design/icons`, and the design system's Icons chapter shows all of it.

- `glyphs.tsx`: button, tab and navigation icons. 24 across, a 2 point line, round ends, and at most one lit part. The lit part's colour is `--icon-lamp`, yellow unless it's on something red or already lit. An icon is hidden from screen readers unless it has an `aria-label`. Add a new one with `draw`, and to `glyphs` so the design system shows it.
- `topics.tsx`: a picture for each chapter and each algorithm, by its id. White is a thing, yellow is the one that matters just now, red is what moves. A test fails when a chapter or an algorithm has none.
- `languages.tsx` and `marks/`: the languages' own logos. `marks/README.md` says where each is from and what its owner allows. Java and Go have plain badges because of their owners' rules.
- `LanguagePicker.tsx`: the button that opens to the six languages.

Labels stay beside icons. Only close, back and save go without one, and they still say their name.
