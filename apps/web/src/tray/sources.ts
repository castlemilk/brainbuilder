import { benchPlan, machine as findMachine, machineName, microLessons, studyPlan, type AdaptiveState, type FeedProfile, type LearningArtworkKey, artworkForLesson, type MicroLesson, type Tastes, type TrayCard, type Workshop } from "@brainbuilder/learning-model";
import type { PartId } from "@brainbuilder/design-system";
import { courseStanding, dueKeeps, hooks, kitCourses, metWords, tastes, type Block, type Choice, type Courses, type PictureId, type Taste, type Term } from "@brainbuilder/courseware/kit";

export type Picture = { course: PictureId } | { topic: LearningArtworkKey } | { part: PartId };
/** What a card draws, and where it goes from there. */
export type TrayContent = TrayCard & { picture: Picture; block?: Extract<Block, { kind: "guess" | "check" | "sort" }>; taste?: Taste; /** Words its text can open. */ terms?: readonly Term[]; more?: { label: string; href: string }; /** A card whose whole point is the link. */ go?: { label: string; href: string; text: string } };

/** Short lessons whose question needs the lesson around it, or deals with something you'd want to have chosen. */
const notOnItsOwn = new Set(["binary-search-window", "ecd-notice-the-whole-child", "ecd-support-play", "ecd-support-big-feelings", "ecd-notice-and-seek-support", "probability-without-replacement", "probability-sample-variation"]);
const subjectPrefix = "subject:";
/** Tastes live with the interests somebody may already have picked, so either way in changes the same thing. */
export const tastesFrom = (profile: FeedProfile): Tastes => ({
  likes: profile.interests.flatMap((id) => (id.startsWith(subjectPrefix) ? [id.slice(subjectPrefix.length)] : [])),
  less: Object.entries(profile.feedback).flatMap(([id, vote]) => (vote === -1 && id.startsWith(subjectPrefix) && !profile.interests.includes(id) ? [id.slice(subjectPrefix.length)] : [])),
});
export const likeSubject = (profile: FeedProfile, subject: string): FeedProfile => { const feedback = { ...profile.feedback }; delete feedback[subjectPrefix + subject]; return { ...profile, configured: true, feedback, interests: [...new Set([...profile.interests, subjectPrefix + subject])] }; };
export const lessOf = (profile: FeedProfile, subject: string): FeedProfile => ({ ...profile, interests: profile.interests.filter((id) => id !== subjectPrefix + subject), feedback: { ...profile.feedback, [subjectPrefix + subject]: -1 } });

export function traySources({ workshop, courses, progress, lessons = microLessons, now = Date.now() }: { workshop: Workshop; courses: Courses; progress: AdaptiveState; lessons?: readonly MicroLesson[]; now?: number }): TrayContent[] {
  const plan = benchPlan(workshop, now);
  const cards: TrayContent[] = [];
  for (const hook of hooks) {
    // Once somebody's in the lesson a hook leads to, it's no longer a surprise.
    if ("course" in hook.more && courses.lessons[`${hook.more.course}/${hook.more.lesson}`]) continue;
    if ("machine" in hook.more && workshop.machines[hook.more.machine as keyof Workshop["machines"]]?.builtAt) continue;
    const href = "course" in hook.more ? `/courses/${hook.more.course}/lessons/${hook.more.lesson}` : "machine" in hook.more ? `/build/${hook.more.machine}` : `/learn?lesson=${hook.more.micro}&start=1`;
    cards.push({ id: `hook:${hook.id}`, kind: "hook", subject: hook.subject, title: hook.title, picture: { course: hook.picture }, block: hook.block, more: { label: hook.more.label, href } });
  }
  for (const lesson of lessons) {
    const game = lesson.games.find((one) => one.kind === "choice");
    if (!game || game.kind !== "choice" || notOnItsOwn.has(lesson.id) || progress.concepts[lesson.id]) continue;
    const ask = game.prompt.replace(/^(Guided practice|Fictional (case|scene|safe play)): /, "");
    const choices: Choice[] = game.options.map((text, i) => (i === game.answer ? { text, right: true, why: game.explanation } : { text, why: game.explanation }));
    cards.push({ id: `quick:${lesson.id}`, kind: "quick", subject: lesson.subject, title: lesson.title, picture: { topic: artworkForLesson(lesson) }, block: { kind: "check", id: lesson.id, ask, choices }, more: { label: "The two-minute lesson", href: `/learn?lesson=${encodeURIComponent(lesson.id)}&start=1` } });
  }
  for (const due of dueKeeps(courses, kitCourses, now)) cards.push({ id: `keep:${due.id}`, kind: "keep", subject: due.course.subject, title: due.lesson.title, from: `“${due.lesson.title}”`, since: due.since, terms: due.course.terms, picture: { course: due.lesson.picture ?? due.course.picture }, block: { kind: "check", id: due.id, ask: due.keep.ask, choices: due.keep.choices }, more: { label: "Go back to the lesson", href: `/courses/${due.course.id}/lessons/${due.lesson.id}` } });
  // Short lessons keep their own calendar, so going over one happens in its own place.
  for (const { kind, lesson } of studyPlan(progress, [...lessons], { view: "plan" }, now).recommendations) if (kind === "due") cards.push({ id: `due:${lesson.id}`, kind: "keep", subject: lesson.subject, title: lesson.title, from: `“${lesson.title}”`, since: now, picture: { topic: artworkForLesson(lesson) }, go: { label: "Go over it again", href: `/learn?lesson=${encodeURIComponent(lesson.id)}&start=1`, text: "You’ve done this one before. It’s quicker the second time." } });
  for (const one of plan.drifting) cards.push({ id: `retune:${one.id}`, kind: "retune", title: `Retune ${machineName(workshop, one.id)}`, since: workshop.machines[one.id]!.dueAt, picture: { part: one.part }, go: { label: "Retune it", href: `/shelf/${one.id}/retune`, text: "Three quick questions, about a minute. Then it’ll hold for longer." } });
  const met = metWords(courses, kitCourses);
  for (const { id, term, course } of met) {
    if (!courses.lessons[`${course.id}/${term.lesson}`]?.doneAt) continue;
    const others = course.terms.filter((other) => other.id !== term.id && other.lesson !== undefined), from = [...term.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
    const wrong = [others[from % others.length], others[(from + 1 + (from % (others.length - 1))) % others.length]].filter((other, i, list) => list.indexOf(other) === i);
    cards.push({ id: `word:${id}`, kind: "word", subject: course.subject, title: `What’s “${term.word}”?`, from: course.title, picture: { course: course.picture }, block: { kind: "check", id: `word-${term.id}`, ask: `What does “${term.word}” mean?`, choices: [{ text: term.means, right: true, why: term.more ?? "That’s the one." }, ...wrong.map((other) => ({ text: other.means, why: `That’s “${other.word}”.` }))] } });
  }
  if (plan.resuming && plan.next) cards.push({ id: `carry:${plan.next.id}`, kind: "carry", title: plan.next.title, picture: { part: plan.next.part }, go: { label: "Carry on building", href: `/build/${plan.next.id}`, text: plan.next.promise } });
  const reading = kitCourses.map((course) => ({ course, standing: courseStanding(courses, course) })).filter(({ standing }) => standing.started && standing.next).sort((a, b) => b.standing.touched - a.standing.touched)[0];
  if (reading?.standing.next) { const { course, standing } = reading, lesson = standing.next!; cards.push({ id: `carry:${course.id}/${lesson.id}`, kind: "carry", subject: course.subject, title: standing.resuming ? lesson.title : `Next: ${lesson.title}`, picture: { course: lesson.picture ?? course.picture }, go: { label: standing.resuming ? "Carry on reading" : "Start the next lesson", href: `/courses/${course.id}/lessons/${lesson.id}`, text: `By the end you can ${lesson.promise}.` } }); }
  for (const taste of tastes) cards.push({ id: `taste:${taste.id}`, kind: "taste", title: "Which would you rather know?", picture: { course: "tray" }, taste });
  return cards;
}
/** One question to warm up on: something due from a course, or else the newest machine on the shelf. */
export function warmUp(workshop: Workshop, courses: Courses, now = Date.now()): { id: string; from: string; ask: string; choices: Choice[]; terms?: readonly Term[] } | undefined {
  const due = dueKeeps(courses, kitCourses, now).at(-1);
  if (due) return { id: `keep:${due.id}`, from: `“${due.lesson.title}”`, ask: due.keep.ask, choices: [...due.keep.choices], terms: due.course.terms };
  const [newest] = benchPlan(workshop, now).built.sort((a, b) => workshop.machines[b.id]!.builtAt! - workshop.machines[a.id]!.builtAt!);
  const machine = newest && findMachine(newest.id);
  if (!machine) return;
  const question = machine.retune[Math.floor(now / 86_400_000) % machine.retune.length], answer = question.answer(null);
  return { id: `machine:${machine.id}`, from: machineName(workshop, machine.id), ask: question.ask, choices: question.options.map((text, i) => (i === answer ? { text, right: true as const, why: question.right } : { text, why: question.wrong })) };
}
