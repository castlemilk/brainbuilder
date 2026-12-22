# Make sense of chance

This source-backed course is for adult and general beginners learning everyday probability through uniformly mixed bags of distinguishable counters. It uses one small constructed bag throughout: `[R1, R2, B1, B2, B3, Y1]`. The counters are named so the sample space remains visible when a counter is returned or removed.

The four lesson objectives are:

- `chance-and-counts`: Calculate a probability from favourable and total equally likely outcomes in a simple bag model.
- `independent-draws`: Explain why replacing and remixing a drawn counter leaves the next-draw probability unchanged, even after a streak.
- `without-replacement`: Update the next-draw probability when a known counter is removed without replacement.
- `sample-variation`: Distinguish a model probability from an observed sample proportion and explain why a finite sample need not match the model exactly.

The ordered route is count the starting model, preserve the state with replacement, update the state without replacement, and then compare the model with a finite record. Lesson IDs are `probability-chance-and-counts`, `probability-independent-draws`, `probability-without-replacement`, and `probability-sample-variation`, in that order. The intended bag-building lab binds `probability-chance-and-counts`; its binding is recorded in `assembly.json` for host integration.

## Checked calculations

Before a draw, blue has 3 favourable counters among 6 total, so `P(blue)=3/6=1/2`. If a drawn counter is returned and the bag is remixed, the next state is the same, even after a blue streak, so the next blue probability remains `3/6`. If known blue `B1` is removed without replacement, `B2` and `B3` remain among five counters, so the next probability is `2/5=0.4`. If known yellow `Y1` is removed instead, all three blue counters remain among five, so it is `3/5=0.6`.

For the sample-variation example, the constructed replacement sequence `[B, B, R, B, Y, R, B, Y, R, R]` has four blue results in ten draws, so its observed sample proportion is `4/10=0.4`, while the model remains `p=3/6=0.5`. This is an authoring construction, not measured data. Larger samples are described as tending to stabilise across repeated independent samples; no particular larger sample is guaranteed to be closer.

## Sources checked on 2026-09-20

- [OpenStax, Introductory Statistics 2e §3.1: Terminology](https://openstax.org/books/introductory-statistics-2e/pages/3-1-terminology) — equally likely outcomes, favourable-over-total probability, observed relative frequency, and the law of large numbers.
- [OpenStax, Introductory Statistics 2e §3.2: Independent and Mutually Exclusive Events](https://openstax.org/books/introductory-statistics-2e/pages/3-2-independent-and-mutually-exclusive-events) — independence, replacement, and how removal changes the second-pick probabilities.
- [OpenStax, Introductory Statistics 2e §1.1: Definitions of Statistics, Probability, and Key Terms](https://openstax.org/books/introductory-statistics-2e/pages/1-1-definitions-of-statistics-probability-and-key-terms) — probability as a tool for randomness, sample statistics versus population parameters, and proportions.
- [Penn State STAT 500 Lesson 4: Sampling Distributions](https://online.stat.psu.edu/stat500/Lesson04) — fixed population proportion `p`, varying sample proportion `p-hat`, a finite sample that cannot equal the population proportion in its small example, and reduced spread with larger sample size.

## Format and media notes

All 24 registered generator tasks have draft envelopes: question explainers, worked examples with real steps, code-native visual concepts with ready SVG paths, comparisons with aligned slides, untimed branching stories, and challenges with defensible choice, match, and order games. The first lesson is assembled around the challenge so the bag-building lab can bind to its lesson ID; the independent-draws lesson uses the story; the removal lesson uses comparison slides; and the sample-variation lesson uses a worked example. The other drafts remain available for discovery and review.

The SVGs are exact-count educational diagrams authored as code, with equivalent alt text and captions. They are not documentary evidence and do not claim generated art. No audio or video asset exists. Story durations are compatible authoring metadata; the Brainbuilder feed presents stories as reader-paced carousels with previous/next controls.

## Pipeline friction and improvement suggestions

The current portable parser requires exactly one choice, one match, and one order game per imported lesson, while the six format skills correctly avoid manufacturing a full game suite for every format. This bundle keeps the trio in challenge drafts and maps those drafts separately in `assembly.json`, but the contract still needs a host-side merge step. A future assembler could accept a reviewed `gamesFrom` draft directly and validate the trio before import.

The portable presentation schema preserves explainer, slides and story. This trial adds a trusted bundled `artwork` key and a preferred `feedFormat`, used for three decorative covers and four complementary course cards. Exact-count SVGs remain illustrated-reader assets. The bag lab binds to the first lesson in application code; arbitrary image paths and lab programs are not imported. Original and displayed artwork bytes are part of the review digest.

The source brief records exact source locations and the constructed arithmetic, while the current pipeline checker can verify IDs, assets, and schema shape but cannot independently verify factual claims, alt-text equivalence, or the no-guarantee wording for sample sizes. Independent review should keep those checks separate from parser validity.
