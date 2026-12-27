import type { Figure, KitLesson } from "../types";
import { check, depth, drive, explain, guess, keep, lesson, no, ok, part, say, shown, sort, trap } from "../algorithms/write";
import { js, line } from "../algorithms/run";

const parcels = [3, 2, 2, 4, 1, 4], days = 3;
export const daysFor = (list: readonly number[], limit: number) => { let used = 1, load = 0; for (const one of list) { if (load + one > limit) { used += 1; load = 0; } load += one; } return used; };
export function boatSteps(list: readonly number[], within: number) {
  let low = Math.max(...list), high = list.reduce((all, one) => all + one, 0);
  const steps = [{ low, high, mid: -1, used: 0 }];
  while (low < high) { const mid = low + Math.floor((high - low) / 2), used = daysFor(list, mid); if (used <= within) high = mid; else low = mid + 1; steps.push({ low, high, mid, used }); }
  return steps;
}
const boat = boatSteps(parcels, days), least = Math.max(...parcels), sizes = Array.from({ length: parcels.reduce((all, one) => all + one, 0) - least + 1 }, (_, i) => least + i);
const boatFigure: Figure = { kind: "cells", label: "Boats from 4 to 16", frames: boat.map(({ low, high }) => ({ ...line(sizes, (i) => (sizes[i] < low ? "bad" : sizes[i] > high ? "gone" : low === high ? "good" : "plain")), span: { from: low - least, to: high - least }, count: { label: "Left to try", value: high - low + 1 } })) };
const shape = `let low = smallest, high = biggest;
while (low < high) {
  const mid = low + Math.floor((high - low) / 2);
  if (works(mid)) high = mid;
  else low = mid + 1;
}
return low;`;

export const searchLesson: KitLesson = lesson("guess-and-halve", "Guess and halve", "use halving when there’s no list in sight, by searching through the answers", 11, "first-broken", [
  part("spot", "How you’d know", say("If a list’s **in order** and you’re looking for something, everyone thinks of [[binary-search]]. That’s the easy one to spot.", "The one that catches people has no list in it. It asks for the **smallest that’s enough**, or the **most you can get away with**. You can’t work it out, but if somebody handed you a guess, you could check it."),
    sort("tell", "Could you halve your way there?", ["Yes", "No"], ["Where would 42 go in this sorted list?", 0, "In order, and you want one place."], ["The slowest you could drive and still be there by noon", 0, "If 60 gets you there, so does 61. Guess and check."], ["Which two of these add up to 9?", 1, "There’s no line between too small and big enough. It’s a pair."], ["The first version of the app that’s broken", 0, "Once it’s broken it stays broken, so there’s one line to find."], ["The biggest number in a jumbled list", 1, "Looking at the middle tells you nothing about the rest."], ["The most each person could get if you share out these bags", 0, "If everyone can have 5, everyone can have 4."])),
  part("line", "One line between no and yes", say("Parcels have to cross a river in the order they’re queued: 3, 2, 2, 4, 1, 4. There’s one trip a day, and three days. **What’s the smallest boat that’ll do?**", "Try a guess. Would a boat that holds 10 be enough? Load it until the next one won’t fit, then start a new day. That’s easy to check."),
    guess("ten", "A boat that holds 10. How many days does it take?", daysFor(parcels, 10), "days", "3, 2 and 2 go on day one, because 4 more would be 11. Then 4, 1 and 4 make 9. Two days, so it’s big enough.", { min: 1, max: 6, start: 5, near: 0 }),
    check("why-line", "10 is enough. What do you know about 11?", ok("It’s enough too", "A bigger boat can always carry what a smaller one could. So it goes no, no, no, yes, yes, yes, with one line in the middle."), no("Nothing. You’d have to check", "Could you do worse with a bigger boat?"), no("It’s too big", "It’s bigger than you need. It’s still enough."))),
  part("halve", "Now halve", say("The smallest it could be is **4**, because the heaviest parcel has to fit on. The biggest you’d ever want is **16**, which takes everything at once. Try the middle."),
    drive("boat", "The smallest boat that’s enough", "It’s somewhere from 4 to 16. The middle’s 10.", boatFigure, [
      ["10 takes two days. That’s enough. What do you keep?", ok("4 to 10", "10 works, so it might be the answer. Keep it. Anything bigger can go."), no("4 to 9", "10 worked. If 9 doesn’t, you’ve just thrown the answer away."), no("11 to 16", "Those all work, but you want the smallest.")],
      ["The middle of 4 to 10 is 7, and that takes three days. What do you keep?", ok("4 to 7", "It’s enough, so it stays."), no("8 to 10", "They’re all bigger than one that works.")],
      ["The middle of 4 to 7 is 5, and that takes four days. What do you keep?", ok("6 to 7", "5 is too small, so it can’t be the answer. It goes, and so does everything under it."), no("5 to 7", "5 didn’t work. Keep it and you could go round for ever."), no("4 to 5", "Smaller ones would take even longer.")],
      ["The middle of 6 to 7 is 6, and that takes three days. What do you keep?", ok("Just 6", "It works, and there’s nothing smaller left that could."), no("Just 7", "6 works, and it’s smaller.")],
    ], "6, after four checks. There were 13 to choose from."),
    check("bounds", "Why start at the heaviest parcel, and not at 1?", ok("A boat that can’t lift the heaviest will never manage it", "Start lower and your check has to cope with a parcel that never fits."), no("It’s quicker", "Only by a step or two. The real reason’s that lower makes no sense."), no("So that the middle comes out whole", "It’s rounded anyway."))),
  part("shape", "The shape to remember", say("Every one of these is the same six lines. What changes is `works`."),
    shown("shape", js("The first one that works", shape, [4, 5]), "A yes is kept, because it might be the answer. A no goes. When they meet, that’s the first yes."),
    { kind: "program", id: "boat-code", title: "In code", text: "Cover up the check and it’s the shape above. The check is just a walk along the queue.", problem: "smallest-boat" },
    sort("slips", "What goes wrong?", ["Never ends", "Wrong answer", "Nothing"], ["A no sets `low = mid`", 0, "With two left, the middle is the low one, so nothing changes."], ["A yes sets `high = mid - 1`", 1, "If that yes was the smallest, you’ve lost it."], ["`mid = low + (high - low) / 2` instead of `(low + high) / 2`", 2, "They’re the same place. The first can’t overflow in Java, C++ or Go, so it’s worth saying why you wrote it."], ["`high` starts too big", 2, "You do one more step for each doubling. It’s still right."])),
  part("most", "When they want the most", trap("It’s the same for “the most you can get away with”.", "It’s nearly the same, and it’s where people get stuck in a loop.", "Now it goes yes, yes, no, no, and you want the **last yes**. A yes sets `low = mid`. With two left, the middle has to round **up**, or it never moves. The easy way out: find the first **no**, then take one off."),
    check("last", "Everyone can have 1, 2 or 3 sweets, and 4’s too many. You find the first number that’s too many. What’s the answer?", ok("One less than that: 3", "The last yes is just before the first no."), no("4", "That’s the first that fails."), no("You have to search again", "You’ve already found the line."))),
  part("say", "How to say it", depth("cost", "“What’s the complexity?”", "“O(n log w), where n is how many parcels and w is their total weight.”", "“Each check walks the whole queue, so it’s O(n). I halve the range of possible answers each time, so there are about log w checks. That’s O(n log w), and O(1) space.”", "“I can search because it’s **monotonic**: if one size works, every bigger one does. I’d say that out loud before I wrote anything, because without it halving isn’t safe.”"),
    explain("Explain how you’d find the slowest speed that still gets you there on time.", "“If a speed’s fast enough, every faster one is too. So there’s one line between too slow and fast enough. I can check a speed by adding up how long the trip takes. Then I halve: if the middle speed works I keep it and look slower, and if it doesn’t I go faster. When they meet, that’s the slowest that works.”")),
], [keep("answers", "Smallest that’s enough: halve the answers, not the list.", "You want the fewest lorries that move everything by Friday. What would let you halve?", ok("If some number’s enough, any more is enough too", "One line between no and yes. That’s all halving needs."), no("The lorries being in order of size", "It’s the number of them you’re searching."), no("Knowing how long one lorry takes", "You need that for the check. It isn’t what makes halving safe.")),
  keep("yes-stays", "A yes stays, because it might be the answer. A no goes.", "You’re after the first yes, and the middle one’s a yes. What next?", ok("`high = mid`", "Keep it, and look for a smaller one."), no("`high = mid - 1`", "You might have just thrown it away."), no("`low = mid + 1`", "That’s for a no."))]);
