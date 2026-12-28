import type { Figure, KitLesson } from "../types";
import { check, depth, drive, explain, guess, keep, lesson, no, ok, part, say, sort, trap, walk } from "../algorithms/write";
import { line, named } from "../algorithms/run";

const rule = "“For each one, look through all the others.” Whenever your slow way has that in it, a hash map can usually do the looking.";

/* The longest run of numbers that follow on, counting only from where a run starts. */
const jumbled = [9, 4, 7, 3, 8, 5];
export function runsFrom(values: readonly number[]) {
  const have = new Set(values);
  return values.map((value) => {
    const starts = !have.has(value - 1), run: number[] = [];
    if (starts) for (let next = value; have.has(next); next += 1) run.push(next);
    return { value, starts, run };
  });
}
const counted = runsFrom(jumbled), begins = counted.filter((one) => one.starts).map((one) => one.value);
const runLine = (now: number, run: readonly number[], best: number) => ({ ...line(jumbled, (i) => (i === now ? "now" : run.includes(jumbled[i]) ? "good" : i < now ? "gone" : "plain")), count: { label: "Best", value: best } });
const runFigure: Figure = { kind: "cells", label: "Looking for the longest run", frames: [
  runLine(0, [], 0), runLine(1, [], 0), runLine(2, [], 0), runLine(3, [7, 8, 9], 3), { ...line(jumbled, (i) => ([3, 4, 5].includes(jumbled[i]) ? "good" : "gone")), count: { label: "Best", value: 3 } },
] };

/* Pairs in one pass: what's in the map when each one arrives. */
const prices = [8, 3, 11, 6], voucher = 14;
export function partnerSteps(values: readonly number[], wanted: number) {
  const seen = new Map<number, number>(), steps: { at: number; need: number; found?: number; seen: [number, number][] }[] = [];
  for (const [at, value] of values.entries()) {
    const need = wanted - value, found = seen.get(need);
    steps.push({ at, need, found, seen: [...seen] });
    if (found !== undefined) break;
    seen.set(value, at);
  }
  return steps;
}
const partners = partnerSteps(prices, voucher);
const partnerFigure: Figure = { kind: "rows", label: "Finding the partner", frames: partners.map((step) => ({ rows: [
  named("Prices", prices, (i) => (i === step.at ? "now" : i === step.found ? "good" : i < step.at ? "gone" : "plain"), { under: (i) => String(i) }),
  named("Seen", step.seen.length ? step.seen.map(([value]) => value) : ["nothing"], (i) => (step.seen[i]?.[0] === step.need ? "good" : "plain"), { under: (i) => (step.seen[i] ? `at ${step.seen[i][1]}` : "") }),
], count: { label: "Looking for", value: step.need } })) };

export const hashLesson: KitLesson = lesson("seen-it-before", "Seen it before", "spot when a hash map’s the answer, choose what goes in it, and write it", 10, "coat-rail", [
  part("spot", "How you’d know", say(`Here’s the slow way to hear in your own head: ${rule}`, "What you’re really asking is a **yes or no** about something you can name: is it here, where was it, how many were there? A [[hash-map]] answers that in one step on average."),
    sort("tell", "Would a hash map help?", ["Yes, look it up", "No, it’s about order"], ["Has this name signed in already today?", 0, "A name, and a yes or no."], ["Which letters come up more than once?", 0, "A count for each letter."], ["What’s the smallest number that’s bigger than 50?", 1, "A hash map can’t do “the next one up”. It’s got no order. Keep them sorted, or look at all of them."], ["Where did I last see this word?", 0, "The word’s the name. The place goes with it."], ["Which bookings are between 2 and 4 o’clock?", 1, "Between needs order. You can’t name every time there might be."], ["Which orders have no matching payment?", 0, "Put the payments in a set, and ask about each order."])),
  part("what", "What goes in?", say("Once you’ve picked a hash map, there’s one decision that matters: **what’s the key, and what’s kept with it?** Say it as a sentence. “From each price to where I saw it.” If you can say that, the code nearly writes itself."),
    { kind: "worked", id: "choose", title: "Pick what to keep", problem: "Three questions about the same list of words.", steps: [
      { say: "**Has any word come up twice?** You only need to know if it’s there, so there’s nothing to keep with it. That’s a set." },
      { say: "**Which word comes up most?**", yours: { ask: "From what, to what?", choices: [ok("From each word to how many times it’s come up", "Add one each time, then look for the biggest."), no("From each count to a word", "The count keeps changing, so you’d be moving words about the whole time."), no("From each word to where it was", "That tells you where. They asked how many.")] } },
      { say: "**Which words are made of the same letters?**", yours: { ask: "Which key puts “stop” and “pots” together?", choices: [ok("The word’s letters in order: “opst”", "Both give the same key, so they land in the same place. Keep a list of words with it."), no("The word itself", "“stop” and “pots” would be two different keys."), no("How long the word is", "“stop” and “pots” match, but so do “stop” and “milk”.")] } }] },
    check("label", "You’re grouping things that are the same in some way. What makes a good key?", ok("It comes out the same for things that belong together, and different for things that don’t", "That’s the whole test. Try it on two that should match and two that shouldn’t."), no("It’s short", "Nice to have. It’s no use if two groups share it."), no("It’s different for every item", "Then nothing would ever be grouped."))),
  part("pass", "Ask first, then remember", say("Find two prices that make 14, and say where they were. You could put them all in a map and then look. But if you **ask before you add**, one pass does it, and nothing can ever be its own partner."),
    walk("pair", "Two that make 14", partnerFigure, [["8 arrives", "It needs a 6. Nothing’s been seen yet, so remember that 8 was at place 0."], ["3 arrives", "It needs an 11. There’s only an 8. Remember the 3."], ["11 arrives", "It needs a 3, and there’s one at place 1. Done: places 1 and 2. The 6 at the end never gets looked at."]], { title: "Find two prices that make 14, in one pass", lead: "For each price, work out the partner it needs and ask if you’ve seen it." }),
    check("order", "The list’s [7, 2] and you want 14. What happens if you add each number **before** you ask?", ok("7 finds itself, and you give a wrong answer", "7 needs a 7, and you’ve just put one in. Ask first and that can’t happen."), no("Nothing changes", "Try it. 14 take away 7 is 7, and it’s in there."), no("It gets slower", "It’s the same speed. It’s just wrong.")),
    { kind: "program", id: "pair-code", title: "In code", text: "The question on the page asks for the two places. Find the line that asks, and the line that remembers. Which comes first?", problem: "pair-indices" }),
  part("once", "A loop inside a loop that isn’t slow", say("Here’s one people get wrong. The numbers are jumbled up. What’s the longest run that follows on, like 3, 4, 5? You could sort them, but they want O(n).", "Put them all in a set. Then from any number you can ask for the next one, and the next. The trick is **where to start counting**."),
    guess("starts", `The list’s ${jumbled.join(", ")}. How many of those are the **start** of a run?`, begins.length, "starts", `Only ${begins.join(" and ")}. Every other number has the one below it in the list, so it’s in the middle of somebody else’s run.`, { min: 1, max: 6, start: 6, near: 0 }),
    drive("runs", "Only count from a start", "It’s a start if the number one below it **isn’t** in the set.", runFigure, [
      ["9. Is it a start?", ok("No, 8 is in the set", "Something counting up from below will get here. Leave it."), no("Yes, it’s the biggest", "The biggest is where a run ends. Is 8 in there?")],
      ["4. Is it a start?", ok("No, 3 is in the set", "Leave it."), no("Yes, 5 is in the set", "Look down, not up. Is there a 3?")],
      ["7. Is it a start?", no("No, 8 is in the set", "8’s above it. What about 6?"), ok("Yes, there’s no 6", "So count: 7, 8, 9, and there’s no 10. That’s three.")],
      ["3. Is it a start?", ok("Yes, there’s no 2", "Count: 3, 4, 5, and there’s no 6. Three again, so three’s the answer."), no("No, 4 is in the set", "Look at the one below.")],
    ], "8 and 5 aren’t starts, so they’re skipped too. Each number got counted in one run only."),
    depth("why-n", "Why isn’t that O(n²)?", "Because you only count up from a start, and each number is in just one run.", "Across the whole list, the inner loop takes one step for each number, and no number’s counted twice. So it’s n for the outer loop and n for all the inner ones together: 2n, which is O(n).", "Take the “is it a start?” line away and it **is** O(n²). With 1 to n in order you’d count n, then n − 1, then n − 2. One `if` is the difference, so it’s worth pointing at when you explain it. There’s a second trap: go through the **set**, and not the list. Otherwise a list full of 1s counts the same run again for every 1."),
    { kind: "program", id: "run-code", title: "In code", text: "There are two questions to the set here. One decides whether to start, and one keeps it going.", problem: "consecutive-span" }),
  part("say", "What it costs, and how to say it", depth("cost", "“What’s the complexity?”", "“O(n) time and O(n) space.”", "“Every item gets one lookup and one add, and both are O(1) on average, so it’s O(n) time. In the worst case nothing matches and the map holds everything, so it’s O(n) space.”", "“If the keys are long, hashing one means reading it, so for words it’s O(total letters). And if they only wanted the numbers, and not where they were, I could sort first and use two pointers: O(n log n) time, and no map.” The sort may need some room of its own. Offering the trade before they ask is a strong finish."),
    trap("A hash map’s always better than sorting.", "It’s quicker, and it costs you room and order.", "If they say memory’s tight, or they want the answer in order, sorting can be the right call. Say what you’re giving up either way."),
    explain("Explain how you’d find two prices that make a total, as if somebody had just asked you.", "“For each price I know exactly which partner I need: the total take away this one. So I keep a map from each price I’ve seen to where it was. I ask for the partner first, then add this one, so nothing pairs with itself. One pass, O(n) time, O(n) space.”")),
], [keep("hash-tell", "“For each one, look through all the others” is what a hash map’s for.", "Your slow way is: for each guest, look down the whole list for their partner. What would make it quick?", ok("A hash map from each name to that guest", "Each look becomes one step."), no("Sorting by age", "You’re looking for a name."), no("Starting from the other end", "It’s just as many looks.")),
  keep("ask-first", "Ask, then add. Then nothing’s its own partner.", "You’re looking for two places in a list whose numbers make 10, and a 5 arrives. What do you do first?", ok("Ask if there’s already a 5", "If there is, it’s in a different place."), no("Add it, then ask", "It’d find itself."), no("Skip it", "There might be another 5.")),
  keep("run-start", "To count runs, only start where the one below is missing.", "The set has 4, 5, 6 and 9. Which do you count up from?", ok("4 and 9", "There’s no 3 and no 8."), no("All four", "Then 5 and 6 get counted again and again."), no("6 and 9", "Those are where runs end."))]);
