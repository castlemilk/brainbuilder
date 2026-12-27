import type { CodingProblem } from "../../coding";
import { make, numbers } from "../make";

/** Longer questions about lists and grids, and finding things in what’s already in order. */
export const problems: readonly CodingProblem[] = [
  make({
    id: "four-tickets", title: "Four tickets for the prize", category: "Arrays", difficulty: "Hard", fn: "fourTickets", takes: ["points", "target"],
    ask: "Every raffle ticket’s worth some points, and a few take points away. Find every set of four tickets that comes to exactly the target.",
    exactly: "Given a list of whole numbers and a target, return every different set of four numbers that adds up to the target. The four have to come from four different places in the list. Put each set in order from smallest to largest. Then put the sets in order by their first number, then their second, then their third. If two sets hold the same four numbers, keep one. Return an empty list if there are none.",
    limits: ["0 ≤ points.length ≤ 200", "Every number is between −1,000,000 and 1,000,000", "The target is between −4,000,000 and 4,000,000"],
    examples: [["Three answers", [[5, 1, 0, -2, 3, 2], 6], [[-2, 0, 3, 5], [-2, 1, 2, 5], [0, 1, 2, 3]], "−2 + 0 + 3 + 5, −2 + 1 + 2 + 5 and 0 + 1 + 2 + 3 all come to 6. The two that start with −2 go first, and 0 is before 1."], ["Five the same", [[4, 4, 1, 4, 4, 4], 16], [[4, 4, 4, 4]], "There are five ways to leave out one of the 4s, but it’s the same four numbers every time. So it’s listed once."]],
    cases: [["No tickets", [[], 0], []], ["Only three", [[1, 2, 3], 6], []], ["All four are needed", [[4, 1, 3, 2], 10], [[1, 2, 3, 4]]], ["Repeats in every place", [[3, 2, 1, 2, 3, 2], 9], [[1, 2, 3, 3], [2, 2, 2, 3]]], ["All below 0", [[-1, -2, -3, -4, -5], -11], [[-5, -3, -2, -1]]], ["Plenty, but none fit", [[1, 1, 1, 1, 1], 5], []], ["A target of 0", [[0, 1, -1, 2, 0, -2], 0], [[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]]]],
    big: { says: "100 tickets", args: () => [numbers(100, -3000, 3000), 500] },
    summary: "Hold two numbers still, and the other two are a walk in from both ends.",
    practises: ["Shrink a big question to one you can already answer", "Skip repeats at each level so that no set comes out twice"],
    hints: ["Say you’d already picked two of the four. What would you still need, and how would you look for it?", "Two numbers that make a total are quick to find in a list that’s in order: start at both ends and close in.", "Hold the first and second still with two loops, and close in on the other two. At each of the four places, step past a number that’s the same as the last one you used there."],
    why: "Four loops would try about n⁴ sets, and most of that’s waste: once you’ve picked three numbers, there’s only one value the fourth can be. So hold two still and ask which two of the rest make up what’s missing. In a sorted list that’s one walk. If the four come to too little, only a bigger left number can help, so the left moves up. If it’s too much, the right moves down. Each move rules out a number for good, so nothing’s missed. Sorting does two more jobs. The sets come out in the order you were asked for, and equal numbers sit side by side, so you can step over the repeats. Watch that second skip. It has to compare from b > a + 1 on, or you’d never be allowed to use the same number for the first and the second, and [4, 4, 4, 4] would go missing.",
    steps: ["In order they’re −2, 0, 1, 2, 3, 5. Hold −2 and 0, and you need 8 more. 1 + 5 and 2 + 5 are too small, and 3 + 5 fits.", "Hold −2 and 1, and you need 7. 2 + 5 fits straight away.", "Hold −2 and 2, and you need 6. 3 + 5 is too big, and there’s nothing between them.", "Hold 0 and 1, and you need 5. 2 + 5 is too big, then 2 + 3 fits.", "0 and 2 need 4, and 1 and 2 need 3. For both of them 3 + 5 is too big, so that’s all three sets."],
    time: "O(n³)", room: "O(n) for the sorted copy, besides the answer", approach: "pointers", lessons: ["two-pointers", "technique-duplicate-permutations"],
    javascript: `function fourTickets(points, target) {
  const list = [...points].sort((a, b) => a - b), out = [];
  for (let a = 0; a < list.length - 3; a++) {
    if (a > 0 && list[a] === list[a - 1]) continue;
    for (let b = a + 1; b < list.length - 2; b++) {
      if (b > a + 1 && list[b] === list[b - 1]) continue;
      let left = b + 1, right = list.length - 1;
      while (left < right) {
        const sum = list[a] + list[b] + list[left] + list[right];
        if (sum < target) left++;
        else if (sum > target) right--;
        else {
          out.push([list[a], list[b], list[left], list[right]]);
          left++;
          right--;
          while (left < right && list[left] === list[left - 1]) left++;
        }
      }
    }
  }
  return out;
}`,
    python: `def fourTickets(points, target):
    items, out = sorted(points), []
    for a in range(len(items) - 3):
        if a > 0 and items[a] == items[a - 1]:
            continue
        for b in range(a + 1, len(items) - 2):
            if b > a + 1 and items[b] == items[b - 1]:
                continue
            left, right = b + 1, len(items) - 1
            while left < right:
                total = items[a] + items[b] + items[left] + items[right]
                if total < target:
                    left += 1
                elif total > target:
                    right -= 1
                else:
                    out.append([items[a], items[b], items[left], items[right]])
                    left += 1
                    right -= 1
                    while left < right and items[left] == items[left - 1]:
                        left += 1
    return out`,
  }),
  make({
    id: "jumbled-part", title: "The jumbled part of the shelf", category: "Arrays", difficulty: "Hard", fn: "jumbledPart", takes: ["books"],
    ask: "The numbered books on a shelf are nearly in order. What’s the shortest stretch you’d have to put right for the whole shelf to be in order?",
    exactly: "Given a list of whole numbers, find the shortest unbroken stretch that, if you put only that stretch in order from smallest to largest, would leave the whole list in order. Return its first and last places as [first, last], counting from 0. In order means no number’s smaller than the one before it, so equal numbers can sit side by side. If the list’s in order already, return an empty list.",
    limits: ["0 ≤ books.length ≤ 50,000", "Every number is between −1,000,000 and 1,000,000"],
    examples: [["Fine at both ends", [[2, 3, 8, 5, 4, 9, 7, 12]], [2, 6], "The 4 belongs at place 2 and the 9 belongs at place 6. Put places 2 to 6 in order and you get 2, 3, 4, 5, 7, 8, 9, 12."], ["One book spoils it", [[4, 5, 6, 1]], [0, 3], "Only the 1 looks wrong, but it belongs right at the front. So everything before it has to move up one."]],
    cases: [["An empty shelf", [[]], []], ["One book", [[7]], []], ["In order, with a repeat", [[1, 2, 2, 3]], []], ["Backwards", [[4, 3, 2, 1]], [0, 3]], ["Equal ones can stay put", [[1, 3, 3, 2, 3, 4]], [1, 3]], ["Trouble at both ends", [[2, 1, 3, 4, 6, 5]], [0, 5]], ["Below 0", [[-1, -5, 0]], [0, 1]]],
    big: { says: "2,500 books", args: () => [numbers(2500, -9000, 9000)] },
    summary: "A number’s out of place if something bigger came before it, or something smaller comes after.",
    practises: ["Carry the biggest or smallest so far instead of looking back for it", "Walk the same list from both ends to find two different edges"],
    hints: ["Pick one book. How could you tell that it can’t stay where it is?", "It’s too far right if anything before it is bigger. It’s too far left if anything after it is smaller.", "Walk from the left with the biggest so far, and note the last book that’s smaller than that. Then walk from the right with the smallest so far, and note the last one that’s bigger."],
    why: "It’s tempting to stop at the first place where the numbers go down, but a small number further on might have to come back past that. So ask what lets a number stay put: nothing before it is bigger, and nothing after it is smaller. Checking that by looking back each time is about n² looks. You don’t need all the earlier numbers, though, only the biggest of them, and one variable can hold that. Walking right, the last number you meet that’s below the biggest so far is where the stretch ends, because everything past it is at least as big as all that came before. Walking left with the smallest so far finds where it starts, in the same way. You could sort a copy and compare the two, and that’s right too, but it’s O(n log n) and needs a second list. Keep the comparisons strict, or a repeat would count as out of place.",
    steps: ["From the left: 2, 3 and 8 each become the biggest so far.", "5 and 4 are both below 8, so the end’s now place 4. 9 is the new biggest.", "7 is below 9, so the end moves to place 6. 12 is fine.", "From the right: 12, then 7 is the smallest so far. 9 is above 7, so the start’s place 5.", "4 is the new smallest. 5 and 8 are above it, so the start moves to 3, then 2. The 3 and the 2 are fine, so it’s [2, 6]."],
    time: "O(n)", room: "O(1)", lessons: ["technique-prefix-suffix", "sorting-invariants"],
    javascript: `function jumbledPart(books) {
  let first = -1, last = -1;
  let biggest = -Infinity, smallest = Infinity;
  for (let i = 0; i < books.length; i++) {
    if (books[i] < biggest) last = i;
    else biggest = books[i];
  }
  for (let i = books.length - 1; i >= 0; i--) {
    if (books[i] > smallest) first = i;
    else smallest = books[i];
  }
  return last === -1 ? [] : [first, last];
}`,
    python: `def jumbledPart(books):
    first = last = -1
    biggest, smallest = float("-inf"), float("inf")
    for i in range(len(books)):
        if books[i] < biggest:
            last = i
        else:
            biggest = books[i]
    for i in range(len(books) - 1, -1, -1):
        if books[i] > smallest:
            first = i
        else:
            smallest = books[i]
    return [] if last == -1 else [first, last]`,
  }),
  make({
    id: "treats-in-a-row", title: "Treats for the whole row", category: "Arrays", difficulty: "Hard", fn: "fewestTreats", takes: ["scores"],
    ask: "Dogs sit in a row after their agility class. Every dog gets a treat, and one that beat the dog next to it has to get more than that dog did. How few treats can you get away with?",
    exactly: "Given the scores of dogs sitting in a row, hand out treats so that every dog gets at least one, and any dog that scored more than a dog right next to it gets more treats than that neighbour. Two neighbours with the same score don’t have to get the same. Return the fewest treats you’d need altogether. With no dogs, return 0.",
    limits: ["0 ≤ scores.length ≤ 20,000", "Every score is between 0 and 1,000"],
    examples: [["Up, down and up again", [[3, 5, 4, 2, 6]], 9, "They get 1, 3, 2, 1 and 2. The 5 needs three because the 4 beside it already needs two."], ["All level", [[2, 2, 2]], 3, "Nobody beat the dog next to them, so one treat each is enough."]],
    cases: [["No dogs", [[]], 0], ["One dog", [[9]], 1], ["Better all the way along", [[1, 2, 3, 4]], 10], ["Worse all the way along", [[4, 3, 2, 1]], 10], ["A long way down from the top", [[1, 2, 3, 2, 1, 0]], 13], ["Two level at the top", [[1, 3, 3, 1]], 6], ["A dip in the middle", [[3, 1, 3]], 5]],
    big: { says: "2,000 dogs, each worse than the last", args: () => [Array.from({ length: 2000 }, (_, i) => 2000 - i)] },
    summary: "Settle the left neighbours in one walk and the right neighbours in another.",
    practises: ["Split a rule about both sides into two rules about one side", "Join two answers by keeping the bigger"],
    hints: ["Try it for dogs that get worse from left to right. How do you know what the first one needs?", "Forget the right-hand neighbours for a moment. If only the dog on the left mattered, one walk would settle it.", "Walk left to right for the left neighbours. Walk back for the right ones, and only ever raise a dog’s treats, never lower them."],
    why: "A dog’s treats depend on both sides, and the right side hasn’t been settled when you get there. Fixing it by going back each time you meet a lower score can take about n² steps on a row that only goes down. So split the rule. Walking right, a dog that beat its left neighbour gets one more than that neighbour, and otherwise one. That’s the fewest that keeps the left rule. Walking back does the same for the right rule. A dog has to satisfy both, so it needs at least the bigger of its two numbers. The bigger’s enough too: if it beat the dog on its right, that dog didn’t beat it, so that dog’s left number’s only 1 and can’t spoil anything. The slip to avoid is overwriting on the way back. A dog at the top of a long climb already needs lots, and a short drop after it mustn’t bring that down.",
    steps: ["Left to right for 3, 5, 4, 2, 6: the 5 beat the 3 and the 6 beat the 2. That’s 1, 2, 1, 1, 2.", "Now back from the right. The 2 didn’t beat the 6, so it stays at 1.", "The 4 beat the 2, so it needs 2. It had 1, so raise it.", "The 5 beat the 4, so it needs 3. It had 2, so raise it. The 3 didn’t beat the 5.", "1 + 3 + 2 + 1 + 2 is 9."],
    time: "O(n)", room: "O(n)", approach: "greedy", lessons: ["technique-prefix-suffix", "greedy-choice"],
    javascript: `function fewestTreats(scores) {
  const treats = new Array(scores.length).fill(1);
  for (let i = 1; i < scores.length; i++) {
    if (scores[i] > scores[i - 1]) treats[i] = treats[i - 1] + 1;
  }
  for (let i = scores.length - 2; i >= 0; i--) {
    if (scores[i] > scores[i + 1]) treats[i] = Math.max(treats[i], treats[i + 1] + 1);
  }
  let total = 0;
  for (const count of treats) total += count;
  return total;
}`,
    python: `def fewestTreats(scores):
    treats = [1] * len(scores)
    for i in range(1, len(scores)):
        if scores[i] > scores[i - 1]:
            treats[i] = treats[i - 1] + 1
    for i in range(len(scores) - 2, -1, -1):
        if scores[i] > scores[i + 1]:
            treats[i] = max(treats[i], treats[i + 1] + 1)
    return sum(treats)`,
  }),
  make({
    id: "zigzag-beds", title: "The gardener’s zigzag", category: "Arrays", difficulty: "Hard", fn: "zigzagBeds", takes: ["beds"],
    ask: "A gardener waters a plot along its slanting lines, turning round at each edge. In what order do the beds get watered?",
    exactly: "Given a grid of whole numbers, return them all in one list, in the order the gardener gets to them. Two places are on the same slanting line when their row and column add up to the same number. Take the lines in order, starting with the top left corner on its own and ending at the bottom right. The second line’s walked upwards, from its bottom left end to its top right end. The third’s walked downwards, from top right to bottom left. Keep swapping like that. Every row has the same number of beds.",
    limits: ["1 ≤ rows ≤ 200", "1 ≤ columns ≤ 200", "Every number is between −1,000,000 and 1,000,000"],
    examples: [["Three rows of four", [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], [1, 5, 2, 3, 6, 9, 10, 7, 4, 8, 11, 12], "1, then up from 5 to 2, down through 3, 6 and 9, up through 10, 7 and 4, down from 8 to 11, and 12 to finish."], ["A single row", [[[7, 8, 9]]], [7, 8, 9], "Every slanting line has only one bed on it, so it’s a walk straight along the row."]],
    cases: [["One bed", [[[5]]], [5]], ["A single column", [[[1], [2], [3]]], [1, 2, 3]], ["Two by two", [[[1, 2], [3, 4]]], [1, 3, 2, 4]], ["Three by three", [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [1, 4, 2, 3, 5, 7, 8, 6, 9]], ["Tall and thin", [[[1, 2], [3, 4], [5, 6], [7, 8]]], [1, 3, 2, 4, 5, 7, 6, 8]], ["Repeats and minuses", [[[9, -1], [0, 9]]], [9, 0, -1, 9]]],
    big: { says: "50 rows of 50", args: () => [Array.from({ length: 50 }, (_, row) => numbers(50, -99, 99, row + 7))] },
    summary: "Every bed on a line has the same row and column total, and that tells you where the line starts and stops.",
    practises: ["Name a line in a grid by what stays the same along it", "Work out where a line enters and leaves, instead of testing for every edge"],
    hints: ["Write down the row and column of each bed on one slanting line. What do you notice when you add them?", "So you can take the lines by number: 0, 1, 2 and so on. If you know the line and the row, you know the column.", "Work out the top and bottom row that each line touches. Then walk between them, downwards on even lines and upwards on odd ones."],
    why: "You can do this by walking: go up and right, and at each edge decide which way to turn. It works, but there are four edges, the corners count as two at once, and that’s where people come unstuck. Numbering the lines is calmer. Along any slanting line, each step up is also a step right, so the row and column always add up to the same number. Call that the line’s number. It can’t go above the grid or past the last column, so its top row is line − columns + 1, or 0 if that’s below 0. Its bottom row’s the line number itself, or the last row if that’s smaller. Then it’s one loop, and the column’s whatever’s left over. Every place has exactly one total, so every bed’s read once and none’s read twice. Looking through the whole grid for each line gives the same answer, but does it over again for every line.",
    steps: ["Three rows and four columns means the lines run from 0 to 5. Line 0 is only the 1.", "Line 1 touches rows 0 and 1. It’s odd, so go upwards: 5, 2.", "Line 2 touches rows 0 to 2. It’s even, so go down: 3, 6, 9.", "Line 3 goes up: 10, 7, 4. It’s the first one that reaches the last column.", "Line 4 starts at row 1, because row 0 has no column 4. Down: 8, 11. Then line 5 is the 12."],
    time: "O(r × c)", room: "O(1) besides the answer", lessons: ["array-indexing", "loops-and-growth"],
    javascript: `function zigzagBeds(beds) {
  const rows = beds.length, columns = beds[0].length, out = [];
  for (let line = 0; line < rows + columns - 1; line++) {
    const top = Math.max(0, line - columns + 1), bottom = Math.min(rows - 1, line);
    if (line % 2 === 0) {
      for (let row = top; row <= bottom; row++) out.push(beds[row][line - row]);
    } else {
      for (let row = bottom; row >= top; row--) out.push(beds[row][line - row]);
    }
  }
  return out;
}`,
    python: `def zigzagBeds(beds):
    rows, columns, out = len(beds), len(beds[0]), []
    for line in range(rows + columns - 1):
        top, bottom = max(0, line - columns + 1), min(rows - 1, line)
        if line % 2 == 0:
            for row in range(top, bottom + 1):
                out.append(beds[row][line - row])
        else:
            for row in range(bottom, top - 1, -1):
                out.append(beds[row][line - row])
    return out`,
  }),
  make({
    id: "exact-rain", title: "Exactly that much rain", category: "Arrays", difficulty: "Hard", fn: "longestExactRain", takes: ["rain", "total"],
    ask: "You’ve written down how much rain fell each day. What’s the longest run of days that comes to exactly a certain amount?",
    exactly: "Given a list of whole numbers with nothing below 0, and a total, find the longest unbroken stretch that adds up to exactly the total. A stretch has at least one number in it. Return its first and last places as [first, last], counting from 0. If two stretches are as long as each other, return the one that starts first. If there isn’t one, return an empty list.",
    limits: ["0 ≤ rain.length ≤ 50,000", "Every number is between 0 and 10,000", "0 ≤ total ≤ 500,000,000"],
    examples: [["Dry days count too", [[4, 0, 3, 1, 0, 0, 2, 5], 6], [1, 6], "0 + 3 + 1 + 0 + 0 + 2 is 6. You could leave the first 0 off and it’d still be 6, but it’d be a day shorter."], ["No rain at all", [[5, 0, 0, 7], 0], [1, 2], "Only dry days can come to 0, and there are two of them side by side."]],
    cases: [["No days", [[], 3], []], ["One day, and it fits", [[3], 3], [0, 0]], ["Looking for 0 with no dry days", [[1, 2], 0], []], ["Nothing comes to it", [[2, 4, 6], 5], []], ["The first of several", [[2, 1, 2, 1], 3], [0, 1]], ["Zeroes on both ends", [[0, 0, 4, 0], 4], [0, 3]], ["One day’s too much by itself", [[9, 1, 1], 2], [1, 2]], ["Every day", [[1, 2, 3], 6], [0, 2]]],
    big: { says: "3,000 days", args: () => [numbers(3000, 0, 5), 1500] },
    summary: "Too much? Drop from the left. When it’s exactly right, see how long it is.",
    practises: ["Use “nothing’s below 0” to know when a stretch can’t be saved", "Check the rule only once the stretch is as good as it can be"],
    hints: ["You’ve added up a stretch and it’s already too much. Is there any point in making it longer?", "Nothing’s below 0, so going further right never brings the total down. Only dropping from the left can.", "Take a day on at the right. While it’s too much, drop days from the left. If what’s left is exactly right, compare its length with your best."],
    why: "Starting from every day and adding along is about n² sums, and neighbouring starts add up nearly all the same days. Nothing’s below 0, and that’s what lets you do better. Making a stretch longer never brings its total down. So once it’s too much, the day at its left end can’t be part of any answer that ends here or later, and you can drop it for good. Each day comes in once and goes out at most once. You stop dropping as soon as it isn’t too much, so when the total’s exact you’ve got the longest stretch that ends on this day, with any zeroes at its left end still in it. The slip is a total of 0: every rainy day empties the stretch, and an empty one adds up to 0 as well. Asking for it to be longer than your best, which starts at 0, keeps that out. If numbers could be below 0 this would break, and you’d need running totals and a map instead.",
    steps: ["4, then 0, makes 4. Take the 3 and it’s 7, which is too much. Drop the 4 and you’re at 3.", "Take 1, 0 and 0. Places 1 to 5 make 4.", "Take the 2 and it’s exactly 6. Places 1 to 6 is six days, and that’s your best.", "Take the 5: 11. Drop the 0, the 3 and the 1, and it’s down to 7. That’s still too much.", "Drop the two zeroes and it’s still 7. Drop the 2 and it’s 5, which isn’t 6. So it’s [1, 6]."],
    time: "O(n)", room: "O(1)", approach: "window", lessons: ["sliding-window", "technique-prefix-suffix"],
    javascript: `function longestExactRain(rain, total) {
  let left = 0, sum = 0, from = 0, size = 0;
  for (let right = 0; right < rain.length; right++) {
    sum += rain[right];
    while (sum > total) {
      sum -= rain[left];
      left++;
    }
    if (sum === total && right - left + 1 > size) {
      size = right - left + 1;
      from = left;
    }
  }
  return size === 0 ? [] : [from, from + size - 1];
}`,
    python: `def longestExactRain(rain, total):
    left = so_far = start = size = 0
    for right in range(len(rain)):
        so_far += rain[right]
        while so_far > total:
            so_far -= rain[left]
            left += 1
        if so_far == total and right - left + 1 > size:
            size = right - left + 1
            start = left
    return [] if size == 0 else [start, start + size - 1]`,
  }),
  make({
    id: "knights-meet", title: "Two knights meet up", category: "Arrays", difficulty: "Hard", fn: "turnsToMeet", takes: ["first", "second"],
    ask: "Two knights stand on a chessboard that goes on for ever in every direction. They’re friends, and they want to meet. How few turns does it take?",
    exactly: "You’re given where the two knights stand, each as [across, up]. A knight’s move is two squares left, right, up or down, and then one square to either side of that. It can jump over anything. In each turn, either one of them makes one move, or both of them make one move each. Return the fewest turns until they’re on the same square at the end of a turn. Swapping squares or passing each other isn’t meeting. The board has no edges, so places can go below 0. If they start on the same square, return 0.",
    limits: ["Every number given is between −30 and 30", "There’s always a way for them to meet"],
    examples: [["Side by side", [[0, 0], [1, 0]], 2, "One knight would need three moves to reach the other: [1, 2], then [3, 1], then [1, 0]. Shared out, that’s one turn with both moving and one more move."], ["A square they can both reach", [[0, 0], [3, 3]], 1, "The first can jump to [1, 2], and so can the second. If they both do it in the same turn, they’ve met."]],
    cases: [["Already together", [[2, -1], [2, -1]], 0], ["One jump apart", [[0, 0], [2, 1]], 1], ["Corner to corner", [[0, 0], [1, 1]], 1], ["Two along and two up", [[0, 0], [2, 2]], 2], ["The other way round", [[1, 0], [0, 0]], 2], ["Below 0", [[-3, -4], [2, -1]], 2], ["A long way along the row", [[0, 0], [7, 0]], 3]],
    big: { says: "18 squares apart both ways", args: () => [[-9, -9], [9, 9]] },
    summary: "Count how many moves one knight needs to reach the other, then share them out.",
    practises: ["Spread out in rings to count the fewest moves", "Swap a question about two things moving for one about one thing moving"],
    hints: ["Pretend the second knight stays put. How would you find the fewest moves for the first to get there?", "Spread out from it: every square it can reach in one move, then every new square in two, and so on. Never go back to a square you’ve been to.", "Say that takes 7 moves. Now let them share the same path, one starting from each end. How many turns does it take when they both move at once?"],
    why: "Trying every pair of moves gives 80 choices each turn, 64 with both moving and 16 with one, and it soon gets out of hand. So keep one knight still and ask how many moves the other needs to reach it. Spread out in rings: everything one move away, then everything new that’s two away. The first ring that touches the other knight gives the fewest moves, because you’d have seen it sooner if there were a quicker way. Marking squares you’ve reached matters. Without it you’d go over the same squares again and again, eight times as many each ring. Now share those moves out. A knight’s move works backwards too, so they can walk the same path from its two ends, and each turn uses up two moves of it. If it’s an odd number, one of them makes the last move alone, so round up. It can’t be done faster, because no turn can bring them more than two moves closer.",
    steps: ["Start with the first knight on [0, 0] and look for [1, 0].", "Ring 1 is the 8 squares it can jump to. [1, 0] isn’t one of them.", "Ring 2 is 32 new squares. It still isn’t there.", "Ring 3 has it, by way of [1, 2] and [3, 1]. So it’s 3 moves.", "Shared out: one goes to [1, 2] while the other goes to [3, 1]. Then one jumps to join its friend. Two turns."],
    time: "O(d²) for knights d moves apart", room: "O(d²)", approach: "graph", lessons: ["technique-graph-frontiers", "bfs-dfs-frontiers", "shortest-paths"],
    javascript: `function turnsToMeet(first, second) {
  const jumps = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  // One number for each square, so a set can hold it.
  const square = (across, up) => across * 1000 + up;
  const goal = square(second[0], second[1]);
  const seen = new Set([square(first[0], first[1])]);
  let ring = [first], moves = 0;
  while (!seen.has(goal)) {
    const next = [];
    for (const [across, up] of ring) {
      for (const [x, y] of jumps) {
        const to = square(across + x, up + y);
        if (seen.has(to)) continue;
        seen.add(to);
        next.push([across + x, up + y]);
      }
    }
    ring = next;
    moves++;
  }
  return Math.ceil(moves / 2);
}`,
    python: `def turnsToMeet(first, second):
    jumps = [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]
    goal = (second[0], second[1])
    ring = [(first[0], first[1])]
    seen = set(ring)
    moves = 0
    while goal not in seen:
        next_ring = []
        for across, up in ring:
            for x, y in jumps:
                to = (across + x, up + y)
                if to not in seen:
                    seen.add(to)
                    next_ring.append(to)
        ring = next_ring
        moves += 1
    return (moves + 1) // 2`,
  }),
  make({
    id: "pegboard-squares", title: "Squares on a pegboard", category: "Arrays", difficulty: "Hard", fn: "countSquares", takes: ["pegs"],
    ask: "Some pegs stick out of a board. How many different squares could you make by stretching a band round four of them? A square can sit at any tilt.",
    exactly: "Given a list of [across, up] places, all different, return how many squares have all four of their corners in the list. A square’s sides must be the same length and its corners must be right angles, but the sides don’t have to be level. Four pegs that make a square count once, whichever corner you start from. A square counts even if there are other pegs inside it or on its sides. Return 0 if there aren’t any.",
    limits: ["0 ≤ pegs.length ≤ 500", "Every number is between −1,000 and 1,000", "No two pegs are in the same place"],
    examples: [["One level, one tilted", [[[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]], 2, "[0, 0], [1, 0], [1, 1] and [0, 1] make a level one. [1, 0], [2, 1], [1, 2] and [0, 1] make one standing on its corner."], ["Too wide", [[[0, 0], [3, 0], [3, 2], [0, 2]]], 0, "The corners are right angles, but it’s 3 wide and only 2 tall, so it isn’t a square."]],
    cases: [["No pegs", [[]], 0], ["A corner missing", [[[0, 0], [1, 0], [1, 1]]], 0], ["Below 0", [[[-1, -1], [0, 0], [0, -1], [-1, 0]]], 1], ["Three rows of three", [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]]], 6], ["Leaning a little", [[[0, 0], [2, 1], [1, 3], [-1, 2]]], 1], ["Two that share a side", [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]], 2], ["Four equal sides, but squashed", [[[0, 0], [5, 0], [8, 4], [3, 4]]], 0]],
    big: { says: "11 rows of 11 pegs", args: () => [Array.from({ length: 121 }, (_, i) => [i % 11, Math.floor(i / 11)])] },
    summary: "Two pegs fix the other two. So take every pair, and look for what’s missing.",
    practises: ["Work out what you need and look it up, instead of searching for it", "Count everything the same number of times, then divide"],
    hints: ["Say you’ve picked two pegs for one side of a square. How many choices are left for the other two?", "To get from one side to the next, turn a quarter of the way round. If a side goes 2 across and 1 up, the next goes 1 back and 2 up.", "Put all the pegs in a set. For each pair, in both orders, work out the two missing corners to the left of that side and look them up. How many times will you count each square?"],
    why: "Trying every four pegs is about n⁴, and then you still have to work out if they make a square. But one side settles everything else. Going from one peg to another, turn left a quarter of the way round and go the same distance: that’s the next corner, and there’s nothing to choose. A side of (x, y) turned left is (−y, x). So take every pair as a side, work out the two corners that would finish it, and ask a set if they’re there. That covers any tilt, because the sum’s the same whichever way the side points. Now the counting. Take pairs in both orders, always turning left. Each square has four sides, and only one direction along each has the square on its left, so it’s found exactly four times. Divide by 4. People often turn both ways or take each pair once, and then have to work out all over again what to divide by.",
    steps: ["Put all six pegs in a set.", "From [0, 0] to [1, 0] is 1 across and 0 up. Turned left, it’s 0 across and 1 up. [1, 1] and [0, 1] are both there. That’s one.", "From [1, 0] to [2, 1] is 1 across and 1 up. Turned left, it’s 1 back and 1 up. [1, 2] and [0, 1] are both there. That’s another.", "From [1, 1] to [2, 1] would need [2, 2] and [1, 2]. There’s no [2, 2].", "Every side of both squares gets its turn, so the count reaches 8. 8 ÷ 4 is 2."],
    time: "O(n²)", room: "O(n)", approach: "hash", lessons: ["technique-hash-membership", "challenge-two-sum"],
    javascript: `function countSquares(pegs) {
  // One number for each place, so a set can hold it.
  const place = (across, up) => across * 10000 + up;
  const there = new Set(pegs.map(([across, up]) => place(across, up)));
  let sides = 0;
  for (const [ax, ay] of pegs) {
    for (const [bx, by] of pegs) {
      if (ax === bx && ay === by) continue;
      const x = bx - ax, y = by - ay;
      if (there.has(place(bx - y, by + x)) && there.has(place(ax - y, ay + x))) sides++;
    }
  }
  return sides / 4;
}`,
    python: `def countSquares(pegs):
    there = {(across, up) for across, up in pegs}
    sides = 0
    for ax, ay in pegs:
        for bx, by in pegs:
            if ax == bx and ay == by:
                continue
            x, y = bx - ax, by - ay
            if (bx - y, by + x) in there and (ax - y, ay + x) in there:
                sides += 1
    return sides // 4`,
  }),
  make({
    id: "best-pitch", title: "The best pitch on the site", category: "Arrays", difficulty: "Very hard", fn: "bestPitch", takes: ["pitches", "needs"],
    ask: "A campsite’s pitches are in one long line, and some have a tap or a shop or something else right beside them. Which pitch keeps your longest walk as short as it can be?",
    exactly: "You’re given a list of pitches in order, each with a list of what’s beside it, which can be empty, and a list of the things you need. Pitches are one step apart. From any pitch, the walk to a thing is the number of steps to the nearest pitch that has it, or 0 if it’s right there. A pitch is as good as its longest walk to anything you need. Return the place, counting from 0, of the pitch whose longest walk is shortest. If there’s a tie, return the first of them. Everything you need is somewhere on the site. There may be things you don’t need too, and they don’t matter.",
    limits: ["1 ≤ pitches.length ≤ 5,000", "1 ≤ needs.length ≤ 20", "Nothing’s listed twice for the same pitch, or twice in what you need"],
    examples: [["Three things to be near", [[["tap"], [], ["shop", "tap"], ["loo"], [], ["shop"]], ["tap", "loo", "shop"]], 2, "At place 2 there’s a tap and a shop, and the loo’s 1 step away. Place 3’s longest walk is 1 as well, but 2 comes first."], ["One at each end", [[["loo"], [], [], [], ["shop"]], ["loo", "shop"]], 2, "In the middle it’s 2 steps to each. Anywhere else, one of them’s at least 3 steps away."]],
    cases: [["Only one pitch", [[["tap"]], ["tap"]], 0], ["Only one thing you need", [[[], ["tap"], ["tap"]], ["tap"]], 1], ["Things you don’t need", [[["pool"], ["tap", "pool"], []], ["tap"]], 1], ["No pitch right in the middle", [[["loo"], [], [], ["shop"]], ["loo", "shop"]], 1], ["Everything twice", [[["shop"], ["loo"], [], [], ["loo"], ["shop"]], ["loo", "shop"]], 0], ["The nearest is on the right", [[["tap"], [], ["shop"], [], ["tap"], ["loo"]], ["tap", "loo", "shop"]], 3], ["All in one place", [[[], [], ["tap", "loo", "shop"]], ["shop", "loo", "tap"]], 2]],
    big: { says: "1,200 pitches", args: () => [Array.from({ length: 1200 }, (_, i) => (i === 0 ? ["tap", "loo"] : i === 1199 ? ["shop", "bins"] : [])), ["tap", "shop", "loo", "bins"]] },
    summary: "Work out every pitch’s walk to one thing at a time, in two passes, and keep the longest.",
    practises: ["Turn “how far to the nearest?” into one pass each way", "Keep apart the smallest of one thing and the biggest of another"],
    hints: ["From each pitch you could look both ways for a tap. What do you find out again when you do the same from the next pitch along?", "If the nearest tap to your left is 4 steps away, how far is it from the pitch on your right?", "For each thing, walk one way counting steps since you last saw it, then walk back doing the same. The smaller of the two is the walk. For each pitch, remember the longest of those."],
    why: "Searching outwards from every pitch, for every thing, is up to n steps each time, so it’s about n² for each thing. But the pitch next door has nearly the same answer. If you’re walking right and the last tap was 4 steps back, it’s 5 from the next pitch, unless that one has a tap, and then it’s 0. So one pass gives every pitch its nearest on the left, and a pass back gives it the nearest on the right. The walk’s the smaller of the two. Before you’ve seen a tap at all, use a number at least as big as the site, so the other side always wins. Do that for each thing you need, and keep each pitch’s longest walk as you go. The mix-up to watch for is smallest and biggest. Between two taps you want the nearest. Between a tap and a shop you want the furthest, because you’ll have to walk to both. Then it’s the lowest of those, and a strict comparison keeps the first when there’s a tie.",
    steps: ["Taps are at places 0 and 2. The walks to one are 0, 1, 0, 1, 2, 3.", "The only loo’s at place 3. The walks are 3, 2, 1, 0, 1, 2.", "The longest so far, pitch by pitch: 3, 2, 1, 1, 2, 3.", "Shops are at 2 and 5. The walks are 2, 1, 0, 1, 1, 0, and none of them beats what’s there.", "The lowest is 1, at places 2 and 3. Take the first, so it’s 2."],
    time: "O(n × k) for k things you need", room: "O(n)", lessons: ["technique-prefix-suffix", "loops-and-growth"],
    javascript: `function bestPitch(pitches, needs) {
  const n = pitches.length, longest = new Array(n).fill(0);
  for (const need of needs) {
    const left = new Array(n).fill(0);
    let steps = n;
    for (let i = 0; i < n; i++) {
      steps = pitches[i].includes(need) ? 0 : steps + 1;
      left[i] = steps;
    }
    steps = n;
    for (let i = n - 1; i >= 0; i--) {
      steps = pitches[i].includes(need) ? 0 : steps + 1;
      longest[i] = Math.max(longest[i], Math.min(left[i], steps));
    }
  }
  let best = 0;
  for (let i = 1; i < n; i++) {
    if (longest[i] < longest[best]) best = i;
  }
  return best;
}`,
    python: `def bestPitch(pitches, needs):
    n = len(pitches)
    longest = [0] * n
    for need in needs:
        left = [0] * n
        steps = n
        for i in range(n):
            steps = 0 if need in pitches[i] else steps + 1
            left[i] = steps
        steps = n
        for i in range(n - 1, -1, -1):
            steps = 0 if need in pitches[i] else steps + 1
            longest[i] = max(longest[i], min(left[i], steps))
    best = 0
    for i in range(1, n):
        if longest[i] < longest[best]:
            best = i
    return best`,
  }),
  make({
    id: "both-free", title: "When could you both make it?", category: "Arrays", difficulty: "Very hard", fn: "allFree", takes: ["mine", "myDay", "yours", "yourDay", "minutes"],
    ask: "You and somebody else need to meet for a certain number of minutes. Going by both diaries and both working days, when are you free together for long enough?",
    exactly: "Every time’s a whole number of minutes since midnight, so 540 is nine in the morning. For each person you get their bookings, as a list of [start, end] pairs with start before end, and their working day, as one [start, end] pair. Each person’s bookings are in order, and don’t overlap each other, though one can start as another ends. A booking can be partly or completely outside working hours. Return every stretch when you’re both at work and neither of you has a booking, as [start, end] pairs in order. Give each stretch in full, from the minute you’re both free until the minute one of you isn’t. Leave out any that are shorter than the minutes you need. Return an empty list if there are none.",
    limits: ["0 ≤ mine.length, yours.length ≤ 700", "0 ≤ start < end ≤ 1,440 for every booking and both days", "1 ≤ minutes ≤ 1,440"],
    examples: [["Two gaps long enough", [[[540, 600], [720, 780]], [510, 1020], [[570, 660], [810, 870]], [540, 990], 45], [[660, 720], [870, 990]], "You’re both at work from 540 to 990. 660 to 720 is an hour. 780 to 810 is only 30 minutes, so it’s left out. After 870 nobody’s busy until 990."], ["Empty diaries", [[], [480, 720], [], [600, 900], 30], [[600, 720]], "Neither of you has anything booked, so it’s all the time that you’re both at work."]],
    cases: [["Never at work together", [[], [480, 600], [], [660, 900], 10], []], ["Exactly long enough", [[[600, 630]], [600, 660], [], [540, 1020], 30], [[630, 660]]], ["A short booking inside a long one", [[[540, 720]], [540, 780], [[560, 580]], [540, 780], 60], [[720, 780]]], ["A booking after one of you’s gone home", [[[620, 700]], [540, 720], [], [540, 600], 30], [[540, 600]]], ["A booking from before you start", [[[400, 500]], [480, 600], [], [450, 600], 20], [[500, 600]]], ["One starts as the other ends", [[[540, 600]], [540, 700], [[600, 660]], [540, 700], 40], [[660, 700]]], ["Not one gap", [[[540, 700]], [540, 960], [[690, 960]], [540, 960], 1], []]],
    big: { says: "350 bookings each", args: () => [Array.from({ length: 350 }, (_, i) => [4 * i, 4 * i + 1]), [0, 1440], Array.from({ length: 350 }, (_, i) => [4 * i + 2, 4 * i + 3]), [0, 1440], 1] },
    summary: "Walk both diaries together, and remember the minute from which nobody’s busy.",
    practises: ["Take from two ordered lists, always whichever comes next", "Find the gaps by remembering the latest end so far"],
    hints: ["If all the bookings were in one diary, in order of when they start, how would you spot a gap?", "It doesn’t matter whose booking it is. Keep one time: the minute from which you’re both free, as far as you know.", "Take whichever booking starts next, from either diary. Is the time between your free minute and its start long enough? Then move the free minute on to its end, but never back."],
    why: "Finding each person’s free time and then comparing every gap of one with every gap of the other works, but it’s n × m comparisons, and nearly all of them are hours apart. Turn it round and look at the bookings. A minute’s free when nobody has a booking, and it makes no difference whose booking it is. So treat both diaries as one. They’re each in order, so you never sort: compare the two at the front and take the earlier. Keep the minute from which you’re both free. It starts when the later of you gets in. If the next booking starts far enough after that, you’ve got a gap. Then the free minute moves to that booking’s end. Two things trip people up. A short booking can sit inside a long one, so the free minute moves to the later of the two ends and never goes back. And a booking can start after somebody’s gone home, so a gap stops at closing time if that’s sooner. Don’t forget the time after the last booking.",
    steps: ["The later start’s 540 and the earlier finish is 990. So the free minute starts at 540.", "540 to 600 leaves no gap, and moves it to 600. 570 to 660 starts before that, and moves it to 660.", "720 to 780 is next. From 660 to 720 is 60 minutes, so keep it. Move to 780.", "810 to 870 is next. From 780 to 810 is only 30, so don’t. Move to 870.", "No more bookings. From 870 until 990 is 120 minutes, so keep that too."],
    time: "O(n + m)", room: "O(1) besides the answer", approach: "intervals", lessons: ["greedy-intervals", "technique-sequence-cursors"],
    javascript: `function allFree(mine, myDay, yours, yourDay, minutes) {
  const closes = Math.min(myDay[1], yourDay[1]), out = [];
  let freeFrom = Math.max(myDay[0], yourDay[0]);
  let i = 0, j = 0;
  while (i < mine.length || j < yours.length) {
    let next;
    if (j === yours.length || (i < mine.length && mine[i][0] <= yours[j][0])) {
      next = mine[i];
      i++;
    } else {
      next = yours[j];
      j++;
    }
    const until = Math.min(next[0], closes);
    if (until - freeFrom >= minutes) out.push([freeFrom, until]);
    freeFrom = Math.max(freeFrom, next[1]);
  }
  if (closes - freeFrom >= minutes) out.push([freeFrom, closes]);
  return out;
}`,
    python: `def allFree(mine, my_day, yours, your_day, minutes):
    closes, out = min(my_day[1], your_day[1]), []
    free_from = max(my_day[0], your_day[0])
    i = j = 0
    while i < len(mine) or j < len(yours):
        if j == len(yours) or (i < len(mine) and mine[i][0] <= yours[j][0]):
            start, end = mine[i]
            i += 1
        else:
            start, end = yours[j]
            j += 1
        until = min(start, closes)
        if until - free_from >= minutes:
            out.append([free_from, until])
        free_from = max(free_from, end)
    if closes - free_from >= minutes:
        out.append([free_from, closes])
    return out`,
  }),
  make({
    id: "water-down-ledges", title: "Water down the ledges", category: "Arrays", difficulty: "Very hard", fn: "whereItLands", takes: ["ledges", "tap"],
    ask: "Water runs down a wall that has ledges on it, and splits in half every time it lands on one. How much of it ends up in each bucket at the bottom?",
    exactly: "You’re given a grid of 1s and 0s, top row first, where 1 is a piece of ledge and 0 is a gap. You’re also given the column that a tap drips into from above the top row, counting from 0. There’s a bucket under each column. Water falls straight down. If it comes to a 0, it falls through to the next row. If it lands on a 1, half of it runs left along the ledge and half runs right, each as far as the nearest 0 in that row, and falls through there. If there’s no 0 between it and the side of the wall, that half runs off the side and is lost. Ledges are thin, so the row above never gets in the way. Return what’s in each bucket, from left to right, as a percentage of all the water. Don’t round anything.",
    limits: ["1 ≤ rows ≤ 30", "1 ≤ columns ≤ 200", "0 ≤ tap < columns"],
    examples: [["Three rows of ledges", [[[0, 0, 1, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, 1, 0]], 2], [25, 37.5, 0, 0, 37.5], "Half goes each way at the top. The left half splits again, so 25 lands in the first bucket. The other 75 meets the bottom ledge and shares itself between its two ends."], ["Off the side", [[[1, 1, 0]], 0], [0, 0, 50], "Half runs left and straight off the wall. The other half runs right, over both pieces of ledge, and falls through the gap."]],
    cases: [["No ledges", [[[0, 0, 0], [0, 0, 0]], 1], [0, 100, 0]], ["A ledge right across", [[[1, 1]], 0], [0, 0]], ["One column, and it’s blocked", [[[0], [1]], 0], [0]], ["Two halves meet again", [[[0, 1, 0], [1, 0, 1]], 1], [0, 50, 0]], ["Running along under another ledge", [[[0, 1, 0, 0], [1, 1, 1, 0]], 0], [0, 0, 0, 50]], ["Pegs in a triangle", [[[0, 0, 0, 1, 0, 0, 0], [0, 0, 1, 0, 1, 0, 0], [0, 1, 0, 1, 0, 1, 0]], 3], [12.5, 0, 37.5, 0, 37.5, 0, 12.5]], ["It misses every ledge", [[[1, 0, 1], [1, 0, 1]], 1], [0, 100, 0]]],
    big: { says: "26 rows of pegs", args: () => [Array.from({ length: 26 }, (_, row) => Array.from({ length: 60 }, (_, column) => (row + column) % 2)), 29] },
    summary: "Forget the separate drips. All that matters is how much water’s above each column in this row.",
    practises: ["Keep one total for each place instead of following every path", "Carry something along a row until there’s somewhere to put it down"],
    hints: ["Two lots of water arrive at the same place by different routes. Is there any reason to follow them separately after that?", "Keep one list: how much water’s falling into each column of this row. How do you get the next row’s list from it?", "Go along the row from left to right, carrying what’s running right. A piece of ledge adds half its water to what you’re carrying, and a gap takes it all. Then do the same from right to left."],
    why: "Following each drip and splitting it in two at every ledge doubles the work with every row, so 26 rows could mean 67 million drips. But once two lots of water are in the same column of the same row, nothing tells them apart. So add them together, and keep one number for each column. That’s everything the next row needs to know. For a single row, you could walk out from each wet piece of ledge to find its gaps, but on a long ledge you’d walk the same way over and over. Carry the water instead. Going right, pick up half of what lands on each piece, and when you come to a gap, tip it all in. Going left does the other halves. Whatever you’re still carrying at the side of the wall is lost. Watch two things. Write into a fresh list, or water you’ve already moved would get moved again. And water that falls straight through a gap must be added in one of the two passes, not both.",
    steps: ["100 starts above column 2. Row 0 has a ledge there, so 50 runs right into column 3 and 50 runs left into column 1.", "In row 1 there’s a ledge at column 1. 25 goes to column 0 and 25 to column 2. The 50 in column 3 falls through.", "Row 2 has a ledge at columns 2 and 3, with 25 on one and 50 on the other. Going right, you pick up 12.5 and then 25, and tip 37.5 into column 4.", "Going left, you pick up 25 and then 12.5, and tip 37.5 into column 1. The 25 in column 0 falls through.", "The buckets have 25, 37.5, 0, 0 and 37.5. That’s 100, so none was lost."],
    time: "O(r × c)", room: "O(c)", approach: "build", lessons: ["technique-grid-counting-dp", "technique-dp-state-design"],
    javascript: `function whereItLands(ledges, tap) {
  const columns = ledges[0].length;
  let water = new Array(columns).fill(0);
  water[tap] = 100;
  for (const row of ledges) {
    const next = new Array(columns).fill(0);
    let running = 0;
    for (let i = 0; i < columns; i++) {
      if (row[i] === 1) running += water[i] / 2;
      else {
        next[i] = water[i] + running;
        running = 0;
      }
    }
    running = 0;
    for (let i = columns - 1; i >= 0; i--) {
      if (row[i] === 1) running += water[i] / 2;
      else {
        next[i] += running;
        running = 0;
      }
    }
    water = next;
  }
  return water;
}`,
    python: `def whereItLands(ledges, tap):
    columns = len(ledges[0])
    water = [0] * columns
    water[tap] = 100
    for row in ledges:
        after = [0] * columns
        running = 0
        for i in range(columns):
            if row[i] == 1:
                running += water[i] / 2
            else:
                after[i] = water[i] + running
                running = 0
        running = 0
        for i in range(columns - 1, -1, -1):
            if row[i] == 1:
                running += water[i] / 2
            else:
                after[i] += running
                running = 0
        water = after
    return water`,
  }),
  make({
    id: "canes-for-a-bed", title: "The smallest bed between canes", category: "Arrays", difficulty: "Very hard", fn: "smallestBed", takes: ["canes"],
    ask: "Someone’s left canes stuck in the ground. You want to run string round four of them to mark out a bed with level sides. What’s the smallest one you can make?",
    exactly: "Given a list of [across, up] places, all different, find the rectangle with the smallest area that has a cane at each of its four corners. Its sides have to run straight across and straight up, not at a tilt, and it has to have some width and some height. It doesn’t matter if there are other canes inside it or along its sides. Return the area, which is its width times its height, or 0 if there isn’t one.",
    limits: ["0 ≤ canes.length ≤ 1,000", "Every number is between −10,000 and 10,000", "No two canes are in the same place"],
    examples: [["Three beds to choose from", [[[1, 1], [3, 4], [6, 1], [1, 4], [2, 2], [3, 1], [6, 4]]], 6, "From [1, 1] to [3, 4] it’s 2 wide and 3 tall, which is 6. The other two come to 9 and 15. The cane at [2, 2] isn’t any use."], ["All at a tilt", [[[1, 0], [0, 1], [1, 2], [2, 1]]], 0, "They do make a square, but it’s standing on its corner, and the sides have to be level."]],
    cases: [["No canes", [[]], 0], ["A corner missing", [[[0, 0], [0, 2], [2, 0]]], 0], ["Below 0", [[[-2, -2], [1, 0], [-2, 0], [1, -2]]], 6], ["All in one line", [[[0, 0], [0, 1], [0, 2], [0, 3]]], 0], ["Long and thin wins", [[[0, 0], [0, 3], [3, 0], [3, 3], [10, 0], [10, 1], [15, 0], [15, 1]]], 5], ["Three rows of three", [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]]], 1], ["The small one comes last", [[[0, 0], [9, 9], [0, 9], [9, 0], [2, 9], [2, 0]]], 18]],
    big: { says: "144 canes", args: () => [Array.from({ length: 144 }, (_, i) => [(i % 12) ** 2, 7 * Math.floor(i / 12)])] },
    summary: "Two opposite corners tell you where the other two have to be.",
    practises: ["Pick the pair that fixes everything else", "Look a place up instead of searching the list for it"],
    hints: ["You could try every four canes. But how many corners do you need to know before you can work out the rest?", "Take two canes as opposite corners, one low on the left and one high on the right. Where would the other two be?", "Put every cane in a set. For each pair like that, look up the other two corners. If they’re both there, compare the area with your best."],
    why: "Every set of four canes is about n⁴ tries, and even three loops do far more than you need. Two corners are enough, as long as they’re opposite ones. Two that share a side only tell you the width, and the height could be anything. But if one’s at the bottom left and the other’s at the top right, both sides are fixed, and the missing corners take one part from each: this one’s across with that one’s up, and the other way round. A set tells you in one step if they’re there. That makes it n² pairs with two lookups each. Only look at pairs where the second’s further across and further up. That one check does three jobs. It stops you using two canes in a straight line, which would make a bed with no area. It leaves out the other diagonal. And it means each bed’s found once, not four times. Start your best at something bigger than any bed, and remember to give back 0 if nothing ever beat it.",
    steps: ["Put all seven canes in a set.", "[1, 1] and [3, 4] could be opposite corners. The others would be [1, 4] and [3, 1], and they’re both there. 2 × 3 is 6.", "[1, 1] and [2, 2] would need [1, 2] and [2, 1]. They aren’t there.", "[1, 1] and [6, 4] work: 5 × 3 is 15. [3, 1] and [6, 4] work too: 3 × 3 is 9.", "Nothing else fits, so it’s 6."],
    time: "O(n²)", room: "O(n)", approach: "hash", lessons: ["technique-hash-membership", "challenge-two-sum"],
    javascript: `function smallestBed(canes) {
  // One number for each place, so a set can hold it.
  const place = (across, up) => across * 100000 + up;
  const there = new Set(canes.map(([across, up]) => place(across, up)));
  let best = Infinity;
  for (const [left, bottom] of canes) {
    for (const [right, top] of canes) {
      if (right <= left || top <= bottom) continue;
      if (there.has(place(left, top)) && there.has(place(right, bottom))) {
        best = Math.min(best, (right - left) * (top - bottom));
      }
    }
  }
  return best === Infinity ? 0 : best;
}`,
    python: `def smallestBed(canes):
    there = {(across, up) for across, up in canes}
    best = float("inf")
    for left, bottom in canes:
        for right, top in canes:
            if right <= left or top <= bottom:
                continue
            if (left, top) in there and (right, bottom) in there:
                best = min(best, (right - left) * (top - bottom))
    return 0 if best == float("inf") else best`,
  }),
  make({
    id: "trees-in-line", title: "Trees in a straight line", category: "Arrays", difficulty: "Very hard", fn: "mostInLine", takes: ["trees"],
    ask: "You’re looking down on an orchard from above. What’s the most trees that stand on one dead straight line?",
    exactly: "Given a list of [across, up] places, all different, return the largest number of them that lie on a single straight line. The line can run in any direction and goes on for ever both ways. The trees on it don’t have to be evenly spaced, or next to each other in the list. Any two trees make a line. With one tree return 1, and with none return 0.",
    limits: ["0 ≤ trees.length ≤ 300", "Every number is between −1,000 and 1,000", "No two trees are in the same place"],
    examples: [["Four of the six", [[[0, 0], [1, 2], [2, 4], [3, 3], [4, 8], [5, 1]]], 4, "[0, 0], [1, 2], [2, 4] and [4, 8] are all on it: every step across is two steps up. Coming down through [2, 4] there are only three."], ["Straight up", [[[0, 0], [0, 5], [3, 0], [0, 9]]], 3, "Three of them are 0 across. That line goes straight up, so it doesn’t move across at all."]],
    cases: [["No trees", [[]], 0], ["One tree", [[[4, 4]]], 1], ["Two trees", [[[1, 5], [9, -2]]], 2], ["Downhill, through 0", [[[-2, 2], [0, 0], [2, -2], [1, 1]]], 3], ["Two lines side by side", [[[0, 0], [1, 1], [2, 2], [0, 1], [1, 2]]], 3], ["Uneven gaps", [[[10, 15], [0, 0], [4, 6], [2, 3]]], 4], ["So nearly in line", [[[0, 0], [999, 1000], [998, 999]]], 2]],
    big: { says: "150 trees", args: () => [Array.from({ length: 150 }, (_, i) => [((i * 37) % 1601) % 40, Math.floor(((i * 37) % 1601) / 40)])] },
    summary: "Stand at one tree. Any others in the same direction are on the same line.",
    practises: ["Turn “on the same line” into “the same direction from here”", "Write a direction so that equal ones always look the same"],
    hints: ["Stand at one tree and look at all the others. When are two of them on the same line through you?", "Two that are in the same direction, or in exactly opposite ones. So count the directions.", "2 across and 4 up is the same direction as 1 across and 2 up. Divide both by the biggest number that goes into both, and turn it round if it points left. Then you can count them in a map."],
    why: "Taking every pair of trees and checking all the rest against their line is about n³. Fix one tree instead. Every line through it is only a direction, so the others can be sorted into directions in one pass. The biggest group, and the tree you’re standing at, is the best line through that tree. Do that from every tree and you can’t miss the best line, because you’ll stand on it. You only need the trees later in the list, since the first tree on any line sees all the rest. The hard part’s giving a direction a name. Dividing up by across fails when across is 0, and decimals can make two lines that are very nearly the same look equal, or two equal ones look different. So keep two whole numbers. Divide both by their biggest shared factor, so 2 and 4 become 1 and 2. Then turn round any that point left, or straight down, because they’re the same line. Start your count at 1, for a tree by itself.",
    steps: ["Stand at [0, 0]. [1, 2] is 1 across and 2 up.", "[2, 4] shares a factor of 2, so it’s 1 and 2 as well. [3, 3] is 1 and 1.", "[4, 8] shares a factor of 4, so that’s 1 and 2 again. [5, 1] is 5 and 1.", "1 and 2 came up three times. With [0, 0] itself, that’s 4.", "Stand at [2, 4] and look at the later ones. [3, 3] and [5, 1] are both 1 across and 1 down, which makes 3. Nothing beats 4."],
    time: "O(n² log m) for places up to m", room: "O(n)", approach: "hash", lessons: ["technique-hash-membership", "technique-frequency-signatures"],
    javascript: `function sharedFactor(a, b) {
  while (b !== 0) {
    const rest = a % b;
    a = b;
    b = rest;
  }
  return a;
}

function mostInLine(trees) {
  let best = Math.min(trees.length, 1);
  for (let i = 0; i < trees.length; i++) {
    const counts = new Map();
    for (let j = i + 1; j < trees.length; j++) {
      let x = trees[j][0] - trees[i][0], y = trees[j][1] - trees[i][1];
      const factor = sharedFactor(Math.abs(x), Math.abs(y));
      x /= factor;
      y /= factor;
      if (x < 0 || (x === 0 && y < 0)) {
        x = -x;
        y = -y;
      }
      // One number for each direction, so a map can count it.
      const direction = x * 10000 + y;
      const count = (counts.get(direction) ?? 0) + 1;
      counts.set(direction, count);
      best = Math.max(best, count + 1);
    }
  }
  return best;
}`,
    python: `def sharedFactor(a, b):
    while b != 0:
        a, b = b, a % b
    return a


def mostInLine(trees):
    best = min(len(trees), 1)
    for i in range(len(trees)):
        counts = {}
        for j in range(i + 1, len(trees)):
            x, y = trees[j][0] - trees[i][0], trees[j][1] - trees[i][1]
            factor = sharedFactor(abs(x), abs(y))
            x, y = x // factor, y // factor
            if x < 0 or (x == 0 and y < 0):
                x, y = -x, -y
            counts[(x, y)] = counts.get((x, y), 0) + 1
            best = max(best, counts[(x, y)] + 1)
    return best`,
  }),
  make({
    id: "three-warmest", title: "The three warmest days", category: "Searching", difficulty: "Easy", fn: "threeWarmest", takes: ["temperatures"],
    ask: "Somebody’s written down the temperature every day. What were the three warmest, starting with the coolest of the three?",
    exactly: "Given a list of at least three whole numbers, return the three largest, smallest of the three first. They have to come from three different places in the list. So if a number’s there twice, it can be in the answer twice. Go through the list once, and don’t put it in order or change it.",
    limits: ["3 ≤ temperatures.length ≤ 100,000", "Every number is between −100 and 100"],
    examples: [["The same twice", [[14, 9, 21, 17, 21, 12]], [17, 21, 21], "21 turns up on two different days, so it takes two of the three places. The next warmest after those is 17."], ["Freezing all week", [[-6, -2, -11, -4]], [-6, -4, -2], "Nearer to 0 is warmer, so −2 is the warmest, then −4, then −6. The −11 misses out."]],
    cases: [["Only three days", [[3, 1, 2]], [1, 2, 3]], ["All the same", [[7, 7, 7, 7]], [7, 7, 7]], ["Warmest at the start", [[9, 8, 7, 1, 2]], [7, 8, 9]], ["Warmer every day", [[1, 2, 3, 4, 5]], [3, 4, 5]], ["The last day only makes third", [[10, 20, 30, 11]], [11, 20, 30]], ["The last day makes second", [[10, 20, 30, 25]], [20, 25, 30]], ["Around 0", [[-1, 0, -3, 0, -2]], [-1, 0, 0]]],
    summary: "Keep a podium with three places, and shuffle everyone down when somebody new gets on.",
    practises: ["Carry a few answers along instead of only one", "Move things down in the right order, so none of them gets lost"],
    hints: ["How would you find only the warmest day, in one go through the list?", "Do the same with three places: first, second and third. When a new day comes, which places could it take?", "If it beats first, then second becomes third and first becomes second. Work out which one has to move before the others, so that you don’t write over something you still need."],
    why: "You could put the whole list in order and take the last three, but that sorts every number when you only care about three, and it needs a copy. Think of a podium instead. It always holds the best three you’ve seen so far. Each new day is checked against first place, then second, then third, and it takes the first place that it beats. Whoever was there moves down one, and whoever was third drops off. That’s three questions at most for each day, so it’s one pass. Two things catch people out. The first is the order you move things in. Third takes second’s number before second takes first’s, or you’d copy the same number down twice. The second is what you start with. If the places start at 0, a freezing week gives you three zeroes that never happened, so start them lower than any number could be. A day that’s level with first isn’t warmer than it, so it carries on and tries for second, and that’s how the same number gets in twice.",
    steps: ["14 goes first. 9 isn’t warmer than 14, so it’s second.", "21 beats 14. 9 moves down to third, 14 to second, and 21 is first.", "17 doesn’t beat 21, but it beats 14. 14 moves to third, and the 9 drops off.", "The other 21 doesn’t beat 21, but it beats 17. 17 moves to third, and the 14 drops off.", "12 beats nobody. From third to first, that’s 17, 21, 21."],
    time: "O(n)", room: "O(1)", lessons: ["linear-search", "technique-heap-top-k"],
    javascript: `function threeWarmest(temperatures) {
  let first = -Infinity, second = -Infinity, third = -Infinity;
  for (const today of temperatures) {
    if (today > first) {
      third = second;
      second = first;
      first = today;
    } else if (today > second) {
      third = second;
      second = today;
    } else if (today > third) {
      third = today;
    }
  }
  return [third, second, first];
}`,
    python: `def threeWarmest(temperatures):
    first = second = third = float("-inf")
    for today in temperatures:
        if today > first:
            third = second
            second = first
            first = today
        elif today > second:
            third = second
            second = today
        elif today > third:
            third = today
    return [third, second, first]`,
  }),
  make({
    id: "price-board", title: "The framer’s price board", category: "Searching", difficulty: "Medium", fn: "findPrice", takes: ["board", "price"],
    ask: "A picture framer has a board of prices. Wider frames cost more, and so do taller ones. Which size costs exactly what you’ve got to spend?",
    exactly: "Given a grid of whole numbers and a price, return where the price is, as [row, column], both counting from 0. Along every row the numbers go up from left to right, and down every column they go up from top to bottom. No number’s on the board twice. A row can start lower than the row above it ended. If the price isn’t there, or the board’s empty, return an empty list.",
    limits: ["0 ≤ rows, columns ≤ 1,000", "Every number is between −1,000,000 and 1,000,000"],
    examples: [["On the bottom row", [[[4, 7, 11, 15], [6, 9, 14, 20], [10, 13, 18, 24]], 13], [2, 1], "13 is in row 2, column 1. Notice that row 0 already goes up to 15, so you can’t tell the row by looking down the first column."], ["Not on the board", [[[1, 3], [2, 5]], 4], [], "4 would fit between 3 and 5, or between 2 and 5, but it isn’t in either place."]],
    cases: [["An empty board", [[], 3], []], ["One price, and it’s right", [[[5]], 5], [0, 0]], ["Top right", [[[1, 2, 3], [4, 5, 6]], 3], [0, 2]], ["Bottom left", [[[1, 4, 6], [2, 5, 8], [3, 7, 9]], 3], [2, 0]], ["Cheaper than all of them", [[[4, 5], [6, 7]], 1], []], ["Dearer than all of them", [[[4, 5], [6, 7]], 9], []], ["A single column", [[[-3], [0], [8]], 0], [1, 0]], ["In the middle of everything", [[[1, 2, 3], [4, 6, 7], [5, 8, 9]], 6], [1, 1]]],
    big: { says: "80 rows of 80", args: () => [Array.from({ length: 80 }, (_, row) => Array.from({ length: 80 }, (_, column) => (row + column) * 1000 + row)), 79079] },
    summary: "Start in a corner where one way’s cheaper and the other way’s dearer.",
    practises: ["Find the place where every look tells you which way to go", "Rule out a whole row or column with one comparison"],
    hints: ["Stand on any price that’s too high. What does that tell you about the ones below it and to its right?", "Now pick a corner. From the top left, both ways get dearer, so being too low doesn’t tell you which way to go. Is there a corner that does?", "Start at the top right. If it’s too dear, forget that column and go left. If it’s too cheap, forget that row and go down."],
    why: "Looking at every price is r × c looks and takes no notice of the order. Halving each row in turn is better, but it still treats the rows as if they had nothing to do with each other. The trick’s where you stand. At the top left, both ways out get dearer, so a price that’s too low leaves you with a choice. At the top right, left is cheaper and down is dearer, so there’s only ever one way to go. Say the price there’s too high. Everything below it is higher still, so that whole column’s out. Say it’s too low. Everything to its left is lower still, so that whole row’s out. Either way you lose a row or a column for good, and what’s left is a smaller board with a new top right corner. So you make at most r + c moves. If you walk off the edge, there’s nothing left for it to be in. Bottom left works too, for the same reason. The other two corners don’t.",
    steps: ["You’re looking for 13. Start at the top right, on 15. It’s too dear, so that column’s out. Go left.", "11 is too cheap, so row 0 is out. Go down.", "14 is too dear, so that column’s out. Go left.", "9 is too cheap, so row 1 is out. Go down.", "That’s 13, at row 2, column 1. Five looks, on a board with 12 prices."],
    time: "O(r + c)", room: "O(1)", approach: "pointers", lessons: ["binary-search-invariants", "two-pointers"],
    javascript: `function findPrice(board, price) {
  if (board.length === 0) return [];
  let row = 0, column = board[0].length - 1;
  while (row < board.length && column >= 0) {
    const here = board[row][column];
    if (here === price) return [row, column];
    if (here > price) column--;
    else row++;
  }
  return [];
}`,
    python: `def findPrice(board, price):
    if len(board) == 0:
        return []
    row, column = 0, len(board[0]) - 1
    while row < len(board) and column >= 0:
        here = board[row][column]
        if here == price:
            return [row, column]
        if here > price:
            column -= 1
        else:
            row += 1
    return []`,
  }),
  make({
    id: "guest-book", title: "First and last in the guest book", category: "Searching", difficulty: "Hard", fn: "firstAndLast", takes: ["days", "day"],
    ask: "Visitors sign a guest book as they arrive, and write which day it is. Where are the first and last people who came on one particular day?",
    exactly: "Given a list of whole numbers in order from smallest to largest, with as many repeats as you like, and one number to look for, return the first and last places where it is, as [first, last], counting from 0. If it’s only there once, both are the same. If it isn’t there, return an empty list. There can be thousands who came on the same day, so don’t look at all of them.",
    limits: ["0 ≤ days.length ≤ 100,000", "Every number is between −1,000,000 and 1,000,000"],
    examples: [["Three on day 4", [[2, 4, 4, 4, 7, 9], 4], [1, 3], "Places 1, 2 and 3 all say 4, so the first’s at 1 and the last’s at 3."], ["Nobody that day", [[1, 3, 5], 4], [], "4 would go between the 3 and the 5, but nobody came on day 4, so there’s no place to give back."]],
    cases: [["Nobody’s signed it", [[], 1], []], ["One visitor, the right day", [[8], 8], [0, 0]], ["Everyone came at once", [[6, 6, 6, 6], 6], [0, 3]], ["At the very start", [[1, 1, 2, 3], 1], [0, 1]], ["At the very end", [[1, 2, 3, 3], 3], [2, 3]], ["Only once, in the middle", [[1, 2, 5, 8, 9], 5], [2, 2]], ["After the last day", [[1, 2, 2], 7], []], ["Below 0", [[-5, -3, -3, 0], -3], [1, 2]]],
    big: { says: "6,000 visitors, all on one day", args: () => [Array.from({ length: 6000 }, () => 5), 5] },
    summary: "Look for the edge, not the number. Then do it again for the other edge.",
    practises: ["Keep halving after you’ve found one, to get to the first", "Use one search twice by changing what you ask it"],
    hints: ["Say you halve the list and land on the right day. How do you know if there’s an earlier one?", "Don’t stop there. Look for the first place that’s that day or later, and keep going left for as long as you can.", "That gives you the first one. The last one’s right before the first place that’s a later day, so ask the same question again with the next day."],
    why: "Halving finds one visitor from that day quickly, and then it’s tempting to walk left and right to the edges. But if everybody came on the same day, that walk’s the whole book, and you’re back to looking at all n. So ask a different question: where’s the first place that says this day or later? In an ordered list the answers go no, no, no, yes, yes, yes, and halving finds the first yes. The important part is that a match isn’t the end. It’s a yes, so the first yes is here or to the left, and you keep the middle in play by setting high to mid, not mid − 1. When low and high meet, that’s the edge. Now check it. It might be past the end of the list, or on a later day, and either one means nobody came. For the other edge, ask the same question with day + 1. That’s the first place after your day finishes, so the last one is one before it. Two searches, and no second way of halving to get wrong.",
    steps: ["Look for the first place that’s 4 or more. Between 0 and 6 the middle’s 3, and that’s a 4. So it’s at 3 or before.", "The middle’s now 1, and that’s a 4 too. So it’s at 1 or before.", "The middle’s 0, and that’s a 2. Too early, so it’s 1. It does say 4, so somebody came.", "Now the first place that’s 5 or more. The middle’s 3, a 4, which is too early. Then 5, a 9, which will do. Then 4, a 7, which will do.", "That’s place 4. One before it is 3, so it’s [1, 3]."],
    time: "O(log n)", room: "O(1)", approach: "search", lessons: ["technique-lower-bound", "binary-search-code", "binary-search-invariants"],
    javascript: `function firstFrom(days, day) {
  // The first place that's this day or later.
  let low = 0, high = days.length;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (days[mid] >= day) high = mid;
    else low = mid + 1;
  }
  return low;
}

function firstAndLast(days, day) {
  const first = firstFrom(days, day);
  if (first === days.length || days[first] !== day) return [];
  return [first, firstFrom(days, day + 1) - 1];
}`,
    python: `def firstFrom(days, day):
    # The first place that's this day or later.
    low, high = 0, len(days)
    while low < high:
        mid = low + (high - low) // 2
        if days[mid] >= day:
            high = mid
        else:
            low = mid + 1
    return low


def firstAndLast(days, day):
    first = firstFrom(days, day)
    if first == len(days) or days[first] != day:
        return []
    return [first, firstFrom(days, day + 1) - 1]`,
  }),
  make({
    id: "own-number", title: "The locker with the right number", category: "Searching", difficulty: "Hard", fn: "rightLocker", takes: ["labels"],
    ask: "Lockers in a corridor have numbers painted on them that go up as you walk along, but whoever did it skipped some. Which is the first locker whose number is its real place in the row?",
    exactly: "Given a list of different whole numbers in order from smallest to largest, return the first place that holds its own place number, counting from 0. So you’re looking for the first i where labels[i] is i. Numbers can be below 0, and there can be gaps between them. If no place holds its own number, return −1. The corridor’s long, so don’t look at every locker.",
    limits: ["0 ≤ labels.length ≤ 100,000", "Every number is between −1,000,000 and 1,000,000", "No number’s there twice"],
    examples: [["Two are right", [[-4, -1, 0, 3, 4, 9]], 3, "Place 3 holds 3 and place 4 holds 4. The first of them is 3."], ["Ahead all the way", [[1, 2, 5, 8]], -1, "Place 0 already holds 1, and the numbers never slow down enough for the places to catch up."]],
    cases: [["No lockers", [[]], -1], ["One locker, and it’s right", [[0]], 0], ["One locker, and it isn’t", [[5]], -1], ["Right from the start", [[0, 1, 2, 3]], 0], ["Right once, then ahead", [[0, 2, 4]], 0], ["Only the last", [[-3, -2, -1, 3]], 3], ["Behind all the way", [[-5, -4, -3]], -1], ["It jumps past", [[-2, -1, 1, 5, 6]], -1]],
    big: { says: "6,000 lockers", args: () => [Array.from({ length: 6000 }, (_, i) => (i < 4100 ? i - 3 : i))] },
    summary: "The numbers go up at least as fast as the places, so once they’re level or ahead they stay that way.",
    practises: ["Find a yes-or-no question whose answer only changes once", "Search for where something changes, then check what’s there"],
    hints: ["Pick a locker in the middle whose number’s less than its place. Could any locker to its left be right?", "Each step right adds 1 to the place. How much does it add to the number, at the very least?", "So “is the number at least as big as the place?” goes from no to yes once and never back. Halve to find the first yes, then see if it’s an exact match."],
    why: "Walking along and checking each one is n looks. The list’s in order, so there ought to be a way to skip, but it isn’t the usual one, because what you’re looking for changes with where you are. Compare how fast the two go up. The place goes up by exactly 1 each step. The numbers are whole and all different, so they go up by at least 1. That means a number can catch up with its place or get further ahead, but it can’t fall back. So ask each locker: is your number at least your place? It’s no for a while, and then yes for good. If anything’s an exact match, the first one is the very first yes, because before it they’re all behind. Halve to find that first yes, then check it. The list might have jumped from behind to ahead without ever being level, or never got to yes at all. None of this would hold if numbers could repeat: [−1, 1, 1, 1] goes from level to behind.",
    steps: ["Six lockers, so low is 0 and high is 6. The middle’s place 3, and it holds 3. That’s a yes, so high is 3.", "The middle’s place 1, and it holds −1. It’s behind, so everything up to there’s out. Low is 2.", "The middle’s place 2, and it holds 0. Still behind, so low is 3.", "Low and high have met at 3, so that’s the first yes. It holds 3, which is an exact match."],
    time: "O(log n)", room: "O(1)", approach: "search", lessons: ["technique-lower-bound", "binary-search-invariants"],
    javascript: `function rightLocker(labels) {
  let low = 0, high = labels.length;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (labels[mid] >= mid) high = mid;
    else low = mid + 1;
  }
  return low < labels.length && labels[low] === low ? low : -1;
}`,
    python: `def rightLocker(labels):
    low, high = 0, len(labels)
    while low < high:
        mid = low + (high - low) // 2
        if labels[mid] >= mid:
            high = mid
        else:
            low = mid + 1
    return low if low < len(labels) and labels[low] == low else -1`,
  }),
  make({
    id: "middle-of-two-lines", title: "The middle of two lines", category: "Searching", difficulty: "Very hard", fn: "middleHeight", takes: ["first", "second"],
    ask: "Two classes have each lined up by height for a photo. If they all stood in one line, how tall would the person in the middle be?",
    exactly: "Given two lists of whole numbers, each in order from smallest to largest, return the middle value of all of them together. If there’s an even number of people, there are two in the middle, so return the number halfway between them, which can end in .5. One list can be empty, but not both. The same height can turn up more than once. The lines are long, so do it without putting everybody into one line.",
    limits: ["0 ≤ first.length, second.length ≤ 100,000", "There’s at least one person altogether", "Every number is between −1,000,000 and 1,000,000"],
    examples: [["Seven people", [[120, 131, 140], [118, 125, 133, 150]], 131, "Together they’d be 118, 120, 125, 131, 133, 140, 150. The fourth of the seven is 131."], ["Two in the middle", [[10, 20], [30, 40]], 25, "There are four of them, so the middle’s between the 20 and the 30, which is 25."]],
    cases: [["One line’s empty", [[], [5]], 5], ["Empty, and an even number", [[1, 2], []], 1.5], ["Everyone’s the same height", [[2, 2], [2, 2, 2]], 2], ["One very tall person", [[100], [1, 3]], 3], ["One against six", [[7], [1, 2, 3, 4, 5, 6]], 4], ["The second line’s all shorter", [[8, 9, 10], [1, 2, 3]], 5.5], ["Below 0", [[-5, -2], [-1, 0]], -1.5], ["Taking turns", [[1, 3, 5, 7], [2, 4, 6, 8]], 4.5]],
    big: { says: "3,000 in each line", args: () => [Array.from({ length: 3000 }, (_, i) => 3 * i), Array.from({ length: 3000 }, (_, i) => 2 * i + 1)] },
    summary: "Work out how many of the shorter half come from one line, and the other line has to give the rest.",
    practises: ["Search for where to cut, instead of for a value", "Search the shorter list so that the other place is never off the end"],
    hints: ["Think of everybody in two halves, the shorter people and the taller. If you know how many of the shorter half come from the first line, what else do you know?", "Say you take too few from the first line. Then the next person in it is shorter than somebody you took from the second.", "Halve on how many to take from the line with fewer people. If the next one there is shorter than the last one you took from the other line, take more. Once the cut’s right, the middle’s at the edges of it."],
    why: "Letting both lines through one door until you’re halfway is right, and a fine first answer, but it’s O(n + m). You don’t need everybody in order. You only need to know who’s in the shorter half. That half has a fixed size, so once you’ve picked how many come from one line, the other line has to give the rest. That leaves one number to find. If the next person in your line is shorter than the last one taken from the other, you’ve taken too few. As you take more, that stops being true and never starts again, so you can halve to find the first cut where it’s stopped. Then everybody in the shorter half is no taller than anybody left out. The tallest of the shorter half is the middle, or one of the two, and the shortest of the rest is the other. Cut the line with fewer people. That keeps the place in the longer line on the list, whatever you guess. The edges are where this goes wrong: a cut can take nobody from a line or all of it, so look at a neighbour only if there is one.",
    steps: ["The first line’s got fewer people, so that’s the one to cut. The shorter half is 4 of the 7.", "You could take 0 to 3 from the first line. Try 1, which means 3 from the second. The next in the first line is 131, and the last you took from the second is 133. So you’ve taken too few.", "Try 2, which means 2 from the second. The next in the first line is 140, and the last from the second is 125. That’s fine, and 2 is the fewest that works.", "The shorter half is 120 and 131 from one line, and 118 and 125 from the other.", "Seven’s an odd number, so the answer’s the tallest of those: 131."],
    time: "O(log(min(n, m)))", room: "O(1)", approach: "search", lessons: ["technique-lower-bound", "binary-search-invariants", "challenge-merge-arrays"],
    javascript: `function middleHeight(first, second) {
  if (first.length > second.length) return middleHeight(second, first);
  const everyone = first.length + second.length, half = Math.floor((everyone + 1) / 2);
  let low = 0, high = first.length;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (first[mid] < second[half - mid - 1]) low = mid + 1;
    else high = mid;
  }
  // This many of the shorter half come from the second line.
  const rest = half - low;
  let tallest = -Infinity, shortest = Infinity;
  if (low > 0) tallest = Math.max(tallest, first[low - 1]);
  if (rest > 0) tallest = Math.max(tallest, second[rest - 1]);
  if (everyone % 2 === 1) return tallest;
  if (low < first.length) shortest = Math.min(shortest, first[low]);
  if (rest < second.length) shortest = Math.min(shortest, second[rest]);
  return (tallest + shortest) / 2;
}`,
    python: `def middleHeight(first, second):
    if len(first) > len(second):
        return middleHeight(second, first)
    everyone = len(first) + len(second)
    half = (everyone + 1) // 2
    low, high = 0, len(first)
    while low < high:
        mid = low + (high - low) // 2
        if first[mid] < second[half - mid - 1]:
            low = mid + 1
        else:
            high = mid
    # This many of the shorter half come from the second line.
    rest = half - low
    tallest, shortest = float("-inf"), float("inf")
    if low > 0:
        tallest = max(tallest, first[low - 1])
    if rest > 0:
        tallest = max(tallest, second[rest - 1])
    if everyone % 2 == 1:
        return tallest
    if low < len(first):
        shortest = min(shortest, first[low])
    if rest < len(second):
        shortest = min(shortest, second[rest])
    return (tallest + shortest) / 2`,
  }),
];
