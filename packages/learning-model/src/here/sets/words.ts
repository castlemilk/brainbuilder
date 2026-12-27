import type { CodingProblem } from "../../coding";
import { letters, make, numbers } from "../make";

/** Text, a letter at a time, and trying every way without trying the hopeless ones. */
export const problems: readonly CodingProblem[] = [
  make({
    id: "move-letters-on", title: "Every letter moves on", category: "Strings", difficulty: "Easy", fn: "moveOn", takes: ["text", "places"],
    ask: "Move every letter on by the same number of places in the alphabet, starting again at a after z. What does the note say now?",
    exactly: "Given some text and a number of places, return the text with every small letter from a to z moved that many places along the alphabet. After z comes a again. Anything that isn’t a small letter, such as a space, a digit or a full stop, stays as it is. There are never any capitals. The number of places can be far more than 26.",
    limits: ["0 ≤ text.length ≤ 10,000", "0 ≤ places ≤ 1,000,000,000"],
    examples: [["Past the end", ["hazy", 3], "kdcb", "h goes to k and a goes to d. z goes round to c, and y goes round to b."], ["More than once round", ["cat", 27], "dbu", "26 places takes you right round to where you began, so 27 is the same as moving 1."]],
    cases: [["Nothing there", ["", 5], ""], ["Not moving at all", ["stay put", 0], "stay put"], ["Exactly once round", ["stay put", 26], "stay put"], ["Off the end by one", ["z", 1], "a"], ["Only letters move", ["see you at 4, ok?", 1], "tff zpv bu 4, pl?"], ["Round many times", ["abc", 1000], "mno"], ["One short of a full turn", ["azb", 25], "zya"]],
    big: { says: "1,500 letters, moved a billion places", args: () => [letters(1500, "abcdefghijklmnopqrstuvwxyz"), 1_000_000_000] },
    summary: "Going right round changes nothing, so only what’s left over matters.",
    practises: ["Use a remainder to go round in a circle", "Turn a letter into a place in the alphabet, and back again"],
    hints: ["Where does a letter end up if you move it 26 places? What about 52?", "Give each letter a number, with a as 0 and z as 25. Then moving on is adding.", "Add the places, divide by 26 and keep the remainder. Then turn that number back into a letter."],
    why: "It’s tempting to nudge each letter along one place at a time, but with a billion places you’d be there all day. The alphabet’s a circle, and going right round takes 26. So every full turn does nothing, and only the leftover counts. Number the letters from 0 to 25, add the places, and take the remainder after dividing by 26. That handles the wrap and the giant moves in one sum. People trip up by taking 26 off once when they go past z, which works for small moves and fails for 27 or more. The other slip is numbering from 1. Then z is 26, its remainder is 0, and nothing in the alphabet has that number.",
    steps: ["h is number 7. 7 + 3 is 10, and that’s k.", "a is 0, so it goes to 3, which is d.", "z is 25. 25 + 3 is 28, and the remainder after 26 is 2. That’s c.", "y is 24. 24 + 3 is 27, which leaves 1. That’s b, so the note says kdcb."],
    time: "O(n)", room: "O(n) for the answer", lessons: ["technique-modular-reversal", "array-indexing"],
    javascript: `function moveOn(text, places) {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  let out = "";
  for (const letter of text) {
    const at = alphabet.indexOf(letter);
    if (at === -1) out += letter;
    else out += alphabet[(at + places) % 26];
  }
  return out;
}`,
    python: `def moveOn(text, places):
    alphabet = "abcdefghijklmnopqrstuvwxyz"
    out = []
    for letter in text:
        at = alphabet.find(letter)
        if at == -1:
            out.append(letter)
        else:
            out.append(alphabet[(at + places) % 26])
    return "".join(out)`,
  }),
  make({
    id: "in-every-name", title: "Letters they all share", category: "Strings", difficulty: "Easy", fn: "sharedLetters", takes: ["names"],
    ask: "Here are the names of everyone on the team. Which letters are in every single one?",
    exactly: "Given a list of names in small letters, return the letters that are in all of them, as one piece of text. Put them in alphabetical order, each one once. It makes no difference how many times a letter is in a name, as long as it’s there. Return empty text if they don’t share any. There’s always at least one name, and every name has at least one letter.",
    limits: ["1 ≤ names.length ≤ 1,000", "1 ≤ each name’s length ≤ 3,000", "Every letter is from a to z"],
    examples: [["Four shared", [["maria", "amir", "marion"]], "aimr", "All three have an a, an i, an m and an r. Only marion has an o or an n, so those two are out."], ["Twice in a name", [["anna", "alan", "nan"]], "an", "They all have an a and an n. Some have two of them, but each letter’s still listed once."]],
    cases: [["Only one name", [["bob"]], "bo"], ["Nothing shared", [["ed", "jo"]], ""], ["Two in one name isn’t two names", [["aab", "bc"]], "b"], ["The last one spoils it", [["abc", "abd", "xyz"]], ""], ["All the same name", [["leo", "leo", "leo"]], "elo"], ["Alphabetical, not as they come", [["zoe", "ezo"]], "eoz"], ["A name with one letter", [["iris", "i"]], "i"]],
    big: { says: "two names, 1,500 letters each", args: () => [[letters(1500, "abcdefghijklm"), letters(1500, "nopqrstuvwxyz", 11)]] },
    summary: "Count how many names each letter is in, and not how many times it turns up.",
    practises: ["Count each thing once for each group it’s in", "Get an answer in order by asking in order"],
    hints: ["Suppose you kept a tally for every letter. What would the tally for a have to reach?", "It has to reach the number of names. So a name can only add one to each letter’s tally, however many it has.", "For each name, get rid of its repeats, then add 1 for each letter left. At the end go through a to z."],
    why: "The slow way takes each letter of the first name and looks for it all through the others. With long names you read the same letters over and over. Keep a tally instead: how many names is this letter in? Read each name once, and at the end a letter that’s in every name has a tally equal to the number of names. The catch is a letter that’s in one name twice. If both of them counted, aab and bc would give a a tally of 2, and it’d look as though both names had one. So take the repeats out of a name before you count it. Going from a to z at the end does two jobs: it puts the answer in order, and it never lists a letter twice.",
    steps: ["maria has m, a, r and i. The second a doesn’t count again. Each has a tally of 1.", "amir has the same four. They all go up to 2.", "marion takes those four up to 3, and gives o and n a tally of 1.", "There are three names, so you want a tally of 3. From a to z, that’s a, i, m, r."],
    time: "O(n), where n is all the letters", room: "O(1), as there are only 26 letters", lessons: ["technique-frequency-signatures", "technique-hash-membership"], approach: "hash",
    javascript: `function sharedLetters(names) {
  const tally = new Map();
  for (const name of names) {
    for (const letter of new Set(name)) {
      tally.set(letter, (tally.get(letter) ?? 0) + 1);
    }
  }
  let out = "";
  for (const letter of "abcdefghijklmnopqrstuvwxyz") {
    if (tally.get(letter) === names.length) out += letter;
  }
  return out;
}`,
    python: `def sharedLetters(names):
    tally = {}
    for name in names:
        for letter in set(name):
            tally[letter] = tally.get(letter, 0) + 1
    out = ""
    for letter in "abcdefghijklmnopqrstuvwxyz":
        if tally.get(letter, 0) == len(names):
            out += letter
    return out`,
  }),
  make({
    id: "fridge-magnets", title: "Magnets on the fridge", category: "Strings", difficulty: "Easy", fn: "canSpell", takes: ["message", "magnets"],
    ask: "You’ve got a tub of letter magnets and a message to leave on the fridge. Have you got enough to write it?",
    exactly: "Given a message and the magnets you have, both as text, return true if you can write the whole message and false if you can’t. Each magnet can be used once. A space in the message is a gap, so it doesn’t need a magnet, but everything else does. A capital and a small letter are different magnets. You don’t have to use them all, and an empty message can always be written.",
    limits: ["0 ≤ message.length ≤ 10,000", "0 ≤ magnets.length ≤ 10,000", "The magnets never include a space"],
    examples: [["Enough, with one over", ["tea at ten", "attentaeb"], true, "It needs three of t, two of e, two of a and one n. You’ve got all of those, and a b that’s not needed."], ["One short", ["noon", "moon"], false, "There are two of o, which is fine. But it needs two of n and there’s only one."]],
    cases: [["Nothing to write", ["", "abc"], true], ["No magnets", ["hi", ""], false], ["Only gaps", ["   ", ""], true], ["A capital’s different", ["Hi", "hi"], false], ["Every magnet used", ["listen", "silent"], true], ["Two when you need three", ["aaa", "aabbb"], false], ["Marks need one too", ["ok?", "ok"], false], ["The last letter’s missing", ["abcd", "abcabc"], false]],
    big: { says: "1,500 letters to write, 3,000 magnets", args: () => ["z".repeat(1500), "a".repeat(1500) + "z".repeat(1500)] },
    summary: "Count what you’ve got, then spend it.",
    practises: ["Count things so you don’t have to go looking for them", "Stop as soon as the answer’s settled"],
    hints: ["Rummaging through the whole tub for each letter is slow. What could you do with the tub once, before you start?", "Sort the magnets into little piles, one for each letter, and write down how many are in each.", "Go through the message and take one off the right count each time. If it’s already 0, you’re stuck."],
    why: "You could hunt through the tub for every letter of the message, but that’s going through all the magnets again and again. All you need to know about the tub is how many of each letter there are, and you can find that out in one go. Then writing is spending: each letter of the message takes one off its count. If a count’s already at 0, there’s no magnet left for this letter, and nothing later can fix that, so you can say no straight away. If you reach the end, every letter had its own magnet. The usual mistake is only checking that each letter’s in the tub somewhere. That says yes to noon with the magnets from moon, because it never notices that the one n has been used.",
    steps: ["Count the magnets: a 2, t 3, e 2, n 1, b 1.", "t, e and a each take one off. Now a’s 1, t’s 2 and e’s 1. Then there’s a gap, so nothing changes.", "a and t: a’s 0 and t’s 1. Another gap.", "t, e and n take the last of each. Nothing ran out too soon, so it’s true."],
    time: "O(n + m)", room: "O(1), as there are only so many characters", lessons: ["technique-frequency-signatures", "hash-table-load"], approach: "hash",
    javascript: `function canSpell(message, magnets) {
  const left = new Map();
  for (const magnet of magnets) left.set(magnet, (left.get(magnet) ?? 0) + 1);
  for (const letter of message) {
    if (letter === " ") continue;
    const have = left.get(letter) ?? 0;
    if (have === 0) return false;
    left.set(letter, have - 1);
  }
  return true;
}`,
    python: `def canSpell(message, magnets):
    left = {}
    for magnet in magnets:
        left[magnet] = left.get(magnet, 0) + 1
    for letter in message:
        if letter == " ":
            continue
        have = left.get(letter, 0)
        if have == 0:
            return False
        left[letter] = have - 1
    return True`,
  }),
  make({
    id: "mirror-words", title: "Words in a mirror", category: "Strings", difficulty: "Easy", fn: "mirrorPairs", takes: ["words"],
    ask: "Some words turn into another word when you read them backwards, like “stop” and “pots”. Find all the pairs like that in a list.",
    exactly: "Given a list of different words, return every pair where one is the other written backwards. In each pair, put the word that comes earlier in the list first. Put the pairs in order of where their second word is in the list. A word that reads the same both ways isn’t a pair on its own. Return an empty list if there aren’t any.",
    limits: ["0 ≤ words.length ≤ 5,000", "1 ≤ each word’s length ≤ 20", "Every letter is from a to z", "No word’s in the list twice"],
    examples: [["Two pairs", [["stop", "ten", "pots", "owl", "net"]], [["stop", "pots"], ["ten", "net"]], "stop backwards is pots, and ten backwards is net. owl backwards is lwo, and that’s not in the list."], ["The same both ways", [["noon", "was", "on", "saw"]], [["was", "saw"]], "noon backwards is noon, but there’s only one of it, so it’s got nobody to pair with."]],
    cases: [["No words", [[]], []], ["Only one", [["live"]], []], ["No pairs", [["cat", "dog", "bird"]], []], ["One pair inside another", [["live", "draw", "ward", "evil"]], [["draw", "ward"], ["live", "evil"]]], ["Same letters, wrong order", [["tea", "eat", "ate"]], []], ["Part of a word doesn’t count", [["abc", "cb", "cba"]], [["abc", "cba"]]], ["Words of one letter", [["a", "b"]], []]],
    big: { says: "more than 1,000 words", args: () => [[...new Set(Array.from({ length: 1500 }, (_, i) => letters(8, "abcd", 101 + i * 977)))]] },
    summary: "You know exactly which word you’re looking for, so don’t go hunting for it.",
    practises: ["Work out what the partner would have to be, then ask whether you’ve met it", "Add each thing after you’ve checked it, so it can’t match itself"],
    hints: ["You’re holding the word pots. Do you need to compare it with every other word?", "Only one word could be its partner, and you can work out what it is. Have you seen it yet?", "Keep the words you’ve passed somewhere you can look them up. Check first, then add the new one."],
    why: "Comparing every word with every other is about n² tries, and nearly all of them are hopeless. But a word has only one possible partner, itself backwards, so turn it round and ask whether you’ve already gone past that. If you keep the words you’ve passed in a set, asking takes one step. Checking only the ones you’ve passed settles the rest too. Each pair’s found once, at its second word, so it never comes out both ways round, and the pairs are already in the order you want. It matters that you check before you add. A word like noon would otherwise find itself and claim to be a pair.",
    steps: ["stop: you’d want pots, and you haven’t passed anything yet. Remember stop.", "ten: you’d want net. Not yet. Remember ten.", "pots: you’d want stop, and you’ve passed it. That’s the first pair.", "owl wants lwo, which isn’t there. Then net wants ten, and that’s the second pair."],
    time: "O(n × k), where k is the longest word", room: "O(n × k)", lessons: ["technique-hash-membership", "challenge-two-sum"], approach: "hash",
    javascript: `function mirrorPairs(words) {
  const passed = new Set(), out = [];
  for (const word of words) {
    const backwards = [...word].reverse().join("");
    if (passed.has(backwards)) out.push([backwards, word]);
    passed.add(word);
  }
  return out;
}`,
    python: `def mirrorPairs(words):
    passed = set()
    out = []
    for word in words:
        backwards = word[::-1]
        if backwards in passed:
            out.append([backwards, word])
        passed.add(word)
    return out`,
  }),
  make({
    id: "longest-mirror", title: "The longest mirror", category: "Strings", difficulty: "Medium", fn: "longestMirror", takes: ["text"],
    ask: "Find the longest piece of some text that reads the same forwards and backwards.",
    exactly: "Given some text, return the longest unbroken piece of it that’s the same read from either end. One character on its own counts. Spaces are characters like any other. If there’s more than one of the longest length, return the one that starts first. Return empty text if there’s nothing there.",
    limits: ["0 ≤ text.length ≤ 1,000", "The text is small letters and spaces"],
    examples: [["Hiding in the middle", ["xabcbay"], "abcba", "It’s the same from both ends. Going one wider would need the x and the y to match, and they don’t."], ["Two in the middle", ["go hannah"], "hannah", "This one has no single letter at its centre. It turns round between the two n’s."]],
    cases: [["Nothing there", [""], ""], ["One letter", ["a"], "a"], ["Nothing longer than one", ["abc"], "a"], ["Two the same length", ["abaxcdc"], "aba"], ["All the same letter", ["zzzz"], "zzzz"], ["Right at the end", ["abccb"], "bccb"], ["The ends match but the middle doesn’t", ["abca"], "a"], ["The whole lot", ["level"], "level"], ["Across a space", ["so nod don"], "nod don"]],
    big: { says: "602 letters, nearly all the same", args: () => [`${"a".repeat(300)}bc${"a".repeat(300)}`] },
    summary: "Start in the middle and grow outwards, because then you can stop at the first letter that doesn’t match.",
    practises: ["Grow outwards from a centre rather than checking from the ends", "Remember that a centre can be between two letters"],
    hints: ["If you already know that bcb reads the same both ways, how much more work is it to check abcba?", "One comparison: the letter on each side. So start small and grow.", "Every place is a centre to try. So is every gap between two letters, for the ones with an even length."],
    why: "Taking every piece and checking it is about n² pieces with up to n letters to check, so n³. A lot of that’s repeated: checking abcba checks bcb all over again. Go the other way. Start at a centre and grow while the letters on both sides match. Each step reuses everything inside it and costs one comparison. The moment they don’t match, no wider piece with that centre can work, so stop. There are about 2n centres, and each can grow at most n steps, so it’s n². People often forget half of them. A piece like abba turns round between two letters, so you need to start from pairs as well as single letters. Only replace your best when the new one’s longer, not equal, and the first one wins a tie.",
    steps: ["Start on x. There’s nothing to its left, so the best is x, one letter long.", "a has x and b beside it. b has a and c. Neither grows, and none of the gaps so far has a matching pair.", "c has b on both sides, then a on both sides. Then x and y don’t match, so stop.", "That’s abcba, five letters. The centres after it can’t beat that."],
    time: "O(n²)", room: "O(n) for the piece", lessons: ["two-pointers"], approach: "pointers",
    javascript: `function longestMirror(text) {
  function grow(left, right) {
    while (left >= 0 && right < text.length && text[left] === text[right]) {
      left--;
      right++;
    }
    return text.slice(left + 1, right);
  }
  let best = "";
  for (let i = 0; i < text.length; i++) {
    const odd = grow(i, i), even = grow(i, i + 1);
    if (odd.length > best.length) best = odd;
    if (even.length > best.length) best = even;
  }
  return best;
}`,
    python: `def longestMirror(text):
    def grow(left, right):
        while left >= 0 and right < len(text) and text[left] == text[right]:
            left -= 1
            right += 1
        return text[left + 1:right]

    best = ""
    for i in range(len(text)):
        odd = grow(i, i)
        even = grow(i, i + 1)
        if len(odd) > len(best):
            best = odd
        if len(even) > len(best):
            best = even
    return best`,
  }),
  make({
    id: "lost-dots", title: "The dots have gone", category: "Strings", difficulty: "Medium", fn: "addDots", takes: ["digits"],
    ask: "Somebody wrote down an internet address and left out its three dots. What could it have been?",
    exactly: "An address is four numbers with a dot between each, like 10.0.0.1. Each number is from 0 to 255 and has no extra 0 in front, so 0 is fine but 00 and 07 aren’t. Given the digits as text, return every address you can make by putting in three dots, with all the digits used and in the same order. List the ones with the shortest first number first. If those are the same length, go by the second number, and then the third. Return an empty list if there aren’t any.",
    limits: ["0 ≤ digits.length ≤ 20", "Every character is a digit"],
    examples: [["Three ways", ["25011"], ["2.5.0.11", "2.50.1.1", "25.0.1.1"], "Three of the numbers have one digit and one has two. Making that one 01 isn’t allowed, so there are three ways and not four."], ["Only one way", ["99999999"], ["99.99.99.99"], "A number with three digits would be 999, and that’s over 255. So it has to be two digits each."]],
    cases: [["No digits", [""], []], ["Not enough to go round", ["123"], []], ["One each", ["1111"], ["1.1.1.1"]], ["Nothing but 0s", ["0000"], ["0.0.0.0"]], ["One 0 too many", ["00000"], []], ["As big as they go", ["255255255255"], ["255.255.255.255"]], ["Too many digits", ["1111111111111"], []], ["256 is over", ["2562561"], ["2.56.25.61", "25.6.25.61", "25.62.5.61", "25.62.56.1"]], ["0s in awkward places", ["300300"], ["30.0.30.0"]]],
    summary: "There are only a few places a dot can go, so try them all and check each one.",
    practises: ["Work out how many ways there really are before you worry about how long it’ll take", "Put the rules for one part in one place"],
    hints: ["How many digits can the first number have? How many choices is that?", "One, two or three. The same goes for the second and the third, and then the last number’s whatever’s left over.", "Write a small check for a single number: not too long, no extra 0 in front, and no more than 255. Then try every place for the dots."],
    why: "This looks as though it could get out of hand, but count it. Each of the first three numbers has one, two or three digits, so there are at most 3 × 3 × 3 ways, which is 27. You can afford to try every one. Once three dots are in, the last number’s fixed, because it has to take what’s left. So the real job’s the check, and that’s where people slip. A number with more than one digit can’t start with 0. It can’t be over 255. And check the length before you turn it into a number, because the last one could have 17 digits and be too big to hold. Trying shorter numbers first, in every place, gives you the order that was asked for with nothing left to sort.",
    steps: ["25011 has five digits. Start with 2, then 5, then 0. That leaves 11, so 2.5.0.11 is good.", "2, then 5, then 01 breaks the rule about a 0 in front.", "2, then 50, then 1 leaves 1. That’s 2.50.1.1.", "25, then 0, then 1 leaves 1. That’s 25.0.1.1. Starting with 250 leaves only two digits for three numbers."],
    time: "O(1), as there are at most 27 ways", room: "O(1)", lessons: ["backtracking-prune"], approach: "tryall",
    javascript: `function addDots(digits) {
  function fits(part) {
    if (part.length > 3) return false;
    if (part.length > 1 && part[0] === "0") return false;
    return Number(part) <= 255;
  }
  const n = digits.length, out = [];
  for (let a = 1; a <= 3 && a < n; a++) {
    for (let b = a + 1; b <= a + 3 && b < n; b++) {
      for (let c = b + 1; c <= b + 3 && c < n; c++) {
        const one = digits.slice(0, a), two = digits.slice(a, b);
        const three = digits.slice(b, c), four = digits.slice(c);
        if (fits(one) && fits(two) && fits(three) && fits(four)) {
          out.push(one + "." + two + "." + three + "." + four);
        }
      }
    }
  }
  return out;
}`,
    python: `def addDots(digits):
    def fits(part):
        if len(part) > 3:
            return False
        if len(part) > 1 and part[0] == "0":
            return False
        return int(part) <= 255

    n = len(digits)
    out = []
    for a in range(1, min(4, n)):
        for b in range(a + 1, min(a + 4, n)):
            for c in range(b + 1, min(b + 4, n)):
                parts = [digits[:a], digits[a:b], digits[b:c], digits[c:]]
                if all(fits(part) for part in parts):
                    out.append(".".join(parts))
    return out`,
  }),
  make({
    id: "last-word-first", title: "Last word first", category: "Strings", difficulty: "Medium", fn: "lastWordFirst", takes: ["sentence"],
    ask: "Turn the words of a sentence round, so that the last one comes first. Leave the gaps between them exactly where they are.",
    exactly: "Given a sentence, return it with its words in the opposite order. A word is a run of anything that isn’t a space, so a comma or a full stop stays with its word. The gaps don’t change places: the first gap’s still as wide as it was, and so is the second, and so on. Spaces before the first word and after the last one stay too.",
    limits: ["0 ≤ sentence.length ≤ 10,000", "The only gaps are spaces"],
    examples: [["A wide gap", ["mind the  gap"], "gap the  mind", "The words swap round. The first gap was one space and the second was two, and they still are."], ["Spaces at the ends", ["  tea   for two "], "  two   for tea ", "It still begins with two spaces and ends with one. Only the words have moved."]],
    cases: [["Nothing there", [""], ""], ["Nothing but spaces", ["   "], "   "], ["One word", ["hello"], "hello"], ["One word with room round it", [" hello  "], " hello  "], ["Marks stay with their word", ["wait, what?"], "what? wait,"], ["A short word and a long one", ["I understand"], "understand I"], ["An even number of words", ["one two  three   four"], "four three  two   one"], ["The same word twice", ["no no yes"], "yes no no"]],
    summary: "Walk along the sentence, and each time you meet a word, put down the last one you haven’t used.",
    practises: ["Keep the words apart from the gaps between them", "Take things back in the opposite order to how you put them away"],
    hints: ["There are two things going on here, and only one of them changes. What stays the same?", "The gaps stay put. So the sentence is a row of slots, and each slot needs a word.", "Collect the words first. Then walk along the sentence copying the spaces, and at each slot use the last word you haven’t used yet."],
    why: "Splitting on spaces, turning the list round and joining it up again loses the gaps, because every join is one space. So keep the two jobs apart. First collect the words. Then walk along the sentence again: a space is copied as it is, and the start of a word is a slot to fill. The first slot wants the last word, the next slot wants the one before that, and so on. That’s taking them off the end of the list, the way you’d take plates off a pile. You might’ve met a well-known trick: turn all the text round, then turn each word back. It’s neat, but it turns the gaps round as well. For mind the  gap it gives gap  the mind, with the wide gap in the wrong place.",
    steps: ["Collect the words: mind, the, gap.", "The first slot takes the last word, gap. Then copy one space.", "The next slot takes the. Then copy two spaces.", "The last slot takes mind. There’s nothing left, and it reads gap the  mind."],
    time: "O(n)", room: "O(n)", lessons: ["stack-queue-contracts", "array-indexing"], approach: "stack",
    javascript: `function lastWordFirst(sentence) {
  const words = [];
  let word = "";
  for (const letter of sentence + " ") {
    if (letter !== " ") {
      word += letter;
    } else if (word !== "") {
      words.push(word);
      word = "";
    }
  }
  let out = "";
  for (let i = 0; i < sentence.length; i++) {
    if (sentence[i] === " ") out += " ";
    else if (i === 0 || sentence[i - 1] === " ") out += words.pop();
  }
  return out;
}`,
    python: `def lastWordFirst(sentence):
    words = sentence.split()
    out = []
    for i in range(len(sentence)):
        if sentence[i] == " ":
            out.append(" ")
        elif i == 0 or sentence[i - 1] == " ":
            out.append(words.pop())
    return "".join(out)`,
  }),
  make({
    id: "enough-tiles", title: "Enough tiles for any of them", category: "Strings", difficulty: "Medium", fn: "tilesNeeded", takes: ["words"],
    ask: "You’re making a set of letter tiles for a shop sign. It has to be able to spell any word on a list, one word at a time. What’s the fewest tiles you can get away with?",
    exactly: "Given a list of words, return the smallest set of tiles that can spell any one of them. You only ever show one word at a time, so the same tile can be used again for the next word. Return the tiles as one piece of text in alphabetical order, with a letter written twice if you need two of it. Return empty text if there are no words.",
    limits: ["0 ≤ words.length ≤ 1,000", "1 ≤ each word’s length ≤ 3,000", "Every letter is from a to z"],
    examples: [["Two of each", [["bee", "ebb"]], "bbee", "bee needs two of e, and ebb needs two of b. Neither needs more than that, so four tiles will do for both."], ["Lots shared", [["sun", "nut", "tuna"]], "anstu", "Ten letters altogether, but no word uses any letter twice. One of each is enough."]],
    cases: [["No words", [[]], ""], ["Only one", [["kiwi"]], "iikw"], ["The same word twice", [["oat", "oat"]], "aot"], ["Nothing shared", [["ab", "cd"]], "abcd"], ["The most, not the total", [["aa", "aaa", "a"]], "aaa"], ["Each has more of something", [["mummy", "yummy"]], "mmmuyy"], ["One inside another", [["at", "cat", "scat"]], "acst"]],
    big: { says: "two words, 1,500 letters each", args: () => [[letters(1500, "abcdefghijklmnopqrstuvwxyz"), letters(1500, "abcdefghijklmnopqrstuvwxyz", 23)]] },
    summary: "For each letter, only the word that’s greediest for it matters.",
    practises: ["Tell apart “the most at once” and “the total”", "Count one group, then fold it into the answer so far"],
    hints: ["Forget the other letters. How many tiles with an e on them do you need?", "As many as the word that uses e the most. Every other word can borrow from those.", "Count the letters of one word at a time. For each letter, keep the biggest count you’ve seen in any word."],
    why: "Only one word’s ever up on the sign, so words don’t compete for tiles. That means you never add their needs together. For each letter, find the word that uses it most, and get that many. You can’t have fewer, or that word couldn’t be spelt. You don’t need more, because every other word uses that many or less. And letters don’t affect each other, so doing the best for each one is the best for all of them. In practice, count one word’s letters, then for each letter keep the bigger of that count and what you had already. Start a fresh count for every word. If you carry on with the same one, you’ve quietly gone back to adding up.",
    steps: ["Count bee: one b and two e’s. Nothing’s been needed yet, so you need b 1 and e 2.", "Start a new count for ebb: one e and two b’s.", "For b, 2 beats the 1 you had. For e, 1 doesn’t beat 2.", "So it’s two of each. In alphabetical order, that’s bbee."],
    time: "O(n), where n is all the letters", room: "O(1) besides the answer, as there are only 26 letters", lessons: ["technique-frequency-signatures", "hash-table-load"], approach: "hash",
    javascript: `function tilesNeeded(words) {
  const need = new Map();
  for (const word of words) {
    const count = new Map();
    for (const letter of word) count.set(letter, (count.get(letter) ?? 0) + 1);
    for (const [letter, times] of count) {
      need.set(letter, Math.max(need.get(letter) ?? 0, times));
    }
  }
  let out = "";
  for (const letter of "abcdefghijklmnopqrstuvwxyz") {
    out += letter.repeat(need.get(letter) ?? 0);
  }
  return out;
}`,
    python: `def tilesNeeded(words):
    need = {}
    for word in words:
        count = {}
        for letter in word:
            count[letter] = count.get(letter, 0) + 1
        for letter, times in count.items():
            need[letter] = max(need.get(letter, 0), times)
    out = ""
    for letter in "abcdefghijklmnopqrstuvwxyz":
        out += letter * need.get(letter, 0)
    return out`,
  }),
  make({
    id: "one-slip", title: "One slip of the finger", category: "Strings", difficulty: "Medium", fn: "oneSlip", takes: ["first", "second"],
    ask: "Somebody typed a word, and it isn’t quite the one you expected. Could it be one slip of the finger, or is it a different word?",
    exactly: "Given two words, return true if they’re the same, or if one slip turns the first into the second. A slip is one letter too many, one letter missing, or one letter that’s wrong. Return false if it would take two slips or more. Two letters the wrong way round is two slips, because both places are wrong. Either word can be empty.",
    limits: ["0 ≤ each word’s length ≤ 10,000", "Every letter is from a to z"],
    examples: [["One letter missing", ["biscuit", "biscit"], true, "The u’s missing. Skip it, and everything after it lines up again."], ["Shuffled about", ["bread", "beard"], false, "They’re the same length, so only a wrong letter could explain it. But three letters in the middle are wrong."]],
    cases: [["Both empty", ["", ""], true], ["The same word", ["toast", "toast"], true], ["One letter against nothing", ["", "a"], true], ["Two letters against nothing", ["ab", ""], false], ["One wrong letter", ["cat", "cut"], true], ["One too many at the start", ["late", "plate"], true], ["One too many at the end", ["plum", "plums"], true], ["The wrong way round", ["tea", "tae"], false], ["One longer, and one wrong as well", ["cut", "cart"], false], ["A letter held down too long", ["boook", "book"], true], ["Much too long", ["to", "toast"], false]],
    big: { says: "2,000 letters, with one missing", args: () => { const text = letters(2000, "abcdefghijklmnopqrstuvwxyz"); return [text, text.slice(0, 1200) + text.slice(1201)]; } },
    summary: "Walk along both together, and at the first place they differ there’s only one thing it could be.",
    practises: ["Move along two pieces of text at different speeds", "Let the lengths tell you what sort of mistake it was"],
    hints: ["What can you say straight away if one word’s three letters longer than the other?", "Walk along both at once. At the first place they differ, how do the lengths tell you which slip it was?", "If one’s longer, skip a letter in that one only. If they’re the same length, skip one in both. If it happens again, the answer’s no."],
    why: "There’s a well-known table for counting the fewest changes between two words, but it’s n² work and you only want to know if it’s 0 or 1. Walk along both at once. While the letters match, move on in both. At the first difference you’ve used your one slip, and the lengths say what it was. If one word’s longer, the extra letter has to be there, so skip it in the longer word and leave the other where it is. If they’re the same length, it’s a wrong letter, so skip one in both. A second difference means no. Check the lengths before you start: if they’re two or more apart, one slip can’t do it. That check also covers the end. If you run out of one word with a letter left in the other, there’s only one, and you haven’t used your slip.",
    steps: ["biscuit has 7 letters and biscit has 6. They’re one apart, so carry on.", "b, i, s and c all match.", "Next it’s u against i. That’s the slip. biscuit’s longer, so skip its u and stay on the i in biscit.", "i matches i, and t matches t. There’s no second slip, so it’s true."],
    time: "O(n)", room: "O(1)", lessons: ["technique-sequence-cursors", "two-pointers", "edit-distance"], approach: "pointers",
    javascript: `function oneSlip(first, second) {
  if (Math.abs(first.length - second.length) > 1) return false;
  let i = 0, j = 0, slips = 0;
  while (i < first.length && j < second.length) {
    if (first[i] === second[j]) {
      i++;
      j++;
      continue;
    }
    slips++;
    if (slips > 1) return false;
    if (first.length >= second.length) i++;
    if (second.length >= first.length) j++;
  }
  return true;
}`,
    python: `def oneSlip(first, second):
    if abs(len(first) - len(second)) > 1:
        return False
    i = j = slips = 0
    while i < len(first) and j < len(second):
        if first[i] == second[j]:
            i += 1
            j += 1
            continue
        slips += 1
        if slips > 1:
            return False
        if len(first) >= len(second):
            i += 1
        if len(second) >= len(first):
            j += 1
    return True`,
  }),
  make({
    id: "highlighter-pen", title: "The highlighter pen", category: "Strings", difficulty: "Hard", fn: "highlight", takes: ["text", "word"],
    ask: "Go through some text and highlight every place a word turns up. Where two highlights touch or overlap, they’re one long highlight.",
    exactly: "Given some text and a word, return the text with < put where each highlight starts and > where it ends. Highlight every place the word turns up, even inside another word, and even if it overlaps the last one. If two highlights overlap, or one starts right where the last one ends, make them one. A capital and a small letter are different. If the word isn’t there, return the text as it was. The word’s never empty, and the text never has < or > in it already.",
    limits: ["0 ≤ text.length ≤ 2,000", "1 ≤ word.length ≤ 100"],
    examples: [["They overlap", ["banana", "ana"], "b<anana>", "ana is there twice, and the two of them share the a in the middle. So it’s one highlight."], ["They touch", ["ha ha haha", "ha"], "<ha> <ha> <haha>", "The last two have nothing between them, so they join. The others have a space between, so they don’t."]],
    cases: [["Not there", ["tea", "milk"], "tea"], ["No text", ["", "a"], ""], ["All of it", ["tea", "tea"], "<tea>"], ["The word’s too long", ["no", "nope"], "no"], ["At both ends", ["on and on", "on"], "<on> and <on>"], ["Runs of one letter", ["aabaa", "a"], "<aa>b<aa>"], ["Capitals are different", ["Tea or tea", "tea"], "Tea or <tea>"], ["Three in a chain", ["abababa", "aba"], "<abababa>"], ["One letter apart", ["xyzxy", "xy"], "<xy>z<xy>"], ["It starts again and doesn’t finish", ["cocoa", "coco"], "<coco>a"]],
    summary: "Find the stretches first, join them up, and only then write anything.",
    practises: ["Turn matches into stretches with a start and an end", "Join stretches as you find them, because they come in order"],
    hints: ["What goes wrong if you put the marks in as soon as you find a match?", "Leave the text alone for now. Write down where each match starts and ends, and see which of them meet.", "They turn up in order of where they start, so a new one can only meet the last one you kept. Join it on, or start a new one. Then write the text out."],
    why: "Putting the marks in as you go is what makes this hard. Each mark moves everything after it along, and it can split up a match you haven’t found yet. So do it in two halves. First, find every place the word starts, and note where that match begins and ends. Looking from left to right gives them to you in order of their starts, so a new one can only touch the last one you kept. If it starts at or before that one’s end, stretch the end. If not, it’s a new one. Then write the text out once, with a mark at each end of each stretch. Move along one letter at a time when you search. If you jump past a match after you find it, you’ll miss the second ana in banana.",
    steps: ["Look at each place in banana. The first ana starts at 1 and stops before 4.", "The next starts at 3 and stops before 6.", "3 isn’t past 4, so they overlap. Stretch the first one to end at 6.", "Write it out: b, then a mark, then anana, then a mark. There’s nothing left over."],
    time: "O(n × m)", room: "O(n)", lessons: ["greedy-intervals", "array-indexing"], approach: "intervals",
    javascript: `function highlight(text, word) {
  const stretches = [];
  for (let from = 0; from + word.length <= text.length; from++) {
    const to = from + word.length;
    if (text.slice(from, to) !== word) continue;
    const last = stretches.at(-1);
    if (last && from <= last[1]) last[1] = to;
    else stretches.push([from, to]);
  }
  let out = "", written = 0;
  for (const [from, to] of stretches) {
    out += text.slice(written, from);
    out += "<" + text.slice(from, to) + ">";
    written = to;
  }
  return out + text.slice(written);
}`,
    python: `def highlight(text, word):
    stretches = []
    for start in range(len(text) - len(word) + 1):
        end = start + len(word)
        if text[start:end] != word:
            continue
        if stretches and start <= stretches[-1][1]:
            stretches[-1][1] = end
        else:
            stretches.append([start, end])
    out = ""
    written = 0
    for start, end in stretches:
        out += text[written:start]
        out += "<" + text[start:end] + ">"
        written = end
    return out + text[written:]`,
  }),
  make({
    id: "what-are-x-and-y", title: "What are x and y?", category: "Strings", difficulty: "Hard", fn: "whatAreThey", takes: ["pattern", "text"],
    ask: "Somebody took a pattern like “xyyx” and wrote one piece of text wherever it said x, and another wherever it said y. You can see what they ended up with. What were x and y?",
    exactly: "Given a pattern made of the letters x and y, and some text, find a piece for x and a piece for y that turn the pattern into exactly that text, and return them as a list with x first. Every x stands for the same piece, and so does every y. Each piece has at least one letter, and they can be the same as each other. The pattern has at least one of each. If more than one answer works, return the one with the shortest x. Return an empty list if none does.",
    limits: ["2 ≤ pattern.length ≤ 100", "0 ≤ text.length ≤ 2,000", "The text is small letters from a to z"],
    examples: [["Tea and cake", ["xyyx", "teacakecaketea"], ["tea", "cake"], "tea, cake, cake, tea spells the whole text. x can’t be t or te, because the text doesn’t end with either."], ["Two that work", ["xyx", "aaaaa"], ["a", "aaa"], "a, aaa, a makes five a’s. So does aa, a, aa, but the first has the shorter x."]],
    cases: [["No text", ["xy", ""], []], ["Not enough text", ["xyxy", "abc"], []], ["y can’t be nothing", ["xy", "a"], []], ["One of each", ["xy", "hello"], ["h", "ello"]], ["It starts with y", ["yxy", "nowthennow"], ["then", "now"]], ["x and y are the same", ["xy", "zz"], ["z", "z"]], ["The first two don’t match", ["xxy", "abcd"], []], ["Only the last piece is wrong", ["xyxyx", "onetwoonetwotwo"], []], ["A longer pattern", ["xxyxxy", "gogostopgogostop"], ["go", "stop"]]],
    big: { says: "1,000 letters, and nothing fits", args: () => ["xyxxyxyx", `${"a".repeat(990)}b${"a".repeat(9)}`] },
    summary: "Decide how long x is, and there’s only one length that y can be.",
    practises: ["Use a total to cut two choices down to one", "Check a guess by reading it back, and stop at the first thing that’s wrong"],
    hints: ["You don’t know what x is or what y is. Is there something smaller you could guess about them?", "Guess how long x is. The pattern says how many x’s and y’s there are, and you know how long the whole text is. What does that say about y?", "Now you know where every piece starts and ends. Cut the text up, and see whether all the x’s match and all the y’s match."],
    why: "Trying every piece for x with every piece for y is a huge number of pairs, and most don’t even add up to the right length. So guess lengths. Say there are two x’s, two y’s and 14 letters. If x has 3 letters, the x’s use up 6, which leaves 8 for two y’s. Each y has to be 4. One guess settles both, and if what’s left doesn’t divide evenly you can skip that guess without reading a letter. Once you know both lengths, every piece has a fixed place. Walk along the pattern cutting them off. The first x you cut tells you what x is, every later one has to match, and it’s the same for y. That also means it doesn’t matter which letter the pattern starts with. Going up from 1 finds the shortest x first, so you can stop there.",
    steps: ["There are two of each, and 14 letters. If x has 1 letter, y has 6. x is t, but the last piece is a, so no.", "If x has 2 letters, y has 5. x is te and the last piece is ea. No.", "If x has 3 letters, that’s 6 used and 8 left, so y has 4.", "Cut it up: tea, cake, cake, tea. Everything matches, so stop."],
    time: "O(n²)", room: "O(n)", lessons: ["problem-reading", "backtracking-prune"], approach: "tryall",
    javascript: `function whatAreThey(pattern, text) {
  function cutUp(xSize, ySize) {
    let x = "", y = "", at = 0;
    for (const sign of pattern) {
      const size = sign === "x" ? xSize : ySize;
      const piece = text.slice(at, at + size);
      at += size;
      const wanted = sign === "x" ? x : y;
      if (wanted !== "" && piece !== wanted) return [];
      if (sign === "x") x = piece;
      else y = piece;
    }
    return [x, y];
  }
  let xs = 0;
  for (const sign of pattern) {
    if (sign === "x") xs++;
  }
  const ys = pattern.length - xs;
  for (let xSize = 1; xs * xSize < text.length; xSize++) {
    const rest = text.length - xs * xSize;
    if (rest % ys !== 0) continue;
    const found = cutUp(xSize, rest / ys);
    if (found.length > 0) return found;
  }
  return [];
}`,
    python: `def whatAreThey(pattern, text):
    def cutUp(xSize, ySize):
        x = y = ""
        at = 0
        for sign in pattern:
            size = xSize if sign == "x" else ySize
            piece = text[at:at + size]
            at += size
            wanted = x if sign == "x" else y
            if wanted != "" and piece != wanted:
                return []
            if sign == "x":
                x = piece
            else:
                y = piece
        return [x, y]

    xs = pattern.count("x")
    ys = len(pattern) - xs
    xSize = 1
    while xs * xSize < len(text):
        rest = len(text) - xs * xSize
        if rest % ys == 0:
            found = cutUp(xSize, rest // ys)
            if found:
                return found
        xSize += 1
    return []`,
  }),
  make({
    id: "longest-tidy-stretch", title: "The longest tidy stretch", category: "Strings", difficulty: "Very hard", fn: "longestTidy", takes: ["brackets"],
    ask: "Here’s a messy row of round brackets. How long is the longest stretch where every one that opens gets closed? Try to do it remembering only a few numbers, however long the row is.",
    exactly: "Given a row of ( and ), return the length of the longest unbroken stretch that’s properly closed. That means every ( has its own ) somewhere after it, and every ) has its own ( somewhere before it, all inside the stretch. Return the length, not the stretch. Return 0 if there isn’t one.",
    limits: ["0 ≤ brackets.length ≤ 100,000", "Every character is ( or )"],
    examples: [["One that’s never closed", ["())(()()"], 4, "The last four are ()(), which is tidy. The ( in front of them is never closed, so it can’t join in."], ["One too many", ["(()))()"], 4, "(()) is four long. The next ) has nothing to close, so it cuts that off from the () at the end."]],
    cases: [["Nothing there", [""], 0], ["Only one", ["("], 0], ["The wrong way round", [")("], 0], ["Never closed", ["((("], 0], ["All of it", ["(()())"], 6], ["Side by side", ["()(())"], 6], ["A stray ) in the middle", ["())()()"], 4], ["A stray ( in the middle", ["()()(()"], 4], ["A stray at each end", [")()()("], 4], ["Loose ones all round it", ["))((()(("], 2]],
    big: { says: "1,500 opened and all but one closed", args: () => ["(".repeat(1500) + ")".repeat(1499)] },
    summary: "Count openings and closings from the left, then do the same from the right.",
    practises: ["Swap a pile of things for a count when they’re all the same", "Notice what one pass can’t see, and look again from the other side"],
    hints: ["Read from the left, counting how many have opened and how many have closed. What do you know when the two counts are the same?", "And what if more have closed than opened? Nothing can reach across that, so start both counts again.", "That misses a stretch with an extra ( in front of it, because the counts never meet. What if you read the row backwards too?"],
    why: "The usual way keeps the place of every ( that’s still open, which can be most of the row. But they’re all the same bracket, so counts will do. Read from the left. When as many have closed as opened, everything since you last started counting is tidy, so note its length. When more have closed than opened, that last ) has no partner, and no tidy stretch can include it. Start again after it. There’s one thing this can’t see. If there’s an extra ( near the start, opened stays ahead for good and the counts never meet, even with a long tidy stretch after it. So go back from the right with the roles swapped. Now an extra ( is what makes you start again. The best stretch has a stray bracket or the end of the row on each side, and one of the two passes is always counting from the right place to see it.",
    steps: ["From the left: ( and ) make 1 and 1, so that’s 2 long. The next ) makes it 1 against 2, so start again.", "Then it’s ( ( ) ( ). Opened is always ahead, so nothing more’s found. The best is 2.", "From the right: ) and ( make 1 and 1, then the next two make it 2 and 2. That’s 4.", "The next ( makes it 3 against 2, so start again. Nothing after that is longer, so the answer’s 4."],
    time: "O(n)", room: "O(1)", lessons: ["technique-stack-nesting", "technique-prefix-suffix"],
    javascript: `function longestTidy(brackets) {
  let best = 0, opened = 0, closed = 0;
  for (let i = 0; i < brackets.length; i++) {
    if (brackets[i] === "(") opened++;
    else closed++;
    if (opened === closed) best = Math.max(best, 2 * closed);
    if (closed > opened) {
      opened = 0;
      closed = 0;
    }
  }
  opened = 0;
  closed = 0;
  for (let i = brackets.length - 1; i >= 0; i--) {
    if (brackets[i] === "(") opened++;
    else closed++;
    if (opened === closed) best = Math.max(best, 2 * opened);
    if (opened > closed) {
      opened = 0;
      closed = 0;
    }
  }
  return best;
}`,
    python: `def longestTidy(brackets):
    best = opened = closed = 0
    for one in brackets:
        if one == "(":
            opened += 1
        else:
            closed += 1
        if opened == closed:
            best = max(best, 2 * closed)
        if closed > opened:
            opened = closed = 0
    opened = closed = 0
    for one in reversed(brackets):
        if one == "(":
            opened += 1
        else:
            closed += 1
        if opened == closed:
            best = max(best, 2 * opened)
        if opened > closed:
            opened = closed = 0
    return best`,
  }),
  make({
    id: "boxes-in-boxes", title: "Boxes inside boxes", category: "Recursion & Backtracking", difficulty: "Easy", fn: "boxPoints", takes: ["pieces"],
    ask: "There are points hidden in boxes, and some boxes have more boxes inside. The deeper you have to dig, the more the points are worth. How many is it altogether?",
    exactly: "The boxes are written out as a list of pieces of text, read from left to right. Each piece is a whole number, or “[” where a box starts, or “]” where it ends. A number that isn’t in a box counts once. In a box it counts twice, in a box inside a box it counts three times, and so on. Return the total. A box can be empty, numbers can be negative, and every box that starts also ends. Return 0 if there’s nothing there.",
    limits: ["0 ≤ pieces.length ≤ 5,000", "Every number is between −1,000 and 1,000", "Boxes go at most 50 deep"],
    examples: [["Two boxes deep", [["5", "[", "2", "[", "3", "]", "1", "]"]], 20, "5 counts once. 2 and 1 are in a box, so they’re 4 and 2. 3 is in a box in a box, so it’s 9. That’s 5 + 4 + 9 + 2."], ["An empty box", [["[", "]", "-4"]], -4, "There’s nothing in the box, so it adds nothing. The −4 comes after it’s closed, so it counts once."]],
    cases: [["Nothing there", [[]], 0], ["No boxes", [["7", "1"]], 8], ["Everything’s in one box", [["[", "7", "]"]], 14], ["Three deep", [["[", "[", "[", "1", "]", "]", "]"]], 4], ["Side by side", [["[", "1", "]", "[", "2", "]", "3"]], 9], ["A minus cancels out", [["4", "[", "-2", "]"]], 0], ["More than one digit", [["100", "[", "25", "[", "10", "]", "]"]], 180]],
    big: { says: "3,000 pieces, in 1,000 boxes", args: () => [numbers(1000, 1, 9).flatMap((one) => ["[", String(one), "]"])] },
    summary: "A box is the same problem again, one level further down.",
    practises: ["Let a function call itself when something holds a smaller one of the same kind", "Hand down what the next level needs to know"],
    hints: ["When you meet a number, what do you need to know to say what it’s worth?", "Only how deep you are. And when a box starts, what you have to do inside it is the job you’re already doing, one deeper.", "Write something that adds up one box, given how deep it is. When it meets another box, it asks itself for that one’s total and adds it on."],
    why: "You could look back from each number and count the boxes that are still open around it, but then you’re reading the start of the list over and over. Look at what a box is: some numbers, and maybe some boxes. So adding up the inside is the same job as adding up the outside, with everything worth one more. That means one function can do it all. It’s told how deep it is, it goes along until its box ends, and when it meets another box it calls itself with one more. The thing to be careful about is the place you’re up to. All the calls share it, so when an inner box finishes, the outer one carries on after it and doesn’t read it again. Depth’s the only thing you hand down, so a plain counter that goes up at each start and down at each end works too.",
    steps: ["Start at depth 1. 5 is worth 5.", "A box starts, so add it up at depth 2. 2 is worth 4.", "Another one starts, so go to depth 3. 3 is worth 9. That box ends and hands back 9.", "Back at depth 2, 1 is worth 2. That box hands back 4 + 9 + 2, which is 15. 5 + 15 is 20."],
    time: "O(n)", room: "O(d), where d is how deep it goes", lessons: ["technique-tree-recursion", "technique-stack-nesting", "recursion-to-memo"],
    javascript: `function boxPoints(pieces) {
  let at = 0;
  function addUp(depth) {
    let total = 0;
    while (at < pieces.length) {
      const piece = pieces[at];
      at++;
      if (piece === "]") return total;
      if (piece === "[") total += addUp(depth + 1);
      else total += depth * Number(piece);
    }
    return total;
  }
  return addUp(1);
}`,
    python: `def boxPoints(pieces):
    at = 0

    def addUp(depth):
        nonlocal at
        total = 0
        while at < len(pieces):
            piece = pieces[at]
            at += 1
            if piece == "]":
                return total
            if piece == "[":
                total += addUp(depth + 1)
            else:
                total += depth * int(piece)
        return total

    return addUp(1)`,
  }),
  make({
    id: "old-phone-keys", title: "What could it spell?", category: "Recursion & Backtracking", difficulty: "Medium", fn: "couldSpell", takes: ["digits"],
    ask: "On an old phone, each number key also stands for a few letters. Given the keys somebody pressed, list everything they could’ve been spelling.",
    exactly: "The keys are 2 for abc, 3 for def, 4 for ghi, 5 for jkl, 6 for mno, 7 for pqrs, 8 for tuv and 9 for wxyz. Given a row of digits from 2 to 9, return every piece of text you can get by picking one letter for each digit, in the same order as the digits. It doesn’t have to be a real word. List them in alphabetical order. Return an empty list if no keys were pressed.",
    limits: ["0 ≤ digits.length ≤ 6", "Every digit is from 2 to 9"],
    examples: [["Two keys", ["38"], ["dt", "du", "dv", "et", "eu", "ev", "ft", "fu", "fv"], "3 could be d, e or f, and 8 could be t, u or v. Each of the first goes with each of the second, so that’s 3 × 3."], ["A key with four letters", ["9"], ["w", "x", "y", "z"], "There’s only one key, so it’s one letter each. Most keys have three letters, but 7 and 9 have four."]],
    cases: [["No keys", [""], []], ["One key", ["2"], ["a", "b", "c"]], ["The same key twice", ["22"], ["aa", "ab", "ac", "ba", "bb", "bc", "ca", "cb", "cc"]], ["Four letters, then three", ["74"], ["pg", "ph", "pi", "qg", "qh", "qi", "rg", "rh", "ri", "sg", "sh", "si"]], ["Three letters, then four", ["57"], ["jp", "jq", "jr", "js", "kp", "kq", "kr", "ks", "lp", "lq", "lr", "ls"]], ["The keys go down", ["63"], ["md", "me", "mf", "nd", "ne", "nf", "od", "oe", "of"]], ["Three keys", ["228"], ["aat", "aau", "aav", "abt", "abu", "abv", "act", "acu", "acv", "bat", "bau", "bav", "bbt", "bbu", "bbv", "bct", "bcu", "bcv", "cat", "cau", "cav", "cbt", "cbu", "cbv", "cct", "ccu", "ccv"]]],
    summary: "Pick a letter for this key, then hand the rest of the keys to the same function.",
    practises: ["Build an answer one choice at a time", "Get every combination without knowing beforehand how many loops you need"],
    hints: ["With two keys, you’d write a loop inside a loop. What would you do if you didn’t know how many keys there’d be?", "Whatever you pick for the first key, what’s left is the same question with one key fewer.", "Write something that’s told which key it’s on and what’s been spelt so far. If there are no keys left, that’s a finished one. If there are, try each letter in turn."],
    why: "Two keys is a loop inside a loop, and three is three loops. You can’t write a different number of loops for each input, so let a function do one key and call itself for the next. It’s told which key it’s on and what’s been spelt so far. For each letter on that key, it adds the letter and passes the longer text on. When there are no keys left, what’s been spelt is finished, so keep it. Each call makes its own longer copy of the text and leaves the shorter one alone, so when it comes back to try the next letter there’s nothing to undo. If you added to one shared list instead, you’d have to take the letter off again. The letters on each key are in order, so the answers come out in order too. There’s no quicker way in the end, because with up to four letters a key there can be 4ⁿ answers to write. Watch out for no keys at all, which would give you one empty answer.",
    steps: ["Start on the 3 with nothing spelt. Pick d.", "Go on to the 8 with d so far. t, u and v each finish one: dt, du, dv.", "Come back to the 3 and pick e. The 8 gives et, eu, ev.", "Then f gives ft, fu, fv. That’s nine, and they’re already in order."],
    time: "O(n × 4ⁿ)", room: "O(n) besides the answer", lessons: ["technique-backtracking-undo", "backtracking-prune"], approach: "tryall",
    javascript: `function couldSpell(digits) {
  const keys = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"];
  const out = [];
  function spell(at, soFar) {
    if (at === digits.length) {
      out.push(soFar);
      return;
    }
    const choices = keys[Number(digits[at])];
    for (const letter of choices) spell(at + 1, soFar + letter);
  }
  if (digits.length > 0) spell(0, "");
  return out;
}`,
    python: `def couldSpell(digits):
    keys = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"]
    out = []

    def spell(at, soFar):
        if at == len(digits):
            out.append(soFar)
            return
        for letter in keys[int(digits[at])]:
            spell(at + 1, soFar + letter)

    if len(digits) > 0:
        spell(0, "")
    return out`,
  }),
  make({
    id: "every-tidy-row", title: "Every way to close them", category: "Recursion & Backtracking", difficulty: "Hard", fn: "everyWay", takes: ["pairs", "deep"],
    ask: "You’ve got some pairs of round brackets. List every row you can make with all of them where each one that opens gets closed, and never too many are open at once.",
    exactly: "Given a number of pairs and a limit called deep, return every row that uses exactly that many ( and that many ), where every ( is closed by its own ) later on and no more than deep are open at the same moment. Put them in order: at the first place where two rows differ, the one with ( goes first. There’s always at least one row.",
    limits: ["1 ≤ pairs ≤ 10", "1 ≤ deep ≤ pairs"],
    examples: [["Three pairs, two deep", [3, 2], ["(()())", "(())()", "()(())", "()()()"], "There’d be five without the limit. ((())) has three open at once, so it’s out."], ["Two pairs", [2, 2], ["(())", "()()"], "One inside the other, or side by side. Those are the only two that close properly."]],
    cases: [["Only one pair", [1, 1], ["()"]], ["Never one inside another", [4, 1], ["()()()()"]], ["No real limit", [3, 3], ["((()))", "(()())", "(())()", "()(())", "()()()"]], ["Two pairs, one deep", [2, 1], ["()()"]], ["Four pairs, two deep", [4, 2], ["(()()())", "(()())()", "(())(())", "(())()()", "()(()())", "()(())()", "()()(())", "()()()()"]], ["Four pairs, three deep", [4, 3], ["((()()))", "((())())", "((()))()", "(()(()))", "(()()())", "(()())()", "(())(())", "(())()()", "()((()))", "()(()())", "()(())()", "()()(())", "()()()()"]], ["Five pairs, one deep", [5, 1], ["()()()()()"]]],
    big: { says: "9 pairs, no more than two open", args: () => [9, 2] },
    summary: "Never write a bracket that can’t be part of a finished row, and there’s nothing to throw away.",
    practises: ["Ask what’s allowed next, and don’t check at the end", "Carry the few numbers that tell you what’s allowed"],
    hints: ["You could write every possible row and cross out the bad ones. With 9 pairs that’s 262,144 rows. When could you have known one was going wrong?", "Write one bracket at a time. When are you allowed to open one? When are you allowed to close one?", "Keep count of how many you’ve opened and closed. Try opening first, then closing, and only when each is allowed."],
    why: "Every row has 2n places with two choices each, so writing them all is 4ⁿ rows, and hardly any of them close properly. Decide as you go instead. You can open one if you’ve still got one left and you’re not at the limit. You can close one if something’s open, which means you’ve closed fewer than you’ve opened. Those two rules are all you need. And they never lead to a dead end: if you’ve run out of openings or you’re at the limit, something must be open, so you can close it. That means every row you start gets finished, and all your work goes into rows you keep. Trying to open before you try to close puts them in the right order. The common slip is allowing a close whenever there are any left to use. That lets )( through.",
    steps: ["Open, then open again. Two are open, so you’re at the limit and have to close: (().", "Open again for (()(, then close both. That’s (()()).", "Go back to (() and close instead. Then there’s one pair left, so it’s (())().", "Go right back to ( and close it. ()( can open again or close, which gives ()(()) and ()()()."],
    time: "O(n × rows)", room: "O(n) besides the answer", lessons: ["backtracking-prune", "technique-backtracking-undo", "technique-stack-nesting"], approach: "tryall",
    javascript: `function everyWay(pairs, deep) {
  const out = [];
  function write(row, opened, closed) {
    if (closed === pairs) {
      out.push(row);
      return;
    }
    if (opened < pairs && opened - closed < deep) write(row + "(", opened + 1, closed);
    if (closed < opened) write(row + ")", opened, closed + 1);
  }
  write("", 0, 0);
  return out;
}`,
    python: `def everyWay(pairs, deep):
    out = []

    def write(row, opened, closed):
        if closed == pairs:
            out.append(row)
            return
        if opened < pairs and opened - closed < deep:
            write(row + "(", opened + 1, closed)
        if closed < opened:
            write(row + ")", opened, closed + 1)

    write("", 0, 0)
    return out`,
  }),
  make({
    id: "laced-together", title: "Laced together", category: "Recursion & Backtracking", difficulty: "Hard", fn: "canLace", takes: ["first", "second", "whole"],
    ask: "Two people typed on the same screen at the same time. Could what’s on the screen be their two messages mixed together, with each one’s letters still in the right order?",
    exactly: "Given two pieces of text and a third, return true if the third can be made by lacing the first two together. That means using every letter of both exactly once, with the letters of each one in the order they started in. You can switch from one to the other as often as you like, or never. Any of them can be empty.",
    limits: ["0 ≤ first.length ≤ 200", "0 ≤ second.length ≤ 200", "0 ≤ whole.length ≤ 400", "Every letter is from a to z"],
    examples: [["Back and forth", ["sun", "day", "sdauny"], true, "s from sun, da from day, un from sun, then y from day. Both are still in order."], ["Right letters, wrong order", ["cat", "dog", "cdtaog"], false, "All six letters are there. But the t comes before the a, and in cat it’s the other way round."]],
    cases: [["All empty", ["", "", ""], true], ["One’s empty", ["", "tea", "tea"], true], ["One after the other", ["tea", "pot", "teapot"], true], ["The second goes first", ["pot", "tea", "teapot"], true], ["Too long", ["a", "b", "abb"], false], ["Too short", ["ab", "cd", "abc"], false], ["A letter from nowhere", ["ab", "cd", "abxd"], false], ["It matters whose a you take", ["aab", "aac", "aaacab"], true], ["Nearly the same, but no", ["aab", "aac", "aacaba"], false], ["Only one letter to choose from", ["aa", "aaa", "aaaaa"], true]],
    big: { says: "two messages of 80 letters, nearly all a", args: () => [`${"a".repeat(79)}b`, `${"a".repeat(79)}c`, `${"a".repeat(157)}cba`] },
    summary: "It doesn’t matter how you got here. It only matters how much of each one you’ve used.",
    practises: ["Work out what a half-finished answer really depends on", "Fill in a table where each answer leans on two smaller ones"],
    hints: ["When both messages could give you the next letter, which should you take it from? Can you always tell?", "You can’t, so you’d have to try both. But look at where that leaves you: so many letters used from the first, and so many from the second.", "Make a table for those two numbers. A place is reachable if you can get to it by taking one letter from either, and that letter’s the next one on the screen."],
    why: "If only one message has the next letter, there’s no choice. When both do, you can’t tell which to take, and taking the first one every time gets it wrong. Trying both, and both again next time, can double the work at every letter. But lots of those tries end up in the same place. If you’ve used 3 letters of one and 2 of the other, you’ve filled 5 letters of the screen, and what can happen next is the same whichever order you did it in. So there are only about n × m different situations. Keep a table of which ones you can reach. You get to a new one by taking a last letter from the first message or from the second, so each answer only looks at two others. You could also write a function that calls itself and remembers what it’s been asked. It’s the same table, filled in a different order. Check the lengths first, or letters left over at the end will slip through.",
    steps: ["3 and 3 make 6, and there are 6 letters on the screen, so carry on. Using none of either is where you start.", "The first letter’s s. You can take it from sun, but not from day. So you’re at 1 and 0.", "d and a both have to come from day: 1 and 1, then 1 and 2.", "u and n come from sun: 2 and 2, then 3 and 2. y comes from day, and that’s 3 and 3. You got there, so it’s true."],
    time: "O(n × m)", room: "O(n × m)", lessons: ["technique-paired-prefix-dp", "recursion-to-memo", "dp-lcs"], approach: "build",
    javascript: `function canLace(first, second, whole) {
  const n = first.length, m = second.length;
  if (n + m !== whole.length) return false;
  const can = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(false));
  can[0][0] = true;
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      if (i + j === 0) continue;
      const next = whole[i + j - 1];
      if (i > 0 && can[i - 1][j] && first[i - 1] === next) can[i][j] = true;
      if (j > 0 && can[i][j - 1] && second[j - 1] === next) can[i][j] = true;
    }
  }
  return can[n][m];
}`,
    python: `def canLace(first, second, whole):
    n, m = len(first), len(second)
    if n + m != len(whole):
        return False
    can = [[False] * (m + 1) for _ in range(n + 1)]
    can[0][0] = True
    for i in range(n + 1):
        for j in range(m + 1):
            if i + j == 0:
                continue
            upcoming = whole[i + j - 1]
            if i > 0 and can[i - 1][j] and first[i - 1] == upcoming:
                can[i][j] = True
            if j > 0 and can[i][j - 1] and second[j - 1] == upcoming:
                can[i][j] = True
    return can[n][m]`,
  }),
  make({
    id: "worn-out-cups", title: "Cups that aren’t exact", category: "Recursion & Backtracking", difficulty: "Hard", fn: "canMeasure", takes: ["cups", "low", "high"],
    ask: "The lines on your measuring cups have worn off, so each cup pours somewhere between a low and a high amount. Can you measure out some water and be sure it’s in the range you need?",
    exactly: "Each cup is given as [least, most], and every time you fill it you get at least the least and at most the most, but you don’t know how much. Given the cups and a range from low to high, return true if there’s some set of pours whose total is certain to be at least low and at most high, whatever each one turns out to be. You can use any cup as many times as you like, or not at all. Return false if you can’t be sure, or if there are no cups.",
    limits: ["0 ≤ cups.length ≤ 20", "1 ≤ least ≤ most ≤ 1,000", "1 ≤ low ≤ high ≤ 5,000"],
    examples: [["One of each", [[[3, 4], [7, 9]], 10, 14], true, "Pour both once. The least you’ll get is 3 + 7, which is 10, and the most is 4 + 9, which is 13."], ["It might be too much", [[[5, 8]], 10, 14], false, "One pour’s never enough. Two could be as little as 10, but they could be as much as 16."]],
    cases: [["No cups", [[], 1, 5], false], ["An exact cup", [[[4, 4]], 12, 12], true], ["Exact, but it steps over the range", [[[4, 4]], 10, 11], false], ["One pour fits inside", [[[6, 8]], 5, 9], true], ["One pour’s too wide", [[[1, 9]], 2, 8], false], ["The doubt adds up", [[[9, 11]], 90, 100], false], ["The second cup twice", [[[6, 10], [4, 5]], 8, 10], true], ["It takes all three", [[[2, 3], [5, 5], [11, 12]], 18, 20], true], ["Every cup’s too big", [[[20, 25], [30, 31]], 5, 19], false]],
    big: { says: "3 cups and up to 150 to fill", args: () => [[[5, 6], [7, 9], [11, 12]], 138, 150] },
    summary: "Never go over the top, and see how much you can be sure of.",
    practises: ["Turn “certain to be in between” into two plain sums", "Keep the best answer for each amount, so you never work it out twice"],
    hints: ["Suppose you’ve chosen your pours. What’s the least the total could be, and what’s the most?", "Both ends have to fit: the leasts add up to low or more, and the mosts add up to high or less. Could you fix one of those and do your best on the other?", "For every limit from 1 up to high, work out the biggest total you can be sure of without any chance of going over that limit. Each one uses a smaller limit you’ve already done."],
    why: "Choose some pours and there are two sums that matter. The leasts add up to what you’re sure to get, and the mosts add up to what you might get. You need the first to reach low and the second to stay within high. Trying every set of pours blows up, because there are so many ways to reach the same amounts. So treat high as a limit you can’t break, and ask how much you can be sure of without breaking it. If even the best you can do is less than low, nothing else will do. Build it up from small limits. Whatever you pour last, its most comes off the limit, and what’s left is a smaller limit you’ve already solved. Add that cup’s least, and keep the best over all the cups. It’s tempting to check low and high separately. That isn’t enough, because the same pours have to pass both.",
    steps: ["With a limit below 4 you can’t risk any cup, so you’re sure of 0.", "At 4 you can pour the first cup, so you’re sure of 3. At 8 you can pour it twice, and that’s 6.", "At 9 the second cup fits, and it’s sure to give 7. That beats 6.", "At 13, pour the second cup and there’s 4 left, which is sure to give 3. That’s 10. It’s no less at 14, and you needed 10, so it’s true."],
    time: "O(cups × high)", room: "O(high)", lessons: ["dp-knapsack", "coin-change", "recursion-to-memo"], approach: "build",
    javascript: `function canMeasure(cups, low, high) {
  const sure = new Array(high + 1).fill(0);
  for (let limit = 1; limit <= high; limit++) {
    for (const [least, most] of cups) {
      if (most > limit) continue;
      sure[limit] = Math.max(sure[limit], sure[limit - most] + least);
    }
  }
  return sure[high] >= low;
}`,
    python: `def canMeasure(cups, low, high):
    sure = [0] * (high + 1)
    for limit in range(1, high + 1):
        for least, most in cups:
            if most > limit:
                continue
            sure[limit] = max(sure[limit], sure[limit - most] + least)
    return sure[high] >= low`,
  }),
];
