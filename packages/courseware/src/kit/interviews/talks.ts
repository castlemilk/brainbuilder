import type { Words } from "../types";
import type { Cost } from "./patterns";

/** What there is to say about a problem in an interview, besides the code. */
export type Talk = {
  /** Worth asking before you start, with what they'd tell you. */ asks: readonly (readonly [ask: Words, told: Words])[];
  /** The obvious way, and what it does again and again. */ slow: { way: Words; time: Cost };
  /** What gives the approach away. */ clue: Words;
  /** The approach in steps, for writing beside. Never the code. */ plan: readonly string[];
  time: Cost; room: Cost; /** What n is, or why it isn't what you'd think. */ size: Words;
  /** The whole thing, said out loud. */ say: Words;
  /** What they might ask next. */ next: { ask: Words; ours: Words };
};
export const talks: Readonly<Record<string, Talk>> = {
  "first-unique": {
    asks: [["Do capital and small letters count as the same?", "No. “A” and “a” are different."], ["Do spaces count?", "Yes, a space is a character like any other."], ["What if there isn’t one?", "Hand back −1."]],
    slow: { way: "For each character, look through all the others to see if it turns up again.", time: "O(n²)" }, clue: "“Turns up only once” is a count, and a count for each character is a hash map.",
    plan: ["Count how many times each character turns up", "Go through the text again from the start", "Hand back the first place whose count is 1", "If you get to the end, there isn’t one"],
    time: "O(n)", room: "O(1)", size: "n is how long the text is. The room is O(1) because there are only so many characters there could be. If it could be anything, say O(k) for k different ones.",
    say: "I can’t know a character’s alone until I’ve seen the whole text. So I go through once to count each one, then go through again and stop at the first with a count of 1. That’s two passes, so O(n) time. The counts are O(1) room, because there’s a fixed number of characters.",
    next: { ask: "What if the text’s coming in one character at a time, and I keep asking?", ours: "Keep a queue of the ones that have only been seen once. When I’m asked, drop any from the front whose count has gone above 1. Each goes in once and out once, so it’s still O(1) a time on average." },
  },
  "pair-indices": {
    asks: [["Can I use the same one twice?", "No. They have to be in two different places."], ["What if several pairs work?", "Give the one that finishes soonest."], ["What if there isn’t one?", "Hand back an empty list."]],
    slow: { way: "Try every number with every number after it.", time: "O(n²)" }, clue: "For each number you know exactly which partner you need. “Have I seen it?” is a lookup.",
    plan: ["Keep a map from each number to where you first saw it", "For each number, work out the partner it needs", "Ask the map for the partner. If it’s there, you’re done", "Otherwise remember this number and where it was"],
    time: "O(n)", room: "O(n)", size: "n is how many numbers there are.",
    say: "Trying every pair is O(n²), and most of that is looking for a partner I could name. So I keep a map from each number I’ve seen to where it was. For each new one I ask for the target take away this number before I add it, so nothing pairs with itself. One pass, O(n) time and O(n) room.",
    next: { ask: "What if the list was already in order?", ours: "Then I wouldn’t need the map. I’d start at both ends and move in: too small, move the left, too big, move the right. Still O(n) time, and O(1) room." },
  },
  "anagram-groups": {
    asks: [["Is it only small letters?", "Yes, a to z."], ["What order should the groups be in?", "In the order their first words came."], ["Can there be empty words?", "Yes, and they’re all the same as each other."]],
    slow: { way: "Compare every word with every other word to see if their letters match.", time: "O(n²)" }, clue: "Grouping things that are “the same in some way” needs a label that comes out the same for all of them.",
    plan: ["Keep a map from a label to the words that have it", "For each word, make its label: its letters in order", "Put the word in that label’s list, starting one if it’s new", "Hand back all the lists"],
    time: "O(n)", room: "O(n)", size: "n is all the letters in all the words, if you count letters to make the label. Sorting each word instead costs a log of its length on top.",
    say: "Two words belong together when they have the same letters the same number of times. So I give each word a label that’s the same for all of those, like its letters in order, and use that as the key in a map. Every word gets put straight into its group. With n letters in total it’s about O(n) time and O(n) room, plus the cost of sorting each short word.",
    next: { ask: "The words are very long. Can you make the label quicker?", ours: "Count the letters instead of sorting them. 26 counts joined together make a label just as good, and that’s one pass over the word." },
  },
  "consecutive-span": {
    asks: [["Can there be repeats?", "Yes. They don’t make it any longer."], ["Do they have to be next to each other in the list?", "No, they can be anywhere."], ["Can I sort them?", "You could, but see if you can do better."]],
    slow: { way: "Sort them, then walk along counting. Or from every number, look through the list for the next.", time: "O(n log n)" }, clue: "“Is the next number there?”, asked again and again, is a set. The trick’s knowing where to start.",
    plan: ["Put all the numbers in a set", "Look at each number. If the one below it’s there too, skip it", "Otherwise it’s a start, so count up for as long as the next one’s there", "Keep the longest"],
    time: "O(n)", room: "O(n)", size: "n is how many numbers there are.",
    say: "I put everything in a set so I can ask for any number in one step. A run starts at a number whose neighbour below is missing, so I only count up from those. There’s a loop inside a loop, but each number’s in just one run, so altogether it’s 2n steps. That’s O(n) time and O(n) room.",
    next: { ask: "What happens if you leave out the check for a start?", ours: "It’s still right, but with 1 to n it counts n, then n − 1, then n − 2, so it’s O(n²). That one check is what makes it quick." },
  },
  "zeroes-last": {
    asks: [["Do the others have to stay in order?", "Yes, just as they were."], ["Can I make a second list?", "Try not to. See if you can do it in the one you’ve got."], ["Do minus numbers count as nothing?", "No, only 0."]],
    slow: { way: "Every time you meet a 0, take it out and shuffle everything after it back by one.", time: "O(n²)" }, clue: "“No second list” and “keep the order”: one place reads, and another says where the next keeper goes.",
    plan: ["Start a writing place at the front", "Read along the list", "When you meet one that isn’t 0, swap it into the writing place", "Then move the writing place on by one"],
    time: "O(n)", room: "O(1)", size: "n is how long the list is.",
    say: "I keep two places in the same list. One reads every number, and the other marks where the next number worth keeping should go. Each time I find one that isn’t 0, I swap it there and move the mark on. Everything before the mark is finished and in order. The mark can’t overtake the reader, so nothing’s lost. O(n) time and O(1) room.",
    next: { ask: "Writing’s expensive. Can you do fewer swaps?", ours: "Only swap when the two places are different. If nothing’s been skipped yet, the number’s already where it should be." },
  },
  "clean-palindrome": {
    asks: [["Do capitals matter?", "No, treat them as small letters."], ["Do numbers count?", "Yes. Letters and numbers do, and nothing else."], ["What about empty text?", "That counts as yes."]],
    slow: { way: "Make a tidy copy, make another copy backwards, and compare them. It’s the right speed, but it’s two more copies.", time: "O(n)" }, clue: "“The same both ways” means the outside two match, and the next two in, and so on.",
    plan: ["Tidy the text: small letters and numbers only", "Put one place at each end", "If they’re different, it’s a no", "Otherwise move both in, until they meet"],
    time: "O(n)", room: "O(n)", size: "n is how long the text is. The room’s for the tidy copy.",
    say: "I tidy the text first, then compare from both ends and step in. The first pair that don’t match means no. If they meet in the middle, it’s a yes. Each character gets looked at once, so it’s O(n) time. The tidy copy is O(n) room.",
    next: { ask: "Can you do it without the copy?", ours: "Yes. Leave the text alone, and have each end skip over anything that isn’t a letter or a number before comparing. Then it’s O(1) room." },
  },
  "merge-runs": {
    asks: [["Do I keep repeats?", "Yes, all of them."], ["Can one of them be empty?", "Yes, either one, or both."], ["Can I use a sort?", "No. They’re already in order, so use that."]],
    slow: { way: "Put them together and sort the lot.", time: "O(n log n)" }, clue: "Two lists that are **already in order**. The smallest thing left is always at the front of one of them.",
    plan: ["Put a place at the front of each list", "Take the smaller of the two fronts, and move that place on", "Carry on until one list runs out", "Take whatever’s left of the other"],
    time: "O(n)", room: "O(1)", size: "n is both lists together. The room is O(1) besides the answer you’re making.",
    say: "Both lists are in order, so the smallest number left must be at the front of one of them. I keep a place in each, take the smaller front and move that one on. When one runs out, the rest of the other goes on the end. Each step places one number, so it’s O(m + n) time, and O(1) room besides the answer.",
    next: { ask: "What if there were a hundred sorted lists?", ours: "Keep all the fronts in a heap and take the smallest each time. That’s O(n log k) for n numbers in k lists." },
  },
  "widest-tank": {
    asks: [["Do the walls in between take up room?", "No, ignore them."], ["How wide is it?", "The number of steps between the two walls."], ["What if there’s only one wall?", "Then it holds 0."]],
    slow: { way: "Try every pair of walls.", time: "O(n²)" }, clue: "It’s about a pair, and you can say which one to give up: the shorter wall has had its best go.",
    plan: ["Start with a wall at each end", "Work out what they hold, and keep the best", "Move in from the side with the shorter wall", "Stop when they meet"],
    time: "O(n)", room: "O(1)", size: "n is how many walls there are.",
    say: "I start as wide as possible, with the two outside walls. The water comes up to the shorter one. Any other partner for that wall is nearer, and the water still can’t come above it, so it can’t do better than this. I give it up and move in. Every step rules out one wall for good, so it’s O(n) time and O(1) room.",
    next: { ask: "What if both walls are the same height?", ours: "It doesn’t matter which I move. To beat this one, I’d need both walls to be taller, because it’ll be narrower." },
  },
  "three-that-cancel": {
    asks: [["Do you want the numbers or their places?", "The numbers."], ["Can the same three come up twice?", "No, list each three once."], ["Does the order matter?", "Smallest first, inside each and overall."]],
    slow: { way: "Try every three.", time: "O(n²)" }, clue: "Three that make a total: hold one still, and it’s a pair that makes a total in a sorted list.",
    plan: ["Put the list in order", "Hold each number in turn. Skip it if it’s the same as the last one", "Close in from both ends on two that make minus that number", "When you find three, keep them, then step past any repeats"],
    time: "O(n²)", room: "O(1)", size: "n is how many numbers there are. The room is O(1) besides the answer and the sorted copy.",
    say: "I sort the list first. Then I hold one number still, and look for two others that make minus that number by closing in from both ends. Too small, move the left. Too big, move the right. Sorting puts repeats side by side, so I skip any number that’s the same as the one before. Holding each one costs a walk, so it’s O(n²) time, which is more than the sort.",
    next: { ask: "What if I only want to know how many are below 0 altogether?", ours: "Same walk. When three make less than 0, everything between left and right works with those two as well, so add right take away left and move the left on." },
  },
  "best-days": {
    asks: [["Can takings be below 0?", "Yes, on a day with refunds."], ["Are there always enough days?", "Yes."], ["Do you want the total, or which days?", "Just the total."]],
    slow: { way: "Start at every day and add up that many from there.", time: "O(n²)" }, clue: "“In a row”, and the length’s fixed. Neighbouring stretches share all but two days.",
    plan: ["Add up the first stretch, and call it the best", "Move along a day at a time", "Add the day that comes in, and take off the one that goes out", "Keep the biggest total"],
    time: "O(n)", room: "O(1)", size: "n is how many days there are. It doesn’t matter how long the stretch is.",
    say: "Adding up every stretch does the same sums again and again. So I add up the first one, then slide: one day comes in and one goes out, which is two sums however long the stretch is. I start the best as the first total, and not 0, because they could all be below 0. O(n) time and O(1) room.",
    next: { ask: "What if I ask about lots of different lengths?", ours: "Make running totals once. Then any stretch is one total take away another, whatever its length." },
  },
  "distinct-window": {
    asks: [["Does it have to be in a row?", "Yes, all next to each other."], ["Do spaces and capitals count?", "Yes, just as they’re written."], ["What do you want back?", "How long it is, and not the text itself."]],
    slow: { way: "Start at every place and go until something repeats.", time: "O(n²)" }, clue: "“The longest, in a row, with a rule.” Grow it, and let go from the left when the rule’s broken.",
    plan: ["Remember the last place you saw each character", "Take in one character at a time on the right", "If it’s already in the stretch, move the left end to just past it", "Keep the longest"],
    time: "O(n)", room: "O(1)", size: "n is how long the text is. The room’s O(1) because there are only so many characters. Otherwise say O(k).",
    say: "I keep a stretch with no repeats. Each step takes in one character on the right. If I’ve seen it inside the stretch, the left end jumps to just past where it was. It never moves back, which matters when the last sighting was before the stretch began. One pass, so O(n) time, and room for one place for each different character.",
    next: { ask: "What if up to two of each were allowed?", ours: "Keep counts instead of places. When a count goes to 3, let go from the left until it’s back to 2." },
  },
  "shortest-enough": {
    asks: [["Are they all above 0?", "Yes, every one."], ["Exactly the target, or at least?", "At least."], ["What if they never get there?", "Hand back 0."]],
    slow: { way: "Start at every place and add until you’ve got enough.", time: "O(n²)" }, clue: "“The shortest, in a row, that’s enough”, and nothing’s below 0, so longer always means more.",
    plan: ["Take numbers in on the right, and keep the total", "While it’s enough, note how long it is", "Then let go of the leftmost and check again", "Hand back the shortest, or 0 if there wasn’t one"],
    time: "O(n)", room: "O(1)", size: "n is how many numbers there are.",
    say: "All the numbers are above 0, so a longer stretch always adds up to more. I grow to the right until I’ve got enough. While it’s still enough, I note the length and let go from the left. Each number comes in once and goes out at most once, so that’s 2n steps: O(n) time and O(1) room.",
    next: { ask: "What if there could be negatives?", ours: "Then this breaks, because growing might bring the total down. It can be done with running totals and a queue of the useful ones, still in O(n), but it’s a much harder question." },
  },
  "all-one-letter": {
    asks: [["Do I pick which letter?", "Yes, whichever gives the longest."], ["Is it capitals only?", "Yes, A to Z."], ["Do I have to use all the changes?", "No, up to that many."]],
    slow: { way: "Start at every place and grow until it needs too many changes.", time: "O(n²)" }, clue: "“The longest stretch”, with a limit on what’s wrong with it. What’s wrong is whatever isn’t the commonest letter.",
    plan: ["Keep a count of each letter in the stretch", "Take in one letter on the right", "Changes needed are the length take away the biggest count", "While that’s too many, let go from the left", "Keep the longest"],
    time: "O(n)", room: "O(1)", size: "n is how long the text is. There are never more than 26 counts.",
    say: "In any stretch I’d keep the commonest letter and change the rest, so the changes it needs are its length take away that letter’s count. I grow to the right, keep the counts, and let go from the left while it needs too many. Finding the biggest of 26 counts doesn’t depend on n, so it’s O(n) time and O(1) room.",
    next: { ask: "Can you avoid looking through 26 counts each time?", ours: "Yes. Keep the biggest count you’ve ever seen, and never lower it. The best can only improve when that goes up, so being out of date doesn’t hurt." },
  },
  "smallest-cover": {
    asks: [["If I want two of a letter, do I need two?", "Yes."], ["What if two are the same length?", "Give the one that starts first."], ["What if there isn’t one?", "Hand back empty text."]],
    slow: { way: "Try every piece and check if it’s got everything.", time: "O(n²)" }, clue: "“The shortest piece that has enough.” Grow until nothing’s missing, then squeeze.",
    plan: ["Count how many of each letter you need, and how many are missing altogether", "Take in letters on the right. If it’s one you still needed, one fewer is missing", "While nothing’s missing, note the piece if it’s shorter", "Then let go of the leftmost. If you needed it, one’s missing again"],
    time: "O(n)", room: "O(n)", size: "n is the text and the wanted letters together. The room’s for the counts, which is at most one for each different letter.",
    say: "It’s the shortest stretch that’s enough, where enough means nothing’s missing. I keep how many of each letter I still need, and one number for how many are missing altogether. I grow until that’s 0, then note the piece and let go from the left until something’s missing again. Each letter goes in once and out once, so it’s linear in the text.",
    next: { ask: "Why keep a separate number for what’s missing?", ours: "So I don’t have to look through all the counts at every step to see if I’m finished. It turns that check into one step." },
  },
  "products-without-self": {
    asks: [["Can I divide?", "No."], ["Can there be zeroes?", "Yes, and more than one."], ["What if there’s only one number?", "Then it’s 1, because there’s nothing to multiply."]],
    slow: { way: "For each place, multiply all the others together.", time: "O(n²)" }, clue: "“Everything but this one” is everything before it and everything after it. Both can be carried along.",
    plan: ["Go forward, carrying everything multiplied so far", "Before you take each number in, write down what you’re carrying", "Go backward, carrying everything from the end", "Multiply each answer by what you’re carrying, then take that number in"],
    time: "O(n)", room: "O(1)", size: "n is how many numbers there are. The room is O(1) besides the answer.",
    say: "Everything but this one is what’s before it times what’s after it. I go forward with a running product and write it down before including each number. Then I go backward doing the same and multiply it in. Two passes, so O(n) time, and only one number carried, so O(1) room besides the answer. It copes with zeroes, because I never divide.",
    next: { ask: "How would you do it if you could divide?", ours: "Multiply them all and divide by each one. But a zero breaks it. With one zero, everything’s 0 but that place, and with two they’re all 0. So I’d need special cases that this way doesn’t." },
  },
  "stretch-totals": {
    asks: [["Can numbers be below 0?", "Yes, and 0 as well."], ["Do two stretches with the same numbers both count?", "Yes, if they’re in different places."], ["Does an empty stretch count?", "No, it needs at least one number."]],
    slow: { way: "Start at every place and keep a total as you go, counting each time it’s the target.", time: "O(n²)" }, clue: "Stretches that add up to **exactly** something, with **negatives**. A stretch is one running total take away an earlier one.",
    plan: ["Keep a map of how many times each running total has come up, starting with one 0", "Add each number to the running total", "Look up the total take away the target, and add how many there were", "Then count this total in the map"],
    time: "O(n)", room: "O(n)", size: "n is how many numbers there are.",
    say: "A stretch adds up to the running total at its end take away the one before it starts. So at each place, I need how many earlier totals were exactly this total take away the target. I keep that in a map, starting with one 0 for stretches from the front. One pass, O(n) time and O(n) room. A sliding window won’t do, because with negatives a longer stretch can add up to less.",
    next: { ask: "What if I wanted the longest one instead of how many?", ours: "Keep the first place each total came up, and never write over it. Then the length is this place take away that one." },
  },
};
