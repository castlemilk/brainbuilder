import { plainLabels, plainWorkshops } from "./dp-plain";
import type { DPBoard, DPLesson } from "./dp-types";

/** The things to try, in everyday words. The answers, and what counts as right, stay with the reviewed challenge of the same id. */
export interface PlainChallenge {
  title: string;
  ask: string;
  facts: readonly string[];
  /** For a choice: what it says, then why. Keyed by the option's id. */
  options?: Record<string, readonly [string, string]>;
  /** For numbers to work out: what each one is. */
  fields?: Record<string, string>;
  table?: string;
  yes: string;
  no?: string;
  hints: readonly string[];
  how: readonly string[];
}

export const plainChallenges: Record<string, PlainChallenge> = {
  "dp-state-guided": {
    title: "What goes in the first box?", ask: "You’re finding the cheapest way along a toll road. Each box says the least you can have paid by that gate. What’s in the box for the first gate, where you start?",
    facts: ["You pay only when you drive on from a gate."],
    options: { 0: ["0, because you haven’t paid anything", "The boxes hold money, and standing still is free."], 1: ["1, because there’s one way to be there", "That’s how many ways there are. These boxes hold money."], 2: ["∞, because you haven’t moved", "∞ would mean you can’t get there. You’re already there."] },
    yes: "You start at the first gate having paid nothing, so it’s 0.",
    hints: ["What do the boxes hold here: money, or a number of ways?", "Have you paid anything before you’ve moved?"],
    how: ["On the stairs, the first box held 1, for one way to be at the bottom. Here the boxes hold money.", "You’ve paid nothing, so it’s 0."],
  },
  "dp-state-apply": {
    title: "Longer legs", ask: "Now you can take 1 stair or 3 at a time. How many ways are there to stairs 3 and 4?",
    facts: ["There’s 1 way each to stairs 0, 1 and 2.", "One then three is a different way from three then one."],
    fields: { w3: "Ways to stair 3", w4: "Ways to stair 4" }, table: "Ways to reach each stair, taking 1 or 3 at a time",
    yes: "Stair 4 is 2 plus 1, so 3: four singles, one then three, or three then one.", no: "Ask which stairs you could have come from: one below, or three below.",
    hints: ["What was the last move? It was a 1 or a 3.", "A move of 3 started three stairs lower."],
    how: ["You land on stair 3 from stair 2 or from the bottom: 1 plus 1 is 2.", "You land on stair 4 from stair 3 or from stair 1: 2 plus 1 is 3."],
  },
  "dp-state-transfer": {
    title: "Mind the broken stair", ask: "Back to 1 or 2 at a time, but stair 2 is broken. How many ways are there to stairs 2 and 4?",
    facts: ["You can step over the broken stair, but you can’t stand on it.", "There’s 1 way each to stairs 0 and 1."],
    fields: { blocked: "Ways to stair 2", target: "Ways to stair 4" }, table: "Ways to reach each stair, 1 or 2 at a time, with stair 2 broken",
    yes: "The only way is one, over the gap, then one. The rule didn’t change, only what one box holds.", no: "Put 0 in the broken stair first, then carry on adding as before.",
    hints: ["If nobody can stand there, how many ways are there to be there?", "Stepping over a stair isn’t the same as standing on it."],
    how: ["Nobody can stand on stair 2, so it’s 0.", "Stair 3 is 0 plus 1, so 1. Stair 4 is 1 plus 0, so 1."],
  },
  "dp-overlap-guided": {
    title: "Is it the same question?", ask: "Working out number 7, two different branches both ask for number 5. What makes it the same question?",
    facts: ["The first two numbers are 0 and 1.", "The only thing you tell the function is which number you want."],
    options: { 0: ["They both ask for number 5, and nothing else changes the answer", "What you ask for settles the answer. If that’s the same, the answer is too."], 1: ["They’re the same distance down the tree", "Two calls side by side can ask for different numbers."], 2: ["They both give something smaller than number 7", "Lots of different questions have small answers."] },
    yes: "Same question, same answer. Work it out once and let both use it.",
    hints: ["Look at what’s being asked for, not where it is in the tree.", "Does either one know something the other doesn’t?"],
    how: ["The answer depends only on which number you ask for.", "Both ask for number 5, so one saved answer does for both."],
  },
  "dp-overlap-apply": {
    title: "How many boxes?", ask: "You keep every answer from number 0 to number 8. How many boxes is that, and what’s in the last one?",
    facts: ["The first two numbers are 0 and 1.", "Asking twice doesn’t make a new box."],
    fields: { keys: "How many boxes", value: "Number 8" },
    yes: "Nine boxes, however many times they’re asked for.", no: "Count number 0 as well, and keep adding the last two.",
    hints: ["Number 0 gets a box too.", "Each number is the two before it, added."],
    how: ["0 to 8 is nine boxes.", "They go 0, 1, 1, 2, 3, 5, 8, 13, 21."],
  },
  "dp-overlap-transfer": {
    title: "When is it worth it?", ask: "When does writing the answers down save you any work?",
    facts: ["Say each answer takes a while to work out."],
    options: { 0: ["When lots of branches keep asking the same thing", "Every repeat turns into a look instead of a job."], 1: ["When every call asks something different, once", "Then nobody ever looks at what you wrote down."], 2: ["When two different questions have nearly the same answer", "Nearly isn’t good enough. You need the answer to this question."] },
    yes: "It’s the repeats that cost you. No repeats, nothing to save.",
    hints: ["Who’s going to read what you’ve written down?", "Look for the same question, not the same sort of answer."],
    how: ["Writing down helps when somebody comes back for it.", "A function that calls itself isn’t enough. It has to ask the same thing again."],
  },
  "dp-memoization-guided": {
    title: "Is a 0 an answer?", ask: "You’ve written down that number 0 is 0. Somebody asks for number 0 again. How do you check whether you’ve got it?",
    facts: ["0 is a perfectly good answer.", "Many languages treat 0 as “no” if you ask whether it’s there."],
    options: { 0: ["Look whether there’s anything written in that box", "Whether it’s written down and what’s written are two different questions."], 1: ["Look whether what’s written is more than 0", "Then you’d throw the 0 away and work it out again every time."], 2: ["Write 1 in place of every 0", "That makes the check work and the answers wrong."] },
    yes: "Ask whether the box is filled: `memo.has(k)` in JavaScript, `k in memo` in Python.",
    hints: ["Is the box empty, or does it hold a 0?", "Would you want to work a 0 out twice?"],
    how: ["The box is filled, and what’s in it happens to be 0.", "So check for the box, not for a number bigger than 0."],
  },
  "dp-memoization-apply": {
    title: "Count the jobs", ask: "Numbers 0 and 1 are written in for you. You ask for number 9. How many boxes get worked out, and what’s the answer?",
    facts: ["Everything from number 2 to number 9 gets worked out once.", "Reading a box doesn’t count as working it out."],
    fields: { work: "Boxes worked out", value: "Number 9" },
    yes: "Eight jobs. There’ll be more asks than that, but the rest just read.", no: "Count from number 2 up to number 9, including both.",
    hints: ["Leave out the two you were given.", "Then carry on adding pairs: 13, 21 and one more."],
    how: ["Numbers 2 to 9 is eight boxes.", "Number 7 is 13, number 8 is 21, so number 9 is 34."],
  },
  "dp-memoization-transfer": {
    title: "What goes on the label?", ask: "You’re packing a bag, and a function finds the best you can do from some item onwards, with some space left. When you save its answer, what do you put on the label?",
    facts: ["Something might fit with 5 left, and not with 1.", "The things to pack don’t change while you’re packing."],
    options: { 0: ["Which item you’re at, and how much space is left", "Both of those change the answer, so both go on."], 1: ["Which item you’re at", "The same item with less space is a different question."], 2: ["The answer you got last time", "That’s what’s in the jar. The label says which jar."] },
    yes: "Leave the space off, and you’d hand back an answer for a bigger bag.",
    hints: ["What could change and give you a different answer?", "Try the same item with a big bag, then with a small one."],
    how: ["Change the item or the space, and the best you can do changes.", "So the label needs both."],
  },
  "dp-tabulation-guided": {
    title: "Which way along?", ask: "This time, each box needs the two boxes after it. The two past the end are filled in. Which way do you go?",
    facts: ["The answer you want is in the first box."],
    options: { 0: ["From the last box back to the first", "Each box’s two are filled by the time you reach it."], 1: ["From the first box to the last", "The very first one needs two boxes nobody has filled."], 2: ["Either way, since there’s an array", "Having a box isn’t the same as having something in it."] },
    yes: "Start where you’re sure and walk towards what you want. Here that’s backwards.",
    hints: ["Which boxes are filled before you begin?", "Every box you read must already have its answer."],
    how: ["What a box needs comes after it, so those go first.", "Fill from the far end back to the start."],
  },
  "dp-tabulation-apply": {
    title: "Two more stairs", ask: "Taking 1 or 3 at a time, carry the row on. How many ways to stairs 7 and 8?",
    facts: ["Each box is the one before it, plus the one three before it."],
    fields: { w7: "Ways to stair 7", w8: "Ways to stair 8" }, table: "Ways to reach each stair, taking 1 or 3 at a time",
    yes: "9 plus 4 is 13. Both boxes were ready when you got there.", no: "Look one back and three back from each empty box.",
    hints: ["Find the two boxes first, then add.", "Three back from stair 7 is stair 4."],
    how: ["Stair 7 is stair 6 plus stair 4: 6 plus 3 is 9.", "Stair 8 is stair 7 plus stair 5: 9 plus 4 is 13."],
  },
  "dp-tabulation-transfer": {
    title: "After you. No, after you.", ask: "Box A needs box B, and box B needs box A. Neither is given to you. What now?",
    facts: ["Nothing gets smaller as you go from one to the other."],
    options: { 0: ["Ask a different question, or find a method made for loops", "With nothing to start from, a table can’t get going."], 1: ["Fill in A first, taking B as 0", "B isn’t 0. It’s empty."], 2: ["Write answers down as you go, and it’ll sort itself out", "A waits for B, which waits for A. Nothing ever gets written."] },
    yes: "A table needs somewhere to start. Often there’s something you left out, such as how many moves are left, that makes each question smaller.",
    hints: ["Which of the two could you fill in right now?", "Would writing things down help if nothing’s ever finished?"],
    how: ["Neither box can go first.", "Change what a box means so that each needs only smaller ones, or use a method that expects loops."],
  },
  "dp-rolling-guided": {
    title: "Don’t drop one", ask: "You’re holding 5 and 8. How do you move on without losing a number you need?",
    facts: ["The next number is the two you’re holding, added.", "Then both of them move along by one."],
    options: { 0: ["Add them first, then move both along", "The sum is safe before anything gets written over."], 1: ["Turn the 5 into an 8, then add", "Now you’re adding 8 and 8, and the 5 has gone."], 2: ["Leave the 5 alone, and change only the 8", "Next time round, you’d be adding a number that’s too old."] },
    yes: "13 first, then you’re holding 8 and 13.",
    hints: ["What does the sum need, and is it still there?", "Try each one with 5 and 8 in your hands."],
    how: ["Add while you still have both: 5 plus 8 is 13.", "Then move along, and hold 8 and 13."],
  },
  "dp-rolling-apply": {
    title: "One more step", ask: "You’re holding number 8, which is 21, and number 9, which is 34. Take one step. What are you holding now?",
    facts: ["Both of them move along by one."],
    fields: { previous: "The first one", current: "The second one" }, table: "What you’re holding before the step",
    yes: "34 and 55, which are numbers 9 and 10.", no: "Add first. Then the second one becomes the first.",
    hints: ["The first one becomes what the second one was.", "The second one becomes the sum."],
    how: ["21 plus 34 is 55.", "Move along: hold 34 and 55."],
  },
  "dp-rolling-transfer": {
    title: "Three back", ask: "A new rule needs the last three boxes, not two. You only want the final answer. What do you have to keep?",
    facts: ["Nothing ever looks further back than three."],
    options: { 0: ["The last three", "Each is needed at least once more."], 1: ["The last two, as before", "Two was right for the last rule. This one looks further back."], 2: ["Just the last one, since you want one answer", "What you want at the end isn’t what you need on the way."] },
    yes: "Keep as many as the rule looks back, and no more.",
    hints: ["Which boxes will the next step read?", "Only let go of a box nobody will read again."],
    how: ["The next step reads three boxes, so keep three.", "It’s still a small, fixed number, however far you go."],
  },
  "dp-ending-here-guided": {
    title: "Carry on or start again?", ask: "The run so far adds up to minus 3. The next number is 4. The best you’ve seen anywhere is 9. What do your two answers become?",
    facts: ["The run has to finish on the 4.", "The best one may have finished long ago."],
    options: { 0: ["The run is 4, and the best is still 9", "Starting again beats carrying on, and neither beats 9."], 1: ["Both are 13", "The 9 came from a different run. You can’t stick a 4 on it."], 2: ["The run is 1, and the best is still 9", "You can carry on, but starting again at 4 is better."] },
    yes: "Two questions, two answers: what’s best that ends here, and what’s best at all.",
    hints: ["Work out both: carry on, and start again.", "Only then compare with the 9."],
    how: ["Carrying on makes 1. Starting again makes 4. So the run is 4.", "4 doesn’t beat 9, so the best stays."],
  },
  "dp-ending-here-apply": {
    title: "A bad week", ask: "Every day this week lost money: minus 6, minus 2, minus 7. What’s the best run that ends on the last day, and what’s the best run at all?",
    facts: ["A run has at least one day in it.", "Both answers start at the first number."],
    fields: { ending: "Best run ending on the last day", best: "Best run at all" }, table: "What each day made",
    yes: "The best of a bad week is one day at minus 2. Nobody gets to pick no days.", no: "On each day, compare that day alone with that day added to the run.",
    hints: ["Adding a loss to a loss makes it worse.", "You can’t answer 0, because that would mean no days."],
    how: ["On day two, minus 2 alone beats minus 8. The best is minus 2.", "On day three, minus 7 alone beats minus 9. The best is still minus 2."],
  },
  "dp-ending-here-transfer": {
    title: "Spot the slip", ask: "Somebody tidies the code and adds each new number to the best run so far, not the run that ends here. What’s wrong with that?",
    facts: ["The best run may have finished days ago.", "A run can’t have gaps in it."],
    options: { 0: ["It can join two runs with a gap between them", "The best run may not reach the day before."], 1: ["It doesn’t keep enough numbers to add up", "Two numbers are plenty, if they’re the right two."], 2: ["It only goes wrong with minus numbers", "The gap can be there whatever the next number is."] },
    yes: "Only a run that finished yesterday can carry on today.",
    hints: ["Where did the best run finish?", "Are all the days between then and now in it?"],
    how: ["The best run might have ended last Tuesday.", "Add today to it, and you’ve skipped the days between. So carry on from the run that ended yesterday, and keep the best on the side."],
  },
  "dp-min-coins-guided": {
    title: "A dead end", ask: "Your coins are 4s and 6s, and 3 can’t be made. You’re working out 7. What does trying a 4 as the last coin tell you?",
    facts: ["Take the 4 away and 3 is left."],
    options: { 0: ["Nothing. You can’t get to 7 that way", "The 3 before it can’t be paid, so there’s nothing to add a 4 to."], 1: ["That 7 takes 1 coin", "That would mean 3 was free. It isn’t, it’s impossible."], 2: ["That 7 takes fewer than 0 coins", "You can’t owe coins."] },
    yes: "A way in only counts if you can get to where it starts.",
    hints: ["Take the last coin away. What’s left to pay?", "Can that be paid?"],
    how: ["Paying 7 with a 4 last means paying 3 first.", "3 can’t be done, so this way gives you nothing."],
  },
  "dp-min-coins-apply": {
    title: "2s and 5s", ask: "You have as many 2s and 5s as you like. What are the fewest coins for 7, and for 9?",
    facts: ["It has to be exact.", "The order you put them down doesn’t matter."],
    fields: { m7: "Fewest coins for 7", m9: "Fewest coins for 9" },
    yes: "A 5 and a 2, then a 5 and two 2s.", no: "Try each coin as the last one, and see what’s left to pay.",
    hints: ["Start with the small amounts you can make.", "Could any fewer coins add up to it?"],
    how: ["7 is 5 and 2, and no single coin is a 7. So 2.", "9 is 5, 2 and 2. Two coins only ever make 4, 7 or 10. So 3."],
  },
  "dp-min-coins-transfer": {
    title: "When greedy loses", ask: "Your coins are 1s, 3s and 4s, and you owe 6. Which of these is true?",
    facts: ["Greedy means always taking the biggest coin that fits."],
    options: { 0: ["The table finds two 3s. Greedy takes a 4 and two 1s", "Two coins against three."], 1: ["Greedy is best, because it starts with the biggest coin", "A big coin can leave you an awkward bit to pay."], 2: ["It can’t be paid, because there’s no 6", "Coins can add up."] },
    yes: "Trying a 3 last leaves 3, which is one more coin. Greedy never looks.",
    hints: ["What’s left after a 4? What’s left after a 3?", "How many coins does each of those take?"],
    how: ["Greedy takes the 4, and then needs two 1s. That’s 3 coins.", "The table tries a 3 last and finds another 3. That’s 2."],
  },
  "dp-grid-guided": {
    title: "Road closed", ask: "A corner is closed. There are 3 routes to the corner above it and 2 to the one on its left. What goes in its box?",
    facts: ["The box says how many routes finish on this corner."],
    options: { 0: ["0, because nobody can stand there", "It doesn’t matter how many could have come."], 1: ["5, because you add above and left", "That’s for open corners."], 2: ["1, because there’s always one way to stay put", "Only the start gets a 1 for free."] },
    yes: "Closed means 0. The corners round it keep their own counts.",
    hints: ["Can a route finish here?", "Check whether it’s open before you add."],
    how: ["Every one of those routes would have to stand on a closed corner.", "So it’s 0."],
  },
  "dp-grid-apply": {
    title: "Closed near the start", ask: "Two streets, three corners each. The middle corner on the top street is closed. How many routes reach the top right, and how many reach the bottom right?",
    facts: ["You start at the top left.", "You go only right or down."],
    fields: { top: "Routes to the top right", finish: "Routes to the bottom right" }, table: "Where you can stand: 0 is open, 1 is closed",
    yes: "The top street is cut off, so there’s one way: down first, then along.", no: "Fill the top row first. What’s left of the closed corner, and what’s right of it?",
    hints: ["Along the top, you can only come from the left.", "Then do the bottom row afresh, from above and left."],
    how: ["The top row is 1, 0, 0. Nothing gets past the closed corner.", "The bottom row is 1, 1, 1. So one route."],
  },
  "dp-grid-transfer": {
    title: "Across the square", ask: "Four corners round a square, all open. You can go right, down, or straight across, right and down at once. How many routes to the far corner?",
    facts: ["There’s 1 route to each of the other three."],
    fields: { count: "Routes to the far corner" }, table: "Routes to each corner, with a short cut across",
    yes: "One more way in means one more box to add.", no: "Which corners could your last move have come from?",
    hints: ["Ask about the last move again.", "There are three of them now."],
    how: ["You could have come from above, from the left, or straight across from the start.", "1 plus 1 plus 1 is 3."],
  },
  "dp-knapsack-guided": {
    title: "If you take it", ask: "There’s one of this thing. It weighs 3 and is worth 8, and the bag holds 7. If you take it, what do you add to the 8?",
    facts: ["Each row lets you choose from one more thing.", "This thing is new in this row."],
    options: { 0: ["The row above, for a bag of 4", "Less space, and only the things that came before."], 1: ["This row, for a bag of 4", "This row may have packed it already. There’s only one."], 2: ["The row above, for a bag of 7", "It takes up 3. You don’t have 7 any more."] },
    yes: "Take away its weight, and take it off the list.",
    hints: ["How much space is left once it’s in?", "Which row knows nothing about this thing?"],
    how: ["It uses 3 of the 7, so 4 is left.", "The rest has to come from earlier things, which is the row above."],
  },
  "dp-knapsack-apply": {
    title: "Pack two bags", ask: "One thing weighs 2 and is worth 3. The other weighs 3 and is worth 6. What’s the best you can carry in a bag of 4, and in a bag of 5?",
    facts: ["The bag needn’t be full.", "There’s one of each."],
    fields: { v4: "Best in a bag of 4", v5: "Best in a bag of 5" },
    yes: "You’re after the most value, not the fullest bag.", no: "With two things there are only four bags to try: neither, one, the other, or both.",
    hints: ["Which of the four bags fit?", "Of those, which is worth most?"],
    how: ["Both weigh 5, which is too much for a bag of 4. The second alone is worth 6.", "In a bag of 5 they both go in: 3 plus 6 is 9."],
  },
  "dp-knapsack-transfer": {
    title: "Exactly full", ask: "New rule: the bag must be exactly full. What goes in the first row, when there’s nothing to choose from?",
    facts: ["Everything weighs something."],
    options: { 0: ["0 for a bag of 0, and can’t be done for the rest", "With nothing to pack, only a bag of 0 is full."], 1: ["All 0s, as before", "That says you can fill a bag of 5 with nothing."], 2: ["Can’t be done for all of them", "A bag of 0 is full already."] },
    yes: "Worth nothing and can’t be done are different answers. Keep them apart.",
    hints: ["Which bags are full with nothing in them?", "Is a bag of 5 one of them?"],
    how: ["Before, a half-empty bag was fine, so every box began at 0.", "Now only a bag of 0 is full to begin with. The rest have to be filled by something."],
  },
  "dp-loop-direction-guided": {
    title: "Why from the big end?", ask: "There’s one of each thing and one row of boxes. Why go from the biggest bag down?",
    facts: ["Taking a thing reads the box for a smaller bag."],
    options: { 0: ["The smaller bag hasn’t heard about this thing yet", "So what it says is from before, and the thing goes in once."], 1: ["It’s quicker", "It’s the same number of steps either way."], 2: ["A smaller bag means it’s already packed", "What a box knows depends on when you wrote it, not on its size."] },
    yes: "You read the smaller box before you write over it.",
    hints: ["Which box do you read, and which do you write?", "Has the one you read been changed yet?"],
    how: ["The box you read is always to the left of the one you’re writing.", "Go right to left, and it still holds the old answer."],
  },
  "dp-loop-direction-apply": {
    title: "Packed twice", ask: "There’s one thing: it weighs 3 and is worth 5. The bag holds 6. What’s the right answer, and what do you get if you go from the small end by mistake?",
    facts: ["The row starts as all 0s.", "Going the wrong way, you read boxes you’ve just changed."],
    fields: { correct: "The right answer", bug: "Going the wrong way" },
    yes: "10 is the same thing packed twice, and you only have one.", no: "Walk up from 3 to 6, and see what the box for 3 says by the time you reach 6.",
    hints: ["With one thing, how much could the bag be worth?", "Then fill in box 3, and use it for box 6."],
    how: ["You can take it or leave it, so the best is 5.", "From the small end, box 3 becomes 5. Then box 6 is 5 plus box 3, which makes 10."],
  },
  "dp-loop-direction-transfer": {
    title: "As many as you like", ask: "Now the shop never runs out, and you can take the same thing again and again. Which way do you go?",
    facts: ["Each box still says the best a bag that size can hold."],
    options: { 0: ["From the small end up", "The smaller bag may already have one in it, and now that’s fine."], 1: ["From the big end down", "That stops you taking a second one."], 2: ["Neither. You need the whole table", "One row is enough. It’s only which way you go that changes."] },
    yes: "The slip from the last one is just what you want here.",
    hints: ["May the space that’s left hold another of the same?", "Do you want the old answer or the new one?"],
    how: ["You want the smaller box to know about this thing, so you can take it again.", "So write the small ones first."],
  },
  "dp-word-boundaries-guided": {
    title: "A word in the wrong place", ask: "Letters 3 to 5 spell a word, but the first 2 letters can’t be cut into words. What does that tell you about the first 5?",
    facts: ["Every letter has to be in a word."],
    options: { 0: ["Nothing yet. Another way in may still work", "This one leaves two letters over, but it isn’t the only one to try."], 1: ["It’s a yes, because it ends in a word", "The first two letters are left over."], 2: ["It’s a no, for certain", "One way in failed. You haven’t tried the rest."] },
    yes: "One failed way in is not a no. It’s a no only when they all fail.",
    hints: ["Two things must be true. Which one isn’t?", "Have you tried every place the last word could start?"],
    how: ["A word at the end only helps if what comes before works too.", "Here it doesn’t. So try another starting place."],
  },
  "dp-word-boundaries-apply": {
    title: "Cut up “redo”", ask: "Your words are re, red and do. Can the first letter of “redo” be cut into words? Can all four?",
    facts: ["Write 1 for yes and 0 for no."],
    fields: { one: "The first letter (1 or 0)", four: "All four letters (1 or 0)" },
    yes: "Red leaves an “o” on its own. Re doesn’t.", no: "Every letter must be in a word, and each word must start where the last one finished.",
    hints: ["Is “r” a word?", "What’s left after “re”? What’s left after “red”?"],
    how: ["“r” isn’t a word, so 0.", "“re” works, and then “do” starts right after it. So 1."],
  },
  "dp-word-boundaries-transfer": {
    title: "Two words at most", ask: "Now you’re allowed no more than 2 words. What do you need to keep that you didn’t before?",
    facts: ["The same letters might be cut into 2 words, or into 4."],
    options: { 0: ["The fewest words for each start of the text", "Then you can see whether it’s 2 or under."], 1: ["Nothing. Yes and no will do", "A yes doesn’t say how many it took."], 2: ["Nothing. Just take the longest word each time", "The longest word can still leave you stuck."] },
    yes: "When the question asks how many, the boxes have to say how many.",
    hints: ["What does the new rule ask about?", "Can you find that out from a yes?"],
    how: ["A yes says it can be done, and not how many words it took.", "Keep the fewest words instead, and check it against 2."],
  },
  "dp-lcs-guided": {
    title: "They match. Now what?", ask: "Both words end in the same letter. How do you fill in the box?",
    facts: ["The box says how many letters the two starts share, in order.", "Matching the last letters uses one from each word."],
    options: { 0: ["1 plus the diagonal box", "That’s both words with their last letter taken off."], 1: ["1 plus the box above", "That still has the letter in one of the words, so it could be used twice."], 2: ["All the letters that are in either word", "They have to be in both, and in the same order."] },
    yes: "One letter from each word, so one step up and one step left.",
    hints: ["How many letters does a match use from each word?", "Take both off. Which box is that?"],
    how: ["Use the pair, and both words lose their last letter.", "That’s the diagonal box. Add 1 for the pair."],
  },
  "dp-lcs-apply": {
    title: "DOG and DIG", ask: "How many letters do DO and DI share? And DOG and DIG?",
    facts: ["In the same order, and gaps are fine."],
    fields: { middle: "DO and DI", final: "DOG and DIG" },
    yes: "D and G, with a different letter between them.", no: "Do DO and DI first, then see what a matching G adds.",
    hints: ["O and I don’t match, so drop one and look again.", "G and G do. Add 1 to the one before."],
    how: ["DO and DI share the D. So 1.", "Both words end in G. So 1 more, which makes 2."],
  },
  "dp-lcs-transfer": {
    title: "No gaps allowed", ask: "Now the shared letters must sit side by side in both words. Each box says how long a match ends exactly here. The two letters don’t match. What goes in?",
    facts: ["You keep the longest you’ve seen on the side."],
    options: { 0: ["0", "The match is broken, so nothing ends here."], 1: ["The bigger of above and left, as before", "That lets a match jump over a gap."], 2: ["The longest so far, less 1", "What you’ve already found stays found."] },
    yes: "Back to 0, and the longest is safe on the side.",
    hints: ["Can a match end on two different letters?", "What happens to the longest one you’ve seen?"],
    how: ["A match that ends here has to end with these two letters, and they’re different.", "So it’s 0. The longest so far is kept separately."],
  },
  "dp-edits-guided": {
    title: "Nothing to fix", ask: "Both words end in the same letter. What does that cost?",
    facts: ["You’re after the fewest changes."],
    options: { 0: ["Nothing. Copy the diagonal box", "The letters agree already."], 1: ["1 more than the diagonal box", "That’s a swap, and swapping a letter for itself is a waste."], 2: ["The biggest of the boxes round it", "You want the fewest changes, not the most."] },
    yes: "Keep the letter, and fix whatever comes before it.",
    hints: ["Does the last letter need to change?", "Which box has both last letters taken off?"],
    how: ["They match, so leave them.", "What’s left is two shorter words, which is the diagonal box."],
  },
  "dp-edits-apply": {
    title: "Squeeze one in", ask: "How many changes turn “a” into “ac”? And “ab” into “acb”?",
    facts: ["Adding, taking away and swapping each count as 1."],
    fields: { prefix: "“a” into “ac”", final: "“ab” into “acb”" },
    yes: "Slip a c in the middle, and that’s it.", no: "Once you’ve made “ac”, what’s left to do for the b?",
    hints: ["Which letter’s missing?", "The last letters are both b. What does that cost?"],
    how: ["Add a c: 1.", "The b’s match, so copy that 1 across."],
  },
  "dp-edits-transfer": {
    title: "Swaps cost more", ask: "Adding and taking away cost 1 each, but a swap now costs 3. What’s the least it can cost to turn “a” into “b”?",
    facts: ["A match is still free.", "You can use as many changes as you like."],
    fields: { cost: "The least it can cost" },
    yes: "Two cheap changes beat one dear one.", no: "Is there another way to do it, without a swap?",
    hints: ["Price the swap. Then price doing it in two goes.", "It’s the total that matters, not how many changes."],
    how: ["A swap is 3.", "Take away the a for 1 and add a b for 1. That’s 2."],
  },
  "dp-reconstruct-guided": {
    title: "Which way back?", ask: "You’re walking back and the letters don’t match. The box above says 3, and the one to the left says 2. Your box says 3. Where do you go?",
    facts: ["You write a letter down only when they match."],
    options: { 0: ["Up, and write nothing", "It still says 3, so you haven’t lost anything."], 1: ["Left, and write one of the letters down", "You’d lose one, and make up a match that isn’t there."], 2: ["Stay there, because they don’t match", "You step past a mismatch to find the next match."] },
    yes: "Follow the number that stays the same.",
    hints: ["Which box could yours have been copied from?", "Is there anything to write down?"],
    how: ["Your 3 came from the 3 above.", "So step up, and carry on looking for a match."],
  },
  "dp-reconstruct-apply": {
    title: "Back to front", ask: "Walking back through DOG and DIG, you wrote down G, then D. What do you hand over?",
    facts: ["You started at the end of both words."],
    options: { 0: ["DG", "Turned round, it’s in order in both words."], 1: ["GD", "That’s the order you found them in. Neither word has a G before a D."], 2: ["DIG", "There’s no I in DOG."] },
    yes: "You found them from the back, so read them from the back.",
    hints: ["Which letter comes first in DOG?", "You walked backwards. What does that do to the order?"],
    how: ["The first letter you wrote down is the last one in the answer.", "Turn G, D round and it’s DG."],
  },
  "dp-reconstruct-transfer": {
    title: "What can you throw away?", ask: "You want the letters themselves, by walking back like this. What do you have to keep?",
    facts: ["At each step you compare the box above with the one to the left."],
    options: { 0: ["The whole table, or a note of which way each box came from", "You can’t walk back over boxes you’ve thrown away."], 1: ["Just the final number", "It says how many, and not which."], 2: ["Nothing. Any letters will do, if there are enough of them", "They still have to be in both words."] },
    yes: "Wanting the letters costs more room than wanting how many.",
    hints: ["What do you look at on every step?", "Would it still be there?"],
    how: ["The walk reads boxes all over the table.", "So keep them, or keep a note in each of which way it came from. There are other methods that save room, but not this walk."],
  },
  "dp-complexity-guided": {
    title: "Boxes times work", ask: "There are n boxes. Each one tries up to n places to split. How does the work grow?",
    facts: ["Each box is filled once.", "Trying one place is quick."],
    options: { 0: ["Like n times n", "n boxes, with up to n things to try in each."], 1: ["Like n, since each box is filled once", "Once, but there’s a lot to do each time."], 2: ["It doubles with every extra one", "That’s what happens without a table. Nothing’s repeated here."] },
    yes: "O(n²). Count the boxes, then count the work in one.",
    hints: ["How many boxes?", "And how much is there to do in one of them?"],
    how: ["A table stops you filling a box twice. It doesn’t make filling one free.", "n boxes times n tries is n times n."],
  },
  "dp-complexity-apply": {
    title: "Count the boxes", ask: "Three things to pack, and a bag of 8. How many boxes in the whole table, and how many have to be worked out?",
    facts: ["There’s a first row for nothing at all, and it’s given to you.", "The sizes run from 0 to 8."],
    fields: { allocated: "Boxes in the table", evaluated: "Boxes worked out" },
    yes: "Room for 36, work for 27.", no: "Mind the extra ones: a row for nothing, and a column for a bag of 0.",
    hints: ["How many rows, with the extra one?", "0 to 8 is how many sizes?"],
    how: ["4 rows of 9 is 36.", "The first row is given, so 3 rows of 9, which is 27."],
  },
  "dp-complexity-transfer": {
    title: "A small number with a big job", ask: "Writing a bag’s size down takes only a few digits. Why can the table still be enormous?",
    facts: ["With b digits of 0 and 1, you can write a number nearly as big as 2 to the power b.", "The table has a box for every size up to that."],
    options: { 0: ["Each extra digit can double the number of boxes", "The number grows far faster than the space it takes to write."], 1: ["It can’t. Short numbers are quick", "Short to write isn’t the same as small."], 2: ["It can’t. One number counts as one thing", "One number, but a box for every size below it."] },
    yes: "It’s called pseudo-polynomial: fine while the number’s small, however it’s written.",
    hints: ["How big a number can you write with 20 digits of 0 and 1?", "How many boxes is that?"],
    how: ["With 20 digits you can write about a million, and then there are a million boxes.", "One more digit, and it’s two million."],
  },
  "dp-capstone-guided": {
    title: "What a yes leaves out", ask: "You want the fewest words, and somebody fills the boxes with yes and no instead. What’s gone missing?",
    facts: ["The same letters might be 1 word, or 3."],
    options: { 0: ["How many words it took", "A yes looks the same for 1 word or 10."], 1: ["Whether there are any letters", "You still have the text."], 2: ["Where each word could end", "The boxes still mark the places. It’s what’s in them that’s too thin."] },
    yes: "The box has to hold whatever you’re trying to make small.",
    hints: ["Can you tell a good yes from a bad one?", "What is it you’re comparing?"],
    how: ["Yes only says it can be done.", "To find the fewest, each box must say how many."],
  },
  "dp-capstone-apply": {
    title: "Cut up “replayre”", ask: "Your words are re, play, replay and playre. What are the fewest words for the first 6 letters, and for all 8?",
    facts: ["You can use a word more than once."],
    fields: { six: "The first 6 letters", eight: "All 8 letters" },
    yes: "Replay is one word, and re makes two.", no: "Try the whole of it as one word before you start cutting.",
    hints: ["The first 6 letters are “replay”. Is that a word?", "Then what’s left?"],
    how: ["“replay” is in the list, so 1. That beats re and play.", "All 8 can be replay and re, or re and playre. Either way it’s 2, and no single word does it."],
  },
  "dp-capstone-transfer": {
    title: "Each word only once", ask: "Now you can use each word only once. Two ways reach the same letter using different words. Is the fewest words still enough to keep?",
    facts: ["What you can do next depends on which words you have left."],
    options: { 0: ["No. You need to know which words are used", "Same place, but not the same words left in your hand."], 1: ["Yes. Fewer is always better", "The one with more words may have saved the one you need."], 2: ["Yes, if you sort the words first", "Sorting them doesn’t say which are gone."] },
    yes: "A box has to know everything that changes what comes next. That can make the table huge, so count before you build it.",
    hints: ["Can both ways do the same things next?", "What’s different about them?"],
    how: ["Two ways in the same place can have different words left.", "So the box needs to say which are used, and there can be a great many of those."],
  },
};

const name = (label: string) => plainLabels[label] ?? label;
const named = (board: DPBoard, caption: string): DPBoard => ({ ...board, caption, rowLabels: board.rowLabels.map(name), columnLabels: board.columnLabels.map(name) });

/** A workshop as the web says it. Ids, tables, answers and scoring are the reviewed ones, so progress means the same thing everywhere. */
export function plainLesson(lesson: DPLesson): DPLesson {
  const words = plainWorkshops[lesson.id];
  return { ...lesson, title: words.title, summary: words.promise, pitfalls: [...words.traps],
    trace: lesson.trace.map((step, i) => ({ title: words.steps[i].title, explanation: words.steps[i].say, board: named(step.board, words.table) })),
    challenges: lesson.challenges.map((challenge) => {
      const said = plainChallenges[challenge.id];
      const common = { title: said.title, prompt: said.ask, context: [...said.facts], hints: [...said.hints], solution: [...said.how], successFeedback: said.yes, ...(challenge.board && { board: named(challenge.board, said.table ?? challenge.board.caption) }) };
      return challenge.kind === "choice"
        ? { ...challenge, ...common, options: challenge.options.map((option) => ({ ...option, label: said.options![option.id][0], feedback: said.options![option.id][1] })) }
        : { ...challenge, ...common, fields: challenge.fields.map((field) => ({ ...field, label: said.fields![field.id], feedback: "have another look." })), incorrectFeedback: said.no ?? "" };
    }) };
}
