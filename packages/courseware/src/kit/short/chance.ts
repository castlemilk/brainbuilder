import type { Cell, Mark, ShortLesson } from "../types";

const subject = "Everyday probability";
const bag = ["blue", "blue", "blue", "red", "red", "yellow"] as const;
const counters = (mark: (colour: string, i: number) => Mark): Cell[] => bag.map((text, i) => ({ id: `c${i}`, text, dot: text, mark: mark(text, i) }));
const plural = (n: number, thing: string) => `${n} ${thing}${n === 1 ? "" : "s"}`;
export const chanceWords = (wanted: number, all: number) => { const percent = Math.round((wanted / all) * 100); return `${wanted} in ${all}, or ${Math.abs((wanted / all) * 100 - percent) > 0.01 ? "about " : ""}${percent}%`; };

export const countTheChance: ShortLesson = {
  id: "probability-chance-and-counts", subject, title: "Count the chance", promise: "work out a chance by counting", minutes: 2, picture: "counter-bag",
  sections: [
    { id: "yellow", title: "Sixty goes", blocks: [
      { kind: "guess", id: "sixty", ask: "A bag holds three blue counters, two red and one yellow. You take one, look at it and put it back, sixty times. About how many yellows would you expect?", min: 0, max: 60, step: 1, start: 30, unit: "yellows", answer: 10, near: 3, why: "About 10. It’s tempting to say “it’s yellow or it isn’t, so half”. But there are six counters, and only one of them’s yellow. That’s 1 in 6." },
    ] },
    { id: "count", title: "Count twice", blocks: [
      { kind: "walk", id: "blue", feed: { title: "How to work out a chance", lead: "Six counters go in a bag, and you take one without looking." }, title: "What’s the chance of blue?", figure: { kind: "cells", label: "The six counters in the bag", frames: [{ cells: counters(() => "plain"), count: { label: "could come out", value: 6 } }, { cells: counters((c) => (c === "blue" ? "good" : "plain")), count: { label: "of them are blue", value: 3 } }, { cells: counters((c) => (c === "blue" ? "good" : "plain")), count: { label: "the chance of blue", value: "3 in 6" } }] }, steps: [
        { title: "Count everything", text: "Six counters, and each is as likely as the next. That’s your bottom number." },
        { title: "Count the ones you want", text: "Three are blue. That’s your top number." },
        { title: "Put one over the other", text: "3 in 6, which is half, or 50%. That’s all a chance is, when everything’s equally likely." },
      ] },
    ] },
    { id: "try", title: "Fill your own bag", blocks: [
      { kind: "model", id: "fill", title: "Change what’s in it", text: "Put in as many as you like, and watch the chance of blue.", knobs: [{ id: "blue", label: "Blue counters", min: 0, max: 6, step: 1, start: 3 }, { id: "other", label: "Any other colour", min: 1, max: 6, step: 1, start: 3 }],
        figure: ({ blue, other }) => ({ kind: "cells", label: "What’s in your bag", frames: [{ cells: [...Array.from({ length: blue }, (_, i) => ({ id: `b${i}`, text: "blue", dot: "blue" as const, mark: "good" as const })), ...Array.from({ length: other }, (_, i) => ({ id: `o${i}`, text: "other", dot: "white" as const, mark: "plain" as const }))] }] }),
        says: ({ blue, other }) => `The chance of blue is ${chanceWords(blue, blue + other)}.`,
        goal: { text: "Make blue three times as likely as not: 75%.", met: ({ blue, other }) => blue === 3 * other, done: "Three blue for every other one. Double both and the chance stays the same, because it’s about the share." } },
      { kind: "check", id: "bigger", ask: "Bag A has 2 blue out of 4. Bag B has 5 blue out of 20. You win if you draw blue. Which bag?", choices: [
        { text: "Bag A", right: true, why: "Half of it’s blue. Bag B has more blues, but only a quarter of it’s blue." },
        { text: "Bag B, it’s got more blue", why: "It’s got a lot more of everything else, too." },
        { text: "It doesn’t matter", why: "2 in 4 is 50%. 5 in 20 is 25%." },
      ] },
    ] },
  ],
  keeps: [{ id: "over", idea: "Count the ones you want, count them all, and put one over the other.", ask: "A die has six sides. What’s the chance of a 5 or a 6?", choices: [{ text: "2 in 6", right: true, why: "Two sides you want, six in all. That’s a third." }, { text: "1 in 2", why: "It’s two results you want, out of six." }, { text: "5 in 6", why: "That’s the chance of anything but one number." }] }],
};

const streak = (drawn: number) => ({ rows: [{ name: "Came out", cells: [0, 1, 2, 3].map((i) => ({ id: `d${i}`, text: i < drawn ? "blue" : "?", dot: i < drawn ? "blue" as const : undefined, mark: i < drawn ? "keep" as const : i === drawn ? "now" as const : "plain" as const })) }, { name: "In the bag", cells: counters((colour) => (colour === "blue" ? "good" : "plain")) }] });
export const noMemory: ShortLesson = {
  id: "probability-independent-draws", subject, title: "The bag doesn’t remember", promise: "tell when a run of luck changes the next go", minutes: 2, picture: "three-blues",
  sections: [
    { id: "three", title: "Three blues in a row", blocks: [
      { kind: "check", id: "next", ask: "A bag has three blue counters and three others. You take one, put it back and shake the bag. Blue, blue, blue! What’s the chance the next one’s blue?", choices: [
        { text: "Half, the same as ever", right: true, why: "You put each one back. The bag’s exactly as it was at the start." },
        { text: "Less than half, since another colour’s due", why: "Nothing’s keeping score in there. Three of the six are still blue." },
        { text: "More than half, since blue’s on a roll", why: "You’ve had a run of blues. It hasn’t added any to the bag." },
      ] },
    ] },
    { id: "look", title: "Look in the bag, not at the list", blocks: [
      { kind: "walk", id: "run", feed: { title: "A streak, and the bag it came from", lead: "Three of the six counters are blue. Each one goes back after you’ve looked." }, title: "What changed?", figure: { kind: "rows", label: "What’s come out, and what’s in the bag", frames: [streak(0), streak(1), streak(2), streak(3)] }, steps: [
        { title: "Before you start", text: "Three of the six are blue. It’s an even chance." },
        { title: "Blue", text: "Back it goes. Look at the bottom row: nothing’s different." },
        { title: "Blue again", text: "The top row’s getting exciting. The bottom row hasn’t moved." },
        { title: "And again", text: "Your next go comes out of the bottom row, so it’s still 3 in 6." },
      ] },
    ] },
    { id: "try", title: "Does it change the next go?", blocks: [
      { kind: "sort", id: "change", ask: "Something’s just happened. Has it changed the chances for next time?", bins: ["No, same as before", "Yes, it’s changed"], items: [
        { text: "A coin’s landed heads five times", bin: 0, why: "It’s the same coin." },
        { text: "You took the last strawberry sweet and ate it", bin: 1, why: "The bowl’s different now." },
        { text: "You rolled a six", bin: 0, why: "A die still has six sides." },
        { text: "You dealt an ace and left it on the table", bin: 1, why: "There’s one fewer in the pack." },
      ] },
    ] },
  ],
  keeps: [{ id: "bag", idea: "A run of luck is a list of what’s happened. The next go only depends on what’s there now.", ask: "A family has three girls. For the next baby, what’s the chance of a boy?", choices: [{ text: "About half", right: true, why: "The three before don’t have a say in it." }, { text: "Much more than half", why: "It feels due. It isn’t." }, { text: "Much less than half", why: "Three girls isn’t a rule the next one follows." }] }],
};

/** What's left when this many blue sweets and this many others have been eaten. */
export const jarAfter = (blue: number, other: number) => ({ blue: 3 - blue, all: 6 - blue - other });
const jar = (blue: number, other: number) => bag.map((text, i): Cell => ({ id: `s${i}`, text, dot: text, mark: (text === "blue" ? i < blue : i - 3 < other) ? "gone" : text === "blue" ? "good" : "plain" }));
export const countAgain: ShortLesson = {
  id: "probability-without-replacement", subject, title: "Take one out, count again", promise: "keep the chances right as things run out", minutes: 2, picture: "sweet-jar",
  sections: [
    { id: "eat", title: "You ate a blue one", blocks: [
      { kind: "check", id: "blue", ask: "A jar has six sweets: three blue, two red and one yellow. You take one without looking. It’s blue, and you eat it. What’s the chance the next one’s blue?", choices: [
        { text: "2 in 5", right: true, why: "Two blues are left, and five sweets. You have to count both again." },
        { text: "3 in 6", why: "That was true before you ate one." },
        { text: "2 in 6", why: "You’ve taken off the blue one. There’s one fewer sweet in the jar, too." },
      ] },
    ] },
    { id: "play", title: "Keep eating", blocks: [
      { kind: "model", id: "jar", feed: { title: "Eat a sweet, change the odds", lead: "Three blue, two red, one yellow." }, title: "What’s left?", text: "Eat some and watch the chance of blue on the next one.", knobs: [{ id: "blue", label: "Blue ones eaten", min: 0, max: 3, step: 1, start: 1 }, { id: "other", label: "Others eaten", min: 0, max: 3, step: 1, start: 0 }],
        figure: ({ blue, other }) => ({ kind: "cells", label: "The sweets, with the eaten ones crossed out", frames: [{ cells: jar(blue, other) }] }),
        says: ({ blue, other }) => { const left = jarAfter(blue, other); return left.all ? `The next one’s blue: ${chanceWords(left.blue, left.all)}. ${plural(left.all, "sweet")} left.` : "The jar’s empty, and you’ve a stomach ache."; },
        goal: { text: "Make it certain the next one’s blue.", met: ({ blue, other }) => other === 3 && blue < 3, done: "Only blues left. When you can’t get anything else, that’s a chance of 100%." } },
      { kind: "trap", think: "Eating any sweet makes blue less likely.", really: "It depends which one you ate.", why: "Eat a blue and it drops from 3 in 6 to 2 in 5. Eat the yellow and it goes up, to 3 in 5." },
    ] },
    { id: "try", title: "Try it with socks", blocks: [
      { kind: "check", id: "socks", ask: "A drawer has two black socks and two white ones. You pull out a black sock in the dark and hold on to it. What’s the chance the next one matches?", choices: [
        { text: "1 in 3", right: true, why: "Three socks are left and one of them’s black. Put the light on." },
        { text: "1 in 2", why: "There were two black in four. One of them’s in your hand." },
        { text: "2 in 3", why: "That’s the chance it doesn’t match." },
      ] },
    ] },
  ],
  keeps: [{ id: "recount", idea: "If something’s gone and stays gone, count what’s left before you work out the chance.", ask: "Ten raffle tickets, and you hold one. Somebody else’s ticket is drawn first and thrown away. What’s your chance in the second draw?", choices: [{ text: "1 in 9", right: true, why: "You’ve still got one, and there are only nine left." }, { text: "1 in 10", why: "There aren’t ten any more." }, { text: "0, you’ve lost", why: "Your ticket’s still in there." }] }],
};

const starts = [1, 5, 11, 2, 28, 15, 8, 9];
/** Half the counters are blue, and each goes back. The same try always comes out the same way, so a page can talk about it. The first one gets four in ten. */
export function blueRun(attempt: number, goes: number): number[] {
  let seed = starts[attempt - 1] * 7919 + 13, blue = 0;
  return Array.from({ length: goes }, () => { seed = (seed * 1103515245 + 12345) % 2147483648; if (seed / 2147483648 < 0.5) blue += 1; return blue; });
}
const share = (blue: number, goes: number) => Math.round((blue / goes) * 100);
export const tenGoes: ShortLesson = {
  id: "probability-sample-variation", subject, title: "Ten goes, four blues", promise: "tell a wonky bag from ordinary luck", minutes: 2, picture: "ten-beads",
  sections: [
    { id: "four", title: "Shouldn’t it be five?", blocks: [
      { kind: "check", id: "wonky", ask: "Half the counters in a bag are blue. You take one, write it down and put it back, ten times. You get four blues, not five. Is something wrong with the bag?", choices: [
        { text: "No, that’s ordinary luck", right: true, why: "Exactly five happens only about one time in four. Four or six is nothing to write home about." },
        { text: "Yes, half should be blue", why: "Half of the bag is. Ten goes is a small taste of it, and small tastes wobble." },
        { text: "Yes, it’s now a 40% bag", why: "The bag hasn’t changed. 40% is what happened to you. 50% is what’s in there." },
      ] },
    ] },
    { id: "more", title: "Have more goes", blocks: [
      { kind: "model", id: "goes", feed: { title: "Ten goes against five hundred", lead: "Half the bag’s blue. Watch how close you get." }, title: "Watch it settle", text: "The wobbly line is your share of blue so far. The straight one is what’s in the bag.", knobs: [{ id: "goes", label: "Goes", min: 10, max: 500, step: 10, start: 10 }, { id: "attempt", label: "Start again", min: 1, max: 8, step: 1, start: 1, show: (v) => `try ${v}` }],
        figure: ({ goes, attempt }) => { const run = blueRun(attempt, goes), step = Math.max(1, Math.floor(goes / 100)); const points = run.flatMap((blue, i): [number, number][] => (i % step === 0 || i === goes - 1 ? [[i + 1, (blue / (i + 1)) * 100]] : [])); return { kind: "chart", label: "Share of blue as the goes add up", x: { label: "Goes", max: goes }, y: { label: "% blue", max: 100 }, lines: [{ id: "bag", label: "In the bag", points: [[1, 50], [goes, 50]] }, { id: "you", label: "What you’ve drawn", points }], frames: [{ show: ["bag", "you"], at: goes }] }; },
        says: ({ goes, attempt }) => { const blue = blueRun(attempt, goes)[goes - 1]; return `${blue} blue in ${goes} goes. That’s ${share(blue, goes)}%.`; },
        goal: { text: "Find a try where ten goes come out at least 70% blue, from a bag that’s only half blue.", met: ({ goes, attempt }) => goes === 10 && blueRun(attempt, 10)[9] >= 7, done: "There’s nothing wrong with that bag. Now drag the goes up on the same try and watch it come back towards half." } },
    ] },
    { id: "try", title: "Which would you trust?", blocks: [
      { kind: "check", id: "cafes", ask: "Two new cafés. One has 5 reviews and all of them are glowing. The other has 400, and 92% are. Which do you know more about?", choices: [
        { text: "The one with 400", right: true, why: "Five happy people could be luck, or cousins. Four hundred is hard to fluke." },
        { text: "The one with 5, it’s 100%", why: "The number’s higher, but it’s built on five goes." },
        { text: "The same about both", why: "The more goes you’ve seen, the less luck is doing the talking." },
      ] },
      { kind: "aside", tone: "wild", title: "Usually isn’t always", text: "More goes usually gets you closer. It isn’t a promise about any one run." },
    ] },
  ],
  keeps: [{ id: "wobble", idea: "A few goes can land a long way from the truth. More goes usually land closer.", ask: "A friend flips a coin four times and gets three heads. “It’s a trick coin!” What do you say?", choices: [{ text: "“Flip it a hundred more times.”", right: true, why: "Four flips can’t tell a trick coin from a fair one. A hundred might." }, { text: "“You’re right, it should be two.”", why: "A fair coin gives three or more heads in four about a third of the time." }, { text: "“Then the next one’s tails.”", why: "Coins don’t even things up. They just drown it out." }] }],
};
