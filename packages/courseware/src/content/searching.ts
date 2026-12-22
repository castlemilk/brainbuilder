import {
  audio,
  codeTrace,
  lesson,
  quiz,
  reflection,
  simulation,
  text,
  type CourseLesson
} from "../index";

export const searchingLessons: CourseLesson[] = [
  lesson("linear-search", "Linear Search", "Walk through the array one element at a time until the target is found.", [
    "Explain when linear search is the right tool",
    "State its time complexity"
  ], [
    text("linear-search-read", "What it does", [
      "Linear search checks each element in order from the start.",
      "It returns the index of the first match, or -1 if none.",
      "It works on unsorted data and needs no preprocessing.",
      "Best case is O(1) (first element); worst and average are O(n)."
    ]),
    audio("linear-search-audio", "Linear search audio", "Linear search asks each element in turn: are you the target? It works on any data, sorted or not, with zero setup, and it always finds the first match. The price is the walk itself: in the worst case every element gets questioned before the answer is no.", 51),
    codeTrace("linear-search-trace", "Linear search implementation", `function linearSearch(arr: number[], target: number): number {
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] === target) return i;
  }
  return -1;
}`, [
      "Start at index 0",
      "Compare the current element with the target",
      "Return the index when it matches",
      "Move to the next element if not found",
      "Return -1 after checking every element"
    ]),
    simulation("linear-search-sim", "Linear scan", "svg", "search-scan", ["step", "play", "reset"], "Scans every element from the start."),
    quiz("linear-search-check", "What is the key advantage of linear search?", "opt-unsorted", undefined, {
      question: "What is the key advantage of linear search?",
      options: [
        { id: "opt-unsorted", label: "Works on unsorted data with O(1) extra space" },
        { id: "opt-fast", label: "Faster than binary search on sorted data" },
        { id: "opt-stable", label: "It is a stable sort" }
      ],
      feedback: "Right. Linear search needs no ordering and only constant extra space.",
        incorrectFeedback: "Not yet. Binary search needs the sorted contract; linear search is the method that skips preprocessing entirely."
    }),
    reflection("linear-search-reflection", "Why is linear search still used despite O(n) cost?")
  ], 9, {
    question: "When is linear search the right tool?",
    explanation: "For a one-off lookup in an unsorted array, you can scan directly without sorting or building an index. Check each item from the start and stop at the first match. If none matches, return -1. Try finding 6 in [9, 3, 6, 1].",
    steps: [
      { title: "Check index 0 · value 9", body: "9 is not 6. Move to the next item. One comparison so far." },
      { title: "Check index 1 · value 3", body: "3 is not 6. Keep scanning in order. Two comparisons so far." },
      { title: "Check index 2 · value 6", body: "6 matches the target. Return index 2 after three comparisons. The final item, 1, is never checked." }
    ],
    answer: "Use linear search for a small collection or a one-off lookup in unsorted data when preprocessing is not worth the cost. It needs no sorting and uses O(1) extra space. A match at the start takes O(1) time; the worst case takes O(n) because every item may be checked. For many repeated lookups, consider building an index; for an already sorted array, binary search can reduce comparisons."
  }),
  lesson("binary-search-code", "Binary Search", "On sorted data, repeatedly halve the search range using the midpoint.", [
    "Explain why the range always contains the answer",
    "State the time complexity"
  ], [
    text("binary-search-code-read", "What it does", [
      "Binary search requires a sorted array.",
      "It compares the midpoint to the target, then discards the half that cannot contain it.",
      "The low and high bounds name the only places the target can still be.",
      "Each comparison removes half the remaining candidates, giving O(log n)."
    ]),
    audio("binary-search-code-audio", "Binary search code audio", "Binary search is a contract between low, high, and sortedness. Mid divides the window in half; one comparison against the target tells you which half can still hold it, and you discard the other. The loop owns one promise: the answer, when it exists, stays inside the window, until one element remains.", 56),
    codeTrace("binary-search-code-trace", "Binary search implementation", `function binarySearch(arr: number[], target: number): number {
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`, [
      "Set low=0 and high=last index",
      "Compute the midpoint",
      "Return mid when it matches the target",
      "If target is larger, discard the left half",
      "If target is smaller, discard the right half"
    ]),
    simulation("binary-search-sim", "Binary search window", "svg", "binary-search-window", ["step", "play", "reset"], "Discarding half is always safe on sorted data."),
    quiz("binary-search-code-check", "Why must the array be sorted for binary search?", "opt-discard", undefined, {
      question: "Why must the array be sorted for binary search?",
      options: [
        { id: "opt-discard", label: "So discarding half is always safe" },
        { id: "opt-speed", label: "To make the code shorter" },
        { id: "opt-stable", label: "To keep equal elements ordered" }
      ],
      feedback: "Right. Sorted order is what guarantees the discarded half can never hold the target.",
        incorrectFeedback: "Not yet. Ordering is what proves the target cannot be in the discarded half — without it the cut is a guess."
    }),
    reflection("binary-search-code-reflection", "What breaks if you forget to move low or high and only compare the midpoint?")
  ]),
  lesson("jump-search", "Jump Search", "On sorted data, jump ahead by fixed blocks, then linear-scan the final block.", [
    "Explain the block-jump idea",
    "Compare its cost to linear and binary search"
  ], [
    text("jump-search-read", "What it does", [
      "Jump search also needs sorted data.",
      "It jumps forward by about sqrt(n) steps until the target is smaller than the next jump point.",
      "It then linear-scans backward to the previous jump point.",
      "Time is O(sqrt(n)): between linear O(n) and binary O(log n)."
    ]),
    audio("jump-search-audio", "Jump search audio", "Jump search splits the difference between linear and binary. Take jumps of roughly the square root of n, and hop forward until the next block starts above the target. Then walk backward one block, linearly. The math works out: each block costs a scan, so the total stays about the square root of n.", 55),
    codeTrace("jump-search-trace", "Jump search implementation", `function jumpSearch(arr: number[], target: number): number {
  const n = arr.length;
  const step = Math.floor(Math.sqrt(n));
  let prev = 0;
  let current = step;
  while (arr[Math.min(current, n) - 1] < target) {
    prev = current;
    current += step;
    if (prev >= n) return -1;
  }
  while (arr[prev] < target) {
    prev++;
    if (prev === Math.min(current, n)) return -1;
  }
  return arr[prev] === target ? prev : -1;
}`, [
      "Compute step = sqrt(n)",
      "Jump ahead while the block end is below target",
      "Stop at the block that may contain the target",
      "Linear-scan within that block",
      "Return the index or -1"
    ]),
    simulation("jump-search-sim", "Jump blocks", "svg", "search-jump", ["step", "play", "reset"], "Jumps ahead, then linear-scans one block."),
    quiz("jump-search-check", "What is jump search's time complexity?", "opt-sqrt", undefined, {
      question: "What is jump search's time complexity?",
      options: [
        { id: "opt-sqrt", label: "O(sqrt n) — √n jumps plus at most √n scans" },
        { id: "opt-logn", label: "O(log n) — halving the range every step" },
        { id: "opt-n", label: "O(n) — checking every element once" }
      ],
      incorrectFeedback: "Not yet. Size the jumps to the array length: √n block hops plus a √n linear scan inside one block beats linear but loses to halving.",
      feedback: "Right. The block size balances the two costs: about √n jumps forward and at most √n steps scanning one block."
    }),
    reflection("jump-search-reflection", "When might jump search beat binary search in practice?")
  ])
];
