import { letters, make, numbers } from "./make";

/** Rows and drawers: the questions about lists and text that come up most. */
export const rowProblems = [
  make({
    id: "stretch-totals", title: "Stretches that add up", category: "Hashing", difficulty: "Medium", fn: "countStretches", takes: ["values", "target"],
    ask: "Count the stretches, next to each other in the list, that add up to exactly the target.",
    exactly: "Given a list of whole numbers and a target, return how many unbroken stretches of the list add up to the target. A stretch has at least one number in it. Two stretches count separately if they start or end in different places, even when they hold the same numbers. Numbers can be negative or 0.",
    limits: ["0 ≤ values.length ≤ 20,000", "Every number, and the target, is between −1,000 and 1,000"],
    examples: [["Two ways", [[1, 2, 1, 2], 3], 3, "1 + 2 at the start, 2 + 1 in the middle and 1 + 2 at the end. That’s three different stretches."], ["With minuses", [[3, -3, 4, -4], 0], 3, "3 and −3, then 4 and −4, and all four together. Minuses mean a longer stretch can come back to 0."]],
    cases: [["Nothing there", [[], 0], 0], ["Only one number, and it fits", [[5], 5], 1], ["Only one, and it doesn’t", [[5], 0], 0], ["All zeroes", [[0, 0, 0], 0], 6], ["The whole list", [[2, 4, -1], 5], 1], ["None at all", [[1, 1, 1], 10], 0], ["Down and up again", [[1, -1, 1, -1, 1], 0], 6]],
    big: { says: "3,000 numbers", args: () => [numbers(3000, -5, 5), 7] },
    summary: "Turn a question about every stretch into a question about two running totals.",
    practises: ["Turn a stretch into one running total take away another", "Count how often each total has turned up, starting with 0"],
    hints: ["Keep a running total. A stretch is the total at its end take away the total just before it starts.", "Standing at one place, you know exactly which earlier total you’re looking for.", "Remember how many times each total has turned up. Start with one 0, for stretches that begin at the front."],
    why: "A stretch from i to j adds up to the running total at j take away the running total just before i. So for each place, the question “which stretches ending here make the target?” becomes “how many earlier totals were exactly this total minus the target?”. That’s a lookup. Keep a map from each total to how many times it’s turned up, and you answer it in one step for each number. The map starts with one 0, because nothing at all adds up to 0, and that’s what lets a stretch begin at the very front. A window doesn’t work here: with negative numbers, making it longer can bring the total down.",
    steps: ["For [1, 2, 1, 2] and 3, start with total 0 seen once.", "After 1 the total’s 1. You want an earlier −2. There isn’t one.", "After 2 it’s 3. You want an earlier 0, and there’s one. Count 1.", "After 1 it’s 4 and you want a 1. After 2 it’s 6 and you want a 3. Both have turned up once, so the answer’s 3."],
    time: "O(n)", room: "O(n)", lessons: ["technique-prefix-suffix", "technique-hash-membership"],
    javascript: `function countStretches(values, target) {
  const seen = new Map([[0, 1]]);
  let total = 0, count = 0;
  for (const value of values) {
    total += value;
    count += seen.get(total - target) ?? 0;
    seen.set(total, (seen.get(total) ?? 0) + 1);
  }
  return count;
}`,
    python: `def countStretches(values, target):
    seen = {0: 1}
    total = count = 0
    for value in values:
        total += value
        count += seen.get(total - target, 0)
        seen[total] = seen.get(total, 0) + 1
    return count`,
  }),
  make({
    id: "three-that-cancel", title: "Three that cancel out", category: "Arrays", difficulty: "Medium", fn: "threeThatCancel", takes: ["values"],
    ask: "Find every set of three numbers in the list that adds up to 0. Don’t list the same three numbers twice.",
    exactly: "Given a list of whole numbers, return every different set of three that adds up to 0. The three have to come from three different places. Put each set in order from smallest to largest, and put the sets in order too, by their first number and then their second. If two sets hold the same three numbers, keep one. Return an empty list if there are none.",
    limits: ["0 ≤ values.length ≤ 2,000", "Every number is between −100,000 and 100,000"],
    examples: [["Two answers", [[-1, 0, 1, 2, -1, -4]], [[-1, -1, 2], [-1, 0, 1]], "−1, −1 and 2 make 0, and so do −1, 0 and 1. There are two −1s to choose from, but it’s the same three numbers."], ["Same numbers, lots of times", [[0, 0, 0, 0]], [[0, 0, 0]], "There are four ways to pick three of them, and they’re all 0, 0, 0. So it’s listed once."]],
    cases: [["Nothing there", [[]], []], ["Only two", [[1, -1]], []], ["All above 0", [[1, 2, 3]], []], ["One answer", [[3, -2, -1]], [[-2, -1, 3]]], ["Repeats on both sides", [[-2, 0, 0, 2, 2]], [[-2, 0, 2]]], ["Several", [[-4, -2, -2, -2, 0, 1, 2, 2, 2, 3, 3, 4, 4, 6, 6]], [[-4, -2, 6], [-4, 0, 4], [-4, 1, 3], [-4, 2, 2], [-2, -2, 4], [-2, 0, 2]]]],
    big: { says: "160 numbers", args: () => [numbers(160, -400, 400)] },
    summary: "Hold one number still, and the other two become a search from both ends.",
    practises: ["Sort first so that two ends can close in on a pair", "Skip repeats at each level so that no answer comes out twice"],
    hints: ["If you’d already picked one number, what would the other two have to add up to?", "Put the list in order. Then finding two that make a total is one walk, in from both ends.", "Step past a number that’s the same as the one you’ve just used, in all three places."],
    why: "Trying every three is about n³ tries. Hold one number still instead, and the question becomes “which two of the rest add up to minus this one?”. In a sorted list that takes one walk in from both ends: too small, move the left up, too big, move the right down. Sorting also puts equal numbers side by side, so the repeats are easy to step over: skip the held number if it’s the same as the last one, and after finding a pair, skip on past any more of the same. Once the held number is above 0 you can stop, because everything after it is above 0 too.",
    steps: ["In order, the first example is −4, −1, −1, 0, 1, 2.", "Hold −4 and you need 4. The best the rest can do is 1 + 2, so nothing.", "Hold −1 and you need 1. −1 + 2 works, then 0 + 1 works.", "The next one’s −1 again, so skip it. From 0 on, nothing’s left below 0 to cancel with."],
    time: "O(n²)", room: "O(n) for the sorted copy, besides the answer", lessons: ["two-pointers"],
    javascript: `function threeThatCancel(values) {
  const list = [...values].sort((a, b) => a - b), out = [];
  for (let i = 0; i < list.length - 2 && list[i] <= 0; i++) {
    if (i > 0 && list[i] === list[i - 1]) continue;
    let left = i + 1, right = list.length - 1;
    while (left < right) {
      const sum = list[i] + list[left] + list[right];
      if (sum < 0) left++;
      else if (sum > 0) right--;
      else {
        out.push([list[i], list[left], list[right]]);
        left++;
        right--;
        while (left < right && list[left] === list[left - 1]) left++;
      }
    }
  }
  return out;
}`,
    python: `def threeThatCancel(values):
    items, out = sorted(values), []
    for i in range(len(items) - 2):
        if items[i] > 0:
            break
        if i > 0 and items[i] == items[i - 1]:
            continue
        left, right = i + 1, len(items) - 1
        while left < right:
            total = items[i] + items[left] + items[right]
            if total < 0:
                left += 1
            elif total > 0:
                right -= 1
            else:
                out.append([items[i], items[left], items[right]])
                left += 1
                right -= 1
                while left < right and items[left] == items[left - 1]:
                    left += 1
    return out`,
  }),
  make({
    id: "widest-tank", title: "The biggest tank", category: "Arrays", difficulty: "Medium", fn: "biggestTank", takes: ["heights"],
    ask: "Walls stand one step apart. Pick two of them to be the sides of a tank. How much water can the best one hold?",
    exactly: "Given the heights of walls that stand one step apart, pick two and fill the space between them with water. The water’s as deep as the shorter of the two, and as wide as the steps between them. Walls in between don’t get in the way. Return the most any two walls can hold. With fewer than two walls, return 0.",
    limits: ["0 ≤ heights.length ≤ 50,000", "Every height is between 0 and 10,000"],
    examples: [["A wide one wins", [[1, 8, 6, 2, 5, 4, 8, 3, 7]], 49, "The 8 near the left and the 7 at the end are 7 steps apart, and the shorter one is 7. 7 × 7 is 49."], ["Only two", [[3, 1]], 1, "The shorter wall is 1 and they’re one step apart, so it holds 1 however tall the other one is."]],
    cases: [["No walls", [[]], 0], ["One wall", [[5]], 0], ["All the same", [[4, 4, 4, 4]], 12], ["Going up", [[1, 2, 3, 4, 5]], 6], ["Tall ones side by side", [[1, 100, 100, 1]], 100], ["A wall with no height", [[0, 2]], 0], ["Tall in the middle", [[1, 2, 4, 3]], 4]],
    big: { says: "2,500 walls", args: () => [numbers(2500, 1, 900)] },
    summary: "Start as wide as you can, and only give up the wall that’s holding you back.",
    practises: ["Say what each move rules out", "Answer a question about every pair without looking at every pair"],
    hints: ["Start with the widest tank there is.", "Every move from there makes it narrower. So what would have to get better?", "The shorter wall can’t do any better with a nearer partner. Let that one go."],
    why: "Start with the two outside walls: nothing’s wider. The water comes up to the shorter one. Now, could that shorter wall ever do better with somebody else? Every other partner’s nearer, so the tank would be narrower, and the water still couldn’t come above it. So it’s had its best go, and you can forget it and step inwards from that side. Each step rules out one wall for good, so n walls take n − 1 steps, and no pair you skipped could have won. If the two are the same height it doesn’t matter which you move.",
    steps: ["Walls 1 and 7, eight steps apart: 8. The 1’s the short one, so it goes.", "8 and 7, seven steps apart: 49. The 7 goes.", "8 and 3 hold 18, and 8 and 8 hold 40. Neither beats 49.", "They keep closing in until they meet, and 49 is still the best."],
    time: "O(n)", room: "O(1)", lessons: ["two-pointers"],
    javascript: `function biggestTank(heights) {
  let left = 0, right = heights.length - 1, best = 0;
  while (left < right) {
    const deep = Math.min(heights[left], heights[right]);
    best = Math.max(best, deep * (right - left));
    if (heights[left] < heights[right]) left++;
    else right--;
  }
  return best;
}`,
    python: `def biggestTank(heights):
    left, right, best = 0, len(heights) - 1, 0
    while left < right:
        deep = min(heights[left], heights[right])
        best = max(best, deep * (right - left))
        if heights[left] < heights[right]:
            left += 1
        else:
            right -= 1
    return best`,
  }),
  make({
    id: "zeroes-last", title: "Zeroes to the back", category: "Arrays", difficulty: "Easy", fn: "zeroesLast", takes: ["values"],
    ask: "Move every 0 to the end of the list, and leave everything else in the order it was.",
    exactly: "Given a list of whole numbers, return it with every 0 moved to the end. The numbers that aren’t 0 stay in the order they were in. Do it without making a second list to build the answer in: copy the list once if you need to, then only move things about inside it.",
    limits: ["0 ≤ values.length ≤ 10,000", "Every number is between −1,000,000 and 1,000,000"],
    examples: [["Two to move", [[0, 1, 0, 3, 12]], [1, 3, 12, 0, 0], "1, 3 and 12 keep their order, and both zeroes end up behind them."], ["Already right", [[4, 2, 0]], [4, 2, 0], "The only 0 is at the end already, so nothing has to change."]],
    cases: [["Nothing there", [[]], []], ["Only zeroes", [[0, 0]], [0, 0]], ["No zeroes", [[3, 1, 2]], [3, 1, 2]], ["Minuses aren’t zero", [[-1, 0, -2]], [-1, -2, 0]], ["One at the front", [[0, 7]], [7, 0]], ["Lots together", [[0, 0, 0, 5, 0, 6]], [5, 6, 0, 0, 0, 0]]],
    big: { says: "2,000 numbers", args: () => [numbers(2000, 0, 3)] },
    summary: "One finger reads, one marks where the next keeper goes.",
    practises: ["Use a reading place and a writing place in the same list", "Rearrange a list without a second one"],
    hints: ["Forget the zeroes. Where should the first number that isn’t 0 go?", "Keep a second place in the list: the next spot to fill.", "Walk along. When you meet a number to keep, swap it into that spot and move the spot on."],
    why: "Two places in the same list, both moving forward. One reads every number. The other marks where the next number worth keeping should go, so everything before it is finished: all the keepers so far, in order. When the reader meets one, swap it into the marked spot and move the mark along. If there haven’t been any zeroes yet the two are in the same place, and the swap does nothing. After that, whatever’s sitting at the mark is always a 0, so swapping sends that 0 backwards. The mark can never get ahead of the reader, so nothing’s written over before it’s been read.",
    steps: ["The mark starts at place 0. The reader sees 0 and moves on.", "It sees 1. Swap it into place 0, and the mark moves to 1.", "It sees 0 and moves on. Then 3 swaps into place 1, and 12 into place 2.", "The list’s 1, 3, 12, 0, 0."],
    time: "O(n)", room: "O(1) besides the copy", lessons: ["technique-sequence-cursors", "two-pointers"],
    javascript: `function zeroesLast(values) {
  const list = [...values];
  let write = 0;
  for (let read = 0; read < list.length; read++) {
    if (list[read] !== 0) {
      [list[write], list[read]] = [list[read], list[write]];
      write++;
    }
  }
  return list;
}`,
    python: `def zeroesLast(values):
    items = list(values)
    write = 0
    for read in range(len(items)):
        if items[read] != 0:
            items[write], items[read] = items[read], items[write]
            write += 1
    return items`,
  }),
  make({
    id: "best-days", title: "The best few days", category: "Arrays", difficulty: "Easy", fn: "bestDays", takes: ["takings", "days"],
    ask: "A shop writes down its takings every day. What’s the most it’s made in so many days in a row?",
    exactly: "Given a list of daily takings and a number of days, return the largest total of exactly that many days in a row. Takings can be negative on a day with refunds. There are always at least as many takings as days, and at least one day.",
    limits: ["1 ≤ days ≤ takings.length ≤ 50,000", "Every number is between −10,000 and 10,000"],
    examples: [["Three days", [[3, 6, 2, 8, 5, 1, 4], 3], 16, "6 + 2 + 8 is 16. No other three days in a row do better."], ["All of them bad", [[-5, -2, -3], 2], -5, "−2 and −3 make −5, which beats −7. The best can still be below 0."]],
    cases: [["One day", [[4], 1], 4], ["One day at a time", [[1, 9, 2], 1], 9], ["The whole list", [[1, 2, 3], 3], 6], ["Best at the end", [[1, 1, 5, 6], 2], 11], ["Best at the start", [[9, 8, 1, 1], 2], 17], ["All the same", [[2, 2, 2, 2], 2], 4]],
    big: { says: "3,000 days, 200 at a time", args: () => [numbers(3000, -50, 100), 200] },
    summary: "When stretches overlap, change the total instead of adding it up again.",
    practises: ["Slide a stretch of a fixed length along a list", "Start the best from a real total, not from 0"],
    hints: ["Two stretches next to each other share almost everything.", "Add up the first one properly. After that, one day comes in and one goes out.", "Start your best with the first stretch’s total, because they might all be below 0."],
    why: "Adding up each stretch from scratch does the same sums again and again, because neighbouring stretches share all but two of their days. So add up the first one, then slide: add the day that comes in on the right, take off the day that falls out on the left. Each step’s two sums however wide the stretch is. The best has to start as the first stretch’s total and not as 0. If every total’s below 0, starting from 0 would give you an answer that never happened.",
    steps: ["3 + 6 + 2 is 11, and that’s the best so far.", "8 comes in and 3 goes out: 16.", "5 in and 6 out is 15. 1 in and 2 out is 14. 4 in and 8 out is 10.", "Nothing beat 16."],
    time: "O(n)", room: "O(1)", lessons: ["sliding-window"],
    javascript: `function bestDays(takings, days) {
  let total = 0;
  for (let i = 0; i < days; i++) total += takings[i];
  let best = total;
  for (let i = days; i < takings.length; i++) {
    total += takings[i] - takings[i - days];
    best = Math.max(best, total);
  }
  return best;
}`,
    python: `def bestDays(takings, days):
    total = sum(takings[:days])
    best = total
    for i in range(days, len(takings)):
        total += takings[i] - takings[i - days]
        best = max(best, total)
    return best`,
  }),
  make({
    id: "shortest-enough", title: "The shortest that’s enough", category: "Arrays", difficulty: "Medium", fn: "shortestEnough", takes: ["values", "target"],
    ask: "What’s the fewest numbers in a row that add up to the target or more?",
    exactly: "Given a list of whole numbers that are all above 0 and a target that’s above 0, return the length of the shortest unbroken stretch that adds up to at least the target. If even the whole list isn’t enough, return 0.",
    limits: ["0 ≤ values.length ≤ 50,000", "Every number is between 1 and 10,000", "1 ≤ target ≤ 1,000,000,000"],
    examples: [["Two will do", [[2, 3, 1, 2, 4, 3], 7], 2, "4 + 3 is 7. Nothing on its own is 7, so two is as short as it gets."], ["Not enough", [[1, 1, 1], 5], 0, "They only make 3 between them, so there’s no stretch that’s enough and the answer’s 0."]],
    cases: [["Nothing there", [[], 3], 0], ["One’s enough", [[1, 9, 1], 8], 1], ["It takes all of them", [[1, 2, 3], 6], 3], ["Exactly right at the end", [[5, 1, 1, 6], 7], 2], ["At the front", [[8, 1, 1, 1], 9], 2], ["All the same", [[2, 2, 2, 2], 5], 3]],
    big: { says: "3,000 numbers", args: () => [numbers(3000, 1, 9), 1500] },
    summary: "Grow until it’s enough, then squeeze for as long as it stays enough.",
    practises: ["Shrink a stretch while it’s still good, to find the shortest", "Say why the numbers have to be above 0"],
    hints: ["Take numbers on until you’ve got enough.", "Now it’s enough. Could you manage without the first one?", "Keep dropping from the left while it’s still enough, and note the length each time before you drop."],
    why: "Grow a stretch to the right until it’s enough. Then it’s a question of how much you can do without: note its length, drop the first number, and keep going for as long as what’s left is still enough. When it isn’t, grow again. The left end never has to go back, because every number’s above 0: a stretch that wasn’t enough can’t become enough by starting later. So each number comes in once and goes out at most once, and that’s about 2n steps. Notice it’s the other way round from the longest stretch, where you shrink because the rule’s been broken.",
    steps: ["2, 3, 1, 2 makes 8. That’s enough with four. Drop the 2 and it’s 6, which isn’t.", "Take the 4: 10. Four numbers. Drop the 3 and it’s 7, with three. Drop the 1 and it’s 6.", "Take the 3: 9. Drop the 2 and it’s 7, with two numbers.", "Drop the 4 and it’s 3. Nothing’s left to take, so the answer’s 2."],
    time: "O(n)", room: "O(1)", lessons: ["sliding-window"],
    javascript: `function shortestEnough(values, target) {
  let left = 0, total = 0, best = Infinity;
  for (let right = 0; right < values.length; right++) {
    total += values[right];
    while (total >= target) {
      best = Math.min(best, right - left + 1);
      total -= values[left];
      left++;
    }
  }
  return best === Infinity ? 0 : best;
}`,
    python: `def shortestEnough(values, target):
    left = total = 0
    best = float("inf")
    for right, value in enumerate(values):
        total += value
        while total >= target:
            best = min(best, right - left + 1)
            total -= values[left]
            left += 1
    return 0 if best == float("inf") else best`,
  }),
  make({
    id: "all-one-letter", title: "All one letter", category: "Strings", difficulty: "Medium", fn: "longestAfterChanges", takes: ["text", "changes"],
    ask: "You can change a few letters into any others. How long a stretch can you make that’s all one letter?",
    exactly: "Given some text in capital letters and a number of changes, return the length of the longest unbroken stretch that could be made all one letter by changing at most that many letters in it. Each change turns one letter into any other. Return 0 for empty text.",
    limits: ["0 ≤ text.length ≤ 50,000", "Every letter is from A to Z", "0 ≤ changes ≤ text.length"],
    examples: [["One change", ["AABABBA", 1], 4, "Change the B in “AABA”, or the A in “BABB”. Either way you get four the same. Five would need two changes."], ["No changes", ["ABBBC", 0], 3, "With nothing to change, it’s the longest run that’s already there: BBB."]],
    cases: [["Nothing there", ["", 2], 0], ["Already all the same", ["CCCC", 1], 4], ["Enough to change the lot", ["ABCD", 3], 4], ["One letter", ["Z", 0], 1], ["All different, one change", ["ABCDE", 1], 2], ["The best is at the end", ["ABCAAAA", 1], 5], ["Two changes", ["ABAB", 2], 4]],
    big: { says: "2,500 letters", args: () => [letters(2500, "AAB"), 120] },
    summary: "Count what’s in the stretch. What isn’t the commonest letter is what you’d have to change.",
    practises: ["Turn a rule about changes into a count you can keep", "Shrink a stretch only when it breaks the rule"],
    hints: ["Look at one stretch. Which letter would you turn everything into?", "The changes it needs are its length take away how many it has of its commonest letter.", "Grow to the right and keep the counts. When it needs too many changes, drop one from the left."],
    why: "For any one stretch, you’d keep its commonest letter and change all the rest. So it costs its length take away that letter’s count, and the stretch is allowed when that’s no more than the changes you have. Keep a count of each letter, grow to the right, and when the cost goes over, drop letters from the left until it’s allowed again. There are only 26 letters, so finding the commonest is a quick look through 26 counts and doesn’t grow with the text. A stretch that’s too dear only gets dearer by growing, so the left end never has to go back.",
    steps: ["In AABABBA with one change, “AAB” needs one: three long.", "“AABA” still needs one, because three of its four are A. Four long.", "“AABAB” would need two. Drop the first A: “ABAB” still needs two. Drop another: “BAB” needs one.", "It carries on, and nothing gets past four."],
    time: "O(n)", room: "O(1), 26 counts at most", lessons: ["sliding-window", "technique-distinct-window"],
    javascript: `function longestAfterChanges(text, changes) {
  const count = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < text.length; right++) {
    count.set(text[right], (count.get(text[right]) ?? 0) + 1);
    while (right - left + 1 - Math.max(...count.values()) > changes) {
      count.set(text[left], count.get(text[left]) - 1);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    python: `def longestAfterChanges(text, changes):
    count = {}
    left = best = 0
    for right, letter in enumerate(text):
        count[letter] = count.get(letter, 0) + 1
        while right - left + 1 - max(count.values()) > changes:
            count[text[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
  }),
  make({
    id: "smallest-cover", title: "The smallest piece with everything", category: "Strings", difficulty: "Hard", fn: "smallestCover", takes: ["text", "wanted"],
    ask: "Find the shortest piece of the text that has every letter you want in it.",
    exactly: "Given some text and the letters you want, return the shortest unbroken piece of the text that has all of them. If a letter’s wanted twice, the piece needs it twice. Other letters can be in there too. If two pieces are as short as each other, return the one that starts first. If there isn’t one, return an empty string.",
    limits: ["0 ≤ text.length ≤ 50,000", "1 ≤ wanted.length ≤ 1,000", "Capital and small letters are different"],
    examples: [["In the middle of others", ["ADOBECODEBANC", "ABC"], "BANC", "“ADOBEC” has all three as well, but “BANC” is four letters and nothing shorter has an A, a B and a C."], ["Wanted twice", ["abca", "aa"], "abca", "You need two a’s, and they’re at opposite ends, so it takes the whole of it."]],
    cases: [["Not there", ["abc", "d"], ""], ["No text", ["", "a"], ""], ["The whole of it", ["ab", "ba"], "ab"], ["One letter", ["xxyxx", "y"], "y"], ["Not enough of one", ["a", "aa"], ""], ["The first of two", ["abxba", "ab"], "ab"], ["Lots to skip", ["aaaaabbbc", "abc"], "abbbc"]],
    big: { says: "2,500 letters", args: () => [letters(2500, "aaaaabbbcde"), "abcdeedcba"] },
    summary: "Grow until nothing’s missing, then squeeze until something is.",
    practises: ["Keep one number that says how much is still missing", "Know when to grow and when to squeeze"],
    hints: ["Grow until it’s got everything. Then see what you can drop from the front.", "Keep a count of how many of each letter you still need. It can go below 0 when you’ve got spares.", "Keep one more number: how many letters are missing altogether. When it’s 0, note the piece and squeeze."],
    why: "It’s the same shape as the shortest stretch that’s enough. Only “enough” is harder to see: it means nothing’s missing. Count how many of each letter you need. When a letter comes in, take one off its count. If it was still needed, one fewer is missing. When nothing’s missing, note the piece and drop letters from the left. A dropped letter puts one back on its count, and if that takes the count above 0 it was one you needed, so something’s missing again and it’s time to grow. Keeping “how many are missing” as one number means you never have to look through all the counts.",
    steps: ["In ADOBECODEBANC, you’ve got A, B and C after “ADOBEC”. Six letters.", "Drop the A and something’s missing. Grow until there’s another A: “DOBECODEBA”.", "Squeeze: D, O, B, E go, because there’s another B further on. “CODEBA” is six too, so it isn’t better.", "Drop the C, grow to the last C, and squeeze down to “BANC”."],
    time: "O(n + m)", room: "O(m) for the counts", lessons: ["sliding-window", "technique-frequency-signatures"],
    javascript: `function smallestCover(text, wanted) {
  const need = new Map();
  for (const letter of wanted) need.set(letter, (need.get(letter) ?? 0) + 1);
  let missing = wanted.length, left = 0, from = 0, size = Infinity;
  for (let right = 0; right < text.length; right++) {
    const letter = text[right];
    if ((need.get(letter) ?? 0) > 0) missing--;
    need.set(letter, (need.get(letter) ?? 0) - 1);
    while (missing === 0) {
      if (right - left + 1 < size) {
        size = right - left + 1;
        from = left;
      }
      need.set(text[left], need.get(text[left]) + 1);
      if (need.get(text[left]) > 0) missing++;
      left++;
    }
  }
  return size === Infinity ? "" : text.slice(from, from + size);
}`,
    python: `def smallestCover(text, wanted):
    need = {}
    for letter in wanted:
        need[letter] = need.get(letter, 0) + 1
    missing, left, start, size = len(wanted), 0, 0, len(text) + 1
    for right, letter in enumerate(text):
        if need.get(letter, 0) > 0:
            missing -= 1
        need[letter] = need.get(letter, 0) - 1
        while missing == 0:
            if right - left + 1 < size:
                size, start = right - left + 1, left
            need[text[left]] += 1
            if need[text[left]] > 0:
                missing += 1
            left += 1
    return "" if size > len(text) else text[start:start + size]`,
  }),
];
