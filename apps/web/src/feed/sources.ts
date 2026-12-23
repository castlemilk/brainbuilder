import { artworkForLesson, benchPlan, longCourseStream, machine as findMachine, machineName, machines, studyPlan, topicGames, type AdaptiveState, type FeedProfile, type LearningArtworkKey, type LearningSlide,  type MachineId, type MicroLesson, type Post, type Tastes, type TopicGame, type Workshop } from "@brainbuilder/learning-model";
import type { PartId } from "@brainbuilder/design-system";
import type { Course, CourseEnrollment } from "@brainbuilder/courseware";
import { algorithmLesson, algorithmsId, courseStanding, dueKeeps, hooks, kitCourses, shortLesson, taughtCourses, tastes, type Block, type Choice, type Courses, type KitCourse, type KitLesson, type PictureId, type Taste, type Term } from "@brainbuilder/courseware/kit";

import { builtInLessons } from "../adaptive/store";

export type Picture = { course: PictureId } | { topic: LearningArtworkKey } | { part: PartId };
type Shown<K extends Block["kind"]> = Extract<Block, { kind: K }>;
/** What a post draws. Everything it says comes from a lesson, so writing a lesson fills the feed. */
export type PostView =
  | { show: "idea"; lead: string; rest: string; example?: string; picture?: Picture }
  | { show: "wonder"; block: Shown<"check" | "guess">; picture: Picture }
  | { show: "word"; means: string; more?: string }
  | { show: "steps"; lead: string; steps: readonly LearningSlide[]; answer: string }
  | { show: "block"; block: Shown<"walk" | "figure" | "model" | "depth" | "trap">; lead?: string }
  | { show: "check"; block: Shown<"check"> }
  | { show: "machine"; id: MachineId; beat: number; text: string; after: string }
  | { show: "go"; text: string; picture: Picture }
  | { show: "taste"; taste: Taste }
  | { show: "game"; game: TopicGame };
export type PostContent = Post & { title: string; view: PostView; terms?: readonly Term[]; more?: { label: string; href: string } };

const subjectPrefix = "subject:";
/** Tastes live with the interests somebody may already have picked, so either way in changes the same thing. */
export const tastesFrom = (profile: FeedProfile): Tastes => ({
  likes: profile.interests.flatMap((id) => (id.startsWith(subjectPrefix) ? [id.slice(subjectPrefix.length)] : [])),
  less: Object.entries(profile.feedback).flatMap(([id, vote]) => (vote === -1 && id.startsWith(subjectPrefix) && !profile.interests.includes(id) ? [id.slice(subjectPrefix.length)] : [])),
});
export const likeSubject = (profile: FeedProfile, subject: string): FeedProfile => { const feedback = { ...profile.feedback }; delete feedback[subjectPrefix + subject]; return { ...profile, configured: true, feedback, interests: [...new Set([...profile.interests, subjectPrefix + subject])] }; };
export const lessOf = (profile: FeedProfile, subject: string): FeedProfile => ({ ...profile, interests: profile.interests.filter((id) => id !== subjectPrefix + subject), feedback: { ...profile.feedback, [subjectPrefix + subject]: -1 } });
/** Back to no opinion either way. */
export const forgetSubject = (profile: FeedProfile, subject: string): FeedProfile => { const feedback = { ...profile.feedback }; delete feedback[subjectPrefix + subject]; return { ...profile, feedback, interests: profile.interests.filter((id) => id !== subjectPrefix + subject) }; };

/** The first thought, and the rest for whoever wants it. */
export function firstThought(text: string): { lead: string; rest: string } {
  const paragraphs = text.split(/\n\n+/), sentences = paragraphs[0].match(/[^.!?]+[.!?]+["”’)]*\s*|.+$/g) ?? [paragraphs[0]];
  let lead = "", used = 0;
  while (used < sentences.length && (!lead || lead.length + sentences[used].length < 175)) lead += sentences[used++];
  return { lead: lead.trim(), rest: [sentences.slice(used).join("").trim(), ...paragraphs.slice(1)].filter(Boolean).join("\n\n") };
}
const lessonLink = (course: KitCourse, lesson: KitLesson) => `/courses/${course.id}/lessons/${lesson.id}`;
/** What a lesson is called by the games and by whatever else hangs off a topic. */
const topicOf = (course: KitCourse, lesson: KitLesson) => (course.id === algorithmsId ? `lesson:${lesson.id}` : `kit:${course.id}/${lesson.id}`);
const kindOf = { walk: "steps", figure: "look", model: "model", depth: "depth", trap: "myth" } as const;
const blockTitle = (block: Shown<keyof typeof kindOf>, lesson: KitLesson) => block.feed?.title ?? (block.kind === "walk" || block.kind === "model" ? block.title : block.kind === "depth" ? block.question : block.kind === "trap" ? block.think : lesson.title);

const shortPicture = (lesson: MicroLesson): Picture => { const now = shortLesson(lesson.id); return now ? { course: now.picture } : { topic: artworkForLesson(lesson) }; };
/** Everything that could turn up, with the lessons somebody's finished left out. */
export function postSources({ workshop, courses, progress, lessons = builtInLessons, course, enrollment, now = Date.now() }: { workshop: Workshop; courses: Courses; progress: AdaptiveState; lessons?: readonly MicroLesson[]; course?: Course; enrollment?: CourseEnrollment; now?: number }): PostContent[] {
  const plan = benchPlan(workshop, now), posts: PostContent[] = [];
  const finished = (lesson: string, of: KitCourse) => of.id === algorithmsId && !!enrollment?.completedLessons[lesson];
  const read = (key: string) => !!courses.lessons[key]?.doneAt;
  for (const hook of hooks) {
    if (hook.block.kind === "sort" || ("course" in hook.more && read(`${hook.more.course}/${hook.more.lesson}`))) continue;
    const { block, more } = hook;
    const [topic, href] = "course" in more ? [`kit:${more.course}/${more.lesson}`, `/courses/${more.course}/lessons/${more.lesson}`] : "machine" in more ? [`machine:${more.machine}`, `/build/${more.machine}`] : [`short:${more.micro}`, `/learn?lesson=${more.micro}&start=1`];
    posts.push({ id: `wonder:${hook.id}`, kind: "wonder", subject: hook.subject, topic, title: hook.title, more: { label: more.label, href },
      view: { show: "wonder", block, picture: { course: hook.picture } } });
  }
  for (const one of taughtCourses) {
    for (const lesson of one.lessons) {
      if (read(`${one.id}/${lesson.id}`) || finished(lesson.id, one)) continue;
      lesson.sections.flatMap((section) => section.blocks).forEach((block, i) => {
        if (!block.feed || !(block.kind in kindOf)) return;
        const shown = block as Shown<keyof typeof kindOf>;
        posts.push({ id: `kit:${one.id}/${lesson.id}/${i}`, kind: kindOf[shown.kind], subject: one.subject, topic: topicOf(one, lesson), title: blockTitle(shown, lesson), terms: one.terms, more: { label: "The full lesson", href: lessonLink(one, lesson) }, view: { show: "block", block: shown, lead: block.feed.lead } });
      });
    }
    for (const term of one.terms) {
      // Two courses can use a word. Whichever teaches it first keeps it.
      if (one.id === algorithmsId && (!term.lesson || posts.some((post) => post.kind === "word" && post.title === term.word))) continue;
      const lesson = one.lessons.find((lesson) => lesson.id === term.lesson);
      posts.push({ id: `word:${one.id}/${term.id}`, kind: "word", subject: one.subject, topic: `word:${term.lesson ?? one.id}`, title: term.word, view: { show: "word", means: term.means, more: term.more }, more: lesson && { label: "The full lesson", href: lessonLink(one, lesson) } });
    }
  }
  // A machine doing its thing, before somebody's built it. One of them is about a machine that comes earlier, so it stays on the bench.
  for (const one of machines) {
    const beat = one.beats.findIndex((beat) => beat.kind === "watch"), watch = one.beats[beat];
    if (watch?.kind !== "watch" || one.id === "two-heads" || workshop.machines[one.id]?.builtAt) continue;
    posts.push({ id: `machine:${one.id}`, kind: "look", subject: "Software engineering", topic: `machine:${one.id}`, title: watch.title, view: { show: "machine", id: one.id, beat, text: watch.text, after: watch.after }, more: { label: "Build this machine", href: `/build/${one.id}` } });
  }
  for (const lesson of lessons) {
    if (progress.concepts[lesson.id]) continue;
    const topic = `short:${lesson.id}` as const, more = { label: "The short lesson", href: `/learn?lesson=${encodeURIComponent(lesson.id)}&start=1` }, base = { subject: lesson.subject, topic, more }, now = shortLesson(lesson.id);
    if (!now) { posts.push({ ...base, id: topic, kind: "idea", title: lesson.title, view: { show: "idea", ...firstThought(lesson.idea), example: lesson.example, picture: { topic: artworkForLesson(lesson) } } }); continue; }
    // It opens on a question that needs nothing before it, so that's what turns up here too.
    const [opening] = now.sections[0].blocks;
    if (opening.kind === "check" || opening.kind === "guess") posts.push({ ...base, id: topic, kind: "wonder", title: now.title, view: { show: "wonder", block: opening, picture: { course: now.picture } } });
    now.sections.flatMap((section) => section.blocks).forEach((block, i) => { if (block.feed && block.kind in kindOf) { const shown = block as Shown<keyof typeof kindOf>; posts.push({ ...base, id: `${topic}/${i}`, kind: kindOf[shown.kind], title: blockTitle(shown, now), view: { show: "block", block: shown, lead: block.feed.lead } }); } });
  }
  if (course) for (const { lessons: unit } of longCourseStream(course, "Software engineering")) for (const lesson of unit) {
    const { explainer } = lesson;
    // A rebuilt lesson has better things to show than its old notes.
    if (!explainer || algorithmLesson(lesson.id)) continue;
    const base = { later: true, subject: lesson.subject, topic: `lesson:${lesson.id}`, title: explainer.question, more: { label: "Open the lesson", href: lesson.path } };
    if (explainer.steps?.length) posts.push({ ...base, id: `steps:${lesson.id}`, kind: "steps", view: { show: "steps", lead: firstThought(explainer.explanation).lead, steps: explainer.steps, answer: explainer.answer } });
    else posts.push({ ...base, id: `idea:${lesson.id}`, kind: "idea", view: { show: "idea", ...firstThought(explainer.explanation) } });
  }
  for (const game of topicGames) posts.push({ id: `game:${game.id}`, kind: "game", subject: game.subject, topics: game.topics, title: game.title, view: { show: "game", game } });

  for (const due of dueKeeps(courses, taughtCourses, now)) posts.push({ id: `keep:${due.id}`, kind: "keep", subject: due.course.subject, topic: topicOf(due.course, due.lesson), title: due.lesson.title, from: `“${due.lesson.title}”`, since: due.since, terms: due.course.terms, view: { show: "check", block: { kind: "check", id: due.id, ask: due.keep.ask, choices: due.keep.choices } }, more: { label: "Go back to the lesson", href: lessonLink(due.course, due.lesson) } });
  // Short lessons keep their own calendar, so going over one happens in its own place.
  for (const { kind, lesson } of studyPlan(progress, [...lessons], { view: "plan" }, now).recommendations) if (kind === "due") posts.push({ id: `due:${lesson.id}`, kind: "keep", subject: lesson.subject, topic: `short:${lesson.id}`, title: lesson.title, from: `“${lesson.title}”`, since: now, view: { show: "go", text: "You’ve done this one before. It’s quicker the second time.", picture: shortPicture(lesson) }, more: { label: "Go over it again", href: `/learn?lesson=${encodeURIComponent(lesson.id)}&start=1` } });
  for (const one of plan.drifting) posts.push({ id: `retune:${one.id}`, kind: "retune", topic: `machine:${one.id}`, title: `Retune ${machineName(workshop, one.id)}`, since: workshop.machines[one.id]!.dueAt, view: { show: "go", text: "Three quick questions, about a minute. Then it’ll hold for longer.", picture: { part: one.part } }, more: { label: "Retune it", href: `/shelf/${one.id}/retune` } });

  const reading = kitCourses.map((one) => ({ one, standing: courseStanding(courses, one) })).filter(({ standing }) => standing.resuming && standing.next).sort((a, b) => b.standing.touched - a.standing.touched)[0];
  if (reading?.standing.next) { const { one, standing } = reading, lesson = standing.next!; posts.push({ id: `carry:${one.id}/${lesson.id}`, kind: "carry", subject: one.subject, topic: `kit:${one.id}/${lesson.id}`, title: lesson.title, view: { show: "go", text: `By the end you can ${lesson.promise}.`, picture: { course: lesson.picture ?? one.picture } }, more: { label: "Carry on reading", href: lessonLink(one, lesson) } }); }
  if (plan.resuming && plan.next) posts.push({ id: `carry:${plan.next.id}`, kind: "carry", topic: `machine:${plan.next.id}`, title: plan.next.title, view: { show: "go", text: plan.next.promise, picture: { part: plan.next.part } }, more: { label: "Carry on building", href: `/build/${plan.next.id}` } });
  for (const taste of tastes) posts.push({ id: `taste:${taste.id}`, kind: "taste", title: "Which would you rather know?", view: { show: "taste", taste } });
  return posts;
}
/** One question to warm up on: something due from a course, or else the newest machine on the shelf. */
export function warmUp(workshop: Workshop, courses: Courses, now = Date.now()): { id: string; from: string; ask: string; choices: Choice[]; terms?: readonly Term[] } | undefined {
  const due = dueKeeps(courses, taughtCourses, now).at(-1);
  if (due) return { id: `keep:${due.id}`, from: `“${due.lesson.title}”`, ask: due.keep.ask, choices: [...due.keep.choices], terms: due.course.terms };
  const [newest] = benchPlan(workshop, now).built.sort((a, b) => workshop.machines[b.id]!.builtAt! - workshop.machines[a.id]!.builtAt!);
  const machine = newest && findMachine(newest.id);
  if (!machine) return;
  const question = machine.retune[Math.floor(now / 86_400_000) % machine.retune.length], answer = question.answer(null);
  return { id: `machine:${machine.id}`, from: machineName(workshop, machine.id), ask: question.ask, choices: question.options.map((text, i) => (i === answer ? { text, right: true as const, why: question.right } : { text, why: question.wrong })) };
}
