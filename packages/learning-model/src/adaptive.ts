import { parsePresentation, type LessonPresentation } from "./storyboard";

/** Domain-independent microlearning. Dates are timestamps; scoring uses first attempts only. */
export type ChoiceGame = { kind: "choice"; prompt: string; options: string[]; answer: number; explanation: string };
export type OrderGame = { kind: "order"; prompt: string; items: string[]; explanation: string };
export type MatchGame = { kind: "match"; prompt: string; pairs: { term: string; meaning: string }[]; explanation: string };
export type MicroGame = ChoiceGame | OrderGame | MatchGame;
export type MicroCourse = { id: string; title: string; summary: string; position: number };
export type MicroLesson = { id: string; subject: string; title: string; idea: string; example: string; takeaway: string; games: MicroGame[]; presentation?: LessonPresentation; course?: MicroCourse };
export type ConceptProgress = { attempts: number; mastery: number; intervalDays: number; dueAt: number; lastPracticedAt: number; lastScore: number };
export type AdaptiveState = { version: 1; concepts: Record<string, ConceptProgress>; xp: number; completedSessions: number; studyDates: string[]; dailyPractice?: Record<string, { count: number; exact: boolean }> };
export type Confidence = "again" | "okay" | "confident";
export const adaptiveStorageKey = "brainbuilder.adaptive.v1";
export const materialStorageKey = "brainbuilder.material.v1";
export const emptyAdaptiveState = (): AdaptiveState => ({ version: 1, concepts: {}, xp: 0, completedSessions: 0, studyDates: [] });
export function dailyPracticeIsReadable(value: unknown): boolean {
  return value === undefined || (!!value && typeof value === "object" && !Array.isArray(value) && Object.entries(value).every(([date, entry]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    try { if (new Date(`${date}T12:00:00Z`).toISOString().slice(0,10) !== date) return false; } catch { return false; }
    const p = entry as {count?:number;exact?:boolean}|null;
    return !!p && Number.isSafeInteger(p.count) && (p.count ?? 0) > 0 && typeof p.exact === "boolean";
  }));
}
const day = 86_400_000;
const validId = (id: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) && !["constructor", "prototype"].includes(id);
export function localStudyDate(now: number) { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
export function readAdaptiveState(value: unknown): AdaptiveState {
  if (!value || typeof value !== "object") return emptyAdaptiveState();
  const v = value as AdaptiveState;
  if (v.version !== 1 || !v.concepts || typeof v.concepts !== "object" || Array.isArray(v.concepts)) return emptyAdaptiveState();
  const concepts: Record<string, ConceptProgress> = {};
  for (const [id, p] of Object.entries(v.concepts)) {
    if (p && [p.attempts, p.mastery, p.intervalDays, p.dueAt, p.lastPracticedAt, p.lastScore].every(Number.isFinite) && p.attempts >= 0 && p.mastery >= 0 && p.mastery <= 100 && p.lastScore >= 0 && p.lastScore <= 1 && p.intervalDays >= 0 && validId(id)) concepts[id] = p;
  }
  return { ...(dailyPracticeIsReadable(v.dailyPractice) && v.dailyPractice ? {dailyPractice: Object.fromEntries(Object.entries(v.dailyPractice).filter(([date]) => Array.isArray(v.studyDates) && v.studyDates.includes(date)))} : {}), version: 1, concepts, xp: Number.isFinite(v.xp) ? Math.max(0, v.xp) : 0, completedSessions: Number.isFinite(v.completedSessions) ? Math.max(0, v.completedSessions) : 0, studyDates: Array.isArray(v.studyDates) ? v.studyDates.filter(d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(-365) : [] };
}
export function recommendLessons(lessons: MicroLesson[], state: AdaptiveState, subject = "All subjects", now = Date.now()): { lesson: MicroLesson; reason: string }[] {
  return lessons.filter(l => subject === "All subjects" || l.subject === subject).map((lesson, index) => {
    const p = state.concepts[lesson.id];
    const due = p && p.dueAt <= now;
    return { lesson, reason: !p ? "A fresh idea to explore" : due ? p.lastScore < 0.7 ? "A little practice will help this stick" : "Ready for a spaced review" : p.mastery < 65 ? "Strengthen your understanding" : "Build on what you know", priority: due ? 300 + Math.min((now - p.dueAt) / day, 30) : !p ? 200 : 100 - p.mastery, index };
  }).sort((a, b) => b.priority - a.priority || a.index - b.index);
}
export function sessionLength(minutes: number) { return minutes <= 2 ? 1 : minutes <= 5 ? 2 : 4; }
/** Counts one practice today. Machines use it too, so every kind of learning shows on the same calendar. */
export function recordStudyDay(state: AdaptiveState, now = Date.now()): AdaptiveState {
  const today = localStudyDate(now), previous = state.dailyPractice?.[today];
  const studyDates = [...new Set([...state.studyDates, today])].sort().slice(-365);
  const dailyPractice = Object.fromEntries(Object.entries({ ...state.dailyPractice, [today]: { count: (previous?.count ?? (state.studyDates.includes(today) ? 1 : 0)) + 1, exact: previous?.exact ?? !state.studyDates.includes(today) } }).filter(([date]) => studyDates.includes(date)));
  return { ...state, studyDates, dailyPractice };
}
export function recordMicroLesson(state: AdaptiveState, lessonId: string, score: number, confidence: Confidence, now = Date.now()): AdaptiveState {
  if (!Number.isFinite(score) || score < 0 || score > 1) throw new Error("Score must be between 0 and 1.");
  if (!validId(lessonId) || !Number.isFinite(now)) throw new Error("Invalid lesson ID or time.");
  const old = Object.hasOwn(state.concepts, lessonId) ? state.concepts[lessonId] : undefined;
  const successful = score >= 0.7 && confidence !== "again";
  const early = !!old && old.dueAt > now;
  const intervalDays = early && successful ? old.intervalDays : successful ? Math.min(30, Math.max(1, (old?.intervalDays ?? 0) * (confidence === "confident" ? 2.5 : 1.5) || 1)) : 0;
  const mastery = early && successful ? old.mastery : Math.round(Math.max(0, Math.min(100, (old?.mastery ?? 0) * 0.65 + score * 35 + (successful ? 15 : 0))));
  // Replaying before a review is due provides practice, but cannot farm XP.
  const reward = !old || old.dueAt <= now ? Math.round(10 + score * 20) : 0;
  const { studyDates, dailyPractice } = recordStudyDay(state, now);
  return { ...state, dailyPractice, xp: state.xp + reward, studyDates, concepts: { ...state.concepts, [lessonId]: { attempts: (old?.attempts ?? 0) + 1, mastery, intervalDays, dueAt: early && successful ? old.dueAt : successful ? now + intervalDays * day : early ? Math.min(old.dueAt, now + 10 * 60_000) : now + 10 * 60_000, lastPracticedAt: now, lastScore: score } } };
}
export function isGameCorrect(game: MicroGame, answer: number | string[] | Record<string, string>): boolean {
  if (game.kind === "choice") return typeof answer === "number" && answer === game.answer;
  if (game.kind === "order") return Array.isArray(answer) && answer.length === game.items.length && game.items.every((item, i) => answer[i] === item);
  return typeof answer === "object" && !Array.isArray(answer) && answer !== null && game.pairs.every(pair => (answer as Record<string, string>)[pair.term] === pair.meaning);
}
export function gameLabel(game: MicroGame) { return game.kind === "choice" ? "Predict it" : game.kind === "match" ? "Connect the pairs" : "Build the sequence"; }
export function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
  if (result.length > 1 && result.every((v, i) => v === items[i])) result.push(result.shift()!);
  return result;
}
const textValue = (v: unknown, max = 1500): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max;
export function parseLearningMaterial(input: string): MicroLesson[] {
  if (input.length > 100_000) throw new Error("This material is too large. Import up to 20 lessons at a time.");
  let data: unknown;
  try { data = JSON.parse(input.trim().replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "")); } catch { throw new Error("Paste valid lesson JSON. Use the ChatGPT prompt to create the right format."); }
  const lessons = (data as { lessons?: unknown })?.lessons;
  if (!Array.isArray(lessons) || lessons.length < 1 || lessons.length > 20) throw new Error("Include a lessons array with 1–20 lessons.");
  const ids = new Set<string>();
  const parsed = lessons.map((l: unknown, i) => {
    if (!l || typeof l !== "object") throw new Error(`Lesson ${i + 1} is missing its content.`);
    const lesson = l as MicroLesson;
    if (!textValue(lesson.id, 80) || !validId(lesson.id) || ids.has(lesson.id)) throw new Error(`Lesson ${i + 1} needs a unique lowercase ID, using letters, numbers and hyphens.`);
    ids.add(lesson.id);
    if (!textValue(lesson.subject, 60) || !textValue(lesson.title, 120) || !textValue(lesson.idea) || !textValue(lesson.example) || !textValue(lesson.takeaway, 500)) throw new Error(`Lesson ${i + 1} needs a subject, title, idea, example and takeaway within the length limits.`);
    if (!Array.isArray(lesson.games) || lesson.games.length !== 3 || new Set(lesson.games.map(g => g?.kind)).size !== 3) throw new Error(`Lesson ${i + 1} needs one choice, one match and one order game.`);
    let course: MicroCourse | undefined;
    if (lesson.course !== undefined) {
      const c = lesson.course;
      if (!c || typeof c !== "object" || !textValue(c.id, 80) || !validId(c.id) || !textValue(c.title, 120) || !textValue(c.summary, 500) || !Number.isInteger(c.position) || c.position < 1 || c.position > 1000) throw new Error(`Lesson ${i + 1}: course needs an ID, title, summary and position from 1–1000.`);
      course = { id: c.id, title: c.title, summary: c.summary, position: c.position };
    }
    const games = lesson.games.map((g, n): MicroGame => {
      const error = () => new Error(`Lesson ${i + 1}, game ${n + 1}: check its prompt, explanation and answers. Use 2–5 distinct options or items.`);
      if (!g || !textValue(g.prompt, 500) || !textValue(g.explanation)) throw error();
      const list = (a: unknown): a is string[] => Array.isArray(a) && a.length >= 2 && a.length <= 5 && a.every(v => textValue(v, 300)) && new Set(a).size === a.length;
      if (g.kind === "choice" && list(g.options) && Number.isInteger(g.answer) && g.answer >= 0 && g.answer < g.options.length) return { kind: "choice", prompt: g.prompt, explanation: g.explanation, options: g.options, answer: g.answer };
      if (g.kind === "order" && list(g.items)) return { kind: "order", prompt: g.prompt, explanation: g.explanation, items: g.items };
      if (g.kind === "match" && Array.isArray(g.pairs) && g.pairs.every(p => p && typeof p === "object") && list(g.pairs.map(p => p.term)) && list(g.pairs.map(p => p.meaning))) return { kind: "match", prompt: g.prompt, explanation: g.explanation, pairs: g.pairs.map(p => ({ term: p.term, meaning: p.meaning })) };
      throw error();
    });
    return { id: lesson.id, subject: lesson.subject, title: lesson.title, idea: lesson.idea, example: lesson.example, takeaway: lesson.takeaway, games, ...(course ? { course } : {}), ...(lesson.presentation === undefined ? {} : { presentation: parsePresentation(lesson.presentation) }) };
  });
  const courseDefinitions = new Map<string, { title: string; summary: string; positions: Set<number> }>();
  for (const lesson of parsed) if (lesson.course) {
    const c = lesson.course; const existing = courseDefinitions.get(c.id);
    if (existing && (existing.title !== c.title || existing.summary !== c.summary || existing.positions.has(c.position))) throw new Error(`Course ${c.id} needs consistent details and distinct lesson positions.`);
    if (existing) existing.positions.add(c.position); else courseDefinitions.set(c.id, { title: c.title, summary: c.summary, positions: new Set([c.position]) });
  }
  return parsed;
}
export function buildMaterialPrompt(topic: string) {
  return `Create 3 accurate microlearning lessons about ${topic.trim() || "a topic I choose"}. Use my supplied source material when available; ask for it if needed. Each lesson teaches one small idea to a beginner. Do not invent facts. Return only JSON with this shape: {"lessons":[{"id":"unique-topic-id","subject":"Subject","title":"Short title","idea":"Explanation under 100 words","example":"A concrete worked example under 80 words","takeaway":"One memorable sentence","games":[{"kind":"choice","prompt":"Application question","options":["Answer A","Answer B","Answer C"],"answer":0,"explanation":"Why the indexed answer is correct"},{"kind":"match","prompt":"Match each concept to its meaning","pairs":[{"term":"Term A","meaning":"Meaning A"},{"term":"Term B","meaning":"Meaning B"},{"term":"Term C","meaning":"Meaning C"}],"explanation":"Why these connections matter"},{"kind":"order","prompt":"Put these steps in order","items":["First step","Second step","Third step"],"explanation":"Why this order works"}]}]}. Exactly one of each game per lesson. Choice answer is zero-indexed; order items are in correct order. Use 2–5 distinct items per game; match terms and meanings must be unique. Sequence games must have one unambiguous order. Tailor every game to the actual subject, and avoid trick questions. Include an optional presentation object with slides: an array of 2–8 objects {"title":"Short heading","body":"One part of the explanation"}. These become horizontal reading cards in a vertical discovery feed. For a named course, give each lesson a course object {"id":"shared-course-id","title":"Course title","summary":"What the learner will be able to do","position":1}; repeat the same ID/title/summary and use distinct ascending positions. For question-led teaching, also include presentation.explainer: {"question":"A specific question under 300 characters","explanation":"The reasoning","steps":[{"title":"First worked step","body":"Concrete action and result"},{"title":"Next worked step","body":"Concrete action and result"}],"answer":"A direct answer with the reason and relevant limits"}. Explanation and answer must each be under 1500 characters. Steps are optional; use 2–8 when a worked trace helps. Every question needs its answer on the same card; never use learning objectives such as Explain X as answers. Keep lesson boundaries and do not imply that viewing or revealing answers demonstrates mastery.`;
}
