import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { createServer } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const insist = (condition, message) => { if (!condition) throw new Error(message); };
const fixtures = [
  { kind: 'choice', prompt: 'Validation fixture', options: ['A', 'B'], answer: 0, explanation: 'Fixture only.' },
  { kind: 'match', prompt: 'Validation fixture', pairs: [{term:'A',meaning:'One'},{term:'B',meaning:'Two'}], explanation:'Fixture only.' },
  { kind: 'order', prompt:'Validation fixture', items:['A','B'], explanation:'Fixture only.' },
];
const shell = {id:'validation-fixture', subject:'Validation', title:'Validation fixture', idea:'Fixture only.', example:'Fixture only.', takeaway:'Fixture only.'};

/** Load the installed host parser without starting an HTTP server or executing authored JSON. */
export async function validateContentRun(directory) {
  const server = await createServer({root, configFile:false, appType:'custom', server:{middlewareMode:true}, logLevel:'silent'});
  try {
    const { parseLearningMaterial, parsePresentation } = await server.ssrLoadModule('/packages/learning-model/src/index.ts');
    const run = read(resolve(directory, 'run.json'));
    const assemblyPath = resolve(directory, 'assembly.json');
    const assemblyHost = existsSync(assemblyPath) ? read(assemblyPath) : undefined;
    const intuition = assemblyHost?.hostKind === 'intuition' ? await server.ssrLoadModule('/packages/courseware/src/intuition.ts') : undefined;
    if (intuition) {
      insist(isDeepStrictEqual(assemblyHost.reviewedMaterial.topics, intuition.intuitionTopics), 'Intuition assembly differs from actual runtime topics.');
      for (const [path, bytes] of Object.entries(assemblyHost.reviewedMaterial.runtimeSources))
        insist(readFileSync(resolve(root, path), 'utf8') === bytes, `Intuition assembly has stale runtime source: ${path}`);
    }
    const drafts = new Map();
    for (const task of run.tasks) {
      const draft = read(resolve(directory, task.draft));
      drafts.set(draft.id, draft);
      if (draft.status === 'skipped') continue;
      const {title, ...explainer} = draft.content;
      const presentation = {explainer, ...(draft.slides ? {slides:draft.slides}:{}), ...(draft.story ? {story:draft.story}:{})};
      insist(isDeepStrictEqual(parsePresentation(presentation), presentation), `Parser would discard or change presentation content: ${draft.id}`);
      for (const game of draft.games ?? []) {
        if (game.kind === 'intuition-board') {
          insist(intuition, 'Intuition boards require the explicit shared host assembly.');
          const topic = intuition.intuitionTopics.find(item => item.id === task.objectiveId);
          const {kind: _kind, ...puzzle} = game;
          insist(topic && isDeepStrictEqual(topic.puzzles.find(item => item.id === puzzle.id), puzzle), `Assembly changed an intuition board: ${draft.id}`);
          continue;
        }
        // The importer requires a trio. Fixtures exercise each authored game through that same parser;
        // fixtures are never written to course material or counted as authored content.
        const games = [game, ...fixtures.filter(f => f.kind !== game.kind)];
        const parsed = parseLearningMaterial(JSON.stringify({lessons:[{...shell,games}]}))[0].games[0];
        insist(isDeepStrictEqual(parsed,game), `Parser would discard or change a game: ${draft.id}`);
      }
    }
    if (intuition) {
      for (const topic of intuition.intuitionTopics) {
        const mapping = assemblyHost.lessons.find(item => item.lessonId === topic.id);
        insist(mapping && isDeepStrictEqual(drafts.get(mapping.gamesFrom)?.games, topic.puzzles.map(puzzle => ({kind:'intuition-board', ...puzzle}))), `Intuition assembly lost authored decisions: ${topic.id}`);
        let state = intuition.createIntuitionState(topic);
        for (const puzzle of topic.puzzles) {
          state = intuition.actOnIntuition(topic, state, {type:'reveal'});
          insist(!state.roundSolved, 'A reveal must not pass an intuition board.');
          state = intuition.actOnIntuition(topic, state, {type:'check'});
          insist(state.roundSolved && intuition.isIntuitionSelectionCorrect(puzzle, state.selected), `Unreachable intuition solution: ${puzzle.id}`);
          insist(isDeepStrictEqual(intuition.restoreIntuitionState(topic, state), state), `Unrestorable intuition state: ${puzzle.id}`);
          state = intuition.actOnIntuition(topic, state, {type:'next'});
        }
        insist(intuition.intuitionSummary(topic, state).complete && intuition.intuitionSummary(topic, state).firstTry === 0, `Incorrect assisted evidence: ${topic.id}`);
      }
    }
    let lessons = [];
    if (existsSync(resolve(directory,'pack.json'))) {
      const pack = read(resolve(directory,'pack.json'));
      lessons = parseLearningMaterial(JSON.stringify(pack));
      insist(isDeepStrictEqual(lessons,pack.lessons),'Parser would discard or change packed lesson content.');
      const assembly = read(resolve(directory,'assembly.json'));
      for (const mapping of assembly.lessons) {
        const lesson = lessons.find(l=>l.id===mapping.lessonId);
        const content = drafts.get(mapping.contentFrom).content;
        const {title, ...explainer} = content;
        insist(lesson.idea === content.explanation && lesson.takeaway === content.answer, `Assembly changed the selected explanation or answer: ${lesson.id}`);
        insist(isDeepStrictEqual(lesson.games,drafts.get(mapping.gamesFrom).games), `Assembly changed the selected games: ${lesson.id}`);
        insist(isDeepStrictEqual(lesson.presentation?.explainer,explainer), `Assembly lost or changed the selected explainer: ${lesson.id}`);
        const candidates = [mapping.contentFrom,...(mapping.presentationFrom ?? [])].map(id=>drafts.get(id));
        for (const field of ['slides','story']) if (lesson.presentation?.[field]) {
          insist(candidates.some(d=>isDeepStrictEqual(d[field],lesson.presentation[field])), `Assembly ${field} has no matching authored source: ${lesson.id}`);
        }
      }
    }
    return {drafts: [...drafts.values()].filter(d=>d.status==='draft').length, lessons:intuition ? intuition.intuitionTopics.length : lessons.length, hostParser:intuition ? 'shared IntuitionTopic rules passed' : 'passed', assembly:'passed'};
  } finally { await server.close(); }
}
