import { letters, numbers, type HereCase, type HereChecks } from "./make";

const cases = (...all: (readonly [label: string, args: readonly unknown[], out: unknown])[]): HereCase[] => all.map(([label, args, expected]) => ({ label, args, expected }));
const shuffled = (count: number) => { const list = numbers(count, 0, 1_000_000).map((at, i) => [at, i] as const); return list.sort((a, b) => a[0] - b[0]).map(([, i]) => i); };
/**
 * More cases for older problems that come up in the interview course, so that a practice round can check an answer on the
 * device. They're on top of the examples. The server's check is still the one that marks these as solved.
 */
export const moreCases: Readonly<Record<string, HereChecks>> = {
  "first-unique": { cases: cases(["Nothing there", [""], -1], ["One letter", ["z"], 0], ["At the very end", ["aabbc"], 4], ["Capitals are different", ["Aa"], 0], ["A space counts", ["aa bb"], 2], ["Three of one", ["aaab"], 3]), big: { says: "3,000 letters", args: () => [`${letters(3000, "abcdefghijkl")}z`] } },
  "pair-indices": { cases: cases(["Nothing there", [[], 5], []], ["Only one", [[5], 10], []], ["It can’t use itself", [[5, 1], 10], []], ["With minuses", [[-3, 4, 7], 4], [0, 2]], ["The one that finishes soonest", [[1, 9, 4, 6], 10], [0, 1]], ["No pair", [[1, 2, 3], 50], []]), big: { says: "2,500 numbers", args: () => [Array.from({ length: 2500 }, (_, i) => i * 2), 4999] } },
  "anagram-groups": { cases: cases(["Nothing there", [[]], []], ["All on their own", [["ab", "cd"]], [["ab"], ["cd"]]], ["The same word twice", [["hi", "hi"]], [["hi", "hi"]]], ["Same letters, different counts", [["aab", "abb"]], [["aab"], ["abb"]]], ["Same length, no match", [["dog", "cat"]], [["dog"], ["cat"]]]) },
  "consecutive-span": { cases: cases(["One number", [[7]], 1], ["All the same", [[5, 5, 5]], 1], ["Through 0", [[1, -1, 0]], 3], ["Two runs", [[10, 1, 11, 2, 12]], 3], ["No neighbours", [[1, 3, 5]], 1]), big: { says: "2,000 numbers", args: () => [shuffled(2000)] } },
  "clean-palindrome": { cases: cases(["Nothing there", [""], true], ["Only punctuation", ["?!"], true], ["Capitals", ["Abba"], true], ["Numbers count", ["1a2"], false], ["One letter", ["x"], true], ["Two different", ["ab"], false]) },
  "merge-runs": { cases: cases(["Both empty", [[], []], []], ["One after the other", [[1, 2], [3, 4]], [1, 2, 3, 4]], ["The second one first", [[5], [1, 2]], [1, 2, 5]], ["All the same", [[2, 2], [2]], [2, 2, 2]], ["Minuses", [[-3, 0], [-2]], [-3, -2, 0]]), big: { says: "1,500 in each", args: () => [Array.from({ length: 1500 }, (_, i) => i * 2), Array.from({ length: 1500 }, (_, i) => i * 2 + 1)] } },
  "distinct-window": { cases: cases(["Nothing there", [""], 0], ["All the same", ["aaaa"], 1], ["No repeats at all", ["abcd"], 4], ["At the end", ["aabcd"], 4], ["A space counts", ["a b"], 3], ["Capitals are different", ["aA"], 2]), big: { says: "2,000 letters", args: () => [Array.from({ length: 2000 }, (_, i) => String.fromCharCode(33 + (i % 90))).join("")] } },
  "products-without-self": { cases: cases(["Nothing there", [[]], []], ["One number", [[4]], [1]], ["Two zeroes", [[0, 3, 0]], [0, 0, 0]], ["Minuses", [[-1, 2, -3]], [-6, 3, -2]], ["All ones", [[1, 1, 1]], [1, 1, 1]]) },
};
