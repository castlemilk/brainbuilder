import type { CodingProblem } from "../../coding";
import { make, numbers } from "../make";

/** Rows, grids and putting things in order. */
export const problems: readonly CodingProblem[] = [
  make({
    id: "is-this-your-bus", title: "Is this your bus?", category: "Arrays", difficulty: "Easy", fn: "callsInOrder", takes: ["route", "wanted"],
    ask: "A bus calls at a list of stops. Does it call at all the ones you want, in the order you want them?",
    exactly: "Given the numbers of the stops on a bus’s route, in order, and the numbers of the stops you want, in order, return true if you could tick off every one you want during one ride. The bus can call at other stops in between. If you want the same stop twice, it has to call there twice. If you don’t want any stops, return true.",
    limits: ["0 ≤ route.length ≤ 50,000", "0 ≤ wanted.length ≤ 50,000", "Every stop number is between 1 and 100,000"],
    examples: [["Others in between", [[4, 9, 2, 7, 5], [9, 7, 5]], true, "It calls at 9, then at 2, which you don’t need, then at 7 and 5. That’s all three, in the order you want."], ["The wrong order", [[4, 9, 2, 7, 5], [7, 9]], false, "It does call at both. But 9 comes before 7, and by the time you’ve been to 7 there’s no 9 still to come."]],
    cases: [["Nowhere to go", [[3, 1], []], true], ["The bus doesn’t stop at all", [[], [3]], false], ["The whole route", [[1, 2, 3], [1, 2, 3]], true], ["The same stop twice, and it’s only there once", [[5, 6, 7], [5, 5]], false], ["Twice, and it is", [[5, 6, 5], [5, 5]], true], ["The last one’s missing", [[8, 1, 4], [8, 4, 2]], false], ["You want more than there is", [[2], [2, 2, 2]], false], ["The very last stop", [[6, 6, 6, 3], [3]], true]],
    summary: "Keep your place in your own list, and only move it on when the bus gets there.",
    practises: ["Walk along two lists at two different speeds", "Say why taking the first match can’t hurt you later"],
    hints: ["Imagine you’re on the bus with your list in your hand. How much of your list do you have to look at when it stops?", "Only the next one you’re waiting for. Everything before it is ticked off, and nothing after it can be ticked yet.", "Keep a place in your list. Go along the route once, and move your place on when the stop matches. At the end, have you got to the bottom of your list?"],
    why: "You only ever wait for one stop at a time, so all you need to remember is how far down your own list you’ve got. Go along the route once. If the bus is at the stop you’re waiting for, tick it off and wait for the next. If it isn’t, stay on. Should you ever let a matching stop go by, in case a later one is better? No. Ticking it off now leaves you with all of the route that’s still to come, and waiting leaves you with less. So the first match is always at least as good. People often check that every stop is on the route and forget the order. Another slip is ticking off the same call twice, when you want a stop two times and the bus only goes there once.",
    steps: ["You want 9, 7, 5. The bus starts at 4, which isn’t 9, so you stay on.", "It calls at 9. Tick. Now you’re waiting for 7.", "2 isn’t 7. Then it calls at 7, so tick, and now you’re waiting for 5.", "It calls at 5. That’s all three ticked off, so the answer’s true."],
    time: "O(n)", room: "O(1)", approach: "pointers", lessons: ["technique-sequence-cursors", "two-pointers"],
    javascript: `function callsInOrder(route, wanted) {
  let next = 0;
  for (const stop of route) {
    if (next < wanted.length && stop === wanted[next]) next++;
  }
  return next === wanted.length;
}`,
    python: `def callsInOrder(route, wanted):
    next_up = 0
    for stop in route:
        if next_up < len(wanted) and stop == wanted[next_up]:
            next_up += 1
    return next_up == len(wanted)`,
  }),
  make({
    id: "what-a-miss-costs", title: "What a miss costs", category: "Arrays", difficulty: "Easy", fn: "costOfMisses", takes: ["misses"],
    ask: "Each throw landed so far to the left of the mark (below 0) or to the right of it. A miss costs its distance times itself. List the costs, smallest first.",
    exactly: "Given a list of whole numbers in order from smallest to largest, return the square of each one, in order from smallest to largest. A number below 0 is a throw that went left, and its square is still 0 or more. Keep repeats. Do it in one pass, without sorting the answer. Return an empty list if there were no throws.",
    limits: ["0 ≤ misses.length ≤ 50,000", "Every number is between −10,000 and 10,000", "The list’s already in order, smallest first"],
    examples: [["Both sides", [[-6, -2, 1, 3]], [1, 4, 9, 36], "The squares are 36, 4, 1 and 9. The worst miss was the furthest left, so the first number makes the last answer."], ["All to the left", [[-5, -4, -1]], [1, 16, 25], "They come out exactly backwards. The furthest below 0 is the furthest from the mark, so it costs the most."]],
    cases: [["No throws", [[]], []], ["Right on the mark", [[0]], [0]], ["All to the right", [[1, 2, 5]], [1, 4, 25]], ["The same distance each side", [[-3, 3]], [9, 9]], ["Repeats", [[-2, -2, 0, 2]], [0, 4, 4, 4]], ["One big one on the right", [[-3, -1, 0, 8]], [0, 1, 9, 64]], ["Only one, on the left", [[-7]], [49]]],
    big: { says: "3,000 throws", args: () => [numbers(3000, -9000, 9000).sort((a, b) => a - b)] },
    summary: "The biggest square is always at one end or the other, so fill the answer in from the back.",
    practises: ["Use an order that’s already there instead of making a new one", "Fill a list from the back when the biggest is what you can see"],
    hints: ["Squaring wrecks the order when some are below 0. But where in the list could the biggest square be?", "It’s the far left or the far right. Nothing in the middle is further from 0 than both of them.", "Make a list for the answers and fill it from the last place to the first. Each time, compare the two ends, write down the bigger square and step in from that end."],
    why: "You could square them all and sort, but that throws away something you were given. The list runs from the furthest left to the furthest right, so distances from 0 go down towards the middle and then up again. That means the biggest square has to be at one of the two ends. Compare those two, write the bigger one in the last free place, and step in from that side. What’s left is the same kind of list, only shorter, so you can do it again. When both are the same distance it doesn’t matter which you take, because the other one goes in next. The usual slip is filling from the front. The smallest square is somewhere in the middle and you’d have to go looking for it, but the biggest is right there. Keep going until the two ends have crossed, not until they meet, or the last number never gets written.",
    steps: ["The ends are −6 and 3. −6 is further out, so 36 goes in the last place.", "Now it’s −2 and 3. 9 goes in front of the 36.", "−2 and 1: 4 goes in next.", "Only the 1 is left, so both ends are on it. It goes in the first place: 1, 4, 9, 36."],
    time: "O(n)", room: "O(1) besides the answer", approach: "pointers", lessons: ["two-pointers", "technique-sequence-cursors"],
    javascript: `function costOfMisses(misses) {
  const costs = new Array(misses.length).fill(0);
  let left = 0, right = misses.length - 1;
  for (let place = misses.length - 1; place >= 0; place--) {
    if (Math.abs(misses[left]) > Math.abs(misses[right])) {
      costs[place] = misses[left] * misses[left];
      left++;
    } else {
      costs[place] = misses[right] * misses[right];
      right--;
    }
  }
  return costs;
}`,
    python: `def costOfMisses(misses):
    costs = [0] * len(misses)
    left, right = 0, len(misses) - 1
    for place in range(len(misses) - 1, -1, -1):
        if abs(misses[left]) > abs(misses[right]):
            costs[place] = misses[left] * misses[left]
            left += 1
        else:
            costs[place] = misses[right] * misses[right]
            right -= 1
    return costs`,
  }),
  make({
    id: "darts-league", title: "Top of the darts league", category: "Arrays", difficulty: "Easy", fn: "topTeam", takes: ["games", "scores"],
    ask: "Here’s every game in the pub darts league and how it finished. Who’s top?",
    exactly: "Each game is a pair of team names, and the scores list has the pair of scores for the same game, the first team’s first. A win is worth 3 points and a loss is worth nothing. If the scores are level, both teams get 1. Return the name of the team with the most points. If teams are level at the top, return the one whose name turns up first when you read the games in order, left to right. If there haven’t been any games, return an empty string.",
    limits: ["0 ≤ games.length ≤ 10,000", "scores.length is the same as games.length", "Every score is between 0 and 100", "A team never plays itself"],
    examples: [["Three pubs", [[["Swan", "Anchor"], ["Anchor", "Bell"], ["Bell", "Swan"]], [[5, 2], [3, 3], [1, 4]]], "Swan", "The Swan won twice, so that’s 6. The Anchor and the Bell drew with each other and lost to the Swan, so they’ve got 1 each."], ["Level at the top", [[["Crown", "Plough"], ["Plough", "Crown"]], [[2, 6], [0, 1]]], "Crown", "They’ve won one each, so it’s 3 points all. The Crown is the first name you come to, so it’s the Crown."]],
    cases: [["No games yet", [[], []], ""], ["Only one game", [[["Fox", "Hare"]], [[1, 2]]], "Hare"], ["A draw and nothing else", [[["Fox", "Hare"]], [[4, 4]]], "Fox"], ["Draws add up", [[["Oak", "Elm"], ["Oak", "Ash"], ["Oak", "Yew"], ["Oak", "Fir"], ["Elm", "Ash"]], [[1, 1], [2, 2], [3, 3], [0, 0], [5, 1]]], "Oak"], ["A win’s worth more than two draws", [[["Oak", "Elm"], ["Oak", "Ash"], ["Yew", "Fir"]], [[1, 1], [2, 2], [9, 0]]], "Yew"], ["Big scores don’t count for extra", [[["Lion", "Bear"], ["Wolf", "Bear"], ["Wolf", "Lion"]], [[100, 0], [1, 0], [1, 0]]], "Wolf"], ["The top team’s always second in the pair", [[["Red", "Blue"], ["Green", "Blue"]], [[0, 1], [2, 3]]], "Blue"]],
    big: { says: "1,500 games between 400 teams", args: () => { const team = numbers(1500, 0, 399), other = numbers(1500, 1, 399, 11), score = numbers(3000, 0, 9, 5); return [team.map((one, i) => [`Team ${one}`, `Team ${(one + other[i]) % 400}`]), team.map((_, i) => [score[2 * i], score[2 * i + 1]])]; } },
    summary: "Go through the games once, adding to a running tally under each team’s name.",
    practises: ["Keep a total for each name as you go", "Settle a tie by the order you look in"],
    hints: ["If you worked out one team’s points at a time, how many times would you read the list of games?", "Read it once and keep a slate with a total for every team. Each game only changes two of the totals.", "Add the points up first, and look for the winner afterwards. If you look through the names in the order they turn up, and only change your mind for more points, ties sort themselves out."],
    why: "Take one team, read every game, add up its points, then do the next team. That works, but with 400 teams you’d read the whole list 400 times. Each game only matters to two teams, so read it once and add to those two totals straight away. Look a total up by name, and start it at 0 the first time you see it. Then find the top one in a second pass. Reading the games again, in the same order, gives you the names in the very order the tie rule wants. Only change your mind when a team has strictly more points, so a team that’s level never pushes out one that was there before it. If you tried to name the winner while you were still adding up, you’d go wrong when a team that got to the top early was caught later on.",
    steps: ["Swan 5, Anchor 2: the Swan has 3 points and the Anchor has 0.", "Anchor 3, Bell 3: it’s a draw, so they both go up by 1.", "Bell 1, Swan 4: another win for the Swan, which makes 6.", "Read the names again: Swan 6, Anchor 1, Bell 1. Nobody beats 6, so it’s the Swan."],
    time: "O(n)", room: "O(t) for t teams", approach: "hash", lessons: ["technique-frequency-signatures", "technique-hash-membership"],
    javascript: `function topTeam(games, scores) {
  const points = new Map();
  for (let i = 0; i < games.length; i++) {
    const [first, second] = games[i], [mine, theirs] = scores[i];
    let forFirst = 1, forSecond = 1;
    if (mine > theirs) [forFirst, forSecond] = [3, 0];
    else if (mine < theirs) [forFirst, forSecond] = [0, 3];
    points.set(first, (points.get(first) ?? 0) + forFirst);
    points.set(second, (points.get(second) ?? 0) + forSecond);
  }
  let top = "", most = -1;
  for (const game of games) {
    for (const team of game) {
      if (points.get(team) > most) {
        top = team;
        most = points.get(team);
      }
    }
  }
  return top;
}`,
    python: `def topTeam(games, scores):
    points = {}
    for i in range(len(games)):
        first, second = games[i]
        mine, theirs = scores[i]
        for_first = for_second = 1
        if mine > theirs:
            for_first, for_second = 3, 0
        elif mine < theirs:
            for_first, for_second = 0, 3
        points[first] = points.get(first, 0) + for_first
        points[second] = points.get(second, 0) + for_second
    top, most = "", -1
    for game in games:
        for team in game:
            if points[team] > most:
                top, most = team, points[team]
    return top`,
  }),
  make({
    id: "honesty-box", title: "The honesty box", category: "Arrays", difficulty: "Easy", fn: "firstPriceMissed", takes: ["coins"],
    ask: "The farm gate has eggs, jam and a box for the money, and the box doesn’t give change. What’s the lowest price you couldn’t pay exactly?",
    exactly: "Given the values of the coins in your pocket, in any order, return the smallest whole amount, from 1 up, that you can’t make by adding up some of them. You can use each coin once. The same value can turn up more than once, and coins can have any value, not only the usual ones. With no coins at all, return 1.",
    limits: ["0 ≤ coins.length ≤ 2,000", "Every coin is worth between 1 and 100,000"],
    examples: [["A gap at 4", [[2, 9, 1]], 4, "You can pay 1, 2 and 1 + 2 = 3. For 4 you’d need more than those two make, and the 9 is too much."], ["Everything up to 13", [[5, 1, 1, 3, 3]], 14, "In order, 1 and 1 cover up to 2, the 3s take that to 5 and then 8, and the 5 takes it to 13. That’s all of them, so 14 is too much."]],
    cases: [["An empty pocket", [[]], 1], ["Only a 1", [[1]], 2], ["No 1 at all", [[2, 3, 50]], 1], ["All 1s", [[1, 1, 1, 1]], 5], ["Each one double the last", [[8, 1, 4, 2]], 16], ["It fits exactly on the edge", [[1, 2, 4]], 8], ["One past the edge", [[1, 2, 5]], 4], ["A useful one hidden at the end", [[20, 6, 2, 1, 3]], 13]],
    big: { says: "300 coins", args: () => [numbers(300, 1, 60)] },
    summary: "If you can pay everything up to some amount, the next coin either stretches that or leaves a gap.",
    practises: ["Keep one number that sums up everything you can do so far", "Say why nothing later can fill a gap"],
    hints: ["Say you’ve found out that you can pay every price from 1 to 10. Somebody hands you a 7. What can you pay now?", "Every price up to 17: the old ones, and each of them with a 7 on top. Now what if they’d handed you a 12 instead?", "Put the coins in order, smallest first, and keep the highest price you can reach without a gap. If the next coin’s more than one above that, you’ve found the answer. Otherwise add it on."],
    why: "Trying every handful of coins doubles the work with each coin, and 40 coins is about a million million handfuls. You don’t need to know which handfuls, only how far you can pay without a gap. Say that’s every price from 1 to 10. A new coin of 7 gives you all of those, and all of those plus 7, so now it’s 1 to 17. The two stretches overlap, so there’s no gap. A coin of 11 works too: 11 on its own comes straight after 10. But a coin of 12 leaves you with no way to pay 11. And if the coins are in order, everything after it is 12 or more, so nothing later can help. The answer’s one more than you can reach. Being in order is what makes stopping safe. In a jumble, the coin that fills the gap might still be coming.",
    steps: ["In order, the coins are 1, 2, 9. To begin with you can’t pay anything, so the reach is 0.", "The 1 is no more than 0 + 1, so it joins on. You can pay up to 1.", "The 2 is no more than 1 + 1. Now you can pay up to 3.", "The 9 is more than 3 + 1. Nothing can make 4, so that’s the answer."],
    time: "O(n log n)", room: "O(n) for the copy in order", approach: "greedy", lessons: ["greedy-choice", "technique-greedy-reach"],
    javascript: `function firstPriceMissed(coins) {
  const inOrder = [...coins].sort((a, b) => a - b);
  let reach = 0;
  for (const coin of inOrder) {
    if (coin > reach + 1) break;
    reach += coin;
  }
  return reach + 1;
}`,
    python: `def firstPriceMissed(coins):
    reach = 0
    for coin in sorted(coins):
        if coin > reach + 1:
            break
        reach += coin
    return reach + 1`,
  }),
  make({
    id: "eggs-by-day", title: "Eggs by day", category: "Arrays", difficulty: "Easy", fn: "eggsByDay", takes: ["eggs"],
    ask: "Your egg chart has a row for each hen and a column for each day. Give it back with a row for each day and a column for each hen.",
    exactly: "Given a grid of whole numbers as a list of rows, all the same length, return a new grid where the first row is the old first column from top to bottom, the second row is the old second column, and so on. The grid doesn’t have to be square. If there are any rows, each has at least one number in it. If there aren’t any rows, return an empty list.",
    limits: ["0 ≤ eggs.length ≤ 200", "1 ≤ the length of each row ≤ 200", "Every number is between 0 and 1,000"],
    examples: [["Two hens, three days", [[[1, 0, 2], [3, 1, 1]]], [[1, 3], [0, 1], [2, 1]], "On the first day one hen laid 1 and the other laid 3, so the first row is 1, 3. Three days make three rows."], ["A square one", [[[1, 2], [3, 4]]], [[1, 3], [2, 4]], "The 1 and the 4 stay where they are, because their row and column are the same. The 2 and the 3 change places."]],
    cases: [["No hens", [[]], []], ["One hen, one day", [[[7]]], [[7]]], ["One hen all week", [[[1, 2, 3, 4]]], [[1], [2], [3], [4]]], ["Lots of hens, one day", [[[5], [6], [7]]], [[5, 6, 7]]], ["More hens than days", [[[1, 2], [3, 4], [5, 6]]], [[1, 3, 5], [2, 4, 6]]], ["Three by three", [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[1, 4, 7], [2, 5, 8], [3, 6, 9]]], ["All the same", [[[0, 0, 0], [0, 0, 0]]], [[0, 0], [0, 0], [0, 0]]]],
    summary: "Swap which loop is on the outside, and the grid turns itself round.",
    practises: ["Say what each of the two numbers in grid[row][day] means", "Work out the size of the answer before you fill it in"],
    hints: ["Before you move anything, how many rows will the answer have, and how long will each be?", "The number at row 0, day 2 has to end up at row 2, place 0. What happened to its two numbers?", "Make the outside loop go over the days. For each day, go down all the hens and collect that day’s number. That’s one finished row."],
    why: "Every number has two places: which row it’s in and which column. Turning the grid swaps those two, so what was at row 1, column 2 goes to row 2, column 1. You could make an empty grid of the right size and drop each number in. It’s neater to build the answer a row at a time. One row of the answer is one old column, so put the days on the outside loop and the hens on the inside, and you read straight down each column. What catches people out is a grid that isn’t square. With 2 hens and 3 days the answer has 3 rows of 2, so the outside loop has to count to the length of a row and not to the number of rows. A test with a square grid would never show you that. The other trap is asking for the first row’s length when there aren’t any rows.",
    steps: ["There are 2 rows of 3, so the answer has 3 rows of 2.", "Day 0: read down the first column, 1 then 3. That’s the first row.", "Day 1: 0 then 1.", "Day 2: 2 then 1. The answer’s [1, 3], [0, 1], [2, 1]."],
    time: "O(r × c)", room: "O(r × c) for the answer", lessons: ["array-indexing", "loops-and-growth"],
    javascript: `function eggsByDay(eggs) {
  if (eggs.length === 0) return [];
  const byDay = [];
  for (let day = 0; day < eggs[0].length; day++) {
    const row = [];
    for (let hen = 0; hen < eggs.length; hen++) row.push(eggs[hen][day]);
    byDay.push(row);
  }
  return byDay;
}`,
    python: `def eggsByDay(eggs):
    if len(eggs) == 0:
        return []
    by_day = []
    for day in range(len(eggs[0])):
        row = []
        for hen in range(len(eggs)):
            row.append(eggs[hen][day])
        by_day.append(row)
    return by_day`,
  }),
  make({
    id: "odd-boots", title: "Odd boots", category: "Arrays", difficulty: "Medium", fn: "nearestBoots", takes: ["lefts", "rights"],
    ask: "There’s a box of left boots and a box of right boots, and none of them started out together. Which left and which right are closest in length?",
    exactly: "Given the lengths of the left boots and the lengths of the right boots, each in any order, return a list of two numbers: the length of a left boot, then the length of a right boot, with the smallest difference there is between any left and any right. If several pairs are as close as each other, choose the one with the shorter left boot. If that’s still a tie, choose the one with the shorter right boot. There’s always at least one of each.",
    limits: ["1 ≤ lefts.length ≤ 20,000", "1 ≤ rights.length ≤ 20,000", "Every length is between 0 and 100,000,000"],
    examples: [["Two apart", [[270, 245, 310], [298, 230, 268]], [270, 268], "270 and 268 are only 2 apart. The next best is 310 with 298, and that’s 12."], ["Equally close", [[250, 240], [245]], [240, 245], "The right boot is 5 away from both of the lefts. The shorter left boot wins the tie, so it’s the 240."]],
    cases: [["One of each", [[5], [90]], [5, 90]], ["A perfect match", [[7, 3, 9], [1, 9, 20]], [9, 9]], ["All the lefts are shorter", [[1, 2, 3], [10, 11]], [3, 10]], ["All the lefts are longer", [[50, 60], [4, 8]], [50, 8]], ["One left between two rights", [[30], [35, 25]], [30, 25]], ["The same length several times", [[6, 6, 6], [8, 8]], [6, 8]], ["The best pair is the longest of each", [[1, 40, 900], [15, 70, 901]], [900, 901]]],
    big: { says: "1,500 of each", args: () => [numbers(1500, 0, 4_000_000).map((one) => 2 * one), numbers(1500, 0, 4_000_000, 11).map((one) => 2 * one + 1)] },
    summary: "With both lists in order, the shorter of the two in your hands has met its best match, so put it down.",
    practises: ["Walk two lists in order at the same time", "Rule out a whole lot of pairs with one step"],
    hints: ["Suppose both boxes were in order of length. You pick up the shortest left and the shortest right. Which of the two could still do better?", "The shorter one can’t. Every other boot it could pair with is even longer than the one it’s with now.", "So keep a place in each list. Note the difference if it’s the best yet, then move on from whichever boot’s shorter. Stop when either list runs out."],
    why: "Every left with every right is 400 million pairs when there are 20,000 of each. Put both lists in order, and each comparison can rule out a boot for good. Say you’re holding a left of 240 and a right of 268. All the other rights you haven’t reached are 268 or longer, so the 240 will never find anything closer than this one. It’s had its best chance, so move on to the next left. The same goes the other way round. Each step uses up one boot, so there are no more steps than there are boots. If the two are the same length you can stop, because nothing beats 0. For the ties, only change your answer when a pair’s strictly closer. The walk goes from short to long, so the first good pair you meet has the shortest left. People sometimes move whichever list is behind, or both at once. Moving both skips pairs you’ve no reason to rule out.",
    steps: ["In order, the lefts are 245, 270, 310 and the rights are 230, 268, 298.", "245 and 230 are 15 apart. The 230’s shorter, so it goes. 245 and 268 are 23 apart, and the 245 goes.", "270 and 268 are 2 apart, which is the best yet. The 268 goes.", "270 and 298 are 28 apart, so the 270 goes. 310 and 298 are 12 apart, and then the rights run out. It’s 270 and 268."],
    time: "O(n log n + m log m)", room: "O(n + m) for the copies in order", approach: "pointers", lessons: ["two-pointers", "challenge-merge-arrays"],
    javascript: `function nearestBoots(lefts, rights) {
  const left = [...lefts].sort((a, b) => a - b);
  const right = [...rights].sort((a, b) => a - b);
  let best = [left[0], right[0]], i = 0, j = 0;
  while (i < left.length && j < right.length) {
    const gap = Math.abs(left[i] - right[j]);
    if (gap < Math.abs(best[0] - best[1])) best = [left[i], right[j]];
    if (gap === 0) break;
    if (left[i] < right[j]) i++;
    else j++;
  }
  return best;
}`,
    python: `def nearestBoots(lefts, rights):
    left, right = sorted(lefts), sorted(rights)
    best = [left[0], right[0]]
    i = j = 0
    while i < len(left) and j < len(right):
        gap = abs(left[i] - right[j])
        if gap < abs(best[0] - best[1]):
            best = [left[i], right[j]]
        if gap == 0:
            break
        if left[i] < right[j]:
            i += 1
        else:
            j += 1
    return best`,
  }),
  make({
    id: "one-way-hill", title: "Up or down, not both", category: "Arrays", difficulty: "Medium", fn: "oneWayOnly", takes: ["heights"],
    ask: "You’ve written down how high you are at every step of a walk. Did you only ever go one way, up or down, or was there some of each?",
    exactly: "Given a list of heights in the order you walked them, return true if it never goes up, or if it never goes down. Flat bits don’t count as either, so they’re allowed anywhere. A walk that’s all flat, or has fewer than two heights, is true too. Return false if it goes up in one place and down in another.",
    limits: ["0 ≤ heights.length ≤ 50,000", "Every height is between −1,000 and 9,000"],
    examples: [["Down, with a flat bit", [[80, 75, 75, 60, 12]], true, "It drops by 5, stays flat, then drops by 15 and by 48. It never once goes up, so it’s only going one way."], ["A bump at the end", [[80, 75, 75, 60, 61]], false, "It’s the same walk until the last step, where it goes up by 1. That’s a down and an up, so it’s both."]],
    cases: [["No walk", [[]], true], ["One height", [[5]], true], ["Up all the way", [[-3, 0, 4, 90]], true], ["All flat", [[7, 7, 7]], true], ["Flat first, then down and up", [[4, 4, 3, 5]], false], ["Flat first, then only up", [[4, 4, 4, 5, 6]], true], ["Two heights", [[9, 2]], true], ["It ends as high as it started", [[1, 2, 1]], false], ["The odd one’s near the front", [[2, 1, 3, 4, 5]], false]],
    summary: "Don’t try to decide which way it’s going. Look for one up and one down, and see if you find both.",
    practises: ["Keep a yes or no that only ever changes once", "Choose something to remember that has no special cases"],
    hints: ["You could look at the first two heights and decide which way the walk’s going. What if they’re the same?", "Turn the question round. What would you have to see before you could say for certain that the answer’s false?", "Start with two things that might be true: it’s never gone up, and it’s never gone down. Compare each height with the one before, and cross one off when you see it break."],
    why: "The tempting way is to look at the first step, decide whether it’s an up walk or a down walk, and then check that everything after agrees. Then somebody hands you a walk that starts flat and you’ve got nothing to decide from, so you need a special bit of code to look for the first step that isn’t. Ask it another way and all of that goes. A walk fails only if it has at least one up and at least one down. So go along once, and remember whether you’ve seen an up and whether you’ve seen a down. A flat step changes neither. At the end, it’s fine unless you’ve seen both. All flat works, and so do an empty walk and a walk of one, with nothing extra to write. You could stop as soon as you’ve seen both, but at worst it’s one look at each step anyway. Comparing the first height with the last doesn’t work: it tells you nothing about the bumps in between.",
    steps: ["You’ve seen no ups and no downs. 75 is lower than 80, so that’s a down.", "75 and 75 are the same, so nothing changes.", "60 is lower than 75, and 12 is lower than 60. More downs, which you knew about.", "You never saw an up. It’s not both, so the answer’s true."],
    time: "O(n)", room: "O(1)", lessons: ["array-indexing", "problem-reading"],
    javascript: `function oneWayOnly(heights) {
  let wentUp = false, wentDown = false;
  for (let i = 1; i < heights.length; i++) {
    if (heights[i] > heights[i - 1]) wentUp = true;
    if (heights[i] < heights[i - 1]) wentDown = true;
  }
  return !(wentUp && wentDown);
}`,
    python: `def oneWayOnly(heights):
    went_up = went_down = False
    for i in range(1, len(heights)):
        if heights[i] > heights[i - 1]:
            went_up = True
        if heights[i] < heights[i - 1]:
            went_down = True
    return not (went_up and went_down)`,
  }),
  make({
    id: "mowing-order", title: "Round and round the lawn", category: "Arrays", difficulty: "Medium", fn: "mowingOrder", takes: ["lawn"],
    ask: "A robot mower goes round the edge of the lawn, then round what’s left, and so on until it’s in the middle. In what order does it cut the squares?",
    exactly: "The lawn is a grid of whole numbers, given as a list of rows that are all the same length. Start in the top left corner. Go right along the top, down the right side, left along the bottom and up the left side, then do the same with the ring inside that, until every square’s been cut once. Return the numbers in the order they’re cut. If there are any rows, each has at least one square. If there aren’t any, return an empty list.",
    limits: ["0 ≤ lawn.length ≤ 100", "1 ≤ the length of each row ≤ 100", "Every number is between −1,000 and 1,000"],
    examples: [["Three by four", [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7], "Along the top to 4, down to 12, back along to 9 and up to 5. What’s left is one row, 6 and 7."], ["Two by two", [[[1, 2], [3, 4]]], [1, 2, 4, 3], "There’s only the one ring. Along the top, down to the 4, then back to the 3, and that’s all of them."]],
    cases: [["No lawn", [[]], []], ["One square", [[[5]]], [5]], ["One long row", [[[1, 2, 3, 4]]], [1, 2, 3, 4]], ["One tall column", [[[1], [2], [3]]], [1, 2, 3]], ["A square in the middle", [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [1, 2, 3, 6, 9, 8, 7, 4, 5]], ["It ends in a column", [[[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]]], [1, 2, 3, 6, 9, 12, 11, 10, 7, 4, 5, 8]], ["Two wide", [[[1, 2], [3, 4], [5, 6]]], [1, 2, 4, 6, 5, 3]], ["Two full rings", [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]]], [1, 2, 3, 4, 8, 12, 16, 15, 14, 13, 9, 5, 6, 7, 11, 10]]],
    summary: "Keep four edges round the part that isn’t cut yet, and pull one in after every side.",
    practises: ["Hold the unfinished part of a grid between four numbers", "Check again before the third and fourth sides"],
    hints: ["Forget turning corners for a moment. After you’ve cut the top row, what shape is the grass that’s left?", "It’s still a rectangle, with one row fewer. So four numbers can always say what’s left: its top, bottom, left and right.", "Do the top and move the top edge down. Do the right and move the right edge in. Now stop and ask if there’s still a row left for the bottom, and then if there’s still a column left for the left side."],
    why: "What’s left to cut is always a rectangle, so four numbers describe it: the first and last row, and the first and last column. Cut the top row and the first row moves down by one. Cut the right side and the last column moves in by one. The bottom and the left go the same way. When the edges cross, there’s no grass left. That’s all of it, except for the last ring, which might be a single row or a single column. Take one row. You cut it going right, and the top edge moves past the bottom one. If you carry on and cut “the bottom”, you’d go back over the same squares. So check that there’s still a row before you do the bottom, and that there’s still a column before you do the left. A lawn that’s 3 by 4 shows this up and one that’s 2 by 2 doesn’t, which is why it gets missed. You could mark each square as you cut it and turn when you hit one that’s done, but that needs a second grid.",
    steps: ["Rows 0 to 2 and columns 0 to 3 aren’t cut. Go along row 0: 1, 2, 3, 4. Now the top is row 1.", "Go down column 3: 8, 12. Now the last column is 2.", "There’s still a bottom row, so go back along it: 11, 10, 9. Then up column 0: 5.", "Row 1 and columns 1 to 2 are left. Go along: 6, 7. The top’s now past the bottom, so there’s nothing to come back along."],
    time: "O(r × c)", room: "O(1) besides the answer", lessons: ["array-indexing", "technique-sequence-cursors"],
    javascript: `function mowingOrder(lawn) {
  const order = [];
  if (lawn.length === 0) return order;
  let top = 0, bottom = lawn.length - 1, left = 0, right = lawn[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let col = left; col <= right; col++) order.push(lawn[top][col]);
    top++;
    for (let row = top; row <= bottom; row++) order.push(lawn[row][right]);
    right--;
    if (top <= bottom) {
      for (let col = right; col >= left; col--) order.push(lawn[bottom][col]);
      bottom--;
    }
    if (left <= right) {
      for (let row = bottom; row >= top; row--) order.push(lawn[row][left]);
      left++;
    }
  }
  return order;
}`,
    python: `def mowingOrder(lawn):
    order = []
    if len(lawn) == 0:
        return order
    top, bottom = 0, len(lawn) - 1
    left, right = 0, len(lawn[0]) - 1
    while top <= bottom and left <= right:
        for col in range(left, right + 1):
            order.append(lawn[top][col])
        top += 1
        for row in range(top, bottom + 1):
            order.append(lawn[row][right])
        right -= 1
        if top <= bottom:
            for col in range(right, left - 1, -1):
                order.append(lawn[bottom][col])
            bottom -= 1
        if left <= right:
            for row in range(bottom, top - 1, -1):
                order.append(lawn[row][left])
            left += 1
    return order`,
  }),
  make({
    id: "over-the-top", title: "Over the top", category: "Arrays", difficulty: "Medium", fn: "longestClimb", takes: ["heights"],
    ask: "Here’s how high a bike route is at every kilometre. How long is the longest stretch that climbs without a break and then drops without a break?",
    exactly: "Given a list of heights, find the longest unbroken stretch that goes up at every step until it reaches a top, then goes down at every step. It needs at least one step up and at least one step down. A flat step belongs to no hill. Return how many heights are in the stretch, counting both ends. If there’s no hill at all, return 0.",
    limits: ["0 ≤ heights.length ≤ 50,000", "Every height is between −500 and 9,000"],
    examples: [["Two hills", [[2, 5, 9, 4, 3, 6, 1]], 5, "2, 5, 9, 4, 3 goes up twice and down twice. The other hill is 3, 6, 1, which is only three. They share the 3."], ["Up, but never down", [[1, 2, 3, 4]], 0, "It climbs all the way and stops at the top. With no way down it isn’t a hill, so there’s nothing to count."]],
    cases: [["No route", [[]], 0], ["The smallest hill there is", [[1, 3, 2]], 3], ["Only downhill", [[9, 5, 1]], 0], ["A flat top", [[1, 4, 4, 1]], 0], ["Flat halfway down", [[1, 6, 5, 5, 4, 3]], 3], ["The second one’s longer", [[1, 2, 1, 2, 3, 4, 1]], 5], ["All on the level", [[3, 3, 3]], 0], ["Down first, then a hill", [[8, 7, 2, 5, 6, 4]], 4], ["It ends on the way down", [[0, 1, 9, 8, 7, 6]], 6]],
    big: { says: "3,000 heights and one enormous hill", args: () => [Array.from({ length: 3000 }, (_, i) => (i < 1500 ? i : 3000 - i))] },
    summary: "Count the steps up and the steps down as you go, and start again when a new hill begins.",
    practises: ["Keep two counts that say where you are in a shape", "Know exactly when to throw the counts away"],
    hints: ["If you start again from every height and walk as far as you can, you’ll cover the same slope over and over. What could you remember instead?", "How many steps you’ve gone up, and how many you’ve come down since. Every step changes one of them.", "When you step up after coming down, the old hill’s finished and a new one starts with this step. When it’s flat, there’s no hill at all, so both go back to 0. Only note a length when there’s some of each."],
    why: "Trying every start means walking the same long slope again from each place on it. You can do it all in one trip if you know where you are in the hill, and two counts tell you: steps up so far, and steps down since the top. A step down adds to the downs, as long as there’s been an up before it. A step up adds to the ups, unless you’re already on the way down. Then the old hill’s over, so set both back to 0 first and count this as the new one’s first step. The bottom of one hill is also the start of the next, and that takes care of itself, because the step up from it is the first one you count. A flat step wipes out both. Whenever both counts are above 0 you’re on a real hill, and it has ups + downs + 1 heights in it. People forget the + 1: five steps join six heights.",
    steps: ["2 to 5 to 9: two up. No downs yet, so it’s not a hill.", "9 to 4 is one down: 2 + 1 + 1 = 4 heights. 4 to 3 makes two down: 5 heights.", "3 to 6 goes up after a down, so start again. That’s one up and none down.", "6 to 1 is one down: 1 + 1 + 1 = 3. The best is still 5."],
    time: "O(n)", room: "O(1)", lessons: ["technique-rolling-sequence-dp", "technique-sequence-cursors"],
    javascript: `function longestClimb(heights) {
  let up = 0, down = 0, best = 0;
  for (let i = 1; i < heights.length; i++) {
    const step = heights[i] - heights[i - 1];
    if (step === 0 || (step > 0 && down > 0)) {
      up = 0;
      down = 0;
    }
    if (step > 0) up++;
    if (step < 0 && up > 0) down++;
    if (up > 0 && down > 0) best = Math.max(best, up + down + 1);
  }
  return best;
}`,
    python: `def longestClimb(heights):
    up = down = best = 0
    for i in range(1, len(heights)):
        step = heights[i] - heights[i - 1]
        if step == 0 or (step > 0 and down > 0):
            up = down = 0
        if step > 0:
            up += 1
        if step < 0 and up > 0:
            down += 1
        if up > 0 and down > 0:
            best = max(best, up + down + 1)
    return best`,
  }),
  make({
    id: "locker-taken", title: "Somebody’s in there already", category: "Arrays", difficulty: "Medium", fn: "firstLockerTaken", takes: ["picks"],
    ask: "At the pool, everybody picks a locker without looking. Which is the first locker to be picked when somebody’s already in it?",
    exactly: "Given a list of n picks in the order they’re made, where every pick is a locker number from 1 to n, return the number of the locker where somebody first finds it’s taken. That’s the value whose second time comes earliest in the list, not the one whose first time does. If every pick’s different, return 0.",
    limits: ["0 ≤ picks.length ≤ 50,000", "Every pick is between 1 and picks.length"],
    examples: [["The earliest clash", [[3, 5, 1, 5, 3]], 5, "The fourth person picks 5, and it’s taken. Locker 3 is picked again as well, but not until the fifth person."], ["Nobody clashes", [[2, 4, 1, 3]], 0, "Four people and four different lockers, so nobody ever opens a door on somebody else’s things."]],
    cases: [["Nobody there", [[]], 0], ["One person", [[1]], 0], ["Straight away", [[2, 2]], 2], ["Right at the end", [[4, 3, 2, 1, 4]], 4], ["Everybody wants the same one", [[1, 1, 1, 1]], 1], ["Picked first, but clashes later", [[1, 2, 2, 1]], 2], ["The highest number", [[6, 1, 6, 1, 2, 3]], 6]],
    big: { says: "2,500 people", args: () => [Array.from({ length: 2500 }, (_, i) => (i < 2499 ? 2499 - i : 1))] },
    summary: "The numbers only go up to n, so a plain list of ticks can remember every one of them.",
    practises: ["Spot when values can be used as places in a list", "Tell “first to repeat” from “repeats, and came first”"],
    hints: ["For each person, you could look back at everybody before them. What’s the one question you’re asking each time?", "“Has this number been picked?” You could have the answer waiting. How many different numbers can there be?", "Never more than n. So make a list with a place for each locker, all empty. Tick the place when it’s picked, and if it’s ticked already, that’s your answer."],
    why: "Looking back through everybody for each person is about n² looks. You only want to know one thing, whether this number’s come up before, so keep the answers ready. A set would do it. But there’s a gift in the question: the numbers go from 1 to n, so a number can be a place in a list. One list of n + 1 ticks, and each check is one step with nothing to look up. (There’s no locker 0, so leave place 0 empty and the numbers line up.) Go along in order and stop at the first tick you find, and that’s the earliest clash. The trap is taking the first number in the list that has a double somewhere. In 1, 2, 2, 1 that would say 1, but the 2s clash first. An interviewer may ask you to do without the extra list. If you’re allowed to change the picks, you can make the number at place 3 negative to mean “3 has been seen”. Here you can’t, so it’s ticks.",
    steps: ["Five people, so five empty places. Pick 3: it’s empty, so tick it.", "Pick 5: tick. Pick 1: tick.", "Pick 5 again. There’s a tick there already.", "Stop. The answer’s 5, and you never even look at the last pick."],
    time: "O(n)", room: "O(n)", approach: "hash", lessons: ["technique-hash-membership", "array-indexing"],
    javascript: `function firstLockerTaken(picks) {
  const taken = new Array(picks.length + 1).fill(false);
  for (const locker of picks) {
    if (taken[locker]) return locker;
    taken[locker] = true;
  }
  return 0;
}`,
    python: `def firstLockerTaken(picks):
    taken = [False] * (len(picks) + 1)
    for locker in picks:
        if taken[locker]:
            return locker
        taken[locker] = True
    return 0`,
  }),
  make({
    id: "room-for-a-towel", title: "Room for your towel", category: "Arrays", difficulty: "Medium", fn: "quietestSpot", takes: ["spots"],
    ask: "Some spots along the beach already have a towel on them. Which free one is furthest from anybody else?",
    exactly: "Given a list where 1 is a spot with a towel on it and 0 is a free one, return the place of the free spot whose nearest towel is as far away as it can be. Places count from 0. Spots at the two ends only have neighbours on one side. If several are as good as each other, return the first. If there aren’t any towels, return 0. If there’s no free spot, return −1.",
    limits: ["0 ≤ spots.length ≤ 50,000", "Every spot is 0 or 1"],
    examples: [["In the middle", [[1, 0, 0, 0, 0, 1, 0]], 2, "Spots 2 and 3 are both two away from the nearest towel, so take the first. The one at the end is only one away."], ["The end of the beach", [[0, 0, 0, 1, 0]], 0, "Spot 0 is three away from the only towel. There’s nobody on its other side, so it doesn’t have to share the gap."]],
    cases: [["No beach", [[]], -1], ["It’s full", [[1, 1, 1]], -1], ["You’re the first one there", [[0, 0, 0, 0]], 0], ["The far end’s best", [[1, 0, 0, 0]], 3], ["Only one free", [[1, 1, 0, 1]], 2], ["The start’s as good as the middle", [[0, 0, 1, 0, 0, 0, 1]], 0], ["The middle’s as good as the far end", [[1, 0, 1, 0]], 1], ["An odd gap has one middle", [[0, 1, 0, 0, 0, 0, 0, 1]], 4], ["One spot, and it’s yours", [[0]], 0]],
    big: { says: "3,000 spots and only three towels", args: () => [Array.from({ length: 3000 }, (_, i) => ([400, 1300, 2500].includes(i) ? 1 : 0))] },
    summary: "Look at the gaps between towels, not at the spots. Each gap has one best place in it.",
    practises: ["Ask about gaps when asking about every place is slow", "Treat the two ends differently because they are different"],
    hints: ["You could stand on each free spot and look both ways for a towel. On a nearly empty beach, how far would you be looking each time?", "Two towels with a gap between them: where’s the best spot in that gap? You don’t need to try them all.", "It’s halfway. Go along once, remembering the last towel, and each time you meet another, measure its gap. The bit before the first towel and the bit after the last are different, because there the best spot’s right at the end."],
    why: "Looking left and right from every spot walks over the same empty sand again and again. Think about the gaps. Between two towels, the best place is halfway, because moving either way brings you nearer to somebody. So a gap from place 0 to place 5 is worth 2 steps, at place 2, and you can work that out the moment you reach the second towel. All you need to remember is where the last one was. The ends don’t follow that rule. Before the first towel there’s only one person to get away from, so go right to the start, and the whole gap’s yours. The same goes after the last one. Halving those two is the mistake nearly everybody makes first. When a gap has two middles, rounding down gives you the earlier one, and only changing your mind for strictly more room keeps the first gap when there’s a tie. Then there are the two odd beaches, all empty and all full.",
    steps: ["There’s a towel at place 0, so there’s no room before it.", "The next towel’s at 5. Halfway between 0 and 5 is 2, rounding down, and that’s 2 away.", "After the 5 there’s one more spot, at 6. It’s 1 away, which doesn’t beat 2.", "So it’s place 2."],
    time: "O(n)", room: "O(1)", lessons: ["technique-sequence-cursors", "array-indexing"],
    javascript: `function quietestSpot(spots) {
  let last = -1, best = -1, most = 0;
  for (let i = 0; i < spots.length; i++) {
    if (spots[i] === 0) continue;
    const spot = last === -1 ? 0 : Math.floor((last + i) / 2);
    const room = last === -1 ? i : spot - last;
    if (room > most) {
      best = spot;
      most = room;
    }
    last = i;
  }
  const end = spots.length - 1;
  if (last === -1 && end >= 0) return 0;
  return end - last > most ? end : best;
}`,
    python: `def quietestSpot(spots):
    last, best, most = -1, -1, 0
    for i in range(len(spots)):
        if spots[i] == 0:
            continue
        spot = 0 if last == -1 else (last + i) // 2
        room = i if last == -1 else spot - last
        if room > most:
            best, most = spot, room
        last = i
    end = len(spots) - 1
    if last == -1 and end >= 0:
        return 0
    return end if end - last > most else best`,
  }),
  make({
    id: "two-tickets-short", title: "Two tickets short", category: "Arrays", difficulty: "Medium", fn: "missingTickets", takes: ["tickets"],
    ask: "The cloakroom’s tickets are numbered from 1, and at closing time two haven’t come back. Which two?",
    exactly: "There are n + 2 tickets, numbered from 1 to n + 2, and you’ve got n of them back in any order, all different. Return the two missing numbers, the smaller one first. Try to do it without keeping a list or a set of what you’ve seen, so that the room you use doesn’t grow with the number of tickets.",
    limits: ["0 ≤ tickets.length ≤ 40,000", "The tickets are different numbers from 1 to tickets.length + 2"],
    examples: [["Five came back", [[5, 1, 4, 6, 2]], [3, 7], "There are seven tickets altogether. Going from 1 to 7, the ones that aren’t in the list are 3 and 7."], ["None came back", [[]], [1, 2], "With nothing in the list there were only two tickets to begin with, and they’re both still out."]],
    cases: [["One came back", [[2]], [1, 3]], ["Two next to each other", [[1, 4, 5]], [2, 3]], ["The first two", [[6, 3, 5, 4]], [1, 2]], ["The last two", [[4, 2, 1, 3]], [5, 6]], ["The first and the last", [[3, 2, 4]], [1, 5]], ["Backwards", [[8, 7, 5, 4, 3, 1]], [2, 6]], ["Both in the top half", [[1, 2, 3, 4, 5, 8]], [6, 7]]],
    big: { says: "2,500 tickets", args: () => [Array.from({ length: 2502 }, (_, i) => ((i * 1009) % 2502) + 1).filter((one) => one !== 700 && one !== 2100)] },
    summary: "A sum tells you what the two come to together. A second sum, over the low numbers, tells them apart.",
    practises: ["Use a total to find what’s missing", "Split a question about two things into two questions about one"],
    hints: ["Try it with only one missing. You know what all the tickets should add up to. How would you find the one that’s gone?", "With two missing, the same sum gives you what they add up to. That’s one fact about two numbers, so you need something else. Can they both be more than half of that total?", "No, and they can’t both be less. So exactly one of them is at or below half. Add up only the tickets up to there, take that from what they should come to, and you’ve got the smaller one."],
    why: "If one ticket were missing, you’d add up what should be there, take away what is, and the difference would be the answer. With two gone, that gives you their total, say 10. It could be 3 and 7, or 4 and 6. But two different numbers that add up to 10 can’t both be over 5, and they can’t both be 5 or under. So one’s at or below 5 and the other’s above it, and you’re back to the version you can already do: among the numbers from 1 to 5, exactly one is missing. Add up the ones you’ve got from that end, take it from 1 + 2 + 3 + 4 + 5, and there’s the smaller. The larger is what’s left of the 10. Ticking off numbers in a list works and takes one pass, but it needs a place for every ticket, and here you only ever hold a few totals. Watch how big those get. In a language with fixed-size numbers a long enough list could overflow, and that’s worth saying out loud in an interview.",
    steps: ["There are 7 tickets, and 1 to 7 add up to 28. The five you’ve got add up to 18, so the missing two make 10.", "Half of 10 is 5. One of them is 5 or less, and the other’s more.", "1 to 5 should add up to 15. You’ve got 5, 1, 4 and 2, which make 12. So the smaller one’s 3.", "10 − 3 is 7. The answer’s 3 and 7."],
    time: "O(n)", room: "O(1)", lessons: ["complexity-tradeoffs", "technique-hash-membership"],
    javascript: `function missingTickets(tickets) {
  const last = tickets.length + 2;
  let both = last * (last + 1) / 2;
  for (const ticket of tickets) both -= ticket;
  const half = Math.floor(both / 2);
  let smaller = half * (half + 1) / 2;
  for (const ticket of tickets) {
    if (ticket <= half) smaller -= ticket;
  }
  return [smaller, both - smaller];
}`,
    python: `def missingTickets(tickets):
    last = len(tickets) + 2
    both = last * (last + 1) // 2
    for ticket in tickets:
        both -= ticket
    half = both // 2
    smaller = half * (half + 1) // 2
    for ticket in tickets:
        if ticket <= half:
            smaller -= ticket
    return [smaller, both - smaller]`,
  }),
  make({
    id: "more-than-half", title: "More than half the village", category: "Arrays", difficulty: "Medium", fn: "outrightWinner", takes: ["votes"],
    ask: "The village is choosing a new sign, and each vote is a design’s number. Did any design get more than half of all the votes?",
    exactly: "Given a list of votes, each a whole number above 0, return the number that makes up more than half of the list. Exactly half isn’t enough. If nothing manages it, return 0. Do it without keeping a count for every design: the room you use mustn’t grow with the number of votes or designs. You can go through the list more than once.",
    limits: ["0 ≤ votes.length ≤ 50,000", "Every vote is between 1 and 1,000,000"],
    examples: [["Four out of seven", [[4, 7, 4, 4, 2, 4, 7]], 4, "Design 4 got four votes out of seven. Half would be three and a half, so four is more than half."], ["Exactly half", [[1, 1, 2, 2]], 0, "They got two votes each out of four. That’s half and no more, so nobody’s won it outright."]],
    cases: [["Nobody voted", [[]], 0], ["One vote", [[9]], 9], ["Two that agree", [[3, 3]], 3], ["Two that don’t", [[1, 2]], 0], ["It’s all at the end", [[1, 2, 5, 5, 5]], 5], ["Spread out", [[8, 1, 8, 2, 8]], 8], ["The last vote doesn’t win it", [[1, 1, 2, 2, 3]], 0], ["The most, but not more than half", [[6, 6, 6, 1, 2, 3, 4]], 0], ["A big early lead", [[5, 5, 5, 2, 2]], 5]],
    big: { says: "2,500 votes and no winner", args: () => [numbers(2500, 1, 900)] },
    summary: "Cancel votes out in pairs that disagree. Only a real majority could be left standing at the end.",
    practises: ["Find the only one it could be, then check it", "Say what can’t change when two things cancel out"],
    hints: ["Counting one design at a time means a lot of passes. What if you could cut it down to the only one that could have won, and count that?", "Suppose two people who voted differently both go home. If somebody had more than half before, have they still?", "Keep one design and its lead. The same design adds 1 to the lead and a different one takes 1 off. When the lead’s 0, the next vote’s design takes over. At the end, count the one that’s standing, to see if it’s really over half."],
    why: "Take two votes that disagree and throw both away. A design with more than half can lose at most one of those two, and the list is two shorter, so it still has more than half of what’s left. Keep doing that and a real winner can’t be wiped out. You don’t have to go looking for pairs. Keep one design and how many of its votes haven’t been cancelled yet. A vote for the same design adds one, and a vote for another cancels one. When there’s nothing left uncancelled, start again with the next vote. Whoever’s standing at the end is the only one that could have won. That isn’t the same as saying it did win. In 1, 1, 2, 2, 3 the 3 is left standing with a single vote, because everybody else cancelled out. So count it in a second pass. Leaving out that check is the slip interviewers watch for. A count for every design would give the answer in one pass too, but it takes room for each of them.",
    steps: ["4 stands, with a lead of 1. The 7 cancels it, so the lead’s 0.", "The next 4 takes over, lead 1. Another 4 makes it 2.", "The 2 takes it down to 1, the 4 puts it up to 2, and the 7 takes it back to 1. Design 4’s still standing.", "Now count the 4s: four out of seven. Twice 4 is 8, which is more than 7, so it’s won."],
    time: "O(n)", room: "O(1)", lessons: ["complexity-tradeoffs", "technique-frequency-signatures"],
    javascript: `function outrightWinner(votes) {
  let standing = 0, lead = 0;
  for (const vote of votes) {
    if (lead === 0) standing = vote;
    if (vote === standing) lead++;
    else lead--;
  }
  let count = 0;
  for (const vote of votes) {
    if (vote === standing) count++;
  }
  return count * 2 > votes.length ? standing : 0;
}`,
    python: `def outrightWinner(votes):
    standing = lead = 0
    for vote in votes:
        if lead == 0:
            standing = vote
        if vote == standing:
            lead += 1
        else:
            lead -= 1
    count = 0
    for vote in votes:
        if vote == standing:
            count += 1
    return standing if count * 2 > len(votes) else 0`,
  }),
  make({
    id: "sell-one-buy-one", title: "Sell one, buy one", category: "Arrays", difficulty: "Medium", fn: "sellOneBuyOne", takes: ["prices", "budget"],
    ask: "Things you could sell are written below 0, because they bring money in. Things you could buy are above 0. Pick one of each so that what you spend overall gets as near to your budget as it can without going over.",
    exactly: "Given a list of whole numbers in any order and a budget, choose one number below 0 and one above 0 whose total is as large as it can be without being more than the budget. Return the two as a list, the one below 0 first. If several pairs come to the same total, choose the one with the cheaper thing to buy. A 0 is neither, so leave it out. The budget can be below 0, which means you need to come away with money. Return an empty list if no pair fits.",
    limits: ["0 ≤ prices.length ≤ 20,000", "Every number, and the budget, is between −1,000,000 and 1,000,000"],
    examples: [["£20 to spend", [[-30, 45, -12, 60, 20], 20], [-30, 45], "Sell for 30 and buy for 45, and you’ve spent 15. Selling for 12 and buying for 20 only spends 8, and every other pair is under 0 or over 20."], ["Too dear", [[40, -5], 10], [], "The only pair costs 35 altogether, and you’ve got 10. So there’s nothing you can do, and the list is empty."]],
    cases: [["Nothing there", [[], 5], []], ["Nothing to sell", [[3, 8], 20], []], ["Nothing to buy", [[-3, -8], 20], []], ["Two ways to hit it exactly", [[-10, 25, -20, 35], 15], [-10, 25]], ["Zeroes don’t count", [[0, -4, 0, 6], 3], [-4, 6]], ["You need to end up with 30", [[-50, 10, -20, 30], -30], [-50, 10]], ["Plenty of money", [[-5, -100, 3], 50], [-5, 3]], ["The same price twice", [[-1, 2, -1, 2], 1], [-1, 2]]],
    big: { says: "2,000 things", args: () => [numbers(2000, -90_000, 90_000), 12_345] },
    summary: "In order, the two choices sit at opposite ends, and the total tells you which one to move.",
    practises: ["Close in on a limit from both ends", "Use the total to decide which half of the pair to change"],
    hints: ["Say you’ve picked something to sell. How would you find the best thing to go with it, if the list were in order?", "Start with the one that brings in the most and the dearest thing to buy. If that’s too much, which of the two has to change?", "Too much: move to a cheaper thing to buy. Within budget: note it if it’s the best so far, then try selling something that brings in a bit less. Stop when either end gets to 0."],
    why: "Every sale with every purchase could be 100 million pairs. Put the list in order and it falls into two halves, sales on the left and purchases on the right. Start at the outside: the biggest sale and the dearest purchase. If that’s over budget, the purchase has to go. It’s with the sale that helps most, and even then it’s too dear, so no other sale can rescue it. If it’s within budget, note it. That sale can go now, because every purchase still to try is cheaper, so its total could only drop further from the budget. Each step crosses one thing off for good, so it’s one walk in from both ends. For pairs that come to the same total, the walk meets the dearer purchase first, so let a later pair take over when it’s equal as well as when it’s better. Stop when the left end isn’t below 0 or the right end isn’t above 0. If you only stop when they meet, you can end up selling two things or buying two.",
    steps: ["In order: −30, −12, 20, 45, 60. The budget’s 20.", "−30 and 60 come to 30. Too much, so the 60 goes.", "−30 and 45 come to 15. That fits, so note it, and the −30 goes.", "−12 and 45 are 33, so the 45 goes. −12 and 20 are 8, which is worse than 15. There’s nothing else to sell, so it’s −30 and 45."],
    time: "O(n log n)", room: "O(n) for the copy in order", approach: "pointers", lessons: ["two-pointers"],
    javascript: `function sellOneBuyOne(prices, budget) {
  const list = [...prices].sort((a, b) => a - b);
  let best = [], sell = 0, buy = list.length - 1;
  while (sell < buy && list[sell] < 0 && list[buy] > 0) {
    const total = list[sell] + list[buy];
    if (total > budget) {
      buy--;
      continue;
    }
    if (best.length === 0 || total >= best[0] + best[1]) best = [list[sell], list[buy]];
    sell++;
  }
  return best;
}`,
    python: `def sellOneBuyOne(prices, budget):
    items = sorted(prices)
    best = []
    sell, buy = 0, len(items) - 1
    while sell < buy and items[sell] < 0 and items[buy] > 0:
        total = items[sell] + items[buy]
        if total > budget:
            buy -= 1
            continue
        if len(best) == 0 or total >= best[0] + best[1]:
            best = [items[sell], items[buy]]
        sell += 1
    return best`,
  }),
  make({
    id: "hand-of-cards", title: "A hand of cards", category: "Sorting", difficulty: "Easy", fn: "arrangeHand", takes: ["cards"],
    ask: "Put the cards you’ve been dealt in order, lowest first. If they’re nearly in order already, it should hardly take any work.",
    exactly: "Given a list of whole numbers, return them in order from smallest to largest. Do it without a built-in sort, and the way people do it with real cards: take them one at a time from the left, and slide each one back past the bigger ones until it’s in the right place among the cards before it. Copy the list once, then only move things about inside the copy. Keep repeats.",
    limits: ["0 ≤ cards.length ≤ 2,000", "Every card is between 0 and 1,000"],
    examples: [["Four cards", [[7, 3, 9, 4]], [3, 4, 7, 9], "The 3 slides past the 7. The 9 stays put. The 4 slides past the 9 and the 7, and stops when it meets the 3."], ["Two the same", [[5, 2, 5, 1]], [1, 2, 5, 5], "Both 5s stay in. The second one doesn’t need to pass the first, because it isn’t any smaller."]],
    cases: [["No cards", [[]], []], ["One card", [[8]], [8]], ["Already in order", [[1, 2, 3, 4]], [1, 2, 3, 4]], ["Backwards", [[5, 4, 3, 2, 1]], [1, 2, 3, 4, 5]], ["All the same", [[6, 6, 6]], [6, 6, 6]], ["The lowest comes last", [[2, 3, 4, 0]], [0, 2, 3, 4]], ["The highest comes first", [[9, 1, 2, 3]], [1, 2, 3, 9]]],
    big: { says: "2,000 cards, nearly in order", args: () => [Array.from({ length: 2000 }, (_, i) => (i % 10 === 5 ? i + 1 : i % 10 === 6 ? i - 1 : i) >> 1)] },
    summary: "The cards on the left are always in order. Each new one slides back until it fits.",
    practises: ["Keep the front of the list in order while it grows", "Make a gap by shifting, instead of swapping all the way"],
    hints: ["Picture holding three cards in order while you’re dealt a fourth. Do you start the whole hand again?", "You only find where the new one goes. Everything bigger than it moves up one place, and everything else stays where it is.", "Pick the new card up, so its place is free. While the card to the left is bigger, move that card into the free place. When it isn’t, or you’ve reached the start, put the new one down."],
    why: "At every moment the cards to the left of your hand are in order. One card on its own is always in order, so that’s true at the start. Now take the next one. Lift it out, shift each bigger card up by one, and drop it in the gap. The cards on the left are in order again and there’s one more of them, so when you run out of cards the whole list is done. At worst, when they come backwards, every card slides past all the ones before it, and that’s about n²/2 moves. But when they’re nearly in order each card moves a place or two and stops, so it’s about n. That’s why real sorts switch to this for short or nearly tidy lists. Two slips to look out for. Hold the new card in a variable before you shift, or the first shift writes over it. And stop at a card that’s equal, not only at a smaller one, so equal cards keep the order they came in.",
    steps: ["The 7 on its own is in order.", "Lift the 3. The 7’s bigger, so it moves up, and the 3 goes in front: 3, 7, 9, 4.", "Lift the 9. The 7 isn’t bigger, so it goes straight back down.", "Lift the 4. The 9 moves up, then the 7. The 3 isn’t bigger, so the 4 goes after it: 3, 4, 7, 9."],
    time: "O(n²), or O(n) when it’s nearly in order", room: "O(1) besides the copy", lessons: ["sorting-invariants", "choose-sort"],
    javascript: `function arrangeHand(cards) {
  const hand = [...cards];
  for (let i = 1; i < hand.length; i++) {
    const card = hand[i];
    let place = i;
    while (place > 0 && hand[place - 1] > card) {
      hand[place] = hand[place - 1];
      place--;
    }
    hand[place] = card;
  }
  return hand;
}`,
    python: `def arrangeHand(cards):
    hand = list(cards)
    for i in range(1, len(hand)):
        card = hand[i]
        place = i
        while place > 0 and hand[place - 1] > card:
            hand[place] = hand[place - 1]
            place -= 1
        hand[place] = card
    return hand`,
  }),
  make({
    id: "heavy-slabs", title: "Heavy slabs", category: "Sorting", difficulty: "Easy", fn: "arrangeSlabs", takes: ["slabs"],
    ask: "Put a row of paving slabs in order of weight, lightest first. They’re heavy, so you want to swap them as few times as you can.",
    exactly: "Given a list of weights, return them in order from smallest to largest. Do it without a built-in sort. The only move you can make is to swap two slabs, wherever they are in the row, and you can’t make more swaps than one fewer than the number of slabs. Comparing weights is free, so you can look as often as you like. The check doesn’t count swaps, so count them yourself. Copy the list once and do the swaps inside the copy. Keep repeats.",
    limits: ["0 ≤ slabs.length ≤ 1,000", "Every weight is between 1 and 10,000"],
    examples: [["Four slabs", [[40, 25, 60, 10]], [10, 25, 40, 60], "Swap the 10 with the 40, then the 40 with the 60. Two swaps, and the 25 never has to move at all."], ["Two the same", [[30, 20, 20]], [20, 20, 30], "Swap the 30 with a 20, and then again with the other 20. That’s two swaps for three slabs, which is the most you’re allowed."]],
    cases: [["No slabs", [[]], []], ["One slab", [[50]], [50]], ["Already in order", [[1, 2, 3, 4]], [1, 2, 3, 4]], ["Backwards", [[9, 7, 5, 3, 1]], [1, 3, 5, 7, 9]], ["All the same", [[8, 8, 8]], [8, 8, 8]], ["Everybody’s one place along", [[2, 3, 4, 5, 1]], [1, 2, 3, 4, 5]], ["The lightest’s already first", [[1, 6, 4, 5]], [1, 4, 5, 6]]],
    summary: "Look for the lightest one that’s left, swap it into place once, and never touch it again.",
    practises: ["Finish the list one place at a time from the front", "Tell the cost of looking apart from the cost of moving"],
    hints: ["Sliding slabs along one by one means shifting the same slab many times. Which slab should end up in the very first place?", "The lightest. If you find it before you lift anything, one swap puts it there for good. Then what’s left to do?", "The same thing again, on everything after the first place. Go through what’s left remembering where the lightest is, and only swap when you’ve reached the end."],
    why: "After the first round, the lightest slab is in the first place, and it’ll never move again. After the second round the first two places are finished, and so on. So the front part isn’t only in order, it’s done: everything still to come is at least as heavy. That’s different from sorting a hand of cards, where a late card can still push its way to the front. Each place costs at most one swap, and the last slab has nowhere else to go, so n slabs never need more than n − 1. The price is all the looking. You have to go through everything that’s left each time to be sure you’ve got the lightest, which is about n²/2 looks, and it’s the same even if they were in order to begin with. So this one’s worth it when moving is dear and looking is cheap. The usual slip is swapping every time you find something lighter. The answer still comes out right, but you’ve moved far more than you had to. Remember the place, and swap at the end.",
    steps: ["40, 25, 60, 10. The lightest is the 10, at the end. Swap it with the 40: 10, 25, 60, 40.", "From the second place on, the lightest is 25, and it’s where it should be. No swap.", "From the third, it’s the 40. Swap it with the 60: 10, 25, 40, 60.", "One slab’s left, and there’s only one place it can be. It’s done, with two swaps."],
    time: "O(n²)", room: "O(1) besides the copy", lessons: ["sorting-invariants", "choose-sort"],
    javascript: `function arrangeSlabs(slabs) {
  const row = [...slabs];
  for (let place = 0; place < row.length - 1; place++) {
    let lightest = place;
    for (let i = place + 1; i < row.length; i++) {
      if (row[i] < row[lightest]) lightest = i;
    }
    if (lightest !== place) [row[place], row[lightest]] = [row[lightest], row[place]];
  }
  return row;
}`,
    python: `def arrangeSlabs(slabs):
    row = list(slabs)
    for place in range(len(row) - 1):
        lightest = place
        for i in range(place + 1, len(row)):
            if row[i] < row[lightest]:
                lightest = i
        if lightest != place:
            row[place], row[lightest] = row[lightest], row[place]
    return row`,
  }),
  make({
    id: "three-crates", title: "Three crates of bottles", category: "Sorting", difficulty: "Medium", fn: "groupBottles", takes: ["bottles", "order"],
    ask: "A row of empty bottles comes in three kinds, each with its own number. Put all of one kind first, then the next, then the last, in the order you’re told.",
    exactly: "Given a list of bottles and a list called order with three different numbers in it, return the bottles so that all of order’s first number come first, then all of its second, then all of its third. Every bottle is one of those three, but a kind might not turn up at all. Go through the bottles once, without counting them first, and without a second list besides one copy. No built-in sort.",
    limits: ["0 ≤ bottles.length ≤ 50,000", "order.length is 3, and its numbers are different", "Every number is between −100 and 100"],
    examples: [["Five bottles", [[3, 1, 2, 1, 2], [2, 3, 1]], [2, 2, 3, 1, 1], "Both 2s go first because order says so, then the only 3, then both 1s. It’s not smallest to largest."], ["One kind’s missing", [[5, 9, 5], [9, 7, 5]], [9, 5, 5], "There aren’t any 7s, so the 5s come straight after the 9. A missing kind doesn’t leave a gap."]],
    cases: [["No bottles", [[], [1, 2, 3]], []], ["Only one", [[4], [2, 4, 6]], [4]], ["All of the first kind", [[1, 1, 1], [1, 2, 3]], [1, 1, 1]], ["All of the last kind", [[3, 3, 3], [1, 2, 3]], [3, 3, 3]], ["Exactly backwards", [[3, 3, 2, 2, 1, 1], [1, 2, 3]], [1, 1, 2, 2, 3, 3]], ["Already right", [[0, 0, -1, 8], [0, -1, 8]], [0, 0, -1, 8]], ["A last one swaps with a last one", [[7, 1, 7, 7], [1, 4, 7]], [1, 7, 7, 7]], ["A last one swaps with a first one", [[2, 3, 1], [1, 2, 3]], [1, 2, 3]]],
    big: { says: "3,000 bottles", args: () => [numbers(3000, 1, 3), [3, 1, 2]] },
    summary: "Grow the first kind from the left and the last kind from the right, and the middle kind looks after itself.",
    practises: ["Keep four parts of one list apart with three places", "Know which swaps bring you something you haven’t seen yet"],
    hints: ["If there were only two kinds, you could send one to each end. What’s different about the third?", "It doesn’t have to be sent anywhere. If the first kind’s all at the left and the last kind’s all at the right, where’s the middle kind?", "Keep the next free place at the left, the next free place at the right, and where you are. First kind: swap it to the left and step on. Middle kind: step on. Last kind: swap it to the right, but don’t step on yet, because you haven’t looked at the bottle that came back."],
    why: "Only two of the three kinds need moving. Send every first kind to the left end and every last kind to the right end, and whatever’s between them has to be the middle kind. As you go, the row has four parts: first kinds, middle kinds, bottles you haven’t looked at, and last kinds. Each step makes the part you haven’t looked at one bottle shorter, so it’s one pass. The part everybody trips over is when to step on. If you swap a bottle to the left, what comes back is a middle kind you’ve already been past, or the same bottle, so step on. If you swap one to the right, what comes back is one you’ve never seen. It could be any of the three, so stay where you are and look at it. And you stop when you pass the right-hand free place, not at the end of the row, or you’d start pulling last kinds back out. Counting each kind and writing them out again works for plain numbers, but real things carry more than their number, so you have to move them.",
    steps: ["3, 1, 2, 1, 2, and the order is 2, 3, 1. The first bottle’s a 3, the middle kind, so step on.", "Next is a 1, a last kind. Swap it with the end: 3, 2, 2, 1, 1. A 2 came back, so look at that one now.", "It’s a first kind. Swap it with the 3 at the front: 2, 3, 2, 1, 1, and step on.", "Another 2. Swap it with the 3: 2, 2, 3, 1, 1.", "The next bottle’s a 1, and it’s already in the last free place on the right. After that there’s nothing you haven’t looked at."],
    time: "O(n)", room: "O(1) besides the copy", approach: "pointers", lessons: ["quick-sort", "technique-sorting-partition"],
    javascript: `function groupBottles(bottles, order) {
  const row = [...bottles];
  let left = 0, at = 0, right = row.length - 1;
  while (at <= right) {
    if (row[at] === order[0]) {
      [row[left], row[at]] = [row[at], row[left]];
      left++;
      at++;
    } else if (row[at] === order[1]) {
      at++;
    } else {
      [row[right], row[at]] = [row[at], row[right]];
      right--;
    }
  }
  return row;
}`,
    python: `def groupBottles(bottles, order):
    row = list(bottles)
    left, at, right = 0, 0, len(row) - 1
    while at <= right:
        if row[at] == order[0]:
            row[left], row[at] = row[at], row[left]
            left += 1
            at += 1
        elif row[at] == order[1]:
            at += 1
        else:
            row[right], row[at] = row[at], row[right]
            right -= 1
    return row`,
  }),
  make({
    id: "school-photo", title: "The school photo", category: "Sorting", difficulty: "Hard", fn: "shortestFirst", takes: ["heights"],
    ask: "Line everybody up for the photo, shortest to tallest. There’s only the one line to stand in, and it can’t take ages however jumbled they are when they arrive.",
    exactly: "Given a list of heights, return them in order from smallest to largest. Do it without a built-in sort. Copy the list once, then only swap things inside the copy: no second list, and nothing that grows with the number of people. It has to take about n log n steps whatever order they start in, so a way that’s quick on most lists and slow on a few won’t do. Keep repeats.",
    limits: ["0 ≤ heights.length ≤ 50,000", "Every height is between 1 and 3,000"],
    examples: [["Five children", [[150, 162, 141, 170, 155]], [141, 150, 155, 162, 170], "The 170 goes to the far end first, then 162 next to it, then 155, and so on down to 141 at the front."], ["Two the same height", [[120, 110, 120]], [110, 120, 120], "Both 120s stay in. It doesn’t matter which of the two stands first, because nobody could tell from the heights."]],
    cases: [["Nobody", [[]], []], ["One person", [[133]], [133]], ["Two, the wrong way round", [[9, 4]], [4, 9]], ["Already in order", [[1, 2, 3, 4, 5, 6]], [1, 2, 3, 4, 5, 6]], ["Backwards", [[7, 6, 5, 4, 3, 2, 1]], [1, 2, 3, 4, 5, 6, 7]], ["All the same", [[5, 5, 5, 5]], [5, 5, 5, 5]], ["An even number of them", [[3, 8, 1, 9, 2, 7]], [1, 2, 3, 7, 8, 9]], ["Lots of repeats", [[2, 1, 2, 3, 1, 3, 2]], [1, 1, 2, 2, 2, 3, 3]]],
    big: { says: "2,500 people, already in order", args: () => [Array.from({ length: 2500 }, (_, i) => 900 + (i >> 1))] },
    summary: "Keep the tallest of whoever’s left at the front, and send them to the far end one at a time.",
    practises: ["Read a flat list as a tree, with nothing but sums", "Mend an order after one swap instead of looking at everything again"],
    hints: ["You could find the tallest, swap them to the end, and repeat with the rest. Which part of that is slow?", "It’s finding the tallest from scratch every time. You learned a lot about the others while you were looking. Could the line be kept so that the tallest who’s left is always at the front?", "Say place i looks after places 2i + 1 and 2i + 2, and must be at least as tall as both. Set that up from the middle back to the front. Then swap the front one to the end, and let the newcomer at the front swap down past the taller of the two, until the rule holds again."],
    why: "Picking out the tallest each time is a good plan that spends nearly all its time looking. So keep the line half in order. Pretend it’s a tree: the person at place i is over the ones at 2i + 1 and 2i + 2, and is never shorter than either. That’s a heap, and it promises one thing, that the tallest is at the front. Swap them with the last person in the part that’s left, and they’re where they belong for good. Now somebody short is at the front, so let them settle: swap with the taller of the two below, and again, until neither is taller. Each swap goes down a level, and n people make only about log n levels. So it’s n log n at worst, with no unlucky order. To set it up, settle everybody who has someone below them, starting from the last of those and working back. By the time you reach a place, everything under it is already right. Two things go wrong here. Swapping with the shorter of the two breaks the rule straight away, and forgetting that the line gets shorter pulls finished people back in.",
    steps: ["150, 162, 141, 170, 155. Place 1 has the 162, over the 170 and the 155, so it swaps with the 170: 150, 170, 141, 162, 155.", "Place 0 has the 150. It swaps with the 170, and then with the 162: 170, 162, 141, 150, 155. Now the rule holds everywhere.", "Swap the front one with the last: 155, 162, 141, 150, and the 170 is finished. The 155 settles below the 162.", "Swap the 162 with the 150: 150, 155, 141 are left. The 150 settles below the 155.", "The 155 goes to the end of what’s left, then the 150, and that leaves the 141 at the front: 141, 150, 155, 162, 170."],
    time: "O(n log n)", room: "O(1) besides the copy", approach: "heap", lessons: ["heap-invariants", "choose-sort"],
    javascript: `function settle(line, at, size) {
  while (2 * at + 1 < size) {
    let below = 2 * at + 1;
    if (below + 1 < size && line[below + 1] > line[below]) below++;
    if (line[at] >= line[below]) return;
    [line[at], line[below]] = [line[below], line[at]];
    at = below;
  }
}

function shortestFirst(heights) {
  const line = [...heights];
  for (let at = Math.floor(line.length / 2) - 1; at >= 0; at--) settle(line, at, line.length);
  for (let end = line.length - 1; end > 0; end--) {
    [line[0], line[end]] = [line[end], line[0]];
    settle(line, 0, end);
  }
  return line;
}`,
    python: `def settle(line, at, size):
    while 2 * at + 1 < size:
        below = 2 * at + 1
        if below + 1 < size and line[below + 1] > line[below]:
            below += 1
        if line[at] >= line[below]:
            return
        line[at], line[below] = line[below], line[at]
        at = below


def shortestFirst(heights):
    line = list(heights)
    for at in range(len(line) // 2 - 1, -1, -1):
        settle(line, at, len(line))
    for end in range(len(line) - 1, 0, -1):
        line[0], line[end] = line[end], line[0]
        settle(line, 0, end)
    return line`,
  }),
  make({
    id: "ten-pigeonholes", title: "Ten pigeonholes", category: "Sorting", difficulty: "Hard", fn: "fileParcels", takes: ["parcels"],
    ask: "The post room has ten pigeonholes, marked 0 to 9, and a trolley of numbered parcels. Get the parcels into number order without ever checking which of two is bigger.",
    exactly: "Given a list of whole numbers that are 0 or more, return them in order from smallest to largest. Don’t use a built-in sort, and don’t compare one parcel’s number with another’s. The only exception is that you can go through once to find the biggest, so that you know how many digits there are. You can look at any digit of a number and put the number in the pigeonhole with that digit on it, as many times as you like. Keep repeats.",
    limits: ["0 ≤ parcels.length ≤ 50,000", "Every number is between 0 and 999,999,999"],
    examples: [["Up to three digits", [[52, 7, 310, 25, 12]], [7, 12, 25, 52, 310], "Three rounds: one for the ones, one for the tens and one for the hundreds. 7 has no tens, so it counts as 0 there."], ["The same last digit", [[41, 11, 21]], [11, 21, 41], "The first round puts them all in pigeonhole 1 and changes nothing. The tens are what tells them apart."]],
    cases: [["An empty trolley", [[]], []], ["One parcel", [[88]], [88]], ["Only zeroes", [[0, 0]], [0, 0]], ["The same number twice", [[30, 3, 30]], [3, 30, 30]], ["Very different lengths", [[100000, 9, 1000, 99, 1]], [1, 9, 99, 1000, 100000]], ["Backwards", [[54, 43, 32, 21, 10]], [10, 21, 32, 43, 54]], ["The same tens, different ones", [[29, 21, 25]], [21, 25, 29]], ["As big as they come", [[999999999, 0, 999999998]], [0, 999999998, 999999999]]],
    big: { says: "3,000 parcels with six digits", args: () => [numbers(3000, 0, 999_999)] },
    summary: "File by the last digit, then the one before it, and never upset the order you’ve already made.",
    practises: ["Put things in order by where they go, not by comparing them", "Rely on ties staying in the order they came"],
    hints: ["If every number had only one digit, how would you do it with ten pigeonholes?", "With two digits, you could file by the tens first and then have ten little jobs to do. Or you could begin with the ones. After that, what happens if you file by the tens and keep everything in turn?", "Go from the last digit to the first. Each round, put every parcel in the pigeonhole for that digit, joining the back of the queue, then collect them again from 0 to 9. Do as many rounds as the biggest number has digits."],
    why: "It seems the wrong way round, starting with the digit that matters least. Look at what one round does. It puts the parcels in order of one digit, and parcels with the same digit come out in the order they went in. So after the ones, they’re in order of the last digit. File by the tens, and any two with different tens are now right. Two with the same tens stay as they were, and last round already put those in order of their ones. So after two rounds they’re in order by their last two digits, and each round adds one more. It only works because ties keep their order. If a pigeonhole gave parcels back last in first out, each round would wreck the one before. A sort that compares pairs can’t beat about n log n comparisons. This one doesn’t compare anything, so that limit doesn’t apply, and the work is n times the number of digits. That’s good for lots of shortish numbers. With a few very long ones, you’d be paying for digits instead.",
    steps: ["By the ones: 310 is in 0, 52 and 12 are in 2, 25 is in 5 and 7 is in 7. Collect them: 310, 52, 12, 25, 7.", "By the tens: 7 is in 0, 310 and 12 are in 1, 25 is in 2 and 52 is in 5. Collect them: 7, 310, 12, 25, 52.", "By the hundreds: 7, 12, 25 and 52 all go in 0, in that order, and 310 goes in 3.", "Collect them: 7, 12, 25, 52, 310. The biggest has three digits, so that’s the last round."],
    time: "O(d × n) for d digits", room: "O(n)", lessons: ["choose-sort", "sorting-invariants"],
    javascript: `function fileParcels(parcels) {
  let trolley = [...parcels], biggest = 0;
  for (const parcel of parcels) biggest = Math.max(biggest, parcel);
  for (let place = 1; place <= biggest; place *= 10) {
    const holes = Array.from({ length: 10 }, () => []);
    for (const parcel of trolley) {
      const digit = Math.floor(parcel / place) % 10;
      holes[digit].push(parcel);
    }
    trolley = [];
    for (const hole of holes) {
      for (const parcel of hole) trolley.push(parcel);
    }
  }
  return trolley;
}`,
    python: `def fileParcels(parcels):
    trolley = list(parcels)
    biggest = 0
    for parcel in parcels:
        biggest = max(biggest, parcel)
    place = 1
    while place <= biggest:
        holes = [[] for _ in range(10)]
        for parcel in trolley:
            digit = parcel // place % 10
            holes[digit].append(parcel)
        trolley = []
        for hole in holes:
            for parcel in hole:
                trolley.append(parcel)
        place *= 10
    return trolley`,
  }),
  make({
    id: "wave-overtakes", title: "How many overtakes?", category: "Sorting", difficulty: "Very hard", fn: "countOvertakes", takes: ["waves"],
    ask: "Runners set off in waves: wave 1 first, then wave 2, and so on. You’ve got everybody’s wave number in the order they finished. How many pairs finished the other way round from how they started?",
    exactly: "Given a list of wave numbers in finishing order, count the pairs where somebody from a later wave finished ahead of somebody from an earlier one. That’s every pair of places i and j where i comes before j and the number at i is bigger than the number at j. Two people from the same wave never count. Every pair counts once, even if it involves somebody you’ve counted in another pair.",
    limits: ["0 ≤ waves.length ≤ 50,000", "Every wave number is between 1 and 100,000"],
    examples: [["Four runners", [[2, 1, 3, 1]], 3, "The runner from wave 2 beat both from wave 1. The one from wave 3 beat the wave 1 runner who came last. That’s three pairs."], ["As they started", [[1, 2, 2, 5]], 0, "Nobody finished ahead of anybody who’d set off before them. The two from wave 2 left together, so they don’t count."]],
    cases: [["Nobody ran", [[]], 0], ["One runner", [[3]], 0], ["Completely the other way round", [[4, 3, 2, 1]], 6], ["All in one wave", [[2, 2, 2]], 0], ["First off, last home", [[2, 3, 4, 1]], 3], ["Last off, first home", [[9, 1, 2, 3]], 3], ["An odd number of runners", [[5, 1, 4, 2, 3]], 6], ["Two waves swapped", [[2, 2, 1, 1]], 4], ["The odd one out is at the end", [[1, 2, 3, 4, 3]], 1]],
    big: { says: "2,000 runners", args: () => [numbers(2000, 1, 50_000)] },
    summary: "Join two halves that are each in order, and you can count whole groups of pairs in one go.",
    practises: ["Get a count out of a sort while it’s doing its job", "Count lots of pairs with one sum, not one at a time"],
    hints: ["Checking every pair is about n²/2 looks. Suppose you’d already counted the pairs inside the first half and inside the second. Which ones are left?", "The ones with a runner from each half. Would it upset those if you put each half in order first?", "No: everybody in the first half still finished ahead of everybody in the second. So join the two halves in order, smallest first. Whenever the next one comes from the second half, everybody still waiting in the first half is bigger, so add that many all at once."],
    why: "There can be over a billion pairs, so you can’t go through them one at a time. Split the list in half. Every pair is inside the first half, inside the second, or has one runner in each. For the last kind, the order inside a half makes no difference, so put each half in order, and then join them. Say the first half has 4, 6, 9 waiting and the next to go is a 5 from the second half. The 6 and the 9 are bigger and finished ahead of it, so that’s two pairs from one comparison. Because it’s in order, everything still waiting is bigger. Joining also leaves the two halves as one list in order, ready for the next round. So this is merge sort with one extra line. Start with groups of 1, join them into 2s, then 4s, and each pair is counted once, in the round where its two runners’ groups are joined. When two are equal, take the one from the first half. If you took the other, you’d count people from the same wave.",
    steps: ["2, 1, 3, 1 starts as four groups of one. Join the 2 and the 1: the 1 goes first, with the 2 still waiting. Count 1.", "Join the 3 and the 1: the 1 goes first, with the 3 still waiting. Count 2. Now it’s 1, 2 and 1, 3.", "Join those. The front ones are both 1, so take the one from the first group, and count nothing.", "Now it’s 2 against 1. The 1 goes, with the 2 still waiting. Count 3.", "The 2 and the 3 follow, with nobody left to pass. The answer’s 3."],
    time: "O(n log n)", room: "O(n)", lessons: ["merge-sort", "technique-fenwick-blocks"],
    javascript: `function countOvertakes(waves) {
  let list = [...waves], count = 0;
  for (let size = 1; size < list.length; size *= 2) {
    const joined = [];
    for (let from = 0; from < list.length; from += 2 * size) {
      const mid = Math.min(from + size, list.length);
      const end = Math.min(from + 2 * size, list.length);
      let i = from, j = mid;
      while (i < mid || j < end) {
        if (j === end || (i < mid && list[i] <= list[j])) {
          joined.push(list[i]);
          i++;
        } else {
          joined.push(list[j]);
          j++;
          count += mid - i;
        }
      }
    }
    list = joined;
  }
  return count;
}`,
    python: `def countOvertakes(waves):
    items, count, size = list(waves), 0, 1
    while size < len(items):
        joined = []
        for start in range(0, len(items), 2 * size):
            mid = min(start + size, len(items))
            end = min(start + 2 * size, len(items))
            i, j = start, mid
            while i < mid or j < end:
                if j == end or (i < mid and items[i] <= items[j]):
                    joined.append(items[i])
                    i += 1
                else:
                    joined.append(items[j])
                    j += 1
                    count += mid - i
        items = joined
        size *= 2
    return count`,
  }),
];
