import type { CodingProblem } from "../../coding";
import { make, numbers } from "../make";

/** A number puzzle, a row at a time, with 0 for a blank. */
const nines = (rows: string) => rows.split(" ").map((row) => [...row].map(Number));

export const problems: readonly CodingProblem[] = [
  make({
    id: "exact-money", title: "Exact money only", category: "Dynamic Programming", difficulty: "Medium", fn: "handfulsFor", takes: ["coins", "price"],
    ask: "The ticket machine doesn’t give change. How many different handfuls of coins come to exactly the price?",
    exactly: "Given the kinds of coin there are and a price, return how many different handfuls add up to exactly the price. You’ve got as many of each kind as you like. All that matters is how many of each kind are in your hand, so a 2 and then a 3 is the same handful as a 3 and then a 2. No two kinds are worth the same, and they can be listed in any order. A price of 0 has one handful, the empty one. If the price can’t be made, return 0.",
    limits: ["0 ≤ coins.length ≤ 20", "Every coin is between 1 and 5,000", "0 ≤ price ≤ 5,000", "The answer for this price, and for every smaller one, is at most 2,000,000,000"],
    examples: [["Three kinds", [[2, 3, 5], 10], 4, "5 + 5, then 5 + 3 + 2, then 3 + 3 + 2 + 2, then five 2s. There’s no other way to hold 10."], ["It can’t be made", [[4, 6], 9], 0, "4 and 6 are both even, so whatever you hold comes to an even number. It’s never 9."]],
    cases: [["Nothing to pay", [[3, 7], 0], 1], ["No coins at all", [[], 4], 0], ["Swapping them round isn’t new", [[1, 2], 3], 2], ["One kind, and it fits", [[5], 20], 1], ["A coin that’s too big", [[1, 50], 3], 1], ["Not in order", [[5, 1, 2], 6], 5], ["The price is one coin", [[7, 3], 7], 1], ["Four kinds", [[1, 5, 10, 25], 60], 73]],
    big: { says: "eight kinds, and a price of 500", args: () => [[1, 2, 5, 10, 20, 50, 100, 200], 500] },
    approach: "build",
    summary: "Let one kind of coin in at a time, and no handful ever gets counted twice.",
    practises: ["Keep an answer for every smaller amount", "Choose the order of two loops so that repeats can’t happen"],
    hints: ["You’ve got to pay 10. If there’s a 5 in your hand, how much is the rest of the handful worth?", "Start with only one kind of coin and count the handfuls for every amount up to the price. What changes when you let in a second kind?", "Go through the coins on the outside and the amounts on the inside. Each amount gains the handfuls for that amount take away the coin."],
    why: "Each number you keep is how many handfuls make that amount, using only the kinds you’ve let in so far. Before any are let in, only 0 can be made, and there’s one way: hold nothing. Now let in a coin worth 5. The new handfuls for 10 are the ones with at least one 5 in them. Take that 5 out and you’re left with a handful for 5, so add that count on. Going up through the amounts means the 5s you’ve already added are counted too, which is how you can use a coin more than once. The order of the loops is what trips people up. If you go through the amounts on the outside and ask which coin came last, then 2 + 3 and 3 + 2 are different answers. Letting coins in one kind at a time means every handful’s built in one order only.",
    steps: ["Amount 0 has one handful, and 1 to 10 have none.", "Let in the 2s. The amounts 2, 4, 6, 8 and 10 each have one handful.", "Let in the 3s. Amount 5 gets the one for 2, so it has 1. Amount 10 gets the one for 7, so it has 2.", "Let in the 5s. Amount 5 gets the one for 0, so it has 2.", "Then amount 10 gets those 2 as well as the 2 it had. That’s 4."],
    time: "O(price × kinds of coin)", room: "O(price)", lessons: ["coin-change", "dp-table-fill"],
    javascript: `function handfulsFor(coins, price) {
  const handfuls = new Array(price + 1).fill(0);
  handfuls[0] = 1;
  for (const coin of coins) {
    for (let amount = coin; amount <= price; amount++) {
      handfuls[amount] += handfuls[amount - coin];
    }
  }
  return handfuls[price];
}`,
    python: `def handfulsFor(coins, price):
    handfuls = [0] * (price + 1)
    handfuls[0] = 1
    for coin in coins:
        for amount in range(coin, price + 1):
            handfuls[amount] += handfuls[amount - coin]
    return handfuls[price]`,
  }),
  make({
    id: "heavier-each-time", title: "Each one heavier", category: "Dynamic Programming", difficulty: "Hard", fn: "heaviestPick", takes: ["weights"],
    ask: "Pumpkins sit in a row. Walk along once, and only pick one up if it’s heavier than the last one you took. Which ones weigh the most altogether?",
    exactly: "Given the weights of pumpkins in a row, choose some of them, in the order they stand, so that each weighs more than the one chosen before it. You can leave out as many as you like. Return the weights you chose, in that order, for the choice with the biggest total. If two choices weigh the same, take the one whose last pumpkin stands nearer the start of the row. If they end on the same pumpkin, compare the ones before it in the same way, and so on back. Return an empty list if there are no pumpkins.",
    limits: ["0 ≤ weights.length ≤ 2,000", "Every weight is between 1 and 100,000"],
    examples: [["Skip the 9", [[4, 9, 2, 6, 8, 3]], [4, 6, 8], "4 + 6 + 8 is 18. Taking the 9 looks good, but then nothing after it’s heavier, and 4 + 9 is only 13."], ["More isn’t always better", [[20, 3, 4, 5]], [20], "3, 4 and 5 is the longest choice, and it’s only 12. The 20 on its own beats it."]],
    cases: [["No pumpkins", [[]], []], ["Only one", [[6]], [6]], ["All the same", [[7, 7, 7]], [7]], ["Lighter every time", [[9, 6, 2]], [9]], ["Heavier every time", [[1, 2, 3]], [1, 2, 3]], ["A draw, so the one that ends first", [[5, 2, 3]], [5]], ["A draw that ends on the same one", [[3, 1, 2, 10]], [3, 10]], ["Two ways to start", [[10, 3, 4, 12, 11, 5, 20, 1]], [10, 12, 20]]],
    big: { says: "300 pumpkins", args: () => [numbers(300, 1, 1000)] },
    approach: "build",
    summary: "Ask what’s the most you could be carrying if you stopped at this one, then follow your notes back.",
    practises: ["Keep the best answer that ends at each place", "Write down where each answer came from, so you can walk it back"],
    hints: ["Suppose you knew the last pumpkin you were going to take. Which ones could’ve come before it?", "For each pumpkin, work out the most you could be carrying if that’s the last you take. The earlier ones have already been done.", "Beside each total, note which pumpkin came before. Start from the biggest total and follow the notes back."],
    why: "For each pumpkin, keep the most you could be carrying if that’s the last one you pick up. To work it out, look at every lighter one before it, take the best of their totals, and add this one’s weight. Those totals are finished already, because they’re all further back. It’s safe to forget everything else about how you got there: whatever comes next only cares how heavy the last one was. The best answer could end anywhere, so look through all the totals at the end, not only the last. To say which pumpkins, note beside each total the one it was built on, and follow the notes back. That comes out in reverse, so turn it round. Only changing your mind for a strictly bigger total is what keeps the earlier one when there’s a draw. Trying every choice instead would double the work with each pumpkin.",
    steps: ["4 has nothing before it: 4. The 9 can follow the 4: 13.", "Nothing before the 2 is lighter: 2.", "6 could follow the 4 or the 2. The 4 carries more: 10.", "8 could follow the 4, the 2 or the 6. After the 6 it’s 18.", "3 can only follow the 2: 5. So 18 is the most, and going back from the 8 gives 6, then 4. Turn that round."],
    time: "O(n²)", room: "O(n)", lessons: ["technique-dp-state-design", "recursion-to-memo"],
    javascript: `function heaviestPick(weights) {
  const most = [], before = [];
  let end = -1;
  for (let i = 0; i < weights.length; i++) {
    most[i] = weights[i];
    before[i] = -1;
    for (let j = 0; j < i; j++) {
      if (weights[j] < weights[i] && most[j] + weights[i] > most[i]) {
        most[i] = most[j] + weights[i];
        before[i] = j;
      }
    }
    if (end === -1 || most[i] > most[end]) end = i;
  }
  const chosen = [];
  for (let at = end; at !== -1; at = before[at]) chosen.push(weights[at]);
  return chosen.reverse();
}`,
    python: `def heaviestPick(weights):
    most, before = [], []
    end = -1
    for i, weight in enumerate(weights):
        most.append(weight)
        before.append(-1)
        for j in range(i):
            if weights[j] < weight and most[j] + weight > most[i]:
                most[i] = most[j] + weight
                before[i] = j
        if end == -1 or most[i] > most[end]:
            end = i
    chosen = []
    while end != -1:
        chosen.append(weights[end])
        end = before[end]
    chosen.reverse()
    return chosen`,
  }),
  make({
    id: "rain-on-the-wall", title: "Rain on a broken wall", category: "Dynamic Programming", difficulty: "Hard", fn: "waterLeft", takes: ["heights"],
    ask: "Some of a wall’s bricks have gone, so the top goes up and down. After a night of rain, how much water’s sitting in the dips?",
    exactly: "You’re given how many bricks tall the wall is at each place along it. Every place is 1 wide. Water fills each dip until it would run over the lower side, and anything that can run off either end of the wall does. Return how many brick-sized blocks of water are left. With fewer than three places, that’s always 0.",
    limits: ["0 ≤ heights.length ≤ 50,000", "Every height is between 0 and 10,000"],
    examples: [["One wide dip", [[3, 0, 2, 1, 4]], 6, "The 3 is the lower side, so water comes up to 3 all the way across. That’s 3 over the 0, 1 over the 2 and 2 over the 1."], ["Nowhere to sit", [[1, 3, 5, 4]], 0, "It goes up and then down. There’s nothing taller on both sides of anywhere, so it all runs off."]],
    cases: [["No wall", [[]], 0], ["Only two places", [[5, 5]], 0], ["Level sides", [[4, 0, 4]], 4], ["It runs out over the low side", [[2, 0, 5]], 2], ["Two dips", [[3, 1, 3, 0, 2]], 4], ["Under water in the middle", [[5, 1, 3, 1, 5]], 10], ["Down, with a small dip", [[5, 4, 1, 2]], 1], ["Flat", [[3, 3, 3]], 0]],
    big: { says: "2,500 places", args: () => [numbers(2500, 0, 900)] },
    approach: "pointers",
    summary: "Water only cares about the tallest thing on each side, and the lower of those two settles it.",
    practises: ["Work out one place at a time instead of one dip at a time", "Swap two kept lists for two kept numbers"],
    hints: ["Forget the shape of the dips. Stand at one place. What decides how high the water is right there?", "It’s the tallest part on its left and the tallest on its right, and the lower of the two wins. Could you know both without looking each time?", "Come in from both ends, keeping the tallest you’ve met from each. Whichever side’s lower, that side’s next place can be settled now."],
    why: "Stand at one place. The water there comes up to the tallest part on its left or the tallest on its right, whichever’s lower, and you take off the bricks that are already there. Looking both ways from every place is n looks each time. You could write down the tallest so far in one pass from the left and one from the right, and that’s a good answer. But you can do it with two numbers. Come in from both ends, keeping the tallest met from each side. Say the left one’s lower. Then the right side has something at least that tall, however far off, so the next place on the left can only be held by the left number. Settle it and move in. You don’t need to know what’s in between. Take in the place’s own height before you work out its water, or a new tallest place would come out below 0.",
    steps: ["From the left, 3 is the tallest so far. It holds nothing.", "The right’s tallest is still 0, which is lower, so take the 4. Now the right’s is 4.", "The left’s 3 is lower. The next place is 0 tall, so it holds 3.", "Still the left. The 2 holds 1, so that’s 4 altogether.", "The 1 holds 2. That’s 6, and the two ends have met."],
    time: "O(n)", room: "O(1)", lessons: ["technique-prefix-suffix", "two-pointers"],
    javascript: `function waterLeft(heights) {
  let left = 0, right = heights.length - 1;
  let leftTall = 0, rightTall = 0, water = 0;
  while (left <= right) {
    if (leftTall <= rightTall) {
      leftTall = Math.max(leftTall, heights[left]);
      water += leftTall - heights[left];
      left++;
    } else {
      rightTall = Math.max(rightTall, heights[right]);
      water += rightTall - heights[right];
      right--;
    }
  }
  return water;
}`,
    python: `def waterLeft(heights):
    left, right = 0, len(heights) - 1
    left_tall = right_tall = water = 0
    while left <= right:
        if left_tall <= right_tall:
            left_tall = max(left_tall, heights[left])
            water += left_tall - heights[left]
            left += 1
        else:
            right_tall = max(right_tall, heights[right])
            water += right_tall - heights[right]
            right -= 1
    return water`,
  }),
  make({
    id: "crate-tower", title: "The tallest tower of crates", category: "Dynamic Programming", difficulty: "Hard", fn: "tallestTower", takes: ["crates"],
    ask: "A crate can only go on one that’s bigger in every direction. How tall a tower can you build?",
    exactly: "You’re given crates, each as [width, depth, height]. Put some of them in a tower, one on each level. A crate can go on another only if its width, its depth and its height are all smaller than those of the one under it. Crates can’t be turned, so width’s only ever compared with width, and depth with depth. There’s one of each crate you’re given. Return the height of the tallest tower. With no crates, return 0.",
    limits: ["0 ≤ crates.length ≤ 1,000", "Every width, depth and height is between 1 and 10,000"],
    examples: [["Three high", [[[4, 4, 3], [2, 3, 2], [3, 3, 4], [1, 1, 1]]], 6, "The one that’s 3 tall at the bottom, then the one that’s 2 tall, then the little one: 3 + 2 + 1. The 4 tall one only gets you 5. It’s 3 deep and so is the 2 tall one, so that can’t go on it."], ["As wide isn’t smaller", [[[5, 5, 5], [5, 4, 4]]], 5, "They’re both 5 wide, so neither can go on the other. The taller one on its own is the best you can do."]],
    cases: [["No crates", [[]], 0], ["Only one", [[[2, 3, 4]]], 4], ["Turning would help, but you can’t", [[[6, 3, 5], [2, 4, 3]]], 5], ["One tall thin one wins", [[[5, 5, 5], [1, 1, 20], [4, 4, 4], [3, 3, 3]]], 20], ["Smallest first", [[[1, 1, 1], [2, 2, 2], [3, 3, 3]]], 6], ["Two exactly the same", [[[2, 2, 2], [2, 2, 2]]], 2], ["Two want the same place", [[[6, 6, 6], [5, 2, 3], [2, 5, 4], [1, 1, 1]]], 11]],
    big: { says: "200 crates that all fit on each other", args: () => [Array.from({ length: 200 }, (_, i) => { const size = 1 + ((i * 71) % 200); return [size, size, size]; })] },
    approach: "build",
    summary: "Put them in an order where every crate comes after anything it could sit on, then build up from there.",
    practises: ["Find an order that means every smaller answer’s ready in time", "Keep the best answer that ends with each thing"],
    hints: ["Pick a crate to go on the very top. What do you need to know about the tower under it?", "If you go through them from widest to narrowest, everything a crate could sit on has already been done.", "For each crate, keep the tallest tower with that crate on top: its own height, and the tallest of the towers whose top crate it fits on."],
    why: "For each crate, keep the height of the tallest tower that has that crate on top. It’s the crate’s own height added to the tallest tower whose top crate is bigger in all three ways. That only works if those towers have been worked out already, and that’s what sorting is for. A crate has to be narrower than whatever’s under it, so going from widest to narrowest means anything it could sit on came earlier. You could go by depth or height instead, but one’s enough. You still have to check all three each time, because sorting only looked after one of them, and equal widths end up side by side. You also can’t keep adding the next one that fits. A crate that’s wide and flat might fit now and block three better ones, so every earlier crate gets a look. The best tower can end with any crate, so take the biggest of all the answers.",
    steps: ["From widest: 4, 4, 3, then 3, 3, 4, then 2, 3, 2, then 1, 1, 1.", "The first one’s a tower of 3.", "3, 3, 4 is taller than the first one, so it can’t go on it. A tower of 4.", "2, 3, 2 fits on the first: 5. It’s as deep as the second, so it can’t go there.", "1, 1, 1 fits on them all. The tallest is 5, so that makes 6."],
    time: "O(n²)", room: "O(n)", lessons: ["technique-dp-state-design", "recursion-to-memo"],
    javascript: `function fitsOn(top, under) {
  return top[0] < under[0] && top[1] < under[1] && top[2] < under[2];
}

function tallestTower(crates) {
  const order = [...crates].sort((a, b) => b[0] - a[0]);
  const tallest = [];
  let best = 0;
  for (let i = 0; i < order.length; i++) {
    let under = 0;
    for (let j = 0; j < i; j++) {
      if (fitsOn(order[i], order[j])) under = Math.max(under, tallest[j]);
    }
    tallest[i] = under + order[i][2];
    best = Math.max(best, tallest[i]);
  }
  return best;
}`,
    python: `def fitsOn(top, under):
    return top[0] < under[0] and top[1] < under[1] and top[2] < under[2]


def tallestTower(crates):
    order = sorted(crates, key=lambda crate: -crate[0])
    tallest = []
    best = 0
    for i, crate in enumerate(order):
        under = 0
        for j in range(i):
            if fitsOn(crate, order[j]):
                under = max(under, tallest[j])
        tallest.append(under + crate[2])
        best = max(best, tallest[i])
    return best`,
  }),
  make({
    id: "lost-spaces", title: "The printer lost the spaces", category: "Dynamic Programming", difficulty: "Hard", fn: "fewestSpaces", takes: ["digits", "known"],
    ask: "A printer ran some stock numbers together into one long line of digits. What’s the fewest spaces you could put back so that every piece is a stock number you know?",
    exactly: "You’re given the line of digits and the stock numbers you know, all as text. Return the fewest spaces that split the whole line into pieces that are all known numbers. Every digit has to be in a piece, and they stay in the order they’re in. You can use a known number as often as you like, or never, and it can start with a 0. If the whole line’s already a known number, that’s 0 spaces. If it can’t be done, return −1.",
    limits: ["1 ≤ digits.length ≤ 2,000", "0 ≤ known.length ≤ 200", "Each known number has between 1 and 50 digits, and they’re all different"],
    examples: [["The longest isn’t the best start", ["804715", ["8047", "80", "4715", "1", "5"]], 1, "“80 4715” takes one space. Starting with the longer 8047 leaves “1 5”, and that’s two."], ["A digit left over", ["9001", ["900", "90", "0"]], -1, "You can split up the 900, but nothing you know has a 1 in it. The last digit can’t go anywhere."]],
    cases: [["No spaces needed", ["555", ["5", "55", "555"]], 0], ["The same one over and over", ["4444", ["4"]], 3], ["It starts with 0", ["0071", ["007", "1", "00", "71"]], 1], ["You don’t know any", ["12", []], -1], ["The long one leads nowhere", ["12345", ["123", "12", "345"]], 1], ["Three pieces at best", ["777778", ["77", "777", "8"]], 2], ["One that’s longer than the line", ["31", ["314", "3", "1"]], 1]],
    big: { says: "300 digits that almost work", args: () => [`${"1".repeat(300)}2`, ["1", "11", "111", "1111"]] },
    approach: "build",
    summary: "Work out the fewest pieces for every length of the front, and the whole line’s the last one.",
    practises: ["Keep an answer for the front of a text at every length", "Tell “can’t be done” apart from a big number"],
    hints: ["Suppose you know the last piece. What’s left in front of it, and what do you want to know about that?", "The front of the line, up to some place, always has the same best answer, however you go on from there. Work it out once.", "Go along the places from the start. From each one you can reach, try every known number that fits there, and note how many pieces that makes."],
    why: "Each number you keep is the fewest known numbers that make exactly the first so many digits. Nothing at all takes 0 pieces. From a place you can reach, look for each known number that starts right there. If one fits, you can reach the place where it ends with one more piece, and you keep the smaller count if you’d been there already. By the time you stand at a place, every way of getting there has been tried, because pieces only go forwards. Grabbing the longest number each time feels right and isn’t: it can cost you more pieces later, or leave you with digits that don’t fit anything. Trying every split does work, but there are two choices after each digit, and it keeps asking about the same tail. Two things catch people out. A place you can’t reach needs a mark of its own, so it never gets built on. And spaces go between pieces, so there’s one fewer of them.",
    steps: ["The first 0 digits take 0 pieces.", "From the start of 804715, 80 fits and so does 8047. So 2 digits take 1 piece, and 4 digits take 1 piece.", "From place 2, 4715 fits. All 6 digits take 2 pieces.", "From place 4, the 1 fits: 5 digits take 2 pieces. From there the 5 fits, and that’d be 3 pieces for all 6.", "2 is better than 3. Two pieces have one space between them."],
    time: "O(digits × known numbers × their length)", room: "O(digits)", lessons: ["technique-boundary-feasibility-dp", "technique-dp-state-design"],
    javascript: `function fewestSpaces(digits, known) {
  const pieces = new Array(digits.length + 1).fill(Infinity);
  pieces[0] = 0;
  for (let i = 0; i < digits.length; i++) {
    if (pieces[i] === Infinity) continue;
    for (const number of known) {
      if (digits.startsWith(number, i)) {
        const end = i + number.length;
        pieces[end] = Math.min(pieces[end], pieces[i] + 1);
      }
    }
  }
  const fewest = pieces[digits.length];
  return fewest === Infinity ? -1 : fewest - 1;
}`,
    python: `def fewestSpaces(digits, known):
    never = float("inf")
    pieces = [never] * (len(digits) + 1)
    pieces[0] = 0
    for i in range(len(digits)):
        if pieces[i] == never:
            continue
        for number in known:
            if digits.startswith(number, i):
                end = i + len(number)
                pieces[end] = min(pieces[end], pieces[i] + 1)
    fewest = pieces[len(digits)]
    return -1 if fewest == never else fewest - 1`,
  }),
  make({
    id: "best-patch", title: "The best patch of the field", category: "Dynamic Programming", difficulty: "Hard", fn: "bestPatch", takes: ["field", "size"],
    ask: "A field’s marked out in squares, and each says how much you’d make or lose by digging there. You can rent one square patch, so many squares wide. What’s the most it could make?",
    exactly: "Given a grid of whole numbers with every row the same length, and a size, return the biggest total of any block that’s that many squares wide and that many tall. The block has to be completely inside the field. You have to rent one, so if every block loses money, return the one that loses least. The size is at least 1 and never bigger than the field’s width or height.",
    limits: ["1 ≤ rows, columns ≤ 250", "Every number is between −1,000 and 1,000", "1 ≤ size ≤ the smaller of rows and columns"],
    examples: [["Two by two", [[[1, -2, 3, 0], [4, 5, -1, 2], [0, 1, 6, -3]], 2], 11, "5, −1, 1 and 6 make 11. The block to its left, 4, 5, 0 and 1, only makes 10."], ["They all lose", [[[-5, -2], [-3, -4]], 1], -2, "You’ve got to rent one of them, and losing 2 is the least bad. Starting your best from 0 would get this wrong."]],
    cases: [["One square", [[[7]], 1], 7], ["The whole field", [[[1, 2], [3, 4]], 2], 10], ["Losing, two by two", [[[-1, -1, -1], [-1, -1, -4]], 2], -4], ["In the bottom corner", [[[0, 0, 0], [0, 5, 5], [0, 5, 5]], 2], 20], ["In the top corner", [[[9, 9, 0], [9, 9, 0], [0, 0, 0]], 2], 36], ["Wide and short", [[[1, 2, 3, 4, 5], [5, 4, 3, 2, 9]], 2], 20], ["One column", [[[1], [8], [2]], 1], 8], ["You can’t get round the hole", [[[3, 3, 3], [3, -50, 3], [3, 3, 3]], 2], -41]],
    big: { says: "60 by 60, and a patch 25 wide", args: () => { const all = numbers(3600, -50, 50); return [Array.from({ length: 60 }, (_, row) => all.slice(row * 60, row * 60 + 60)), 25]; } },
    approach: "totals",
    summary: "Know the total from the corner to everywhere, and any block’s four look-ups.",
    practises: ["Keep running totals in two directions at once", "Take away what you don’t want, and put back what you took twice"],
    hints: ["Two blocks side by side share nearly all their squares. How much of the adding up are you doing twice?", "In a row of numbers, a stretch is one running total take away another. What would a running total look like in a grid?", "Keep the total of everything above and to the left of each corner. A block is the big one, take away the strip above, take away the strip to the left, and put the overlap back."],
    why: "Each number you keep is the total of everything from the top left corner down to here. You can fill that in from the ones you’ve got: this square, add the total above, add the total to the left, and take away the part that’s in both of those, because you’ve counted it twice. Then any block comes from four of them. Start with the total down to its bottom right corner. Take away everything above the block, and take away everything to its left. The piece that’s above and to the left has gone twice, so put it back once. It’s the same four look-ups whether the block’s 2 wide or 200. Adding up every block from scratch is size × size sums for each one. An extra row and column of 0s round the edge means blocks that touch the side don’t need rules of their own. And start your best from below anything possible, because every total might be under 0.",
    steps: ["Totals from the corner, for the first row: 1, −1, 2, 2.", "For the second: 5, 8, 10, 12. The 8 is 5 for its own square, −1 from above and 5 from the left, take away the 1 that’s in both.", "For the third: 5, 9, 17, 16.", "The block that ends at the 6 starts from 17. Take away 2 for the row above it and 5 for the column to its left. Put back the 1. That’s 11.", "The other blocks come to 8, 5, 4, 10 and 4, so 11 is the best."],
    time: "O(rows × columns)", room: "O(rows × columns)", lessons: ["technique-prefix-suffix", "dp-table-fill"],
    javascript: `function bestPatch(field, size) {
  const rows = field.length, cols = field[0].length;
  const total = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
  let best = -Infinity;
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const above = total[r - 1][c], beside = total[r][c - 1];
      total[r][c] = field[r - 1][c - 1] + above + beside - total[r - 1][c - 1];
      if (r < size || c < size) continue;
      const over = total[r - size][c], left = total[r][c - size];
      best = Math.max(best, total[r][c] - over - left + total[r - size][c - size]);
    }
  }
  return best;
}`,
    python: `def bestPatch(field, size):
    rows, cols = len(field), len(field[0])
    total = [[0] * (cols + 1) for _ in range(rows + 1)]
    best = float("-inf")
    for r in range(1, rows + 1):
        for c in range(1, cols + 1):
            above, beside = total[r - 1][c], total[r][c - 1]
            total[r][c] = field[r - 1][c - 1] + above + beside - total[r - 1][c - 1]
            if r < size or c < size:
                continue
            over, left = total[r - size][c], total[r][c - size]
            best = max(best, total[r][c] - over - left + total[r - size][c - size])
    return best`,
  }),
  make({
    id: "two-zip-wires", title: "Two zip wires", category: "Dynamic Programming", difficulty: "Hard", fn: "biggestDrops", takes: ["heights"],
    ask: "Posts stand along a path. Put up two zip wires, one after the other, so that together they drop as far as they can. How far is that?",
    exactly: "Given the heights of posts in the order they stand, choose four different posts, going along the path. The first wire goes from the first of them to the second, and the second wire goes from the third to the fourth. Return the biggest you can make the first height take away the second, add the third, take away the fourth. A wire that goes uphill counts as minus, so the answer can be below 0. With fewer than four posts, return 0.",
    limits: ["0 ≤ heights.length ≤ 50,000", "Every height is between 0 and 1,000,000"],
    examples: [["Two good drops", [[5, 3, 9, 4, 8, 1]], 12, "From 9 down to 4 is 5, and from 8 down to 1 is 7. One long wire from the 9 to the 1 would only drop 8."], ["Uphill all the way", [[1, 2, 3, 4]], -2, "You’ve got to use all four: 1 − 2 + 3 − 4 is −2. Both wires go up, so they count against you."]],
    cases: [["No posts", [[]], 0], ["Only three", [[9, 1, 5]], 0], ["Exactly four", [[4, 1, 6, 2]], 7], ["Downhill all the way", [[10, 7, 4, 1]], 6], ["They can’t share a post", [[9, 8, 7, 0]], 8], ["All level", [[3, 3, 3, 3, 3]], 0], ["A long way apart", [[7, 0, 3, 3, 3, 3, 6, 1]], 12], ["It’s worth going up first", [[2, 3, 20, 1]], 18]],
    big: { says: "2,500 posts", args: () => [numbers(2500, 0, 100_000)] },
    approach: "build",
    summary: "Four choices in order need only four numbers: the best you can have after each choice.",
    practises: ["Split a choice of four into four small steps", "Update kept answers in an order that doesn’t use the same thing twice"],
    hints: ["Say you’ve picked the last post. What’s the one thing you’d want to know about the three before it?", "So you want the best of “first take away second, add third” so far. And to get that, you want the best of “first take away second” so far.", "Keep four bests, one for each number of posts chosen. At each post, see if it improves each of them, starting with the last."],
    why: "Keep four numbers as you walk. The first is the tallest post so far. The second is the best first wire so far. The third’s the best you can have with a wire up and a third post chosen. The last is the best with both wires up. A new post can improve each one, and all it needs is the number before it: the best with both up is the best with three chosen, take away this post. It’s safe to keep only the best at each stage, because the posts still to come add or take away the same amount whatever you did earlier. Trying every four posts is about n⁴ tries, and this is four small sums for each post. The catch is the order. Update the last number first. If you began with the tallest post, a new tall one could be the start and the end of the same wire, and the example with 9, 8, 7, 0 would say 9 when it should be 8.",
    steps: ["After 5 and 3, the best first post is 5 and the best wire’s 5 − 3, which is 2.", "The 9 as a third post makes 2 + 9 = 11. It’s also the new tallest.", "The 4 makes both wires 11 − 4 = 7. It also makes a better first wire: 9 − 4 is 5.", "The 8 as a third post makes 5 + 8 = 13.", "The 1 makes both wires 13 − 1 = 12, and that’s the end of the path."],
    time: "O(n)", room: "O(1)", lessons: ["technique-rolling-sequence-dp", "technique-dp-state-design"],
    javascript: `function biggestDrops(heights) {
  if (heights.length < 4) return 0;
  let first = -Infinity, wire = -Infinity, third = -Infinity, both = -Infinity;
  for (const height of heights) {
    both = Math.max(both, third - height);
    third = Math.max(third, wire + height);
    wire = Math.max(wire, first - height);
    first = Math.max(first, height);
  }
  return both;
}`,
    python: `def biggestDrops(heights):
    if len(heights) < 4:
        return 0
    first = wire = third = both = float("-inf")
    for height in heights:
        both = max(both, third - height)
        third = max(third, wire + height)
        wire = max(wire, first - height)
        first = max(first, height)
    return both`,
  }),
  make({
    id: "coloured-dice", title: "How many ways to roll it", category: "Dynamic Programming", difficulty: "Hard", fn: "waysToRoll", takes: ["dice", "sides", "total"],
    ask: "You’ve got some dice, each a different colour. In how many ways could they land so that they add up to the number you need?",
    exactly: "Given how many dice there are, how many sides each one has and the total you need, return how many ways the dice can land to make exactly that total. Every die shows a number from 1 up to its number of sides. The dice are different colours, so a red 1 and a blue 4 isn’t the same as a red 4 and a blue 1. If it can’t be done, return 0.",
    limits: ["1 ≤ dice ≤ 30", "1 ≤ sides ≤ 1,000", "0 ≤ total ≤ 2,000", "Altogether, the dice can land in at most 2,000,000,000 ways"],
    examples: [["Three dice with four sides", [3, 4, 6], 10, "If the last one shows 1, 2, 3 or 4, the other two need 5, 4, 3 or 2. They can do that in 4, 3, 2 and 1 ways, and that adds up to 10."], ["Too much to ask", [2, 6, 13], 0, "Two ordinary dice can’t make more than 12 between them, so there isn’t a single way to roll 13."]],
    cases: [["One die, and it’s on it", [1, 6, 4], 1], ["One die, and it isn’t", [1, 6, 7], 0], ["Less than one each", [3, 6, 2], 0], ["All of them on 1", [4, 6, 4], 1], ["All of them on the most", [3, 5, 15], 1], ["Dice with one side", [5, 1, 5], 1], ["A pair making 7", [2, 6, 7], 6], ["Three making 10", [3, 6, 10], 27], ["A total of 0", [2, 4, 0], 0]],
    big: { says: "ten dice with eight sides", args: () => [10, 8, 45] },
    approach: "build",
    summary: "Look at what the last die shows, and it’s the same question with one die fewer.",
    practises: ["Build the answers for one more thing out of the answers without it", "Keep only the row you still need"],
    hints: ["Cover up all the dice except one. If it shows a 3, what do the others have to add up to?", "So the ways with three dice come from the ways with two dice. And those come from the ways with one.", "Keep a row of ways for every total. For each new die, make a fresh row: each total adds up the old row’s answers for that total take away 1, take away 2, and so on up to the sides."],
    why: "Each number you keep is how many ways the dice rolled so far can make one total. With no dice, there’s one way to make 0 and none to make anything else. Now add a die. It has to show something, from 1 up to its sides. If it shows 3, the others have to make 3 less, and you’ve already written down how many ways they can. Those cases can’t overlap, because the new die only shows one number at a time, so add them all up. Each die needs a fresh row. If you change the old row as you go, some totals will already have this die in them and it’d get counted twice. Listing every roll instead means ten dice with eight sides land in over a billion ways. Notice how it differs from counting handfuls of coins, where swapping two round isn’t new. Here every die has its own turn, so the order comes for free.",
    steps: ["With no dice there’s 1 way to make 0.", "With one die, 1, 2, 3 and 4 can each be made 1 way.", "With two, 2 can be made 1 way, 3 in 2, 4 in 3 and 5 in 4.", "With three, 6 comes from 5, 4, 3 and 2 with two dice.", "4 + 3 + 2 + 1 is 10."],
    time: "O(dice × total × sides)", room: "O(total)", lessons: ["technique-dp-state-design", "technique-rolling-sequence-dp"],
    javascript: `function waysToRoll(dice, sides, total) {
  let ways = new Array(total + 1).fill(0);
  ways[0] = 1;
  for (let die = 1; die <= dice; die++) {
    const next = new Array(total + 1).fill(0);
    for (let sum = 1; sum <= total; sum++) {
      for (let shows = 1; shows <= sides && shows <= sum; shows++) {
        next[sum] += ways[sum - shows];
      }
    }
    ways = next;
  }
  return ways[total];
}`,
    python: `def waysToRoll(dice, sides, total):
    ways = [0] * (total + 1)
    ways[0] = 1
    for _ in range(dice):
        after = [0] * (total + 1)
        for amount in range(1, total + 1):
            for shows in range(1, min(sides, amount) + 1):
                after[amount] += ways[amount - shows]
        ways = after
    return ways[total]`,
  }),
  make({
    id: "fudge-cuts", title: "Cutting up the fudge", category: "Dynamic Programming", difficulty: "Hard", fn: "bestCuts", takes: ["prices", "length"],
    ask: "A shop pays a set price for each length of fudge. You’ve got one long bar. Which lengths should you cut it into to make the most money?",
    exactly: "The first price is what the shop pays for a piece 1 long, the second’s for a piece 2 long, and so on. It doesn’t buy anything longer than that. Cut the whole bar into whole-number lengths the shop buys, and return those lengths, smallest first, for the way that makes the most. You can have as many pieces of one length as you like, or leave the bar whole if the shop buys that length. If two ways make the same money, return the one whose first length is smaller. If those match, compare the second lengths, and so on. A bar with a length of 0 gives an empty list.",
    limits: ["1 ≤ prices.length ≤ 200", "0 ≤ length ≤ 1,000", "Every price is between 0 and 10,000"],
    examples: [["The best rate isn’t the best start", [[2, 7, 11, 13], 7], [2, 2, 3], "7 + 7 + 11 is 25. A piece 3 long pays the most for its length, but 3, 3 and 1 only makes 11 + 11 + 2, which is 24."], ["A draw", [[3, 6], 3], [1, 1, 1], "1, 1, 1 makes 9 and so does 1, 2. They both start with 1, and after that 1 is smaller than 2."]],
    cases: [["No fudge", [[5], 0], []], ["The shop only buys one length", [[4], 3], [1, 1, 1]], ["Don’t cut it at all", [[1, 2, 9], 3], [3]], ["Longer than anything the shop buys", [[1, 5], 7], [1, 2, 2, 2]], ["Some lengths make nothing", [[0, 0, 4], 5], [1, 1, 3]], ["A three-way draw", [[1, 2, 5, 6], 5], [1, 1, 3]], ["The big price is out of reach", [[1, 1, 1, 50], 2], [1, 1]], ["Worth nothing, but it still has to be cut", [[0], 2], [1, 1]]],
    big: { says: "a bar 120 long, and 40 prices", args: () => [numbers(40, 1, 30).map((extra, i) => 10 * i + extra), 120] },
    approach: "build",
    summary: "Choose the first piece, and what’s left is a shorter bar you’ve already solved.",
    practises: ["Turn one big choice into one small choice and a smaller question", "Keep the choice as well as the answer, so you can say what to do"],
    hints: ["You’ve made one cut and sold that piece. What have you got left, and what do you want to know about it?", "Work out the most you can make from every shorter bar first: 1 long, then 2, then 3.", "For each length, try every first piece and keep the best. Note which first piece won, and at the end follow those notes until there’s no bar left."],
    why: "Each number you keep is the most you can make from a bar of one length. To get it, try every first piece the shop buys. You’d be paid for that piece, plus the most you can make from what’s left, and what’s left is shorter, so you’ve already got that number. The biggest of those is the answer for this length. Going by the best price for its length goes wrong, because it can leave you with a stub that’s worth very little. Trying every set of cuts is right, but a bar has a cut or no cut at every mark, so each extra bit of length doubles the work. To say which pieces, keep the first piece that won for each length. Then sell that, look at what’s left, and read off the next. Because you try the short pieces first and only change your mind for more money, a draw always goes to the smaller piece. That gives you the lengths in order too.",
    steps: ["1 long makes 2, 2 long makes 7 and 3 long makes 11, all uncut.", "4 long makes 14, by starting with a 2. Uncut it’s only 13.", "5 long makes 18, starting with a 2. 6 long makes 22, starting with a 3.", "7 long: starting with 1 makes 2 + 22 = 24, and starting with 2 makes 7 + 18 = 25. A 3 makes 25 as well and a 4 makes 24, so the 2 stays.", "Follow the notes: from 7 take 2, from 5 take 2, from 3 take 3."],
    time: "O(length × prices)", room: "O(length)", lessons: ["technique-capacity-dp", "coin-change"],
    javascript: `function bestCuts(prices, length) {
  const most = [0], first = [0];
  for (let bar = 1; bar <= length; bar++) {
    most[bar] = -1;
    for (let piece = 1; piece <= prices.length && piece <= bar; piece++) {
      const makes = prices[piece - 1] + most[bar - piece];
      if (makes > most[bar]) {
        most[bar] = makes;
        first[bar] = piece;
      }
    }
  }
  const cuts = [];
  for (let left = length; left > 0; left -= first[left]) cuts.push(first[left]);
  return cuts;
}`,
    python: `def bestCuts(prices, length):
    most = [0] + [-1] * length
    first = [0] * (length + 1)
    for bar in range(1, length + 1):
        for piece in range(1, min(len(prices), bar) + 1):
            makes = prices[piece - 1] + most[bar - piece]
            if makes > most[bar]:
                most[bar] = makes
                first[bar] = piece
    cuts = []
    left = length
    while left > 0:
        cuts.append(first[left])
        left -= first[left]
    return cuts`,
  }),
  make({
    id: "coffee-round-trips", title: "One sack at a time", category: "Dynamic Programming", difficulty: "Very hard", fn: "mostMade", takes: ["prices", "trips"],
    ask: "You know what a sack of coffee will cost on each of the next few days. You can buy one and sell it later, but only so many times. What’s the most you could make?",
    exactly: "Given the price of a sack on each day, and a number of trips, return the most money you can make. A trip is buying one sack and selling it on a later day. You can only have one sack at a time, so you have to sell it before you buy another, though you can do both on the same day. You don’t have to use all your trips, or any of them. If there’s no way to make money, return 0.",
    limits: ["0 ≤ prices.length ≤ 1,000", "0 ≤ trips ≤ 500", "Every price is between 0 and 100,000"],
    examples: [["Two trips", [[4, 9, 2, 7, 3, 10], 2], 13, "Buy at 4 and sell at 9, then buy at 2 and sell at 10. That’s 5 + 8. Selling at the 7 as well would need a third trip."], ["Cheaper every day", [[8, 6, 5, 1], 3], 0, "Whenever you buy, it’s worth less from then on. The best you can do is stay out of it."]],
    cases: [["No days", [[], 2], 0], ["Only one day", [[5], 1], 0], ["No trips", [[1, 9], 0], 0], ["Only one trip", [[4, 9, 2, 7, 3, 10], 1], 8], ["More trips than you need", [[4, 9, 2, 7, 3, 10], 9], 17], ["Up all the way", [[1, 2, 3, 6], 2], 5], ["Never changes", [[5, 5, 5], 2], 0], ["It’s better to sit through a dip", [[1, 5, 4, 9], 1], 8], ["The dip’s worth a second trip", [[1, 5, 2, 9], 2], 11]],
    big: { says: "400 days and eight trips", args: () => [numbers(400, 1, 5000), 8] },
    approach: "build",
    summary: "On any day all that matters is how many trips you’ve used and whether there’s a sack in your shed.",
    practises: ["Find the few things about now that decide what can happen next", "Keep one best answer for each of those, and move them all on a day at a time"],
    hints: ["Try it with one trip first. If you sell today, what’s the one thing you’d want to know about the days before?", "With more trips, it’s the same, except you start your next trip with the money from the ones before. Which two situations could you be in at the end of a day?", "For each number of trips, keep two bests: the most money you can have with a sack in the shed on that trip, and the most you can have once it’s sold."],
    why: "For each trip number, keep two answers. One is the most money you could have while you’re holding that trip’s sack, and it can be below 0, because you’ve paid and not sold. The other’s the most you could have with no more than that many trips finished. Each day, there are only two ways these could get better. You buy today, with whatever the trips before this one made. Or you sell today what you were already holding. It’s safe to forget which days you used, because nothing about the days to come depends on it. Taking the biggest single trip and then the next biggest doesn’t work. With prices of 1, 5, 2 and 9, the biggest is 1 to 9, and that uses up every day. Two trips make 4 + 7 instead. A slower answer asks, for each day you could sell, which day to have bought. You don’t need to look back, because the best buy so far is already in one of your numbers.",
    steps: ["Buying on the first day leaves you at −4. Selling at the 9 makes 5 with one trip.", "At the 2, buy a first sack and you’re at −2. Or buy your second with the 5 you’ve made, and you’re at 3.", "At the 7, selling the second makes 10.", "At the 3, neither buy beats what you had: −2 and 3.", "At the 10, one trip makes 8 and two trips make 3 + 10 = 13."],
    time: "O(days × trips)", room: "O(trips)", lessons: ["technique-dp-state-design", "technique-rolling-sequence-dp"],
    javascript: `function mostMade(prices, trips) {
  const holding = new Array(trips + 1).fill(-Infinity);
  const sold = new Array(trips + 1).fill(0);
  for (const price of prices) {
    for (let trip = 1; trip <= trips; trip++) {
      holding[trip] = Math.max(holding[trip], sold[trip - 1] - price);
      sold[trip] = Math.max(sold[trip], holding[trip] + price);
    }
  }
  return sold[trips];
}`,
    python: `def mostMade(prices, trips):
    holding = [float("-inf")] * (trips + 1)
    sold = [0] * (trips + 1)
    for price in prices:
        for trip in range(1, trips + 1):
            holding[trip] = max(holding[trip], sold[trip - 1] - price)
            sold[trip] = max(sold[trip], holding[trip] + price)
    return sold[trips]`,
  }),
  make({
    id: "banner-cuts", title: "Cut up the banner", category: "Dynamic Programming", difficulty: "Very hard", fn: "fewestCuts", takes: ["letters"],
    ask: "There’s a long row of letters on a banner. What’s the fewest cuts that leave every piece reading the same forwards and backwards?",
    exactly: "Given some small letters, return the fewest cuts that split them into pieces that each read the same both ways. The letters stay in order and none of them get thrown away. One letter on its own reads the same both ways, so it can always be done. If the whole banner already reads the same both ways, or there’s nothing on it, return 0.",
    limits: ["0 ≤ letters.length ≤ 1,000", "Every letter is from a to z"],
    examples: [["The longest isn’t the best start", ["abaab"], 1, "“a” and “baab” takes one cut. If you start with the longer “aba” you’re left with “ab”, and that takes two."], ["Nothing matches", ["abcd"], 3, "No two letters are the same, so every piece has to be one letter. Four pieces need three cuts."]],
    cases: [["An empty banner", [""], 0], ["One letter", ["z"], 0], ["It’s fine as it is", ["noon"], 0], ["All the same", ["aaaa"], 0], ["Two that don’t match", ["ab"], 1], ["Two good halves", ["levelnoon"], 1], ["The good bit’s in the middle", ["pqnoonrs"], 4], ["An odd one and two ends", ["bananas"], 2]],
    big: { says: "300 letters, nearly all the same", args: () => [`${"a".repeat(200)}b${"a".repeat(99)}`] },
    approach: "build",
    summary: "Grow every mirror out from its middle, and let each one improve the answer where it ends.",
    practises: ["Find every piece that reads both ways without checking any of them from scratch", "Make sure an answer’s finished before you build on it"],
    hints: ["Suppose you know which piece comes last. What would you need to know about the letters in front of it?", "So you want the fewest pieces for the first letter, the first two, and so on. The trouble is finding out quickly which stretches read both ways.", "If “aa” reads both ways and there’s a b on each side, so does “baab”. Start from every middle and grow for as long as the ends match, improving the count at each right-hand end."],
    why: "Each number you keep is the fewest good pieces that make up the first so many letters. If a good piece runs from one place to another, then the letters up to its end take one more piece than the letters before it starts. So you need to visit every good piece. Checking each stretch letter by letter is about n³ steps. Growing from the middle does it in n², because a good piece with the same letter added on both ends is still good, and as soon as two ends don’t match nothing wider can be. A middle can be a letter, or the gap between two, and leaving out the gaps is the usual slip. The order matters as well. You use the count for the letters before a piece, so it has to be finished. It is: every piece that ends before this one starts has its middle further left, and you go through the middles from left to right. At the end, take one off, because three pieces is only two cuts.",
    steps: ["Around the first a: 1 letter takes 1 piece.", "Around the first b: “b” makes 2 letters take 2 pieces. Then “aba” starts at the front, so 3 letters take 1.", "In the gap between the two a’s: “aa” makes 4 letters take 3. Then “baab” comes after 1 letter, so 5 letters take 2.", "Around the second of those a’s: 4 letters take 2, which is “aba” and “a”.", "Around the last b: 2 + 1 is 3, and that’s no better than 2. Two pieces is one cut."],
    time: "O(n²)", room: "O(n)", lessons: ["technique-boundary-feasibility-dp", "technique-dp-state-design"],
    javascript: `function fewestCuts(letters) {
  const n = letters.length;
  const pieces = [];
  for (let i = 0; i <= n; i++) pieces.push(i);
  function grow(left, right) {
    while (left >= 0 && right < n && letters[left] === letters[right]) {
      pieces[right + 1] = Math.min(pieces[right + 1], pieces[left] + 1);
      left--;
      right++;
    }
  }
  for (let middle = 0; middle < n; middle++) {
    grow(middle, middle);
    grow(middle, middle + 1);
  }
  return Math.max(0, pieces[n] - 1);
}`,
    python: `def fewestCuts(letters):
    n = len(letters)
    pieces = list(range(n + 1))

    def grow(left, right):
        while left >= 0 and right < n and letters[left] == letters[right]:
            pieces[right + 1] = min(pieces[right + 1], pieces[left] + 1)
            left -= 1
            right += 1

    for middle in range(n):
        grow(middle, middle)
        grow(middle, middle + 1)
    return max(0, pieces[n] - 1)`,
  }),
  make({
    id: "one-letter-fewer", title: "One letter fewer", category: "Dynamic Programming", difficulty: "Very hard", fn: "longestRun", takes: ["words"],
    ask: "Take one letter out of a word, and you might be left with another word from the list. Then do it again. What’s the longest run of words you can make?",
    exactly: "Given a list of different words, return the longest run you can make from them, biggest word first. Each word after the first has to be the word before it with exactly one letter taken out, from anywhere, and the rest left in the order they were. Every word in the run has to be in the list. If two runs are as long as each other, return the one whose first word comes first in the alphabet. If they start with the same word, compare the second words, and so on. A word on its own is a run of one. If there are no words, return an empty list.",
    limits: ["0 ≤ words.length ≤ 1,000", "Each word has between 1 and 20 letters, all from a to z", "All the words are different"],
    examples: [["Four words", [["plane", "plan", "lane", "pan", "cat", "an"]], ["plane", "plan", "pan", "an"], "Lose the e, then the l, then the p. You could go from “plane” to “lane” instead, but nothing in the list is “lane” with a letter out."], ["None of them join up", [["dog", "cat"]], ["cat"], "Each word’s a run of one, so it’s a draw. “cat” comes before “dog” in the alphabet."]],
    cases: [["No words", [[]], []], ["Only one", [["hat"]], ["hat"]], ["One letter each", [["b", "a"]], ["a"]], ["A draw at the second word", [["cart", "car", "art", "ar"]], ["cart", "art", "ar"]], ["Out of the middle", [["c", "abc", "ac"]], ["abc", "ac", "c"]], ["Two letters at once isn’t allowed", [["abcd", "ab"]], ["ab"]], ["The longest word’s no use", [["zzzzzz", "ab", "b"]], ["ab", "b"]], ["No swapping letters round", [["tab", "at"]], ["at"]], ["The same letter again and again", [["a", "aaa", "aa"]], ["aaa", "aa", "a"]]],
    big: { says: "every word made of a and b, up to eight letters", args: () => [Array.from({ length: 510 }, (_, i) => (i + 2).toString(2).slice(1).replaceAll("0", "a").replaceAll("1", "b"))] },
    approach: "build",
    summary: "Start with the shortest words, and every word can look up the ones it turns into.",
    practises: ["Pick an order that means what you need has always been done", "Make the few things you could reach, instead of comparing with everything"],
    hints: ["Pick a word to start from. If you knew the longest run from each word you could turn it into, how would you know its own?", "Everything a word turns into is one letter shorter. So which words should you do first?", "Go from the shortest words up. For each, take out every letter in turn, look up what’s left, and keep the best run and which word it goes to."],
    why: "For each word, keep how long the longest run starting from it is, and which word comes next in that run. A word’s run is one more than the best run among the words it can turn into. Those are all a letter shorter, so if you go through the list from shortest to longest, they’ve been done. Comparing every word with every other to see if they’re one letter apart is a lot of comparing. A word with five letters can only turn into five things, so make those five and look each one up. The draws need care. When two words offer runs of the same length, keep the one that’s first in the alphabet. That’s enough for the whole rule, because you’re picking the earliest word at each step, and every choice after it was made in the same way. Without the notes, you’d work out the same short words again for every long word that leads to them.",
    steps: ["Shortest first: “an” turns into “a” or “n”, and they’re not there. Its run is 1.", "“pan” with the p out is “an”, so its run is 2. “cat” is 1.", "“plan” with the l out is “pan”, so its run is 3. “lane” is 1.", "“plane” turns into “plan” with 3 or “lane” with 1. It takes “plan”, and its run is 4.", "Follow the notes from “plane”: plan, pan, an."],
    time: "O(n log n + n × letters²)", room: "O(n × letters)", lessons: ["technique-dp-state-design", "technique-hash-membership"],
    javascript: `function longestRun(words) {
  const order = [...words].sort((a, b) => a.length - b.length);
  const length = new Map([["", 0]]), next = new Map();
  function better(a, b) {
    if (length.get(a) !== length.get(b)) return length.get(a) > length.get(b);
    return a < b;
  }
  let start = "";
  for (const word of order) {
    let best = "";
    for (let i = 0; i < word.length; i++) {
      const shorter = word.slice(0, i) + word.slice(i + 1);
      if (length.has(shorter) && better(shorter, best)) best = shorter;
    }
    length.set(word, length.get(best) + 1);
    next.set(word, best);
    if (better(word, start)) start = word;
  }
  const run = [];
  for (let word = start; word !== ""; word = next.get(word)) run.push(word);
  return run;
}`,
    python: `def longestRun(words):
    length, following = {"": 0}, {}

    def better(a, b):
        if length[a] != length[b]:
            return length[a] > length[b]
        return a < b

    start = ""
    for word in sorted(words, key=len):
        best = ""
        for i in range(len(word)):
            shorter = word[:i] + word[i + 1:]
            if shorter in length and better(shorter, best):
                best = shorter
        length[word] = length[best] + 1
        following[word] = best
        if better(word, start):
            start = word
    run = []
    while start != "":
        run.append(start)
        start = following[start]
    return run`,
  }),
  make({
    id: "clear-loop", title: "A loop with nothing in the way", category: "Dynamic Programming", difficulty: "Very hard", fn: "hasClearLoop", takes: ["garden"],
    ask: "A garden’s marked out in squares, and some of them have something in them. Is there a square loop you could walk round without meeting anything?",
    exactly: "You’re given a grid where 0 is clear and 1 has something in it. A loop is the outside edge of a block that’s as tall as it’s wide, and at least 2 squares wide. Return true if there’s a block somewhere in the grid with every square on its edge clear, and false if there isn’t. It doesn’t matter what’s inside the loop. Every row’s the same length, and the garden doesn’t have to be square itself.",
    limits: ["0 ≤ rows ≤ 150", "1 ≤ columns ≤ 150, if there are any rows", "Every square is 0 or 1"],
    examples: [["Round the tree", [[[0, 0, 0, 1], [0, 1, 0, 0], [0, 0, 0, 1]]], true, "The three columns on the left make a block 3 wide and 3 tall. Its whole edge is clear, and the 1 in the middle isn’t in your way."], ["A wall down the middle", [[[0, 1, 0], [0, 1, 0]]], false, "A block that’s 2 wide has to use the middle column, and that’s blocked in both rows."]],
    cases: [["No garden", [[]], false], ["One clear square isn’t a loop", [[[0]]], false], ["The smallest loop", [[[0, 0], [0, 0]]], true], ["Everything’s in the way", [[[1, 1], [1, 1]]], false], ["Only one row", [[[0, 0, 0]]], false], ["A clear ring that isn’t square", [[[0, 0, 0, 0], [0, 1, 1, 0], [0, 0, 0, 0]]], false], ["One bad corner", [[[0, 0, 0], [0, 1, 0], [0, 0, 1]]], false], ["Down in the corner", [[[1, 1, 1], [1, 0, 0], [1, 0, 0]]], true], ["Right round the outside", [[[0, 0, 0, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]], true]],
    big: { says: "40 by 40, with every other row blocked", args: () => [Array.from({ length: 40 }, (_, row) => new Array<number>(40).fill(row % 2))] },
    approach: "build",
    summary: "Write down how far you can walk right and down from every square, and a whole side’s one look.",
    practises: ["Work something out once for every square so that a long check becomes a short one", "Fill a grid in from the corner where the answers are known"],
    hints: ["Say you’re checking one block. You walk along its top edge. Then you check a block one wider, and walk along nearly all of that again.", "What if you knew, for every square, how many clear squares there are in a row going right? How would you check a whole top edge?", "Keep that for going right and for going down. A loop needs two of each to be long enough: right along the top, down the left, down the right, and right along the bottom."],
    why: "Two numbers are kept for each square: how many clear squares in a row there are going right from it, counting itself, and how many going down. Starting from the bottom right corner, each is one more than its neighbour’s, or 0 if the square’s blocked. Now a side of a loop is one look. The top’s clear if the top left corner can go right at least that far, and the left side’s clear if it can go down that far. Then check that the top right corner can go down far enough and the bottom left can go right far enough. That’s four looks for a loop of any size. Without the notes you’d walk round every loop, and that’s one more n of work on top of trying every corner with every size. You can also stop growing a loop as soon as it’s longer than the corner can reach either way. Don’t check the squares inside. It’s only the edge that has to be clear.",
    steps: ["Look at the top left corner. From there you can go 3 to the right and 3 down.", "Try 2 wide. The top right corner of that is blocked underneath, so it only goes down 1. Not enough.", "Try 3 wide. The top right corner is in the third column, and it goes down 3.", "The bottom left corner goes right 3. All four sides are clear, so the answer’s true."],
    time: "O(rows × columns × the shorter side)", room: "O(rows × columns)", lessons: ["dp-table-fill", "technique-grid-counting-dp"],
    javascript: `function hasClearLoop(garden) {
  const rows = garden.length, cols = rows === 0 ? 0 : garden[0].length;
  const right = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
  const down = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
  for (let r = rows - 1; r >= 0; r--) {
    for (let c = cols - 1; c >= 0; c--) {
      if (garden[r][c] === 1) continue;
      right[r][c] = right[r][c + 1] + 1;
      down[r][c] = down[r + 1][c] + 1;
      const longest = Math.min(right[r][c], down[r][c]);
      for (let size = 2; size <= longest; size++) {
        const far = c + size - 1, low = r + size - 1;
        if (down[r][far] >= size && right[low][c] >= size) return true;
      }
    }
  }
  return false;
}`,
    python: `def hasClearLoop(garden):
    rows = len(garden)
    cols = len(garden[0]) if garden else 0
    right = [[0] * (cols + 1) for _ in range(rows + 1)]
    down = [[0] * (cols + 1) for _ in range(rows + 1)]
    for r in range(rows - 1, -1, -1):
        for c in range(cols - 1, -1, -1):
            if garden[r][c] == 1:
                continue
            right[r][c] = right[r][c + 1] + 1
            down[r][c] = down[r + 1][c] + 1
            longest = min(right[r][c], down[r][c])
            for size in range(2, longest + 1):
                far, low = c + size - 1, r + size - 1
                if down[r][far] >= size and right[low][c] >= size:
                    return True
    return False`,
  }),
  make({
    id: "up-the-ladder", title: "Up to the treehouse", category: "Recursion & Backtracking", difficulty: "Medium", fn: "waysUp", takes: ["rungs", "most"],
    ask: "A ladder goes up to a treehouse, and you can climb up to so many rungs at once. In how many different ways could you get to the top?",
    exactly: "Given how many rungs there are and the most you can climb in one go, return how many different ways there are to go from the ground to the last rung. Each move goes up at least 1 rung and no more than the most, and you have to land exactly on the last one. The order counts, so 1 then 2 isn’t the same way as 2 then 1. With no rungs you’re already there, and that’s 1 way.",
    limits: ["0 ≤ rungs ≤ 100", "1 ≤ most ≤ 50", "The answer is at most 2,000,000,000"],
    examples: [["Up to three at once", [4, 3], 7, "If you start with 1 rung there are 3 left, and 4 ways to do those. Start with 2 and there are 2 ways. Start with 3 and there’s 1. That’s 7."], ["Your legs are longer than the ladder", [3, 9], 4, "You can’t climb more than the 3 there are: 1, 1, 1, then 1, 2, then 2, 1, then all 3 at once."]],
    cases: [["Already at the top", [0, 3], 1], ["Only one rung", [1, 1], 1], ["One at a time", [6, 1], 1], ["Up to two at once", [5, 2], 8], ["All of it in one go", [4, 4], 8], ["Ten rungs", [10, 4], 401], ["Two rungs", [2, 2], 2]],
    big: { says: "35 rungs, up to 3 at once", args: () => [35, 3] },
    approach: "build",
    summary: "Your first move leaves a shorter ladder, and you only need to solve each length once.",
    practises: ["Split a count by what the first move is", "Keep answers so that the same question’s never worked out twice"],
    hints: ["You’re standing at the bottom of 4 rungs. What could your first move be, and what would you have left to climb?", "Every first move leaves a shorter ladder. The ways up the whole thing are the ways up each of those, added together.", "Lots of different starts leave the same number of rungs. The first time you work out a length, keep it, and look there before working anything out."],
    why: "Each answer you keep is how many ways there are to climb so many rungs. Your first move has to be 1 rung, or 2, or anything up to the most, and no way up can start with two different first moves. So count the ways for each first move and add them. After moving 2, what’s left is the same question with 2 fewer rungs. It stops at 0 rungs, where there’s 1 way: you’ve arrived. People often put 0 there, and then every answer comes out as 0. On its own that’s right but very slow. Climbing 1 then 2 leaves the same ladder as 2 then 1, and you’d work it out both times, and again inside those. With 35 rungs that’s over a billion calls. Keep each answer the first time you get it, and there are only as many real questions as there are rungs. You could also fill the answers in from the shortest ladder up, and that’s the same idea without the function calling itself.",
    steps: ["0 rungs left is 1 way.", "1 rung left: only a move of 1, so 1 way. 2 rungs left: 1 + 1 is 2 ways.", "3 rungs left: moves of 1, 2 or 3 leave 2, 1 or 0. That’s 2 + 1 + 1 = 4 ways.", "4 rungs left: moves of 1, 2 or 3 leave 3, 2 or 1. That’s 4 + 2 + 1 = 7 ways."],
    time: "O(rungs × most)", room: "O(rungs)", lessons: ["recursion-to-memo", "dp-fib"],
    javascript: `function waysUp(rungs, most) {
  const known = [1];
  function ways(left) {
    if (known[left] !== undefined) return known[left];
    let count = 0;
    for (let move = 1; move <= most && move <= left; move++) {
      count += ways(left - move);
    }
    known[left] = count;
    return count;
  }
  return ways(rungs);
}`,
    python: `def waysUp(rungs, most):
    known = {0: 1}

    def ways(left):
        if left in known:
            return known[left]
        count = 0
        for move in range(1, min(most, left) + 1):
            count += ways(left - move)
        known[left] = count
        return count

    return ways(rungs)`,
  }),
  make({
    id: "one-card-too-many", title: "One card too many", category: "Recursion & Backtracking", difficulty: "Medium", fn: "chanceOver", takes: ["have", "target", "close"],
    ask: "You keep turning over cards until your total’s close enough to a target. What’s the chance that you end up going past it?",
    exactly: "Each card’s worth a whole number from 1 to 10, and all ten are equally likely every time, whatever’s come up before. You’re told the total you have now, the target, and how close is close enough. While your total’s more than that far below the target, you have to turn over another card and add it on. As soon as it isn’t, you stop. Return the chance that you’ve stopped on more than the target, as a decimal from 0 to 1. Anything within 0.000000001 of the right answer counts.",
    limits: ["0 ≤ have ≤ target ≤ 100", "0 ≤ close ≤ 20"],
    examples: [["Two more cards at most", [14, 20, 4], 0.45, "You stop at 16 or more. From 14, four of the ten cards (7 to 10) take you over. A 1 takes you to 15, and half the cards take you over from there. That’s 4.5 out of 10."], ["Already close enough", [17, 20, 3], 0, "17 is within 3 of 20, so you don’t turn any cards over and there’s nothing to go wrong."]],
    cases: [["Already on the target", [20, 20, 0], 0], ["Only one card will do", [19, 20, 0], 0.9], ["It has to be exact, and it’s two away", [18, 20, 0], 0.89], ["No card’s big enough to go over", [10, 20, 9], 0], ["One short of stopping", [15, 20, 4], 0.5], ["Hardly ever", [8, 20, 8], 0.0121], ["A few cards to go", [12, 20, 5], 0.274], ["Exact, and four away", [16, 20, 0], 0.8669], ["Starting from nothing", [0, 20, 9], 0]],
    big: { says: "a target of 100, from nothing", args: () => [0, 100, 3] },
    approach: "build",
    summary: "The chance from here is the average of the chances from the ten places you could go next.",
    practises: ["Turn a chance into an average of smaller chances", "Check the cases that stop in the right order"],
    hints: ["Suppose you’re one card away from stopping. How would you work out the chance of going over?", "Now suppose you’re further back. Each card takes you to a new total, and that total has its own chance of going over.", "The chance from any total is the ten chances after it, added up and divided by 10. Lots of routes go through the same total, so keep each one."],
    why: "Each answer you keep is the chance of ending up over if your total’s this right now. How you got to that total makes no difference to what comes next, so one number’s enough. Two kinds of total are settled. If you’re over the target, it’s 1. If you’re close enough and not over, it’s 0, because you’ve stopped. Anywhere else you take a card. Each of the ten is as likely as the others, so the chance is the average of the chances from the ten totals you might reach. Ask about being over first. A total that’s over is also past the place where you stop, so if you ask the other way round, nobody ever loses. Without keeping the answers, there are up to ten more questions for every card, and it soon takes far too long. But there are never more different totals than the target, so each gets worked out once. Don’t round on the way, only compare loosely at the end.",
    steps: ["You stop once you’ve got 20 − 4, which is 16. You’ve got 14, so take a card.", "A 1 makes 15. That isn’t enough to stop.", "From 15, cards 1 to 5 stop at 16 to 20, and 6 to 10 go over. That’s 5 out of 10, or 0.5.", "Back at 14, cards 2 to 6 stop safely at 16 to 20, and 7 to 10 go over.", "So it’s 0.5 + 0 + 0 + 0 + 0 + 0 + 1 + 1 + 1 + 1, which is 4.5. Divide by 10 to get 0.45."],
    time: "O(target)", room: "O(target)", lessons: ["recursion-to-memo", "technique-dp-state-design"],
    javascript: `function chanceOver(have, target, close) {
  const known = new Map();
  function chance(total) {
    if (total > target) return 1;
    if (total >= target - close) return 0;
    if (known.has(total)) return known.get(total);
    let sum = 0;
    for (let card = 1; card <= 10; card++) sum += chance(total + card);
    known.set(total, sum / 10);
    return sum / 10;
  }
  return chance(have);
}`,
    python: `def chanceOver(have, target, close):
    known = {}

    def chance(total):
        if total > target:
            return 1
        if total >= target - close:
            return 0
        if total not in known:
            all_ten = 0
            for card in range(1, 11):
                all_ten += chance(total + card)
            known[total] = all_ten / 10
        return known[total]

    return chance(have)`,
  }),
  make({
    id: "open-a-square", title: "Open a square on a minefield", category: "Recursion & Backtracking", difficulty: "Medium", fn: "openSquare", takes: ["field", "row", "col"],
    ask: "You’re playing a game with mines hidden under some of the squares. You open one square. What does the field look like now?",
    exactly: "The field’s a list of rows of text. A “.” is a closed square with nothing under it, and a “*” is a closed square with a mine. You’re told which row and column to open, counting from 0. If there’s a mine under it, that square becomes “X” and nothing else changes. If not, it becomes a digit from 0 to 8, for how many of the squares touching it have mines. Corners count as touching. If that digit’s 0, every closed square touching it opens as well, by the same rules, and so on. Return the field as rows of text, with everything that didn’t open left as it was.",
    limits: ["1 ≤ rows, columns ≤ 12", "Every row’s the same length", "The square you open is on the field"],
    examples: [["It spreads", [["...", "...", "..*"], 0, 0], ["000", "011", "01*"], "Nothing touching the top left corner is a mine, so everything round it opens. That carries on until it meets squares that touch the mine, and those show 1."], ["Bad luck", [[".*", "*."], 0, 1], [".X", "*."], "There’s a mine under it. It turns into an X, and the rest of the field stays exactly as it was."]],
    cases: [["One square", [["."], 0, 0], ["0"]], ["Next to a mine, so it stops there", [["*..", "...", "..."], 1, 1], ["*..", ".1.", "..."]], ["A wall of mines", [["..*..", "..*..", "..*.."], 0, 0], ["02*..", "03*..", "02*.."]], ["Mines all round", [["***", "*.*", "***"], 1, 1], ["***", "*8*", "***"]], ["All in one row", [["....*."], 0, 0], ["0001*."]], ["No mines anywhere", [["..", ".."], 1, 1], ["00", "00"]], ["One corner stays shut", [["...*", "....", "*..."], 0, 0], ["001*", "111.", "*..."]]],
    approach: "graph",
    summary: "Open one square, and if nothing near it is a mine, do the same to everything round it.",
    practises: ["Write one function that does its job and hands the rest to itself", "Mark what you’ve done before moving on, so it always stops"],
    hints: ["Forget the spreading. How would you open one square and work out what it should show?", "If it shows 0, what do you want to happen to each square round it? You’ve already written something that does that.", "Write the digit in before you go to the neighbours, and only go to the ones that are still closed."],
    why: "Opening a square is always the same job: count the mines round it, write the digit in, and if it’s 0, open each closed neighbour. That last part is the same job on another square, so the function can call itself. What makes it stop is that a square’s written in before you move on. It isn’t closed any more, so when its neighbour looks back at it, it’s left alone. Without that, two 0s side by side would open each other for ever. It also means each square’s opened once at most, and looks at no more than eight others, however far it spreads. You never have to check whether a neighbour is a mine before you open it, because you only spread from a 0, and nothing round a 0 is a mine. Keep the edges out of the way by making the list of neighbours in one place, so everything else can trust that they’re on the field. And work on a copy, because the field you were given isn’t yours to change.",
    steps: ["Open the top left square. Its three neighbours are clear, so it’s 0, and they all open.", "The one to its right touches five squares, all clear. It’s 0 too, so it spreads to the right-hand column.", "The top right corner is 0. The middle square touches the mine, so it’s 1, and it stops there.", "Below the top right corner is another 1. The left-hand column goes on down with 0s, and the bottom middle square’s a 1.", "Nothing’s left to spread from. The mine never opened."],
    time: "O(rows × columns)", room: "O(rows × columns)", lessons: ["technique-grid-components", "graph-bfs-dfs"],
    javascript: `function openSquare(field, row, col) {
  const cells = field.map((line) => [...line]);
  function around(r, c) {
    const out = [];
    for (let y = Math.max(0, r - 1); y <= r + 1 && y < cells.length; y++) {
      for (let x = Math.max(0, c - 1); x <= c + 1 && x < cells[0].length; x++) {
        if (y !== r || x !== c) out.push([y, x]);
      }
    }
    return out;
  }
  function open(r, c) {
    let mines = 0;
    for (const [y, x] of around(r, c)) {
      if (cells[y][x] === "*") mines++;
    }
    cells[r][c] = String(mines);
    if (mines > 0) return;
    for (const [y, x] of around(r, c)) {
      if (cells[y][x] === ".") open(y, x);
    }
  }
  if (cells[row][col] === "*") cells[row][col] = "X";
  else open(row, col);
  return cells.map((line) => line.join(""));
}`,
    python: `def openSquare(field, row, col):
    cells = [list(line) for line in field]

    def around(r, c):
        out = []
        for y in range(max(0, r - 1), min(len(cells), r + 2)):
            for x in range(max(0, c - 1), min(len(cells[0]), c + 2)):
                if (y, x) != (r, c):
                    out.append((y, x))
        return out

    def open_up(r, c):
        mines = 0
        for y, x in around(r, c):
            if cells[y][x] == "*":
                mines += 1
        cells[r][c] = str(mines)
        if mines > 0:
            return
        for y, x in around(r, c):
            if cells[y][x] == ".":
                open_up(y, x)

    if cells[row][col] == "*":
        cells[row][col] = "X"
    else:
        open_up(row, col)
    return ["".join(line) for line in cells]`,
  }),
  make({
    id: "nine-of-everything", title: "Nine of everything", category: "Recursion & Backtracking", difficulty: "Hard", fn: "fillIn", takes: ["grid"],
    ask: "Fill in the blanks in a number puzzle so that every row, every column and every 3 by 3 box has each of the numbers from 1 to 9.",
    exactly: "You’re given a 9 by 9 grid as nine rows of nine numbers, with a 0 for each blank. Return the grid with every blank filled in, so that each row, each column and each of the nine 3 by 3 boxes has every number from 1 to 9 once. The boxes don’t overlap: the first one covers the first three rows and the first three columns. The numbers you’re given have to stay where they are. There’s always exactly one way to do it.",
    limits: ["The grid has 9 rows of 9 numbers", "Every number is between 0 and 9", "There’s exactly one answer"],
    examples: [["Six blanks, and one wrong turn", [nines("043689512 105704693 609013487 051248376 874936125 236157849 368472951 417395268 592861734")], nines("743689512 185724693 629513487 951248376 874936125 236157849 368472951 417395268 592861734"), "The second row needs a 2 and an 8. Either could go in its first blank, but the other blank’s column already has an 8, so the 8 has to go first."], ["The top row’s gone", [nines("000000000 716354928 345928167 497836251 261495783 853712496 182547639 534169872 679283514")], nines("928671345 716354928 345928167 497836251 261495783 853712496 182547639 534169872 679283514"), "Each column has only one number missing, so that tells you what goes at the top of it."]],
    cases: [["Nothing to fill in", [nines("384571269 967328145 251469378 792135486 846297531 135846792 673952814 428613957 519784623")], nines("384571269 967328145 251469378 792135486 846297531 135846792 673952814 428613957 519784623")], ["Only the last one", [nines("384571269 967328145 251469378 792135486 846297531 135846792 673952814 428613957 519784620")], nines("384571269 967328145 251469378 792135486 846297531 135846792 673952814 428613957 519784623")], ["Twenty blanks", [nines("580379064 293106578 640285139 904867302 362904085 078002946 019058020 026793801 805421007")], nines("581379264 293146578 647285139 954867312 362914785 178532946 719658423 426793851 835421697")], ["Thirty-five blanks", [nines("580000064 290100578 640285030 000867302 362900085 078002946 009058020 026703800 005420007")], nines("581379264 293146578 647285139 954867312 362914785 178532946 719658423 426793851 835421697")], ["A few wrong turns", [nines("080570260 907320005 001460070 092035086 800090531 035040790 673050804 008600907 509080623")], nines("384571269 967328145 251469378 792135486 846297531 135846792 673952814 428613957 519784623")]],
    big: { says: "a puzzle with 50 blanks", args: () => [nines("500000000 200100070 640285030 000807302 302900085 070002946 009008020 006003000 000400007")] },
    approach: "tryall",
    summary: "Put in a number that could go there, carry on, and rub it out if it leads nowhere.",
    practises: ["Try something, go on, and undo it if it doesn’t work out", "Turn down a bad choice before you build on it"],
    hints: ["If you were doing it with a pencil, how would you know that a number can’t go in one particular blank?", "Take the first blank and put in a number that’s allowed there. Now you’ve got a puzzle with one blank fewer.", "If you reach a blank where nothing’s allowed, an earlier number was wrong. Rub out the last one you put in, and try the next number there instead."],
    why: "Take the blanks in order. In each, try the numbers 1 to 9, but only put one in if it isn’t in that row, that column or that box. Then hand the rest of the grid to the same function. It comes back with a yes or a no. Yes means the whole grid’s full, so pass the yes straight up and touch nothing. No means that choice can’t be right, so rub it out and try the next number. If all nine fail, say no yourself, and the one before you will change its mind. Nothing gets missed, because a number’s only given up when everything after it has failed. The checking as you go is what makes it possible. Filling all the blanks first and then looking would be nine choices for every blank, and with 20 blanks you’d never finish. The two usual mistakes are forgetting to rub out, which leaves wrong numbers in the way of later tries, and not stopping when you’ve found the answer, which rubs it all out again on the way back.",
    steps: ["The first blank’s in the top left corner. Only 7 is allowed.", "The second row has two blanks and needs a 2 and an 8. In the first one, try 2, because it’s allowed.", "The other blank needs the 8 now. There’s an 8 in that column already, so nothing goes. Say no.", "Back to the first one. Rub out the 2 and put in 8. Now the 2 goes in the other blank.", "The third row takes a 2 and then a 5, and the 9 finishes the fourth. That’s the last blank, so it’s yes all the way back."],
    time: "O(9^b) at worst for b blanks, and far less in practice", room: "O(b), for how deep it goes", lessons: ["technique-constraint-queens", "backtracking-prune", "technique-backtracking-undo"],
    javascript: `function fillIn(grid) {
  const cells = grid.map((row) => [...row]);
  function allowed(row, col, number) {
    const top = row - (row % 3), left = col - (col % 3);
    for (let i = 0; i < 9; i++) {
      if (cells[row][i] === number || cells[i][col] === number) return false;
      if (cells[top + Math.floor(i / 3)][left + (i % 3)] === number) return false;
    }
    return true;
  }
  function fill(place) {
    if (place === 81) return true;
    const row = Math.floor(place / 9), col = place % 9;
    if (cells[row][col] !== 0) return fill(place + 1);
    for (let number = 1; number <= 9; number++) {
      if (!allowed(row, col, number)) continue;
      cells[row][col] = number;
      if (fill(place + 1)) return true;
      cells[row][col] = 0;
    }
    return false;
  }
  fill(0);
  return cells;
}`,
    python: `def fillIn(grid):
    cells = [list(row) for row in grid]

    def allowed(row, col, number):
        top, left = row - row % 3, col - col % 3
        for i in range(9):
            if cells[row][i] == number or cells[i][col] == number:
                return False
            if cells[top + i // 3][left + i % 3] == number:
                return False
        return True

    def fill(place):
        if place == 81:
            return True
        row, col = place // 9, place % 9
        if cells[row][col] != 0:
            return fill(place + 1)
        for number in range(1, 10):
            if not allowed(row, col, number):
                continue
            cells[row][col] = number
            if fill(place + 1):
                return True
            cells[row][col] = 0
        return False

    fill(0)
    return cells`,
  }),
  make({
    id: "shapes-of-tree", title: "How many shapes of tree?", category: "Recursion & Backtracking", difficulty: "Very hard", fn: "treeShapes", takes: ["boxes"],
    ask: "You’ve got some blank boxes to join up into a tree, where each box can have one on its lower left and one on its lower right. How many different shapes could you make?",
    exactly: "Given a number of boxes, return how many different shapes of tree use all of them. There’s one box at the top. Every other box hangs from exactly one box, on its left or on its right, and no box has more than one on each side. A box hanging on the left is a different shape from one hanging on the right. The boxes are blank, so swapping two of them doesn’t change anything. With no boxes there’s 1 shape, the empty one.",
    limits: ["0 ≤ boxes ≤ 19", "So the answer always fits in an ordinary whole number"],
    examples: [["Four boxes", [4], 14, "One goes at the top and three hang from it. 3 and 0 is 5 shapes, 2 and 1 is 2, 1 and 2 is 2, and 0 and 3 is 5. That’s 14."], ["Two boxes", [2], 2, "One’s at the top. The other hangs on its left or on its right, and those are different shapes."]],
    cases: [["No boxes", [0], 1], ["Only one", [1], 1], ["Three", [3], 5], ["Five", [5], 42], ["Six", [6], 132], ["Seven", [7], 429], ["Eight", [8], 1430]],
    big: { says: "19 boxes", args: () => [19] },
    approach: "build",
    summary: "Put one at the top, share out the rest between the two sides, and multiply.",
    practises: ["Split a count so that nothing’s missed and nothing’s counted twice", "Know when to multiply and when to add"],
    hints: ["One box has to go at the top. What’s left to decide about the others?", "Say 2 of them go on the left and 1 goes on the right. How many shapes can the left side be? How many can the right side be, and how do those go together?", "Go through every way of sharing out the rest, from none on the left to all of them. Multiply the two sides, and add up all the shares. Keep each answer, because the same small numbers keep coming back."],
    why: "Each answer you keep is how many shapes a certain number of boxes can make. One box always goes on top, and the rest get shared between the left and the right. If you know how many go on each side, then any shape on the left can go with any shape on the right, so you multiply. Different shares can’t give the same tree, because the left sides wouldn’t be the same size, so you add those up. That covers everything once. The case with no boxes has to be 1 and not 0. An empty side is one real choice, and a 0 there would wipe out every tree that leans all one way. The two sides are the same question with fewer boxes, so the function calls itself. Without keeping answers, it asks about 3 boxes again and again from every size above it, and 19 boxes takes over a billion calls. Keep them and there are only 19 to work out, with up to 19 shares each. The numbers grow fast, and 20 boxes would already be too many for an ordinary whole number in Java or C++.",
    steps: ["No boxes is 1 shape, and one box is 1 shape.", "Two boxes: 0 and 1 is 1 × 1, and 1 and 0 is 1 × 1. That’s 2.", "Three boxes: 0 and 2 is 2, 1 and 1 is 1, and 2 and 0 is 2. That’s 5.", "Four boxes: 0 and 3 is 5, 1 and 2 is 2, 2 and 1 is 2, and 3 and 0 is 5. That’s 14."],
    time: "O(n²)", room: "O(n)", lessons: ["recursion-to-memo", "technique-tree-recursion"],
    javascript: `function treeShapes(boxes) {
  const known = [1];
  function shapes(count) {
    if (known[count] !== undefined) return known[count];
    let total = 0;
    for (let left = 0; left < count; left++) {
      const right = count - 1 - left;
      total += shapes(left) * shapes(right);
    }
    known[count] = total;
    return total;
  }
  return shapes(boxes);
}`,
    python: `def treeShapes(boxes):
    known = {0: 1}

    def shapes(count):
        if count in known:
            return known[count]
        total = 0
        for left in range(count):
            right = count - 1 - left
            total += shapes(left) * shapes(right)
        known[count] = total
        return total

    return shapes(boxes)`,
  }),
];
