import {
  audio,
  codeTrace,
  diagram,
  lab,
  lesson,
  project,
  quiz,
  reflection,
  simulation,
  text,
  type CourseLesson
} from "../index";

export const challengeLessons: CourseLesson[] = [
  lesson("challenge-two-sum", "Challenge: Two Sum", "Return the indices of the two numbers that add up to a target.", ["Describe the hash-map one-pass approach", "State the time and space tradeoff"], [
    text("challenge-two-sum-read", "Problem", [
      "Given an array of integers and a target, return the indices of the two numbers that sum to the target.",
      "Constraints: 2 <= nums.length <= 10^4; exactly one valid answer exists; do not reuse the same element.",
      "Example: nums = [2, 7, 11, 15], target = 9 returns [0, 1].",
      "A brute force checks every pair in O(n^2); a hash map does it in one pass."
    ]),
    audio("challenge-two-sum-audio", "Two Sum audio", "Two Sum is the poster child for space buying time. Walking the array, every value raises one question: have I already seen its complement? A hash map answers that by lookup instead of rescan. The order matters: check the map first, then record the current value, so a value never pairs with itself.", 56),
    codeTrace("challenge-two-sum-trace", "Optimal two-sum", `function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) return [seen.get(complement)!, i];
    seen.set(nums[i], i);
  }
  return [];
}`, [
      "Build a map of value to index seen so far",
      "For each number compute its complement",
      "If the complement is already in the map, return the pair",
      "Otherwise record this number and its index",
      "One pass gives O(n) time, O(n) space"
    ]),
    lab(
      "challenge-two-sum-lab",
      "Implement Two Sum",
      "anime",
      "coding-lab",
      "Implement twoSum so it returns the two indices whose values sum to target, using a hash map in a single pass.",
      "Returns [0, 1] for [2, 7, 11, 15] with target 9, and [1, 2] for [3, 2, 4] with target 6.",
      18,
      `function twoSum(nums, target) {
  // Build a hash map from value to index as you scan.
  // Return [indexA, indexB] whose values sum to target.
  return [];
}`,
      [
        { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { args: [[3, 2, 4], 6], expected: [1, 2] },
        { args: [[3, 3], 6], expected: [0, 1] }
      ],
      [
        "Scan left to right and store each value you have seen in a map from value to index.",
        "Before storing the current value, ask the map for target minus the current value.",
        "The complement lookup must happen before you insert the current value, or a value paired with itself fires early."
      ]
    ),
    quiz("challenge-two-sum-check", "What is the time complexity of the hash-map one-pass solution?", "opt-on", undefined, {
      question: "What is the time complexity of the hash-map one-pass solution?",
      options: [
        { id: "opt-on", label: "O(n) time, O(n) space" },
        { id: "opt-n2", label: "Nested loops over all pairs: O(n^2) time" },
        { id: "opt-logn", label: "Halving candidates each step: O(log n) time" }
      ],
      feedback: "Right. One pass plus O(1) average map lookups, at the cost of O(n) extra space.",
      incorrectFeedback: "Not yet. The map remembers every value you pass, so the array is scanned exactly once — where would nested scanning come from?"
    }),
    reflection("challenge-two-sum-reflection", "Why does a hash map beat the nested-loop brute force here?")
  ]),
  lesson("challenge-merge-arrays", "Challenge: Merge Two Sorted Arrays", "Merge two already-sorted arrays into one sorted array.", ["Explain the two-pointer merge", "State the time and space cost"], [
    text("challenge-merge-arrays-read", "Problem", [
      "Given two arrays sorted in non-decreasing order, merge them into one sorted array.",
      "Constraints: 0 <= arr1.length, arr2.length <= 1000; both inputs are already sorted.",
      "Example: [1, 3, 5] and [2, 4, 6] become [1, 2, 3, 4, 5, 6].",
      "This is the core operation inside merge sort."
    ]),
    audio("challenge-merge-arrays-audio", "Merge arrays audio", "Merging two sorted runs is the inner loop of merge sort, and it runs on two fingers. Point at each array's front, take the smaller value, and advance that finger. When one run empties, the other drains in order. That is linear work and the reason merge sort can promise linearithmic performance.", 55),
    codeTrace("challenge-merge-arrays-trace", "Two-pointer merge", `function mergeSortedArrays(a: number[], b: number[]): number[] {
  const result: number[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) result.push(a[i++]);
    else result.push(b[j++]);
  }
  while (i < a.length) result.push(a[i++]);
  while (j < b.length) result.push(b[j++]);
  return result;
}`, [
      "Use a pointer for each array",
      "Compare the fronts, push the smaller",
      "Advance the pointer you consumed",
      "Drain whichever array still has elements",
      "Result is sorted in O(m + n)"
    ]),
    lab(
      "challenge-merge-arrays-lab",
      "Implement Merge",
      "anime",
      "coding-lab",
      "Implement mergeSortedArrays using two pointers to produce one sorted array.",
      "Returns [1, 2, 3, 4, 5, 6] for [1, 3, 5] and [2, 4, 6].",
      18,
      `function mergeSortedArrays(a, b) {
  // Use two pointers to walk both sorted arrays and build one sorted result.
  return [];
}`,
      [
        { args: [[1, 3, 5], [2, 4, 6]], expected: [1, 2, 3, 4, 5, 6] },
        { args: [[], [1, 2]], expected: [1, 2] },
        { args: [[1, 2], [3, 4]], expected: [1, 2, 3, 4] }
      ],
      [
        "Keep two indices, one per input array, and always compare the two values under them.",
        "Push the smaller value and advance only that side's index.",
        "When one side runs out, append everything left in the other side in order."
      ]
    ),
    quiz("challenge-merge-arrays-check", "What is the time complexity of the two-pointer merge?", "opt-mn", undefined, {
      question: "What is the time complexity of the two-pointer merge?",
      options: [
        { id: "opt-mn", label: "O(m + n)" },
        { id: "opt-nlogn", label: "Concatenate then re-sort everything: O(n log n)" },
        { id: "opt-n", label: "O(n) where n is the larger array" }
      ],
      feedback: "Right. Each element from both arrays is visited exactly once.",
      incorrectFeedback: "Not yet. Both inputs are already sorted — count the total elements both fingers will ever walk, not the comparisons a resort would need."
    }),
    reflection("challenge-merge-arrays-reflection", "How would you merge in place to avoid the extra array?")
  ]),
  lesson("challenge-bubble-impl", "Challenge: Bubble Sort From Memory", "Rebuild bubble sort from memory — you traced it in the Sorting unit; retrieval practice beats re-reading the trace.", ["Reconstruct the nested sweep without the reference", "Add the early-exit optimization"], [
    text("challenge-bubble-impl-read", "Problem", [
      "This is deliberate retrieval: you watched bubble sort run in the Sorting Algorithms unit. Rebuild it here without scrolling back.",
      "Implement bubble sort that sorts an integer array in ascending order.",
      "Constraints: 1 <= array.length <= 1000.",
      "Example: [64, 34, 25, 12, 22, 11, 90] becomes [11, 12, 22, 25, 34, 64, 90]."
    ]),
    audio("challenge-bubble-impl-audio", "Bubble sort retrieval audio", "Reconstructing an algorithm you traced is the strongest review. Bubble sort's skeleton: an outer pass walks left to right, and each full pass settles the largest unsorted value at the end. Adjacent pairs swap when out of order, and a flag remembers whether anything moved. A clean pass proves the work is done.", 57),
    codeTrace("challenge-bubble-impl-trace", "Pass skeleton", `function bubbleSort(arr) {
  const a = [...arr];
  // pass promise: after pass i, the last i slots are settled
  // compare each adjacent pair
  // swap when the left value is larger, and remember a swap happened
  // stop when a full pass swaps nothing
  return a;
}`, [
      "Copy the array so the caller's reference stays untouched",
      "Each pass grows the settled suffix by one slot",
      "Adjacent comparisons drive every swap",
      "A pass with zero swaps proves the rest is sorted"
    ]),
    lab(
      "challenge-bubble-impl-lab",
      "Implement Bubble Sort",
      "anime",
      "coding-lab",
      "Implement bubbleSort that returns a new sorted array using adjacent swaps and an early-exit flag.",
      "Returns [11, 12, 22, 25, 34, 64, 90] for [64, 34, 25, 12, 22, 11, 90].",
      16,
      `function bubbleSort(arr) {
  // Repeatedly compare adjacent pairs and swap when out of order.
  // Return a new sorted array without mutating the input.
  return arr;
}`,
      [
        { args: [[64, 34, 25, 12, 22, 11, 90]], expected: [11, 12, 22, 25, 34, 64, 90] },
        { args: [[5, 1, 4, 2, 8]], expected: [1, 2, 4, 5, 8] },
        { args: [[1]], expected: [1] }
      ],
      [
        "Copy the input first so the original array survives untouched.",
        "Walk adjacent pairs, swap when the left value is larger, and track whether any swap happened.",
        "If a full pass makes no swaps, the array is settled — stop early."
      ]
    ),
    quiz("challenge-bubble-impl-check", "What is bubble sort's space complexity?", "opt-o1", undefined, {
      question: "What is bubble sort's space complexity?",
      options: [
        { id: "opt-o1", label: "O(1) in place" },
        { id: "opt-on", label: "O(n) auxiliary — a second output array" },
        { id: "opt-logn", label: "O(log n) — stack depth from recursion" }
      ],
      feedback: "Right. Only a few scalar variables are needed; it sorts in place.",
      incorrectFeedback: "Not yet. Adjacent swaps never move a value farther than one slot — ask whether any step needs new storage beyond the swap variables."
    }),
    reflection("challenge-bubble-impl-reflection", "Why does the inner loop bound shrink by i each pass?")
  ])
];
