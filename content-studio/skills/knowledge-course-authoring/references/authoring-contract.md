# Content and evidence contract

Use the application's actual schema when producing loadable content. The records below are authoring responsibilities, not new runtime API names. Keep unsupported authoring metadata in a clearly separate manifest if the application cannot yet represent it.

## Knowledge map

For each concept, record a stable identity, meaning in this subject, prerequisites, and related concepts. For each objective, state what the learner should be able to do and the task that provides evidence. Map the objective to explanation, worked example, misconception feedback, and assessment. Topic labels such as “understand trees” are too broad to determine what a lesson must teach.

Treat the required prerequisites as a directed dependency graph. Detect missing references and impossible prerequisite cycles; related-topic links can be cyclic. Mark an entry item's assumed knowledge and provide a suitable recap or route when it matters. Do not turn every related idea into a mandatory prerequisite.

Keep the course sequence and discovery eligibility explicit. A course may reuse an item, but the item should not have a different correct answer or factual meaning in another route. Refer to canonical content by ID and version when sharing it across collections.

## Claim provenance

Record the claim or bounded cluster of claims, source identity, title/author or issuing organization, URL or supplied-file location, exact page/section/timestamp, and the scope it supports. Add publication or access dates when freshness matters. Distinguish direct source content, an attributed interpretation, and an original hypothetical example. Do not treat a source list at the end as proof that every claim is supported.

Open the supporting material before assigning it to a claim. Check calculations and examples against the stated assumptions. Preserve disputed interpretations and uncertainty rather than making a quiz mark one contested view as universally correct. When sources are missing, draft the structure and identify the unresolved claim; do not fill the gap with invented attribution.

## Media provenance

Track each asset's identity and actual file/URL, creator or generator, origin, intended educational role, applicable licence/permission information, attribution, and modifications. For generated media, preserve the prompt and tool/output record; label explanatory reconstruction or metaphor when learners could mistake it for documentary evidence. Generation alone does not substantiate facts depicted in an image.

Distinguish a source link from permission to reuse its media. Record rights as unknown when unverified, and use a permitted alternative within the task's scope. Match alt text to the image's role: describe information needed to learn, and avoid redundant narration for decoration. Video needs accurate captions and a transcript including essential visual information or an equivalent text explanation.

Keep an asset's production status honest: brief, storyboard, generated still, audio recording, rendered video, and integrated interactive scene are different deliverables. Validate media duration and availability from actual files when present; estimates belong to scripts.

## Assessments and evidence

Check that the question's wording, accepted answer, explanation, and source conditions agree. Distractors should reveal a plausible misconception. Sequence puzzles need an unambiguous ordering or a validator that accepts every valid order. Branches that teach or reveal the answer should retain that assistance in the attempt record.

Identify whether a checkpoint measures recall, application, or explanation; do not claim a brief check establishes broader expertise. Keep exposure, completion, assessment results, and longer-term mastery as separate signals according to the host product's contract. A course completion rule should name required work; optional exploration should not silently block it.
