/** Review the new structure lessons without rewriting earlier approved authoring runs. */
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { initRun, checkRun } from './content-pipeline.mjs';

const refresh = process.argv.includes('--refresh');
const directory = resolve(process.argv.slice(2).find(arg => arg !== '--refresh') ?? 'content-studio/runs/problem-solving-structures-20261005');
if (existsSync(directory) && !refresh) throw new Error('Preserve reviewed bytes: choose a fresh run directory or --refresh for targeted unapproved revisions.');
const bundle = await build({ entryPoints: ['packages/courseware/src/techniques.ts'], bundle: true, platform: 'node', format: 'esm', write: false });
const model = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`);
const ids = ['technique-dfs-bfs-choice', 'technique-red-black-insertion', 'technique-segment-tree'];
const lessons = ids.map(id => model.getTechniqueLesson(id));
if (lessons.some(lesson => !lesson)) throw new Error('All three authored records must exist.');
const facts = {
  'princeton-hash': 'Princeton Chapter 3.4: hash functions, collision resolution and maintained load underpin expected fast exact-key lookup. An ordinary hash table does not provide a key ordering for predecessor or sorted range queries. Worst-case collisions do not provide the same guarantee as a balanced search tree.',
  'princeton-pq': 'Princeton Chapter 2.4: a binary heap exposes its extreme at the root, inserts/removes that extreme along logarithmic paths, and maintains partial rather than full key order. Without an additional index, arbitrary-key membership can require examining the stored entries.',
  'public-catalog': 'Brainbuilder public exercise contracts only. DFS and BFS exercises use ordered directed adjacency. The new red-black insertion and range-minimum lessons are extension material with concept checks and executable teaching code, not new full runner exercises. No private grading data is included.',
  'princeton-graph': 'Chapter 4.1, Depth-first search and Breadth-first search: DFS finds reachability paths without a fewest-edge guarantee; BFS discovers vertices in distance layers and gives shortest unweighted paths. Adjacency-list construction and traversal use O(V+E) work. Directed teaching edges are explicitly labelled; the underlying FIFO/LIFO arguments do not require adding reverse edges.',
  'princeton-bfs-paths': 'BreadthFirstPaths.bfs marks a vertex and saves edgeTo/distTo when it is enqueued; pathTo follows edgeTo from the target back to the source and reverses that chain. First discovery is final for the fewest-edge distance. The loop visits each reachable adjacency list once.',
  'princeton-dfs-frames': 'NonrecursiveDFS retains an iterator for each adjacency list and a stack of active vertices. It peeks the current vertex, visits the next unmarked neighbor, and pops a vertex only after exhausting its iterator. Marking on first descent prevents repeated visits; active frames take O(V) space.',
  'princeton-shortest-paths': 'Princeton Chapter 4.4: relaxation compares source distance plus edge cost with a destination estimate. Dijkstra repeatedly settles the minimum tentative cost under nonnegative weights. Unlike BFS edge counts or DFS first discovery, its guarantee concerns total weighted cost.',
  'princeton-bst': 'Chapter 3.2, Definition and Search: keys in an entire left subtree are smaller and keys in an entire right subtree larger. Search follows one comparison path with cost proportional to height. An unbalanced tree can have linear height. Rotations must preserve the complete inorder sequence.',
  'princeton-balanced': 'Chapter 3.3, Red-black BSTs: red links represent paired nodes of a 2–3 tree, lean left in this representation, and may not form consecutive red links; every root-to-null path has equal black-link count. Rotations and color flips maintain that representation. Height is at most 2 lg N, giving logarithmic search and insertion paths. Red-right absence is a left-leaning rule, not a universal red-black convention.',
  'princeton-red-black-code': 'RedBlackBST.put inserts a red leaf, rotates left on an isolated red right link, rotates right on two consecutive red left links, and flips colors when both child links are red, then blackens the root. Helpers transfer incoming link colors correctly. check includes isBST, is23 and isBalanced. The authored insertion pattern deliberately omits deletion.',
  'cmu-range-queries': 'CMU 15-451 Spring 2024, Lecture 8 §§8.2–8.3, pp.86–90, and §8.5.1 pp.92–93: binary aggregate trees combine disjoint blocks using associative operations such as minimum. Range endpoints decompose into logarithmically many blocks; point updates recompute ancestors. Minimum lacks a subtraction inverse, unlike sums. The authored iterative power-of-two build is independently counted and executed.',
  'fenwick-reference': 'Existing reviewed Fenwick lesson: lowbit identifies prefix blocks; point assignment updates by new minus old; range sums subtract prefixes. Its explicit pitfall warns that prefix subtraction does not work for arbitrary minimum. This is prior local course evidence; new external range-minimum claims use the primary CMU notes.'
};
const sourceIds = new Set(lessons.flatMap(lesson => lesson.sourceIds));
const sources = model.techniqueSources.filter(source => sourceIds.has(source.id));
for (const id of sourceIds) if (!facts[id] || !sources.some(source => source.id === id)) throw new Error(`Missing checked source: ${id}`);
const catalogHash = createHash('sha256').update(readFileSync('packages/learning-model/src/coding-public-catalog.json')).digest('hex');
const brief = {
  id: basename(directory), topic: 'Choose and maintain problem-solving frontiers and balanced aggregates', subject: 'Algorithms and data structures',
  audience: 'Learners who can read arrays, loops, adjacency lists and BST rotations. Each lesson links its prerequisites, solves a concrete teaching input, and moves through guided prediction, changed-case application and conditional transfer.',
  objectives: lessons.map(lesson => ({ id: lesson.id, statement: lesson.objectives[0], prerequisites: lesson.prerequisites })),
  sources: sources.map(source => ({ id: source.id, location: `${source.url} — ${source.section}`, text: facts[source.id] })),
  design: 'Concrete choice → exact labelled states → learner-controlled walkthrough → three assessed decisions with misconception feedback. Vector diagrams expose topology/range membership with a complete text equivalent. Compare methods on the same requested operation; there is no universally best data structure.',
  provenance: { catalogHash, accessedAt: '2026-10-05', examples: 'Original constructed instructional graphs, integer keys and arrays; independent JavaScript/Python execution, not copied provider prose or media.' }
};
mkdirSync('content-studio/briefs', { recursive: true });
const briefPath = resolve(`content-studio/briefs/${brief.id}.json`);
writeFileSync(briefPath, JSON.stringify(brief, null, 2) + '\n');
const run = refresh ? JSON.parse(readFileSync(resolve(directory, 'run.json'), 'utf8')) : initRun(briefPath, directory);
if (refresh) writeFileSync(resolve(directory, 'run.json'), JSON.stringify({ ...run, brief }, null, 2) + '\n');
const changedMedia = new Set();
const save = (path, data) => {
  const target = resolve(directory, path);
  if (refresh && existsSync(target) && data.revision) {
    const previous = JSON.parse(readFileSync(target, 'utf8'));
    const { revision: _old, ...oldContent } = previous;
    const { revision: _new, ...newContent } = data;
    if (JSON.stringify(oldContent) === JSON.stringify(newContent) && !changedMedia.has(data.id)) return;
    mkdirSync(resolve(directory, 'history'), { recursive: true });
    writeFileSync(resolve(directory, 'history', `${previous.id}-r${previous.revision}.json`), JSON.stringify(previous, null, 2) + '\n');
    data = { ...data, revision: previous.revision + 1 };
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, JSON.stringify(data, null, 2) + '\n');
};
const xml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
mkdirSync(resolve(directory, 'media'), { recursive: true });
const nodeWidth = label => Math.max(72, Math.min(160, label.length*8+20));
for (const lesson of lessons) {
  const diagram = lesson.diagram;
  if (!diagram || !lesson.comparison || lesson.challenges?.length !== 2) throw new Error(`Missing teaching components: ${lesson.id}`);
  const nodes = new Map(diagram.nodes.map(node => [node.id, node]));
  const edges = diagram.edges.map(edge => {
    const a = nodes.get(edge.from), b = nodes.get(edge.to);
    if (!a || !b) throw new Error('Unresolved diagram relation.');
    const dx = b.x-a.x, dy = b.y-a.y;
    const fromBoundary = Math.max(Math.abs(dx)/(nodeWidth(a.label)/2+4), Math.abs(dy)/28);
    const toBoundary = Math.max(Math.abs(dx)/(nodeWidth(b.label)/2+4), Math.abs(dy)/28);
    const fromInset = fromBoundary > 0 ? 1/fromBoundary : 0;
    const toInset = toBoundary > 0 ? 1/toBoundary : 0;
    return `<line x1="${a.x+dx*fromInset}" y1="${a.y+dy*fromInset}" x2="${b.x-dx*toInset}" y2="${b.y-dy*toInset}" stroke="#365d61" stroke-width="2" marker-end="url(#arrow)"/>${edge.label ? `<text x="${(a.x+b.x)/2}" y="${(a.y+b.y)/2-9}" text-anchor="middle" font-size="14" stroke="#fffbf0" stroke-width="5" paint-order="stroke">${xml(edge.label)}</text>` : ''}`;
  });
  const labels = diagram.nodes.map(node => { const width = nodeWidth(node.label); return `<g><rect x="${node.x-width/2}" y="${node.y-23}" width="${width}" height="46" rx="9" fill="#f9f1df" stroke="#365d61" stroke-width="2"/><text x="${node.x}" y="${node.y+5}" text-anchor="middle" font-size="14">${xml(node.label)}</text></g>`; });
  const mediaPath = resolve(directory, `media/${lesson.id}.svg`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340" role="img"><title>${xml(lesson.title)}</title><desc>${xml(diagram.alt)} ${xml(diagram.caption)}</desc><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#365d61"/></marker></defs><rect width="600" height="340" fill="#fffbf0"/><g font-family="system-ui,sans-serif" fill="#292317">${edges.join('')}${labels.join('')}</g></svg>\n`;
  if (refresh && existsSync(mediaPath) && readFileSync(mediaPath, 'utf8') !== svg) changedMedia.add(`${lesson.id}--micro-visual-concept`);
  writeFileSync(mediaPath, svg);
}
for (const task of run.tasks) {
  const lesson = lessons.find(item => item.id === task.objectiveId);
  const envelope = { id: task.id, skill: task.skill, revision: 1, sourceIds: lesson.sourceIds, objective: lesson.objectives[0] };
  if (!lesson.resolution) throw new Error(`Missing direct resolution: ${lesson.id}`);
  const resolution = lesson.resolution;
  if (task.skill === 'micro-question-explainer') save(task.draft, { ...envelope, status: 'draft', content: { title: lesson.title, question: lesson.title, explanation: `${lesson.recognition} ${lesson.why}`, answer: resolution } });
  else if (task.skill === 'micro-worked-example') save(task.draft, { ...envelope, status: 'draft', content: { title: lesson.title, question: `What does ${lesson.example.functionName} return for the constructed input ${JSON.stringify(lesson.example.args)}?`, explanation: `${lesson.why} ${lesson.invariant}`, steps: lesson.steps, answer: `Checked result: ${JSON.stringify(lesson.example.expected)}. ${lesson.invariant}` } });
  else if (task.skill === 'micro-comparison') save(task.draft, { ...envelope, status: 'draft', content: { title: lesson.title, question: lesson.comparison.question, explanation: lesson.comparison.steps.map(step => `${step.title}: ${step.body}`).join('\n'), steps: lesson.comparison.steps, answer: lesson.comparison.answer } });
  else if (task.skill === 'micro-visual-concept') save(task.draft, { ...envelope, status: 'draft', content: { title: lesson.title, question: lesson.title, explanation: `${lesson.diagram.caption} ${lesson.why}`, answer: resolution }, media: { status: 'ready', path: `media/${lesson.id}.svg`, alt: lesson.diagram.alt, caption: lesson.diagram.caption } });
  else if (task.skill === 'micro-challenge') {
    const checks = [lesson.check, ...lesson.challenges];
    const solution = check => { const option = check.options.find(item => item.id === check.correctOptionId); return `${option.label}${/[.!?]$/.test(option.label) ? ' ' : '. '}${option.feedback}`; };
    save(task.draft, { ...envelope, status: 'draft', content: { title: `Predict, apply, transfer: ${lesson.title}`, question: checks[0].question, explanation: 'Three increasingly demanding decisions: guided prediction, a changed state, then choosing under changed constraints. Every option has causal feedback. Retry assistance is learning activity, not a claim of unassisted mastery.', answer: checks.map(solution).join('\n') },
      games: checks.map(check => ({ kind: 'choice', prompt: check.question, options: check.options.map(option => option.label), answer: check.options.findIndex(option => option.id === check.correctOptionId), explanation: solution(check) })), feedback: checks.map(check => Object.fromEntries(check.options.map(option => [option.id, option.feedback]))) });
  } else save(task.draft, { ...envelope, status: 'skipped', reason: `The ${lesson.id} mechanism is already exposed as exact manually stepped states, a topology diagram, aligned comparisons and guided, changed-case and transfer checks with remediation. A second branching narrative would repeat these same consequences rather than reveal a distinct decision; the portable CourseLesson host retains the full explanation and requires every graded check for completion.` });
}
save('assembly.json', { version: 1, host: 'Shared CourseLesson text, structure-diagram, code-trace and three quiz blocks; not a MicroLesson import pack.', lessons: lessons.map(lesson => ({ lessonId: lesson.id, contentFrom: `${lesson.id}--micro-question-explainer`, workedFrom: `${lesson.id}--micro-worked-example`, checkFrom: `${lesson.id}--micro-challenge`, presentationFrom: [`${lesson.id}--micro-visual-concept`, `${lesson.id}--micro-comparison`], selectionReason: 'Resolve a concrete choice, show topology and exact transitions, implement both languages, then require guided/application/transfer decisions.' })),
  reviewedMaterial: { sources, lessons, compiledLessons: lessons.map(model.techniqueCourseLesson), catalogHash, converterSource: readFileSync('packages/courseware/src/techniques.ts', 'utf8'), existingCurriculum: 'The earlier 42 technique records and 16 dedicated DP records retain their independently reviewed authoring runs.' } });
const checked = checkRun(directory);
console.log(JSON.stringify({ runDigest: checked.runDigest, tasks: checked.tasks.length, drafts: checked.tasks.filter(task => task.status === 'draft').length, review: checked.review }));
