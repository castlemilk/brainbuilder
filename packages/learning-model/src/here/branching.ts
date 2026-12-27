import { make, numbers } from "./make";

const pairs = (count: number) => Array.from({ length: count - 1 }, (_, i) => [i + 1, i >> 1]);
/** Networks, trying everything, building an answer up from smaller ones, and taking the best now. */
export const branchingProblems = [
  make({
    id: "damp-spreads", title: "Damp in the wall", category: "Graphs", difficulty: "Medium", fn: "daysToSpread", takes: ["wall"],
    ask: "Some bricks in a wall are damp. Every day, the damp spreads to the bricks touching them. How long until the whole wall’s damp?",
    exactly: "The wall’s a grid, where 2 is a damp brick, 1 is a dry brick and 0 is a gap. Each day, every dry brick that’s directly above, below, left or right of a damp one becomes damp. Return how many days it takes until no dry bricks are left, or −1 if some never will be. If there are no dry bricks to start with, return 0. Don’t change the grid you’re given.",
    limits: ["0 ≤ rows, columns ≤ 100", "Every row’s the same length", "Every square is 0, 1 or 2"],
    examples: [["From one corner", [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], 4, "The damp starts top left. The brick at the bottom right is four steps away, going round the gaps."], ["One’s cut off", [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], -1, "The brick at the bottom left has gaps above it and beside it, so the damp can’t get there."]],
    cases: [["No wall", [[]], 0], ["Nothing’s dry", [[[0, 2]]], 0], ["Nothing’s damp", [[[1, 1]]], -1], ["Only gaps", [[[0, 0], [0, 0]]], 0], ["It starts in two places", [[[2, 1, 1, 1, 2]]], 2], ["It meets in the middle", [[[2, 1, 1, 1, 1, 2]]], 2], ["Round a corner", [[[2, 1], [0, 1], [1, 1]]], 4]],
    big: { says: "a long wall, damp at one end", args: () => [Array.from({ length: 4 }, () => Array.from({ length: 100 }, (_, i) => (i === 0 ? 2 : 1)))] },
    summary: "Start from every damp brick at once, and go outwards one day at a time.",
    practises: ["Begin a ripple from lots of places at the same time", "Count rounds instead of steps"],
    hints: ["Looking over the whole wall every day would work. Which bricks can make a difference today?", "Only the ones that turned damp yesterday. Keep those in a line.", "Put every damp brick in the line at the start. Take out a whole day’s worth, and put in whatever they touch."],
    why: "You could go over the whole wall once a day, but nearly all of it’s the same as yesterday. Only a brick that’s just turned damp can spread it any further. So keep a queue of those. Put in every brick that’s damp at the start, all together, because they all begin spreading on day one. Then take out everybody who’s waiting, damp the dry bricks they touch, and that’s a day gone. Each brick goes in once. Starting from all of them at once is the clever bit: if you did each damp brick separately you’d have to work out who reached where first. Count the dry bricks at the beginning, take one off for each that turns, and if any are left at the end the answer’s −1.",
    steps: ["One brick’s damp and six are dry.", "Day 1: the bricks to its right and below turn. Four left.", "Day 2: one more to the right, and the middle. Two left.", "Day 3: the middle one at the bottom. Day 4: the bottom right. None left, so it’s 4."],
    time: "O(rows × columns)", room: "O(rows × columns)", lessons: ["technique-graph-frontiers", "technique-grid-components"], approach: "graph",
    javascript: `function daysToSpread(wall) {
  const grid = wall.map((row) => [...row]);
  let dry = 0, days = 0, fresh = [];
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      if (grid[row][col] === 1) dry++;
      if (grid[row][col] === 2) fresh.push([row, col]);
    }
  }
  while (fresh.length > 0 && dry > 0) {
    const next = [];
    for (const [row, col] of fresh) {
      for (const [down, along] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const r = row + down, c = col + along;
        if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] !== 1) continue;
        grid[r][c] = 2;
        dry--;
        next.push([r, c]);
      }
    }
    fresh = next;
    days++;
  }
  return dry === 0 ? days : -1;
}`,
    python: `def daysToSpread(wall):
    grid = [list(row) for row in wall]
    dry, days, fresh = 0, 0, []
    for row in range(len(grid)):
        for col in range(len(grid[row])):
            if grid[row][col] == 1:
                dry += 1
            if grid[row][col] == 2:
                fresh.append((row, col))
    while fresh and dry > 0:
        following = []
        for row, col in fresh:
            for down, along in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
                r, c = row + down, col + along
                if r < 0 or r >= len(grid) or c < 0 or c >= len(grid[0]) or grid[r][c] != 1:
                    continue
                grid[r][c] = 2
                dry -= 1
                following.append((r, c))
        fresh = following
        days += 1
    return days if dry == 0 else -1`,
  }),
  make({
    id: "two-teams", title: "Two teams with no rows", category: "Graphs", difficulty: "Medium", fn: "canSplit", takes: ["people", "rows"],
    ask: "Some people have fallen out. Can you split everybody into two teams so that nobody’s with somebody they’ve fallen out with?",
    exactly: "People are numbered from 0 to people − 1. Each pair [a, b] in rows means those two have fallen out, and it counts both ways. Return true if everybody can go in one of two teams with no such pair together, or false if they can’t. Teams don’t have to be the same size, and one can be empty.",
    limits: ["1 ≤ people ≤ 2,000", "0 ≤ rows.length ≤ 10,000", "Nobody’s fallen out with themselves"],
    examples: [["Four in a circle", [4, [[0, 1], [1, 2], [2, 3], [3, 0]]], true, "0 and 2 go in one team, 1 and 3 in the other. Nobody’s next to a rival."], ["Three who all fell out", [3, [[0, 1], [1, 2], [2, 0]]], false, "Put 0 and 1 in different teams, and there’s nowhere left for 2."]],
    cases: [["Only one person", [1, []], true], ["Nobody’s fallen out", [3, []], true], ["Two groups, one’s impossible", [5, [[0, 1], [2, 3], [3, 4], [4, 2]]], false], ["Two groups, both fine", [5, [[0, 1], [2, 3], [3, 4]]], true], ["The same row twice", [2, [[0, 1], [1, 0]]], true], ["Five in a circle", [5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]]], false], ["One against everyone", [4, [[0, 1], [0, 2], [0, 3]]], true]],
    big: { says: "1,200 people", args: () => [1200, pairs(1200)] },
    summary: "Once you’ve placed one person, everybody linked to them is decided.",
    practises: ["Spread a choice through a network", "Start again for each group that isn’t joined to the others"],
    hints: ["Put person 0 in the red team. Who does that decide?", "Everybody they’ve fallen out with has to be blue. And everybody those people have fallen out with has to be red.", "Keep going until nobody new’s decided. If somebody has to be both, it can’t be done."],
    why: "There are lots of ways to make two teams, but hardly any real choices. Put one person in red, and all their rivals must be blue, and all of those people’s rivals must be red. So walk out from them, giving each new person the opposite team. If you meet somebody who’s already got a team and it’s the same as yours, there’s a circle with an odd number of people in it, and no split will ever work. It doesn’t matter which team the first one’s in, because swapping both teams over changes nothing. Not everybody has to be joined up, so go through all the people and start again with anybody who hasn’t got a team yet. That’s the bit people forget.",
    steps: ["Put 0 in red.", "0’s fallen out with 1 and 3, so they’re both blue.", "1’s fallen out with 0, who’s red, so that’s fine. And with 2, so 2 is red.", "3’s fallen out with 2 and 0. They’re both red and 3’s blue. Nobody clashes."],
    time: "O(V + E)", room: "O(V + E)", lessons: ["graph-bfs-dfs", "graph-representations"], approach: "graph",
    javascript: `function canSplit(people, rows) {
  const rivals = Array.from({ length: people }, () => []);
  for (const [a, b] of rows) {
    rivals[a].push(b);
    rivals[b].push(a);
  }
  const team = Array(people).fill(0);
  for (let first = 0; first < people; first++) {
    if (team[first] !== 0) continue;
    team[first] = 1;
    const waiting = [first];
    while (waiting.length > 0) {
      const one = waiting.pop();
      for (const rival of rivals[one]) {
        if (team[rival] === team[one]) return false;
        if (team[rival] !== 0) continue;
        team[rival] = -team[one];
        waiting.push(rival);
      }
    }
  }
  return true;
}`,
    python: `def canSplit(people, rows):
    rivals = [[] for _ in range(people)]
    for a, b in rows:
        rivals[a].append(b)
        rivals[b].append(a)
    team = [0] * people
    for first in range(people):
        if team[first] != 0:
            continue
        team[first] = 1
        waiting = [first]
        while waiting:
            one = waiting.pop()
            for rival in rivals[one]:
                if team[rival] == team[one]:
                    return False
                if team[rival] != 0:
                    continue
                team[rival] = -team[one]
                waiting.append(rival)
    return True`,
  }),
  make({
    id: "every-topping", title: "Every pizza you could order", category: "Recursion & Backtracking", difficulty: "Medium", fn: "everyPizza", takes: ["toppings"],
    ask: "You can have any toppings you like, or none. List every different pizza you could order.",
    exactly: "Given a list of different numbers, one for each topping, return every way of choosing some of them, including none and all. Keep each choice in the order the toppings came. Put the choices in this order: for each topping in turn, everything that has it comes before everything that doesn’t.",
    limits: ["0 ≤ toppings.length ≤ 12", "Every number’s different"],
    examples: [["Three toppings", [[1, 2, 3]], [[1, 2, 3], [1, 2], [1, 3], [1], [2, 3], [2], [3], []], "Four pizzas have a 1 and four don’t. Each topping you add to the menu doubles how many there are."], ["One topping", [[7]], [[7], []], "You can have it, or you can have a plain one. That’s two pizzas."]],
    cases: [["No toppings", [[]], [[]]], ["Two", [[4, 9]], [[4, 9], [4], [9], []]], ["Not in number order", [[5, 2]], [[5, 2], [5], [2], []]], ["Below 0", [[-1, 0]], [[-1, 0], [-1], [0], []]], ["Four", [[1, 2, 3, 4]], [[1, 2, 3, 4], [1, 2, 3], [1, 2, 4], [1, 2], [1, 3, 4], [1, 3], [1, 4], [1], [2, 3, 4], [2, 3], [2, 4], [2], [3, 4], [3], [4], []]]],
    summary: "Each one’s in or it’s out. Go down one way, come back, and go down the other.",
    practises: ["Turn “every way” into one small choice at a time", "Undo a choice before you try the other"],
    hints: ["How many pizzas are there with 1 topping on the menu? With 2? With 3?", "Forget the rest. For the first topping there are only two choices.", "Say yes to it and do the rest. Then take it off again, and do the rest without it."],
    why: "Every pizza comes from answering one question for each topping: yes or no. So answer the first, and what’s left is the same question with one topping fewer. Say yes, put it on, and let the rest sort themselves out. When they’ve all come back, take it off and do the rest again without it. When there are no toppings left to ask about, what’s on the pizza is one of the answers. Two things go wrong. If you don’t take the topping off, it’s still there for all the pizzas that shouldn’t have it. And if you keep the pizza itself instead of a copy, every answer ends up being the same empty list. There are 2ⁿ answers, so nothing can be quicker than that.",
    steps: ["1? Yes. 2? Yes. 3? Yes. That’s [1, 2, 3], so copy it.", "Take off the 3 and say no. That’s [1, 2].", "Take off the 2 and say no. Then 3 yes and no: [1, 3] and [1].", "Take off the 1. The same four again without it: [2, 3], [2], [3] and []."],
    time: "O(n × 2ⁿ)", room: "O(n) besides the answer", lessons: ["technique-backtracking-undo", "backtracking-prune"], approach: "tryall",
    javascript: `function everyPizza(toppings) {
  const out = [], chosen = [];
  function choose(i) {
    if (i === toppings.length) {
      out.push([...chosen]);
      return;
    }
    chosen.push(toppings[i]);
    choose(i + 1);
    chosen.pop();
    choose(i + 1);
  }
  choose(0);
  return out;
}`,
    python: `def everyPizza(toppings):
    out, chosen = [], []

    def choose(i):
        if i == len(toppings):
            out.append(chosen[:])
            return
        chosen.append(toppings[i])
        choose(i + 1)
        chosen.pop()
        choose(i + 1)

    choose(0)
    return out`,
  }),
  make({
    id: "word-in-grid", title: "Trace the word", category: "Recursion & Backtracking", difficulty: "Medium", fn: "canTrace", takes: ["grid", "word"],
    ask: "Letters are laid out in a grid. Can you spell the word by moving from letter to letter, without using the same square twice?",
    exactly: "Given rows of letters, all the same length, and a word, return true if you can start on some square and spell the word by moving one square up, down, left or right each time. You can’t use a square more than once in the same word. Capitals and small letters are different.",
    limits: ["1 ≤ rows, columns ≤ 6", "1 ≤ word.length ≤ 12"],
    examples: [["Round a corner", [["CATS", "XORN", "EPIE"], "CATORE"], false, "C, A, T, O can’t be done, because O isn’t next to that T. It’s under the A."], ["It bends", [["CATS", "XORN", "EPIE"], "CAORNE"], true, "C, A, down to O, along to R and N, then down to E. No square’s used twice."]],
    cases: [["One letter", [["A"], "A"], true], ["It isn’t there", [["AB"], "C"], false], ["You’d need a square twice", [["AB"], "ABA"], false], ["Backwards", [["OLLEH"], "HELLO"], true], ["The first way in is a dead end", [["AAB", "XAX"], "AAB"], true], ["You have to step back and try again", [["ABX", "BCD"], "ABCD"], true], ["All the same letter", [["AA", "AA"], "AAAAA"], false], ["Longer than the grid", [["AB"], "ABCD"], false]],
    summary: "Mark a square, go on from it, and unmark it when you come back.",
    practises: ["Mark where you are on this path and not for ever", "Stop as soon as a letter’s wrong"],
    hints: ["Where could it start? On any square with the first letter.", "From there it’s the same question again: can you spell the rest from one of the neighbours?", "Remember which squares this path’s used. When a way doesn’t work out, come back and free the square."],
    why: "Try starting on every square. If the letter’s right, the question becomes “can I spell the rest from a neighbour?”, which is the same question with a shorter word. While you’re trying, the square you’re on has to be marked, or the path could cross itself. When none of the neighbours work, take the mark off before you step back, because another path might need this square. That’s what makes it different from flooding an island, where a mark stays for good. Check the letter first, before anything else, because a wrong letter ends that path straight away and that’s what keeps it quick. After the first step there are only 3 ways on, since you never go back the way you came.",
    steps: ["C at the top left is right. Mark it.", "A’s to its right. Mark that. From there you want an O.", "T’s wrong. Down is O. Then R to its right, and N after that.", "From N you want E, and it’s just below. That’s the whole word."],
    time: "O(squares × 3ᴸ) for a word of L letters", room: "O(L) for the path", lessons: ["technique-backtracking-undo", "technique-grid-components"], approach: "tryall",
    javascript: `function canTrace(grid, word) {
  const used = grid.map((row) => Array(row.length).fill(false));
  function spell(row, col, at) {
    if (at === word.length) return true;
    if (row < 0 || row >= grid.length || col < 0 || col >= grid[0].length) return false;
    if (used[row][col] || grid[row][col] !== word[at]) return false;
    used[row][col] = true;
    const found = spell(row + 1, col, at + 1) || spell(row - 1, col, at + 1)
      || spell(row, col + 1, at + 1) || spell(row, col - 1, at + 1);
    used[row][col] = false;
    return found;
  }
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      if (spell(row, col, 0)) return true;
    }
  }
  return false;
}`,
    python: `def canTrace(grid, word):
    used = [[False] * len(row) for row in grid]

    def spell(row, col, at):
        if at == len(word):
            return True
        if row < 0 or row >= len(grid) or col < 0 or col >= len(grid[0]):
            return False
        if used[row][col] or grid[row][col] != word[at]:
            return False
        used[row][col] = True
        found = (spell(row + 1, col, at + 1) or spell(row - 1, col, at + 1)
                 or spell(row, col + 1, at + 1) or spell(row, col - 1, at + 1))
        used[row][col] = False
        return found

    for row in range(len(grid)):
        for col in range(len(grid[0])):
            if spell(row, col, 0):
                return True
    return False`,
  }),
  make({
    id: "no-two-neighbours", title: "Buskers on the high street", category: "Dynamic Programming", difficulty: "Medium", fn: "bestPitches", takes: ["takings"],
    ask: "You run a troupe of buskers. Two in pitches side by side would drown each other out. Which pitches would bring in the most?",
    exactly: "Given what each pitch along the street would bring in, choose any pitches you like so long as no two are next to each other, and return the most they could bring in altogether. Nothing brings in less than 0. Return 0 if there are no pitches.",
    limits: ["0 ≤ takings.length ≤ 10,000", "0 ≤ each pitch ≤ 1,000"],
    examples: [["Skip two in the middle", [[7, 2, 3, 9, 1]], 16, "7 and 9 make 16. Taking every other one, 7, 3 and 1, only makes 11."], ["The middle one’s best", [[4, 10, 5]], 10, "4 and 5 together make 9, and the 10 in between beats them both."]],
    cases: [["No pitches", [[]], 0], ["One pitch", [[6]], 6], ["Two pitches", [[3, 8]], 8], ["All the same", [[5, 5, 5, 5]], 10], ["All nothing", [[0, 0, 0]], 0], ["Every other one", [[9, 1, 9, 1, 9]], 27], ["Two big ones side by side", [[1, 20, 21, 1]], 22]],
    big: { says: "60 pitches", args: () => [numbers(60, 0, 50)] },
    summary: "At each pitch, either leave it and keep your best so far, or take it with the best from two back.",
    practises: ["Say what a smaller answer means in one sentence", "Keep only the smaller answers you’ll need again"],
    hints: ["Think only about the last pitch. Either somebody’s on it or they aren’t.", "If they aren’t, the answer’s the best for all the pitches before it. If they are, the one before has to be empty.", "So the best up to here is the bigger of two things: the best up to the last one, or this one and the best up to two back."],
    why: "Let the best so far mean the most you can make using only the pitches up to here. For the next pitch there are two choices. Leave it, and the best doesn’t change. Take it, and you can’t have the one before, so it’s this pitch and the best up to two back. Whichever’s bigger is the new best. You never have to ask which pitches made the best up to two back, because nothing further along can clash with them. Trying every choice is 2ⁿ, and it works out the same smaller answers millions of times. This works each one out once. You only ever look at the last two, so two numbers are all you keep. Taking every other pitch looks tempting, but sometimes it’s better to leave two empty in a row.",
    steps: ["The best with none is 0. With the 7 it’s 7.", "The 2: leave it for 7, or take it for 2 + 0. Still 7.", "The 3: leave it for 7, or take it with the 7 from two back. That’s 10.", "The 9: leave it for 10, or 9 + 7 is 16. The 1: leave it for 16, or 1 + 10. So 16."],
    time: "O(n)", room: "O(1)", lessons: ["technique-dp-state-design", "dp-fib"], approach: "build",
    javascript: `function bestPitches(takings) {
  let twoBack = 0, best = 0;
  for (const pitch of takings) {
    const next = Math.max(best, twoBack + pitch);
    twoBack = best;
    best = next;
  }
  return best;
}`,
    python: `def bestPitches(takings):
    two_back = best = 0
    for pitch in takings:
        two_back, best = best, max(best, two_back + pitch)
    return best`,
  }),
  make({
    id: "longest-climb", title: "The longest way up", category: "Dynamic Programming", difficulty: "Medium", fn: "longestClimb", takes: ["heights"],
    ask: "Stepping stones of different heights stand in a row. Walk along, skipping any you like, so that every stone you use is higher than the last. How many can you use?",
    exactly: "Given a list of heights, return how many are in the longest run you can pick that goes strictly up. You keep them in the order they’re in, and you can leave out as many as you like. Two the same don’t count as going up. Return 0 for an empty list.",
    limits: ["0 ≤ heights.length ≤ 1,000", "Every height is between −10,000 and 10,000"],
    examples: [["Skip some", [[5, 2, 8, 6, 3, 6, 9]], 4, "2, 3, 6, 9 all go up, and nothing longer does. Starting from the 5 only gets you three."], ["All going down", [[9, 6, 2]], 1, "Whichever you start on, there’s nothing higher after it. So you can only use one."]],
    cases: [["No stones", [[]], 0], ["One stone", [[4]], 1], ["All going up", [[1, 2, 3, 4]], 4], ["All the same", [[3, 3, 3]], 1], ["The first isn’t part of it", [[10, 1, 2, 3]], 3], ["Below 0", [[-5, -9, -3, 0]], 3], ["Two ways, same length", [[1, 5, 2, 6]], 3]],
    big: { says: "40 stones", args: () => [Array.from({ length: 40 }, (_, i) => i * 2 + (i % 2))] },
    summary: "For each stone, the longest climb that ends exactly there.",
    practises: ["Choose what each smaller answer means so that the next one can use it", "Notice that the answer isn’t always the last one you work out"],
    hints: ["Which climbs could you put this stone on the end of?", "Any that end on an earlier stone that’s lower. So for each stone, what would you want to have written down?", "Write down the longest climb that ends exactly on each stone. This one’s is one more than the best of the lower ones before it."],
    why: "The tempting thing to keep is “the longest climb so far”, but it’s no use for the next stone: you don’t know how high it ends. So keep something more exact. For each stone, keep the longest climb that ends on that very stone. To work out a new one, look back at every earlier stone that’s lower, take the best, and add one. If none are lower, it starts a climb of its own, so it’s 1. The answer’s the biggest of all of them, and it needn’t be the last, because the best climb could end anywhere. That’s O(n²). There’s a quicker way that keeps, for each length, the lowest stone a climb that long can end on, and halves to find where each new stone goes. That’s O(n log n), and it’s worth mentioning.",
    steps: ["5 and 2 are both 1. Nothing before them is lower.", "8 can follow either, so it’s 2. So is 6.", "3 can only follow 2, so it’s 2. The next 6 can follow 3, so it’s 3.", "9 can follow that 6, so it’s 4. That’s the biggest."],
    time: "O(n²)", room: "O(n)", lessons: ["technique-dp-state-design"], approach: "build",
    javascript: `function longestClimb(heights) {
  const ending = [];
  let best = 0;
  for (let i = 0; i < heights.length; i++) {
    ending[i] = 1;
    for (let j = 0; j < i; j++) {
      if (heights[j] < heights[i]) ending[i] = Math.max(ending[i], ending[j] + 1);
    }
    best = Math.max(best, ending[i]);
  }
  return best;
}`,
    python: `def longestClimb(heights):
    ending = []
    best = 0
    for i in range(len(heights)):
        ending.append(1)
        for j in range(i):
            if heights[j] < heights[i]:
                ending[i] = max(ending[i], ending[j] + 1)
        best = max(best, ending[i])
    return best`,
  }),
  make({
    id: "equal-split", title: "Two even bags", category: "Dynamic Programming", difficulty: "Medium", fn: "canShare", takes: ["weights"],
    ask: "You’ve got shopping to carry home in two bags. Can you pack it so that both weigh exactly the same?",
    exactly: "Given the weights of some things, return true if they can all be put into two bags that weigh the same, or false if they can’t. Everything has to go in, and nothing can be split. Two empty bags weigh the same, so an empty list is true.",
    limits: ["0 ≤ weights.length ≤ 100", "1 ≤ each weight ≤ 100"],
    examples: [["It works", [[1, 5, 11, 5]], true, "The 11 goes in one bag. 1, 5 and 5 make 11 in the other."], ["So close", [[1, 2, 3, 5]], false, "They weigh 11 altogether, and you can’t have half of an odd number."]],
    cases: [["Nothing to carry", [[]], true], ["Only one thing", [[4]], false], ["Two the same", [[3, 3]], true], ["Even, but it can’t be done", [[1, 1, 4]], false], ["One’s too heavy", [[2, 2, 10]], false], ["You can’t use one twice", [[4, 4, 8, 12, 12, 2]], false], ["Biggest first doesn’t work", [[8, 7, 6, 5, 4]], true]],
    big: { says: "41 things", args: () => [[...Array.from({ length: 39 }, () => 6), 3, 1]] },
    summary: "Forget the two bags. Can some of it make exactly half?",
    practises: ["Turn a question about sharing into a question about one total", "Fill in a row of answers without using anything twice"],
    hints: ["If both bags weigh the same, how much does each weigh?", "So the question’s really this: can some of the things make exactly half? The rest makes the other half by itself.", "Keep a row that says, for every weight up to half, whether you can make it. Then let in one more thing at a time."],
    why: "If the bags match, each holds half of everything. So if the total’s odd, stop there. If it’s even, all you need is some of the things that make exactly half, because whatever’s left has to be the other half. Keep a row of yes and no: can I make 0, 1, 2 and so on, up to half, with the things so far? At the start only 0’s a yes. For each new thing, any weight w becomes a yes if it was one already, or if w take away this thing was a yes. Go along the row from the top down. If you went up, you’d see a yes you’d only just written, and end up using the same thing twice. Trying every way to share would be 2ⁿ. This is the number of things times half the weight.",
    steps: ["They weigh 22, so you want to make 11.", "With the 1 you can make 0 and 1.", "With a 5 as well: 0, 1, 5 and 6.", "The 11 makes 11 by itself, and that’s a yes."],
    time: "O(n × m) for m, half the weight", room: "O(m)", lessons: ["technique-capacity-dp", "dp-knapsack"], approach: "build",
    javascript: `function canShare(weights) {
  let total = 0;
  for (const weight of weights) total += weight;
  if (total % 2 === 1) return false;
  const half = total / 2, can = Array(half + 1).fill(false);
  can[0] = true;
  for (const weight of weights) {
    for (let w = half; w >= weight; w--) {
      if (can[w - weight]) can[w] = true;
    }
  }
  return can[half];
}`,
    python: `def canShare(weights):
    total = sum(weights)
    if total % 2 == 1:
        return False
    half = total // 2
    can = [False] * (half + 1)
    can[0] = True
    for weight in weights:
        for w in range(half, weight - 1, -1):
            if can[w - weight]:
                can[w] = True
    return can[half]`,
  }),
  make({
    id: "one-trade", title: "One vintage lamp", category: "Greedy", difficulty: "Easy", fn: "bestTrade", takes: ["prices"],
    ask: "Here’s what a vintage lamp was worth each day. If you’d bought one and sold it later, what’s the most you could’ve made?",
    exactly: "Given the price on each day, choose one day to buy and a later day to sell, and return the most you could make. If you’d never have made anything, return 0, because you needn’t have bought one at all.",
    limits: ["0 ≤ prices.length ≤ 50,000", "0 ≤ each price ≤ 10,000"],
    examples: [["Buy low, sell later", [[7, 1, 5, 3, 6, 4]], 5, "Buy at 1 and sell at 6. You can’t have the 7, because it came before the 1."], ["Only going down", [[9, 6, 4]], 0, "Every later day’s cheaper, so the best thing is not to buy one."]],
    cases: [["No days", [[]], 0], ["One day", [[5]], 0], ["Always going up", [[1, 2, 3, 9]], 8], ["The lowest comes too late", [[5, 9, 1]], 4], ["All the same", [[4, 4, 4]], 0], ["A new low that’s better", [[3, 8, 1, 7]], 6], ["A new low that isn’t", [[3, 9, 1, 5]], 6]],
    big: { says: "3,000 days", args: () => [numbers(3000, 1, 9000)] },
    summary: "Whenever you sell, you’d want to have bought at the cheapest day before it.",
    practises: ["Go along once, carrying the one thing that matters from before", "Check an answer that could be nothing at all"],
    hints: ["Trying every pair of days works. What do you look up again and again?", "If you sell today, which day would you want to have bought on?", "Go along once. Keep the cheapest so far, and see what you’d make by selling today."],
    why: "Suppose you had to sell today. You’d want to have bought on the cheapest day before now, and nothing else about the past matters. So carry the cheapest price so far, and each day work out what you’d make by selling. Keep the best. Every selling day gets its best buying day, so nothing’s missed, and it’s one pass. The trap’s to find the lowest price and the highest price and take one from the other, because the highest might have come first. Starting the best at 0 covers the times when it only goes down.",
    steps: ["Day one is 7, so that’s the cheapest so far.", "1 is cheaper. Selling at 1 makes nothing.", "Selling at 5 makes 4. Selling at 3 makes 2.", "Selling at 6 makes 5, and that’s the best. 4 makes 3."],
    time: "O(n)", room: "O(1)", lessons: ["greedy-choice"], approach: "greedy",
    javascript: `function bestTrade(prices) {
  let cheapest = Infinity, best = 0;
  for (const price of prices) {
    cheapest = Math.min(cheapest, price);
    best = Math.max(best, price - cheapest);
  }
  return best;
}`,
    python: `def bestTrade(prices):
    cheapest, best = float("inf"), 0
    for price in prices:
        cheapest = min(cheapest, price)
        best = max(best, price - cheapest)
    return best`,
  }),
  make({
    id: "fewest-jumps", title: "Across the stream in the fewest hops", category: "Greedy", difficulty: "Medium", fn: "fewestHops", takes: ["springs"],
    ask: "Every stone across a stream has a spring in it that can throw you forward up to so many stones. What’s the fewest hops that gets you to the last one?",
    exactly: "You start on the first stone. The number on each stone is the furthest it can throw you forward, and you can go any shorter distance too. Return the fewest hops that get you to the last stone. You can always get there. If there’s only one stone, you’re there already, so it’s 0.",
    limits: ["1 ≤ springs.length ≤ 10,000", "0 ≤ each spring ≤ 1,000", "The last stone can always be reached"],
    examples: [["Don’t take the longest", [[2, 3, 1, 1, 4]], 2, "One stone to the 3, then three stones to the end. Going two at first lands you on a 1, and that takes longer."], ["Two big ones", [[4, 1, 1, 3, 1, 1, 1]], 2, "The 4 can take you as far as the 1 after the 3, but stopping on the 3 gets you to the end next time."]],
    cases: [["One stone", [[0]], 0], ["Two stones", [[1, 0]], 1], ["One hop does it", [[5, 1, 1, 1, 1]], 1], ["One at a time", [[1, 1, 1, 1]], 3], ["A stone with no spring", [[2, 0, 1, 0]], 2], ["The end’s only just in reach", [[3, 4, 3, 1, 0, 7, 0, 0]], 3], ["Further than you need", [[9, 9, 9]], 1]],
    big: { says: "2,500 stones", args: () => [Array.from({ length: 2500 }, (_, i) => 40 + (i % 7))] },
    summary: "With this many hops you can reach a whole stretch. Find how far one more would take you.",
    practises: ["Think about everywhere you could be, and not one path", "Show that being able to reach further is never worse"],
    hints: ["After one hop, you could be on any of a whole stretch of stones. Which ones?", "From somewhere in that stretch you make your second hop. How far could the best of them take you?", "Walk along. Keep the furthest you could get from any stone so far. When you come to the end of the stretch, that’s one more hop."],
    why: "Don’t choose where to land. Think about everywhere you could have landed. With one hop you can be anywhere up to some stone. With two hops you can be anywhere up to the furthest that any of those can throw you. Those stretches cover the whole stream, one after another, and the number of the stretch the last stone’s in is the answer. So walk along once, keeping the furthest you could reach from the stones so far. When you get to the end of the stretch you’re in, you have to have made another hop, and the new stretch ends at that furthest place. It’s safe to be greedy because getting further is never worse: from a stretch that reaches further you can do everything you could from a shorter one. Always taking the longest hop is the trap. The longest hop can land you on a stone with a weak spring.",
    steps: ["On the first stone, one hop reaches stones 1 and 2.", "Stone 1 can reach stone 4. Stone 2 can only reach stone 3.", "Stone 2’s the end of the stretch, so that’s the second hop, and it reaches stone 4.", "Stone 4 is the last one. Two hops."],
    time: "O(n)", room: "O(1)", lessons: ["technique-greedy-reach", "greedy-choice"], approach: "greedy",
    javascript: `function fewestHops(springs) {
  let hops = 0, end = 0, furthest = 0;
  for (let i = 0; i < springs.length - 1; i++) {
    furthest = Math.max(furthest, i + springs[i]);
    if (i === end) {
      hops++;
      end = furthest;
    }
  }
  return hops;
}`,
    python: `def fewestHops(springs):
    hops = end = furthest = 0
    for i in range(len(springs) - 1):
        furthest = max(furthest, i + springs[i])
        if i == end:
            hops += 1
            end = furthest
    return hops`,
  }),
];
