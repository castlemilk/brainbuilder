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

export const sortingLessons: CourseLesson[] = [
  lesson(
    "bubble-sort",
    "Bubble Sort",
    "Repeatedly compare adjacent elements and swap out-of-order pairs until the array settles.",
    ["Explain why the largest value reaches the end each pass", "Predict time and space cost"],
    [
      text("bubble-sort-read", "What it does", [
        "Bubble sort makes repeated passes over the array.",
        "On each pass it compares adjacent pairs and swaps them when out of order.",
        "The largest unsorted value bubbles to its final position at the end of the pass.",
        "An early-exit optimization stops once a full pass makes no swaps."
      ]),
      audio("bubble-sort-audio", "Bubble sort audio", "Bubble sort is the simplest swap machine. Each pass walks adjacent pairs and swaps whenever the left value is bigger, so the largest unsorted value bubbles to the end. The pass boundary shrinks by one each time. The early exit is the trick: a pass with zero swaps proves the array is already sorted, so stop.", 57),
      codeTrace(
        "bubble-sort-trace",
        "Bubble sort implementation",
        `function bubbleSort(arr: number[]): number[] {
  const a = [...arr];
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return a;
}`,
        [
          "Copy the array so the input is not mutated",
          "Outer pass fixes one more element at the end",
          "Inner loop compares adjacent pairs",
          "Swap when the left value is greater",
          "Stop early when a pass makes no swaps"
        ]
      ),
      simulation("bubble-sort-sim", "Bubble sort bars", "svg", "sorting-bars", ["step", "play", "reset"], "The largest value reaches the end each pass."),
      quiz(
        "bubble-sort-check",
        "What is bubble sort's worst-case time complexity?",
        "opt-n2",
        undefined,
        {
          options: [
            { id: "opt-n2", label: "O(n^2) — every adjacent pair compared across passes" },
            { id: "opt-n", label: "O(n) — one pass when the array is already sorted" },
            { id: "opt-logn", label: "O(log n) — halving the unknown region each pass" }
          ],
          incorrectFeedback: "Not yet. Count the nested work: each of the n−1 passes can compare nearly n adjacent pairs in the worst case.",
          feedback: "Right. Every pass compares adjacent pairs across the unknown region, so worst-case comparisons grow with n squared."
        }
      ),
      reflection("bubble-sort-reflection", "When would you actually choose bubble sort over a faster algorithm?")
    ]
  ),
  lesson(
    "quick-sort",
    "Quick Sort",
    "Partition around a pivot so smaller values go left and larger values go right, then recurse.",
    ["Explain what the partition step guarantees", "Distinguish average and worst-case cost"],
    [
      text("quick-sort-read", "What it does", [
        "Quick sort picks a pivot and partitions the array around it.",
        "After partition, the pivot is in its final sorted position.",
        "It recursively sorts the left and right subarrays.",
        "Pivot choice matters: a bad pivot (e.g. always the last element on sorted input) causes worst-case behavior."
      ]),
      audio("quick-sort-audio", "Quick sort audio", "Quick sort works by placement. Pick a pivot, swap everything smaller to its left and larger to its right, and the pivot is finished forever. Then recurse on both sides, never touching the placed pivot again. The catch is the pivot pick: a bad one splits lopsidedly, and the whole idea degrades to quadratic.", 55),
      codeTrace(
        "quick-sort-trace",
        "Quick sort implementation",
        `function quickSort(arr: number[], low = 0, high = arr.length - 1): number[] {
  if (low < high) {
    const pi = partition(arr, low, high);
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  }
  return arr;
}
function partition(arr: number[], low: number, high: number): number {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (arr[j] < pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}`,
        [
          "Recurse only if low < high",
          "Choose the rightmost element as pivot",
          "Walk left to right moving smaller values before i",
          "Place the pivot at its final rank i+1",
          "Recurse on the two sides"
        ]
      ),
      simulation("quick-sort-sim", "Quick sort partitioning", "svg", "partition-bars", ["step", "play", "reset"], "The pivot lands in its final sorted position."),
      quiz(
        "quick-sort-check",
        "What is quick sort's average-case time complexity?",
        "opt-nlogn",
        undefined,
        {
          options: [
            { id: "opt-nlogn", label: "O(n log n) — balanced partitions split the work evenly" },
            { id: "opt-n2", label: "O(n^2) — degenerate partitions peel one element at a time" },
            { id: "opt-n", label: "O(n) — a single partition on a lucky pivot" }
          ],
          incorrectFeedback: "Not yet. Average depth is log n with n comparisons per level; ask what lopsided partitions do to that depth.",
          feedback: "Right. Balanced partitions give log n levels of n comparisons each, so average work is n log n."
        }
      ),
      reflection("quick-sort-reflection", "Why can quick sort degrade to O(n^2), and what pivot choice prevents it?")
    ]
  ),
  lesson(
    "merge-sort",
    "Merge Sort",
    "Divide the array in half, sort each half, then merge the sorted halves back together.",
    ["Explain why merge sort is always O(n log n)", "Describe the cost of the merge step"],
    [
      text("merge-sort-read", "What it does", [
        "Merge sort recursively splits the array until single elements remain.",
        "It then merges pairs of sorted arrays into larger sorted arrays.",
        "The merge step walks both halves and emits the smaller front element.",
        "It is stable and needs extra space proportional to the input."
      ]),
      audio("merge-sort-audio", "Merge sort audio", "Merge sort is divide, conquer, then combine. Split the array in half until each piece holds one element — those are sorted by definition. Then merge pairs: two fingers, one output, always take the smaller head. Each level of merging walks the whole array, and there are log of n levels, so the total stays linearithmic.", 55),
      codeTrace(
        "merge-sort-trace",
        "Merge sort implementation",
        `function mergeSort(arr: number[]): number[] {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right);
}
function merge(left: number[], right: number[]): number[] {
  const result: number[] = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else result.push(right[j++]);
  }
  return result.concat(left.slice(i)).concat(right.slice(j));
}`,
        [
          "Base case: length <= 1 is already sorted",
          "Split at the midpoint",
          "Recursively sort left and right",
          "Merge by comparing front elements",
          "Append any remaining elements"
        ]
      ),
      simulation("merge-sort-sim", "Merge walkthrough", "svg", "sorting-bars", ["step", "play", "reset"], "Each merge takes the smaller head from two sorted runs, so one level of merging costs linear work."),
      quiz(
        "merge-sort-check",
        "What extra space does merge sort require?",
        "opt-on",
        undefined,
        {
          options: [
            { id: "opt-on", label: "O(n) auxiliary space" },
            { id: "opt-o1", label: "O(1) in place" },
            { id: "opt-ologn", label: "O(log n) stack only" }
          ],
          feedback: "Right. Merging needs a temporary array of size proportional to n.",
          incorrectFeedback: "Not yet. Every level of splitting produces runs that must be copied into a new merged array — track where the output lives."
        }
      ),
      reflection("merge-sort-reflection", "Why is merge sort preferred over quick sort when stability matters?")
    ]
  ),
  lesson(
    "choose-sort",
    "Choosing a Sort",
    "Match a sorting algorithm to the input shape, stability needs, and memory budget.",
    ["Compare bubble, quick, and merge sort on stability and space", "Pick a sort for a given constraint"],
    [
      text("choose-sort-read", "Tradeoffs", [
        "Bubble sort is simple and in-place but O(n^2): fine only for tiny or nearly-sorted data.",
        "Quick sort is in-place and fast in practice (O(n log n) average) but not stable and can hit O(n^2).",
        "Merge sort is stable with guaranteed O(n log n) but needs O(n) extra space.",
        "When memory is tight and average speed matters, quick sort; when stability or guaranteed worst case matters, merge sort."
      ]),
      audio("choose-sort-audio", "Choosing sorts audio", "Choosing a sort is a tradeoff argument, not a popularity contest. Merge sort promises stable, guaranteed linearithmic work but rents memory per level. Quick sort sorts in place and is fast on average, yet unstable and pivot-sensitive. Bubble sort is a teaching tool: simple, stable, quadratic. Match the constraint you cannot bend.", 56),
      simulation("choose-sort-sim", "Pick the right sort", "svg", "sorting-bars", ["step", "play", "reset"], "Match the sort to stability, space, and speed."),
      quiz(
        "choose-sort-check",
        "You need a stable sort with guaranteed O(n log n) worst case but can spare O(n) memory. Which do you pick?",
        "opt-merge",
        undefined,
        {
          options: [
            { id: "opt-merge", label: "Merge sort — stable with guaranteed O(n log n)" },
            { id: "opt-quick", label: "Quick sort — fast on average, not stable" },
            { id: "opt-bubble", label: "Bubble sort — stable but quadratic in practice" }
          ],
          feedback: "Right. Merge sort is the only one of the three that is both stable and guaranteed O(n log n).",
          incorrectFeedback: "Not yet. Check stability and worst-case guarantee, not just average speed."
        }
      ),
      reflection("choose-sort-reflection", "Name a real situation where you would accept O(n) extra memory to get a stable O(n log n) sort.")
    ]
  )
];
