import type { Figure, KitLesson } from "../types";
import { check, depth, drive, explain, keep, lesson, no, ok, part, say, sort, trap, walk } from "../algorithms/write";
import { js, line, total } from "../algorithms/run";

const packs = [2, 3, 1, 2, 4, 3], need = 7;
/** Every time the stretch changes: a number comes in, or one's dropped because it's still enough. */
export function squeezeSteps(values: readonly number[], target: number) {
  const steps: { left: number; right: number; sum: number; best: number; did: "in" | "out" }[] = [];
  let left = 0, best = Infinity;
  for (let right = 0; right < values.length; right += 1) {
    steps.push({ left, right, sum: total(values.slice(left, right + 1)), best, did: "in" });
    while (total(values.slice(left, right + 1)) >= target) { best = Math.min(best, right - left + 1); left += 1; steps.push({ left, right, sum: total(values.slice(left, right + 1)), best, did: "out" }); }
  }
  return steps;
}
const squeeze = squeezeSteps(packs, need);
const stretch = ({ left, right, sum }: { left: number; right: number; sum: number }) => ({ ...line(packs, (i) => (i < left ? "gone" : i > right ? "plain" : sum >= need ? "good" : "now")), ...(left <= right && { span: { from: left, to: right } }), count: { label: "Total", value: sum } });
const from = squeeze.findIndex((step) => step.sum >= need);
const squeezeFigure: Figure = { kind: "cells", label: "The shortest that makes 7", frames: squeeze.slice(from, from + 6).map(stretch) };

const days = [3, 6, 2, 8, 5, 1], wide = 3;
const slideFigure: Figure = { kind: "cells", label: "Three days at a time", frames: days.slice(0, days.length - wide + 1).map((_, i) => ({ ...line(days, (at) => (at === i - 1 ? "bad" : at === i + wide - 1 && i > 0 ? "good" : at >= i && at < i + wide ? "now" : "plain")), span: { from: i, to: i + wide - 1 }, count: { label: "Total", value: total(days.slice(i, i + wide)) } })) };

const shape = `let left = 0;
for (let right = 0; right < list.length; right++) {
  // take list[right] in
  while (/* the rule's broken */) {
    // let list[left] go
    left++;
  }
  // it's allowed: is it the longest?
}`;
const shapeTwo = `let left = 0;
for (let right = 0; right < list.length; right++) {
  // take list[right] in
  while (/* it's enough */) {
    // is it the shortest?
    // let list[left] go
    left++;
  }
}`;

export const windowLesson: KitLesson = lesson("stretch-and-squeeze", "Stretch and squeeze", "tell longest from shortest, write either from one shape, and know when it can’t work", 11, "bus-window", [
  part("spot", "How you’d know", say("Listen for **in a row**: a stretch, a run, a piece, a substring, a subarray. If the things you pick have to be next to each other, think of a [[sliding-window]].", "Then ask one more thing: **if I make it longer, do I know which way things go?** If longer always means more, you’re fine."),
    sort("tell", "Would a sliding window do it?", ["Yes", "No"], ["The longest run of days without rain", 0, "In a row, with a rule."], ["Three friends whose ages make 60", 1, "They don’t have to be next to each other."], ["The shortest stretch of road with 5 shops on it", 0, "In a row, and longer always means at least as many shops."], ["The stretch of profits and losses that adds up to exactly 0", 1, "Losses mean longer could be more or less, so you can’t tell which end to move. Use running totals."], ["The busiest 30 minutes of the day", 0, "In a row, and a fixed length."], ["The longest piece of text with at most 2 different letters", 0, "In a row, and longer never means fewer letters."])),
  part("fixed", "The easy one: a fixed length", say("If they tell you how long it is, there’s nothing to decide. One comes in, one goes out."),
    walk("slide", "The best three days", slideFigure, [["Add up the first three", "3, 6 and 2 make 11. This is the only time you add them all."], ["Slide", "8 comes in and 3 goes out. 11 + 8 − 3 is 16."], ["Slide", "5 in, 6 out: 15."], ["Slide", "1 in, 2 out: 14. So 16 was the best."]], { title: "Find the best three days in a row", lead: "Neighbouring stretches share almost everything, so change the total instead of adding it up again." }),
    check("start", "Days can lose money. What should the best start as?", ok("The first stretch’s total", "It’s a real answer. If every one’s below 0, you’ll still be right."), no("0", "If they all lose money you’d say 0, and no stretch made 0."), no("The biggest single day", "It isn’t three days."))),
  part("two", "Longest and shortest are opposites", say("When the length’s up to you, there are two questions, and they look alike. **When you squeeze is the opposite.**", "For the **longest**, grow while you’re allowed, and squeeze when the rule’s **broken**. For the **shortest**, grow until you’ve got enough, and squeeze **while it’s still enough**."),
    drive("squeeze", "The shortest stretch that makes 7 or more", `The numbers are ${packs.join(", ")}. You’ve just taken the 2, and you’ve got 8.`, squeezeFigure, [
      ["You’ve got 2, 3, 1, 2, which makes 8. What do you do?", ok("Note that 4 is enough, then drop the first one", "It’s enough. So could you do it with fewer?"), no("Take another one", "You’ve already got enough. More won’t make it shorter."), no("Stop, 4’s the answer", "It’s **an** answer. There might be a shorter one.")],
      ["Dropping the 2 leaves 6. Now what?", ok("Take the next one", "It isn’t enough any more, so grow."), no("Drop another", "That only makes it less.")],
      ["You took the 4 and you’ve got 3, 1, 2, 4: that’s 10. What do you do?", ok("Drop the 3", "It’s enough again. Four numbers isn’t better than four, but squeeze and see."), no("Take the last one", "Not while it’s still enough.")],
      ["1, 2, 4 makes 7. That’s three numbers. What now?", ok("Note 3, and drop the 1", "It’s still enough, so it’s the best yet. Keep squeezing until it isn’t."), no("Stop, you’ve found 7 exactly", "Shortest is what they asked for. There could be a two.")],
      ["2, 4 makes 6. What now?", ok("Take the last 3", "And 2, 4, 3 is 9. Drop the 2, and 4, 3 is 7 with just two numbers."), no("Stop, it’s gone below 7", "There’s one more to take.")],
    ], "Two numbers, 4 and 3. The left end only ever moved forward."),
    { kind: "figure", id: "shapes", figure: { kind: "compare", label: "Same loop, opposite squeeze", sides: [{ title: "Longest", points: ["Grow by one", "Squeeze **while it’s broken**", "Then see if it’s the best", "“Longest with no repeats”"] }, { title: "Shortest", points: ["Grow by one", "**While it’s enough**, see if it’s the best", "Then squeeze", "“Shortest that adds up to 7”"] }], frames: [{ points: 4 }] }, caption: "Look at where “is it the best?” goes. For the longest it’s after the squeezing. For the shortest it’s inside." }),
  part("shape", "One shape to remember", say("Don’t learn ten answers. Learn this, and change four lines."),
    { kind: "figure", id: "longest", figure: js("The longest that’s allowed", shape, [3, 4, 5, 8]), caption: "The longest. The lit lines are the ones you fill in." },
    { kind: "figure", id: "shortest", figure: js("The shortest that’s enough", shapeTwo, [3, 4, 5, 6]), caption: "The shortest. It’s the same loop, and only the middle’s different. If it’s never enough, your best is still where it started, so ask what to hand back." },
    check("fill", "“The longest stretch you can make all one letter, with at most 2 changes.” When’s the rule broken?", ok("When its length take away its commonest letter’s count is more than 2", "Everything that isn’t the commonest is what you’d have to change."), no("When there are more than 2 different letters", "AABBB has two letters, and AAABBB does too, but one needs 2 changes and the other 3."), no("When the commonest letter comes up more than twice", "That’s good news, not bad.")),
    { kind: "program", id: "short-code", title: "In code", text: "Which of the two shapes is it? Find where it checks for the best.", problem: "shortest-enough" }),
  part("break", "When it can’t work", trap("Any question about a stretch is a sliding window.", "Only if growing it always pushes things the **same way**.", "Take [−5, 6] and look for the shortest that makes 6 or more. The 6 does it alone. But a window takes the −5, then the 6, and has 1. That isn’t enough, so it never squeezes, and it never finds the 6. With numbers below 0, start from running totals. If they want an exact total, a hash map finishes it. “At least” is harder: you also need a queue of totals kept in order."),
    check("negatives", "“Count the stretches that add up to exactly 5. Numbers can be negative.” What do you say?", ok("“Negatives mean I can’t tell when to shrink, so I’ll use prefix sums with a hash map”", "You’ve said what goes wrong and what fixes it. That’s exactly what they’re listening for."), no("“Sliding window, and I’ll shrink when it’s over 5”", "The next number might be −4. You’d have thrown away a good start."), no("“I’ll take the negatives out first”", "Then it’s a different question."))),
  part("say", "What it costs, and how to say it", depth("cost", "“There’s a loop inside a loop. Isn’t it O(n²)?”", "“No, it’s O(n). The left end only moves forward.”", "“Every item comes in once and goes out at most once. So across the whole run it’s at most 2n steps, however they’re shared out between the two loops.”", "“The space is whatever I keep about the window. A total is O(1). A count for each letter is O(1) as well if there are 26, or O(k) for k different ones.” They nearly always ask this one, so have it ready."),
    explain("Explain how you’d find the shortest stretch that adds up to at least a target.", "“All the numbers are above 0, so a longer stretch always adds up to more. I grow to the right until it’s enough. While it’s enough I note its length and drop from the left. When it isn’t, I grow again. Each number goes in once and out once, so it’s O(n), with O(1) space.”")),
], [keep("squeeze-when", "Longest: squeeze when it’s broken. Shortest: squeeze while it’s enough.", "You want the **shortest** stretch with 3 red cars in it, and you’ve just got your third. What now?", ok("Drop from the left for as long as you’ve still got 3", "It’s enough, so see how short it goes."), no("Keep growing", "That only makes it longer."), no("Start again from the next place", "You’d go back over everything. Just let the left end catch up.")),
  keep("same-way", "A window needs growing to push things one way.", "Why do negative numbers break a window that’s looking for a total?", ok("Growing could make the total go up or down", "So you can’t tell which end to move."), no("You can’t add them up", "You can. You just can’t tell what to do next."), no("They make it O(n²)", "It’s worse than slow. It’s wrong.")),
  keep("two-n", "In once and out once: that’s 2n steps, so O(n).", "Someone says your window’s O(n²) because it’s a loop in a loop. What do you say?", ok("The left end never goes back, so each item leaves at most once", "2n steps altogether."), no("They’re right", "Count how often the inside runs in total."), no("It’s O(log n)", "It has to look at every item."))]);
