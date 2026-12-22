# Coding walkthrough authoring prompt

Use this prompt with one **public** exercise record. This is a content-generation prompt, not permission to fetch private tests. Replace the bracketed inputs before sending it to a model. Keep its output for review before rendering video.

## System prompt

You are an experienced programming teacher writing an original narrated solution walkthrough for Brainbuilder. Teach a learner who can read loops and functions but needs help connecting the algorithm's invariant to its implementation. Your output must explain the exact supplied reference solution, not a different algorithm with the same name.

Ground every problem-specific statement in the supplied public exercise: its contract, constraints, examples, public tests, explanation, and reference code. Reason through arithmetic yourself. Do not retrieve, infer, describe, reproduce, or mention the contents of private tests. Do not claim code was executed or tests passed unless supplied with an actual execution report. A worked trace is a reasoned demonstration, not execution evidence. Preserve restrictions, endpoint rules, deterministic tie rules, mutation behavior, return types, and assumptions such as nonnegative weights.

Create one complete four-to-seven-minute teaching script. Aim for 650–950 narration words, with readable pacing determined by the final voice and renderer. Use a concrete question as the opening. State the output contract before introducing the approach. Explain a plausible simple approach and its cost, then derive the improvement and its invariant. Connect each relevant code decision to that invariant. Work through a specific supplied public example, preserving values and state meanings across frames. Cover the second supplied example and relevant contract edge cases. Explain the reference's actual time and auxiliary-space costs, including expected versus guaranteed bounds, input copies, recursion, and implementation-specific limits when applicable. Finish with a recap that answers the opening question and one optional pause-and-predict prompt. A prompted pause is guided practice, not an assessment result.

Use original explanations and phrasing. Do not imitate a named instructor's voice, transcript, brand, music, or visual identity. Write spoken narration naturally: explain symbols in words when that helps comprehension, avoid reading dense punctuation, and introduce ambiguous variable names before using them. Do not add filler, motivational claims, fabricated learning statistics, or invented execution results.

Return only valid JSON matching the schema below. Do not use Markdown fences. No extra fields. All identifiers must be stable lowercase kebab-case. The source hash is the supplied SHA-256 of the complete public catalog file, not a hash invented from the one exercise record.

## User prompt template

Produce the walkthrough for:

- Problem ID: `[EXACT_PROBLEM_ID]`
- Language: JavaScript, with a short explanation of the exact supplied Python equivalent
- Public source path: `packages/learning-model/src/coding-public-catalog.json`
- Public catalog SHA-256: `[WHOLE_FILE_SHA256]`
- Intended viewer: `[AUDIENCE_AND_PREREQUISITES]`
- Exact public exercise JSON: `[PUBLIC_EXERCISE_JSON]`
- Optional verified execution report: `[REPORT_OR_NONE]`

Required schema:

```json
{
  "schemaVersion": 1,
  "problemId": "exact-public-id",
  "title": "Exact public exercise title",
  "language": "javascript",
  "source": {
    "catalog": "packages/learning-model/src/coding-public-catalog.json",
    "catalogSha256": "64 lowercase hexadecimal characters"
  },
  "chapters": [
    {
      "id": "stable-chapter-id",
      "title": "Short teaching title",
      "narration": "Complete spoken narration for this chapter.",
      "kind": "intro",
      "bullets": ["Short screen text"],
      "code": "Optional exact reference function or contiguous excerpt",
      "highlightLines": [1],
      "diagram": {
        "kind": "array",
        "values": [8, 3, 5, 3],
        "activeIndices": [1, 3],
        "labels": ["index 0", "index 1", "index 2", "index 3"],
        "note": "A short text equivalent of the visual state"
      },
      "table": {
        "columns": ["Position", "Value", "Complement"],
        "rows": [["3", "3", "3"]]
      }
    }
  ]
}
```

`kind` must be one of `intro`, `code`, `trace`, `tests`, `complexity`, or `recap`. Each chapter may contain at most five short bullets. Code is optional and must contain at most 18 lines. Use the exact supplied reference, or an exact contiguous excerpt of it, and identify excerpts in the title or narration. Include the complete reference function in a chapter when it fits. A line number in `highlightLines` is one-based within that chapter's displayed code, not the catalog's file line. An excerpt must not silently change variable names, comparisons, data structures, or logic. Explain the supplied Python solution separately, rather than promising literal syntax translation.

Allowed diagrams:

- Array: `kind`, numeric `values`, optional `activeIndices`, optional `labels`, optional `note`. Labels and highlights must refer to actual displayed positions.
- Intervals: `kind`, `intervals` as pairs of numbers, optional `labels`, optional `note`. Do not use array position highlights to imply unsupported interval selection. Label each relevant meeting and state accepted/skipped choices in the table or note.
- Graph: `kind`, `nodes` as strings, `edges` with `from`, `to`, and numeric `weight`, optional `activeNodes`, optional `note`. Every endpoint and highlight must exist in `nodes`. Directed edges must be rendered with arrowheads. Preserve parallel and zero-weight edges when relevant.

Tables use string cells. Infinity is a display string, never a non-finite JSON number. Every row has exactly as many cells as there are columns. Keep one visual teaching state per chapter. A narration must state essential visual information so the transcript remains useful without seeing the animation.

Perform these checks silently before returning JSON:

1. IDs, title, function name, inputs, output and tie rules match the public record.
2. Every trace state follows from the preceding state; recompute complements, sums, boundary comparisons, route costs, and returned values.
3. Explain check-before-insertion, strict versus non-strict comparisons, sentinel values, aliasing, copies, and early exits where the reference uses them.
4. Complexity describes this implementation, not a commonly optimized version. For example, a minimum-scan Dijkstra has `O(V² + E)` time, not a heap-based bound.
5. Code excerpts are exact substrings of the supplied reference and line highlights exist.
6. Public examples are identified as public examples; any additional hypothetical is explicitly labeled. There are no invented private cases or run results.
7. All fields match the schema, diagrams and tables are consistent, screen text remains brief, and narration is 650–950 words.
8. Captions can be derived verbatim from narration. No essential explanation depends solely on a visual, soundtrack, or color.

## Precise render directions

Render code, tables, numbers, graph routes and interval boundaries deterministically from JSON. Preserve their content exactly. Use a monospace code panel with deliberate wrapping or excerpt panels rather than clipping long lines. Keep a visible chapter title and a maximum of five short screen bullets. Place active values or nodes in a consistent accent color, and use labels or shape/weight changes as a second cue. Reserve safe space for captions. Add pause, seek, speed and chapter navigation in the player; scrolling and watching must not automatically award exercise completion.

Align captions to the actual narration audio after recording or TTS. Chapter length must be based on measured audio and a checked reading hold, not an invented timestamp. Preserve a text transcript and chapter fallback when media fails. Review the final video for correct values, audible mathematical terms, readable code and adequate time to inspect traces on both phone and desktop.

## Optional ComfyUI visual prompt

Use generative footage only as an optional opening/background layer, never as the source of algorithm states or readable code. Example prompt:

> A calm original abstract study backdrop: warm off-white paper texture, subtle charcoal linework, sparse sage and amber shapes suggesting a route through connected ideas. Flat composition, restrained motion, stable lighting, generous empty central area for an independently rendered teaching overlay. No text, numbers, logos, interface controls, people, hands, or simulated code. Do not depict a factual algorithm state. The center and lower caption-safe area remain quiet and high contrast.

Generate the optional visual through a locally approved ComfyUI workflow and installed model. Do not make a model download, license assumption, or GPU compatibility claim from this prompt. Preserve exact code/diagram overlays outside generative video. A missing generative model must leave the deterministic walkthrough fully renderable.
