import type { TechniqueLesson } from "../technique-types";

/** Original foundation lessons grounded in the public exercise contracts. */
export const foundationTechniques: TechniqueLesson[] = [
  {
    "id": "technique-sequence-cursors",
    "title": "Which cursor can safely move next?",
    "group": "Sequences & Hashing",
    "summary": "Use ordering and adjacency to move through sorted runs, compact duplicates, encode runs, or compare mirrored characters.",
    "prerequisites": [
      "array-indexing",
      "loops-and-growth"
    ],
    "objectives": [
      "Merge two sorted runs without sorting again.",
      "Explain when head, adjacent-run, and inward cursors can discard processed positions."
    ],
    "recognition": "Look for already sorted arrays, consecutive equal characters, or a condition comparing the two ends of a sequence. A cursor is an index into that sequence, not its current value.",
    "why": "A sorted run’s first unused value is its smallest remaining value. Therefore the smaller of two unused heads must be the smallest remaining value across both runs; taking it never hides a smaller candidate. Adjacent duplicate removal and run encoding rely instead on equal items being next to one another: a sorted sequence can discard a value equal to the last retained value, while an unsorted string starts a new run whenever the character changes. A palindrome uses inward cursors because every outer pair must match before its inside can matter. For the coding exercises, normalize only ASCII letters and digits, ignoring case; do not apply that normalization to case-sensitive run encoding.",
    "invariant": "For merging, out is a sorted prefix of the complete result, and each cursor identifies the first unconsumed input item. For run compaction, out contains one representative of every finished run. For an inward comparison, all already passed outer pairs match.",
    "steps": [
      {
        "title": "Start with unused heads",
        "body": "Teaching example: merge [1,4,4] and [2,4,7]. Cursors i=0 and j=0 point to 1 and 2. Take 1: out=[1], i=1. This value cannot belong after an unused 2."
      },
      {
        "title": "Take the smaller head",
        "body": "Compare 4 with 2. Take 2: out=[1,2], j=1. Compare equal heads 4 and 4; take the left one, giving [1,2,4] and i=2. The equality policy preserves both copies; it does not deduplicate."
      },
      {
        "title": "Retain every occurrence",
        "body": "The next left 4 also wins the equality comparison. out=[1,2,4,4], i=3. The left run is exhausted, so append the remaining right [4,7]. Final result: [1,2,4,4,4,7]."
      },
      {
        "title": "Change the invariant for adjacent runs",
        "body": "Compacting that sorted result retains [1,2,4,7]. Encoding case-sensitive text \"aaAab\" instead produces [[\"a\",2],[\"A\",1],[\"a\",1],[\"b\",1]]: the later a is not consecutive with the first run."
      },
      {
        "title": "Use two ends for mirrored evidence",
        "body": "For ASCII text \"A,b:a\", normalization gives \"aba\". Compare indices 0 and 2: a=a. Move inward to the central b and stop; no pair remains to disprove the palindrome."
      }
    ],
    "javascript": "function mergeHeads(left, right) {\n  const result = [];\n  let i = 0, j = 0;\n  while (i < left.length && j < right.length) {\n    if (left[i] <= right[j]) result.push(left[i++]);\n    else result.push(right[j++]);\n  }\n  while (i < left.length) result.push(left[i++]);\n  while (j < right.length) result.push(right[j++]);\n  return result;\n}\nfunction compactRuns(values) {\n  const result = [];\n  for (const value of values) {\n    if (!result.length || result[result.length - 1] !== value) result.push(value);\n  }\n  return result;\n}\nfunction encodeRuns(text) {\n  const result = [];\n  for (const character of text) {\n    const tail = result[result.length - 1];\n    if (tail && tail[0] === character) tail[1]++;\n    else result.push([character, 1]);\n  }\n  return result;\n}\nfunction asciiPalindrome(text) {\n  const clean = text.toLowerCase().replace(/[^a-z0-9]/g, \"\");\n  let left = 0, right = clean.length - 1;\n  while (left < right) {\n    if (clean[left] !== clean[right]) return false;\n    left++; right--;\n  }\n  return true;\n}",
    "python": "def mergeHeads(left, right):\n    result = []\n    i = j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            result.append(left[i]); i += 1\n        else:\n            result.append(right[j]); j += 1\n    while i < len(left):\n        result.append(left[i]); i += 1\n    while j < len(right):\n        result.append(right[j]); j += 1\n    return result\n\ndef compactRuns(values):\n    result = []\n    for value in values:\n        if not result or result[-1] != value:\n            result.append(value)\n    return result\n\ndef encodeRuns(text):\n    result = []\n    for character in text:\n        if result and result[-1][0] == character:\n            result[-1][1] += 1\n        else:\n            result.append([character, 1])\n    return result\n\ndef asciiPalindrome(text):\n    clean = ''.join(c for c in text.lower() if 'a' <= c <= 'z' or '0' <= c <= '9')\n    left, right = 0, len(clean) - 1\n    while left < right:\n        if clean[left] != clean[right]:\n            return False\n        left += 1; right -= 1\n    return True",
    "example": {
      "functionName": "mergeHeads",
      "args": [
        [
          1,
          4,
          4
        ],
        [
          2,
          4,
          7
        ]
      ],
      "expected": [
        1,
        2,
        4,
        4,
        4,
        7
      ]
    },
    "complexity": {
      "time": "Merging O(m+n); each one-sequence scan O(n).",
      "space": "O(m+n) merge output and O(1) cursor space; palindrome normalization needs O(n) copy space."
    },
    "pitfalls": [
      "Sorted-head merging requires sorted inputs; it cannot repair arbitrary input order.",
      "Compacting adjacent runs on [2,1,2] keeps [2,1,2], not [2,1].",
      "JavaScript string indices count UTF-16 code units. The exercises constrain text to ASCII, where these match the character positions used here.",
      "Empty runs need no special comparison; an empty normalized string is a palindrome."
    ],
    "check": {
      "question": "While merging [2,5] and [2,3], both unused heads equal 2. Which action preserves all input occurrences?",
      "options": [
        {
          "id": "a",
          "label": "Emit one 2, advance one cursor, and compare the remaining heads.",
          "feedback": "Both 2s are real occurrences. Advancing one cursor leaves the other occurrence available for the next comparison."
        },
        {
          "id": "b",
          "label": "Emit one 2 and advance both cursors.",
          "feedback": "That discards one occurrence. Advancing both belongs to a distinct-union specification, not a merge retaining duplicates."
        },
        {
          "id": "c",
          "label": "Emit 5 next because the left head was chosen first.",
          "feedback": "The right head 2 remains smaller than 5. Recompare the heads after every cursor movement."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-basics"
    ]
  },
  {
    "id": "technique-modular-reversal",
    "title": "Why do three reversals rotate a sequence?",
    "group": "Sequences & Hashing",
    "summary": "Reduce a large rotation with modulo, then reverse the whole array and the two resulting blocks.",
    "prerequisites": [
      "array-indexing",
      "technique-sequence-cursors"
    ],
    "objectives": [
      "Normalize a rotation count before moving values.",
      "Derive the three reversal boundaries and preserve the original input."
    ],
    "recognition": "Choose this when a sequence must rotate many positions, especially when repeatedly moving the last item would multiply the work by the step count.",
    "why": "Write the input as A followed by B, where B has k items. A right rotation must produce B followed by A while preserving each block’s internal order. Reversing the whole input creates reverse(B) followed by reverse(A); reversing each block separately restores B and A. Rotating n positions restores the original order, so k=steps modulo n removes complete turns. Check n=0 before taking the remainder; the empty sequence has no rotation boundaries.",
    "invariant": "During one reversal, items outside the active [left,right] interval are already in their final reversed positions. After all three reversals, the last k original items precede the first n-k original items in their original relative order.",
    "steps": [
      {
        "title": "Reduce full turns",
        "body": "Teaching example: values=[2,4,6,8,10], steps=7. Length n=5, so k=7%5=2. The required blocks are A=[2,4,6] and B=[8,10]."
      },
      {
        "title": "Reverse everything",
        "body": "Reverse indices 0 through 4 to get [10,8,6,4,2]. Both blocks moved sides, but each block’s order is backward."
      },
      {
        "title": "Repair the first block",
        "body": "Reverse indices 0 through k-1=1: [8,10,6,4,2]. B now has its required order."
      },
      {
        "title": "Repair the second block",
        "body": "Reverse indices k=2 through n-1=4: [8,10,2,4,6]. This is the verified right rotation. If k=0, the empty first reversal does nothing and the two whole-array reversals restore the copy."
      }
    ],
    "javascript": "function rotateByReversal(values, steps) {\n  const result = values.slice();\n  const n = result.length;\n  if (n === 0) return result;\n  const k = steps % n;\n  function reverse(left, right) {\n    while (left < right) {\n      [result[left], result[right]] = [result[right], result[left]];\n      left++; right--;\n    }\n  }\n  reverse(0, n - 1);\n  reverse(0, k - 1);\n  reverse(k, n - 1);\n  return result;\n}",
    "python": "def rotateByReversal(values, steps):\n    result = values[:]\n    n = len(result)\n    if n == 0:\n        return result\n    k = steps % n\n    def reverse(left, right):\n        while left < right:\n            result[left], result[right] = result[right], result[left]\n            left += 1; right -= 1\n    reverse(0, n - 1)\n    reverse(0, k - 1)\n    reverse(k, n - 1)\n    return result",
    "example": {
      "functionName": "rotateByReversal",
      "args": [
        [
          2,
          4,
          6,
          8,
          10
        ],
        7
      ],
      "expected": [
        8,
        10,
        2,
        4,
        6
      ]
    },
    "complexity": {
      "time": "O(n), independent of the number of complete turns.",
      "space": "O(n) returned copy; O(1) auxiliary space."
    },
    "pitfalls": [
      "Use inclusive reversal endpoints; the first block ends at k-1.",
      "A zero-length input must return before steps%n.",
      "This pattern assumes the nonnegative integer step count in the exercise contract.",
      "Copying is required by the return-new-sequence contract; in-place reversal alone would mutate the caller’s array."
    ],
    "check": {
      "question": "For [1,2,3,4,5,6] rotated right by 8, after reversing the whole sequence which intervals must be reversed next?",
      "options": [
        {
          "id": "a",
          "label": "[0,1] and [2,5].",
          "feedback": "8%6=2. The first two reversed items form the moved suffix; reversing each of these two blocks gives [5,6,1,2,3,4]."
        },
        {
          "id": "b",
          "label": "[0,2] and [3,5].",
          "feedback": "That uses a block of size 3. The normalized right-rotation count is 2, so the first block ends at index 1."
        },
        {
          "id": "c",
          "label": "[0,5] only.",
          "feedback": "A second whole-array reversal simply restores [1,2,3,4,5,6], which loses the requested rotation."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog"
    ]
  },
  {
    "id": "technique-prefix-suffix",
    "title": "How can every position exclude itself without division?",
    "group": "Sequences & Hashing",
    "summary": "Combine a left-side aggregate with a right-side aggregate so each position receives everything except its own value.",
    "prerequisites": [
      "array-indexing",
      "loops-and-growth"
    ],
    "objectives": [
      "Define an exclusive prefix and suffix product.",
      "Handle zeros and one-element inputs without division."
    ],
    "recognition": "Use two directional scans when an output at i combines everything strictly before i and strictly after i. Multiplication, sums, and other associative operations can support this shape, but each uses its own identity and overflow constraints.",
    "why": "For position i, the required product splits into the product of positions below i and the product of positions above i. Store the first factor in the output on a left-to-right pass, then multiply the second factor on a right-to-left pass. Updating an accumulator after using it is what excludes the current value. The multiplicative identity is 1: before the first item and after the last item there are no factors. Unlike total-product division, this decomposition remains valid when any input is zero.",
    "invariant": "Before writing out[i] in the forward pass, prefix is the product of values[0..i-1]. Before multiplying out[i] in the backward pass, suffix is the product of values[i+1..n-1].",
    "steps": [
      {
        "title": "Store exclusive left products",
        "body": "Teaching example: [3,0,-2,4]. Start prefix=1. Store 1,3,0,0 at indices 0,1,2,3, updating prefix only after each store. out=[1,3,0,0]."
      },
      {
        "title": "Walk backward from the identity",
        "body": "Start suffix=1 at i=3: out[3]=0×1=0; suffix becomes 4. At i=2: out[2]=0×4=0; suffix becomes -8."
      },
      {
        "title": "Exclude the zero at its own position",
        "body": "At i=1: out[1]=3×(-8)=-24; suffix becomes 0 after multiplying the input zero. At i=0: out[0]=1×0=0. Result: [0,-24,0,0]."
      },
      {
        "title": "Check the boundary rule",
        "body": "For a one-element input [9], both exclusive products are empty, hence 1×1=1 and the output is [1]. With two zeros, every excluded-position product still includes at least one zero, so every result is zero."
      }
    ],
    "javascript": "function exclusiveProducts(values) {\n  const result = Array(values.length).fill(1);\n  let prefix = 1;\n  for (let i = 0; i < values.length; i++) {\n    result[i] = prefix;\n    prefix *= values[i];\n  }\n  let suffix = 1;\n  for (let i = values.length - 1; i >= 0; i--) {\n    result[i] *= suffix;\n    suffix *= values[i];\n  }\n  return result.map(value => value === 0 ? 0 : value);\n}",
    "python": "def exclusiveProducts(values):\n    result = [1] * len(values)\n    prefix = 1\n    for i, value in enumerate(values):\n        result[i] = prefix\n        prefix *= value\n    suffix = 1\n    for i in range(len(values) - 1, -1, -1):\n        result[i] *= suffix\n        suffix *= values[i]\n    return result",
    "example": {
      "functionName": "exclusiveProducts",
      "args": [
        [
          3,
          0,
          -2,
          4
        ]
      ],
      "expected": [
        0,
        -24,
        0,
        0
      ]
    },
    "complexity": {
      "time": "O(n): two scans.",
      "space": "O(n) output; O(1) auxiliary accumulators."
    },
    "pitfalls": [
      "Writing after updating prefix includes values[i] and breaks exclusion.",
      "Division by a zero product cannot recover the zero’s excluded product.",
      "JavaScript products must remain safe integers under the supplied constraints; Python arbitrary-size integers can make arithmetic cost grow outside those bounds.",
      "An empty input yields [], while a singleton yields [1]."
    ],
    "check": {
      "question": "What should exclusive products return for [0,7,0], without division?",
      "options": [
        {
          "id": "a",
          "label": "[0,0,0].",
          "feedback": "Each position’s two remaining values include a zero. Two directional aggregates preserve that fact without a zero-division case."
        },
        {
          "id": "b",
          "label": "[7,0,7].",
          "feedback": "Excluding either zero still leaves the other zero, so those products are 0 rather than 7."
        },
        {
          "id": "c",
          "label": "It cannot be computed without dividing.",
          "feedback": "Exclusive prefix and suffix products only multiply; zeros need no special algorithm."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog"
    ]
  },
  {
    "id": "technique-hash-membership",
    "title": "What must a lookup table remember?",
    "group": "Sequences & Hashing",
    "summary": "Trade stored membership for repeated scanning, keeping exactly the history required by the output contract.",
    "prerequisites": [
      "array-indexing",
      "complexity-tradeoffs"
    ],
    "objectives": [
      "Find a target pair while preserving earliest-index tie rules.",
      "Explain why longest consecutive chains start only at values with no predecessor."
    ],
    "recognition": "A complement query, repeated membership test, or \"have I already seen this?\" requirement suggests a map or set. A map keeps associated information, such as earliest index; a set keeps only membership.",
    "why": "For a target pair ending at j, only earlier positions are legal partners. Looking up target-values[j] before recording position j avoids pairing an element with itself. Scanning j in order guarantees the smallest ending index; retaining the first index for each value guarantees the smallest starting index for that ending. For consecutive chains, a set removes duplicate occurrences, and only a value whose predecessor is absent starts a scan. Every chain is then walked once, rather than starting a new scan from every member. Hash operations are expected constant time under ordinary hash-table assumptions; this is not an unconditional worst-case guarantee.",
    "invariant": "Before checking position j, the map contains the earliest index of every distinct value strictly before j. For chain scans, a start has no predecessor, so each distinct value belongs to exactly one scanned chain.",
    "steps": [
      {
        "title": "Record only legal earlier partners",
        "body": "Teaching example: values=[4,1,4,6,6], target=10. At j=0 need 6, absent; record 4→0. At j=1 need 9, absent; record 1→1."
      },
      {
        "title": "Preserve the first occurrence",
        "body": "At j=2 need 6, still absent. Value 4 is already stored at index 0; keep that index rather than replacing it with 2."
      },
      {
        "title": "Stop at the first valid end",
        "body": "At j=3, value 6 needs 4. Return [0,3]: 4+6=10. Ending index 3 is earliest, and index 0 is the earliest eligible 4. We do not continue to the second 6."
      },
      {
        "title": "Scan consecutive chains once",
        "body": "For [8,3,1,2,3,9], distinct membership is {1,2,3,8,9}. Starts 1 and 8 lack predecessors. Their chains have lengths 3 and 2; 2,3,9 cannot start new scans. Longest length is 3."
      }
    ],
    "javascript": "function earliestTargetPair(values, target) {\n  const earliest = new Map();\n  for (let j = 0; j < values.length; j++) {\n    const needed = target - values[j];\n    if (earliest.has(needed)) return [earliest.get(needed), j];\n    if (!earliest.has(values[j])) earliest.set(values[j], j);\n  }\n  return [];\n}\nfunction longestConsecutive(values) {\n  const members = new Set(values);\n  let best = 0;\n  for (const value of members) {\n    if (members.has(value - 1)) continue;\n    let end = value;\n    while (members.has(end)) end++;\n    best = Math.max(best, end - value);\n  }\n  return best;\n}",
    "python": "def earliestTargetPair(values, target):\n    earliest = {}\n    for j, value in enumerate(values):\n        needed = target - value\n        if needed in earliest:\n            return [earliest[needed], j]\n        if value not in earliest:\n            earliest[value] = j\n    return []\n\ndef longestConsecutive(values):\n    members = set(values)\n    best = 0\n    for value in members:\n        if value - 1 in members:\n            continue\n        end = value\n        while end in members:\n            end += 1\n        best = max(best, end - value)\n    return best",
    "example": {
      "functionName": "earliestTargetPair",
      "args": [
        [
          4,
          1,
          4,
          6,
          6
        ],
        10
      ],
      "expected": [
        0,
        3
      ]
    },
    "complexity": {
      "time": "O(n) expected for either scan under expected constant-time hash operations.",
      "space": "O(n) stored distinct values or indices."
    },
    "pitfalls": [
      "Checking after insertion can return the same index twice.",
      "Overwriting an earlier duplicate index violates the pair tie rule.",
      "Calling a nested while loop quadratic here misses that only disjoint chain starts execute it.",
      "A set cannot supply the earliest index needed by the pair exercise."
    ],
    "check": {
      "question": "For values=[3,3,7] and target=10, what map state before j=2 preserves the required tie rule?",
      "options": [
        {
          "id": "a",
          "label": "3 maps to index 0.",
          "feedback": "Both earlier 3s can pair with 7, but smallest i is 0. Keep the first recorded index."
        },
        {
          "id": "b",
          "label": "3 maps to index 1.",
          "feedback": "Overwriting with the later index returns [1,2], violating the earliest-start tie rule."
        },
        {
          "id": "c",
          "label": "7 maps to index 2 already.",
          "feedback": "The map must describe strictly earlier positions before the lookup; recording the current position early permits self-pairs in other inputs."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-hash"
    ]
  },
  {
    "id": "technique-frequency-signatures",
    "title": "Why is a frequency signature stronger than a letter set?",
    "group": "Sequences & Hashing",
    "summary": "Count occurrences to distinguish anagrams and first unique characters while preserving required input order.",
    "prerequisites": [
      "array-indexing",
      "technique-hash-membership"
    ],
    "objectives": [
      "Construct an unambiguous lowercase-letter frequency signature.",
      "Use a second ordered pass to locate the first ASCII character with count one."
    ],
    "recognition": "When ordering inside an item is irrelevant but repeated occurrences matter, use counts. When the answer asks for the first qualifying position, preserve a separate input-order scan instead of relying on table iteration order.",
    "why": "Anagrams have equal multiplicity for every letter: \"abb\" and \"aab\" contain the same letter set but different counts. A fixed 26-entry vector is a complete signature for lowercase ASCII words. Delimit counts when encoding the vector; concatenation can confuse adjacent counts such as [1,11] and [11,1]. Map each signature to its group’s first creation index so groups retain first-appearance order and words retain insertion order. For first-unique, one pass obtains final counts and a second pass finds the smallest input index with count one. Case and spaces count literally there; do not reuse anagram normalization.",
    "invariant": "After counting a processed prefix, each count equals that character’s occurrences in that prefix. During grouping, each group contains exactly previously seen words with its signature, in their original order.",
    "steps": [
      {
        "title": "Build complete signatures",
        "body": "Teaching example: [\"abb\",\"cab\",\"bba\",\"abc\",\"\",\"\"]. abb and bba each have a:1,b:2. cab and abc each have a:1,b:1,c:1. Empty words have 26 zero counts."
      },
      {
        "title": "Keep the first group position",
        "body": "The first abb creates group 0, cab creates group 1, bba joins group 0, and abc joins group 1. The first empty word creates group 2."
      },
      {
        "title": "Retain repeated words",
        "body": "The second empty word also joins group 2. Final output is [[\"abb\",\"bba\"],[\"cab\",\"abc\"],[\"\",\"\"]]. Deduplicating words would change the contract."
      },
      {
        "title": "Find the first unique position separately",
        "body": "For ASCII text \"treat\", counts are t:2,r:1,e:1,a:1. An ordered second pass skips t at index 0, then returns r’s index 1. Counting alone does not establish which unique position is first."
      }
    ],
    "javascript": "function groupByFrequency(words) {\n  const groups = [], positions = new Map();\n  for (const word of words) {\n    const counts = Array(26).fill(0);\n    for (const character of word) counts[character.charCodeAt(0) - 97]++;\n    const key = counts.join(\",\");\n    if (!positions.has(key)) {\n      positions.set(key, groups.length);\n      groups.push([]);\n    }\n    groups[positions.get(key)].push(word);\n  }\n  return groups;\n}\nfunction firstSingleASCII(text) {\n  const counts = new Map();\n  for (const c of text) counts.set(c, (counts.get(c) ?? 0) + 1);\n  for (let i = 0; i < text.length; i++) if (counts.get(text[i]) === 1) return i;\n  return -1;\n}",
    "python": "def groupByFrequency(words):\n    groups, positions = [], {}\n    for word in words:\n        counts = [0] * 26\n        for character in word:\n            counts[ord(character) - ord('a')] += 1\n        key = tuple(counts)\n        if key not in positions:\n            positions[key] = len(groups)\n            groups.append([])\n        groups[positions[key]].append(word)\n    return groups\n\ndef firstSingleASCII(text):\n    counts = {}\n    for c in text:\n        counts[c] = counts.get(c, 0) + 1\n    for i, c in enumerate(text):\n        if counts[c] == 1:\n            return i\n    return -1",
    "example": {
      "functionName": "groupByFrequency",
      "args": [
        [
          "abb",
          "cab",
          "bba",
          "abc",
          "",
          ""
        ]
      ],
      "expected": [
        [
          "abb",
          "bba"
        ],
        [
          "cab",
          "abc"
        ],
        [
          "",
          ""
        ]
      ]
    },
    "complexity": {
      "time": "Grouping O(C+26w) expected for C input characters and w words; first-unique O(n) over the fixed ASCII alphabet.",
      "space": "Grouping O(C+w) including output and signatures; first-unique O(1) counts for fixed ASCII."
    },
    "pitfalls": [
      "A letter set loses repetition counts.",
      "A 26-slot vector requires lowercase a–z; ASCII first-unique includes uppercase and spaces.",
      "Lexicographically sorting final groups violates first-appearance ordering.",
      "For arbitrary Unicode, define character units and normalization before using JavaScript positional indices."
    ],
    "check": {
      "question": "Which pair belongs to different anagram groups even though both have the same set of letters?",
      "options": [
        {
          "id": "a",
          "label": "\"abbc\" and \"abcc\".",
          "feedback": "Both use a, b, and c, but abbc has b:2,c:1 while abcc has b:1,c:2. The repeated letter differs, so their frequency signatures differ."
        },
        {
          "id": "b",
          "label": "\"care\" and \"race\".",
          "feedback": "Each uses a,c,e,r once. Their order differs, but their frequency signatures are equal."
        },
        {
          "id": "c",
          "label": "\"\" and \"\".",
          "feedback": "Both have the all-zero signature, and repeated empty words remain in the same group."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-hash"
    ]
  },
  {
    "id": "technique-distinct-window",
    "title": "When must a sliding window’s left edge move?",
    "group": "Sequences & Hashing",
    "summary": "Track last-seen positions to keep a contiguous window free of repeated ASCII characters without rescanning it.",
    "prerequisites": [
      "array-indexing",
      "technique-hash-membership"
    ],
    "objectives": [
      "Update a nondecreasing left boundary after repeated characters.",
      "Compute window length with inclusive endpoints and justify linear scanning."
    ],
    "recognition": "Choose a sliding window for a contiguous substring whose validity can be repaired by removing characters from its left side. The last-seen shortcut here specifically relies on the rule \"no repeated characters\".",
    "why": "Appending character c at right only introduces a duplicate if c appeared at or after the current left boundary. Moving left to one past that occurrence removes exactly the conflict while preserving the longest valid window ending at right. A recorded occurrence outside the current window must not move left backward, so take max(left,last[c]+1). Both boundaries only advance; each right endpoint is considered once. The maximum of these valid ending windows is the overall optimum, because any valid substring ending at right is no longer than the longest one retained there.",
    "invariant": "After processing right, text[left..right] contains no repeated characters and left never decreases. last[c] stores c’s most recent processed index; best stores the largest valid window length already encountered.",
    "steps": [
      {
        "title": "Grow a valid prefix",
        "body": "Teaching example: text=\"abcbde\". At right=0,1,2 the windows are a, ab, abc, with left=0 and best=3."
      },
      {
        "title": "Remove the repeated character",
        "body": "At right=3, b was last at 1 inside [0,2]. Set left=max(0,1+1)=2. Window \"cb\" spans [2,3], length 2; record b→3. best stays 3."
      },
      {
        "title": "Grow after the repair",
        "body": "At right=4 and 5, d and e have not appeared. Keep left=2. The windows become \"cbd\" and \"cbde\"; lengths 3 and 4. Final result is 4."
      },
      {
        "title": "Protect against stale positions",
        "body": "For \"abba\", after the second b, left=2. The final a was last at 0, outside the window. max(2,0+1)=2 keeps window \"ba\" valid; setting left=1 would wrongly include both bs."
      }
    ],
    "javascript": "function longestDistinctASCII(text) {\n  const last = new Map();\n  let left = 0, best = 0;\n  for (let right = 0; right < text.length; right++) {\n    const c = text[right];\n    if (last.has(c)) left = Math.max(left, last.get(c) + 1);\n    last.set(c, right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}",
    "python": "def longestDistinctASCII(text):\n    last = {}\n    left = best = 0\n    for right, c in enumerate(text):\n        if c in last:\n            left = max(left, last[c] + 1)\n        last[c] = right\n        best = max(best, right - left + 1)\n    return best",
    "example": {
      "functionName": "longestDistinctASCII",
      "args": [
        "abcbde"
      ],
      "expected": 4
    },
    "complexity": {
      "time": "O(n) over the fixed ASCII alphabet.",
      "space": "O(1) last-seen storage for fixed ASCII; O(min(n,alphabet size)) for a general defined alphabet."
    },
    "pitfalls": [
      "left=last[c]+1 can move backward when the old occurrence lies outside the window.",
      "The answer measures contiguous length; distinct characters across the entire string are not a substring.",
      "Use right-left+1 because both endpoints are included.",
      "ASCII constraints make Python character iteration and JavaScript UTF-16 indices agree here."
    ],
    "check": {
      "question": "In \"pwwp\", after processing the second w the left boundary is 2. At the final p, last[p]=0. What is the new left boundary?",
      "options": [
        {
          "id": "a",
          "label": "2; the valid window is \"wp\".",
          "feedback": "The previous p lies outside the active window. max(2,0+1)=2 prevents reintroducing the repeated w."
        },
        {
          "id": "b",
          "label": "1; the window becomes \"wwp\".",
          "feedback": "Moving left backward includes both ws, violating the invariant."
        },
        {
          "id": "c",
          "label": "3; discard the w too.",
          "feedback": "That would leave a valid but needlessly short window. No current duplicate requires removing the w."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog"
    ]
  },
  {
    "id": "technique-stack-nesting",
    "title": "Why must a closer match the most recent opener?",
    "group": "Stacks & Linked Structures",
    "summary": "Use last-in-first-out state to validate bracket types and nested ordering, including unfinished openings.",
    "prerequisites": [
      "array-indexing"
    ],
    "objectives": [
      "Represent unfinished nesting with a stack.",
      "Reject mismatched closers, empty-stack closers, and leftover openings."
    ],
    "recognition": "Use a stack when the newest unfinished task must finish before an older one: nested brackets, nested calls, or undo histories. Equal total counts alone cannot describe nesting order.",
    "why": "Every opening bracket starts a nested region inside the previously unfinished regions. Its matching closer must finish that innermost region first, so only the stack’s top can match. A closer arriving with an empty stack has no opener. A different opener type on top demonstrates crossing regions, and leftover openings at the end demonstrate unfinished regions. This is why counting three bracket types independently can accept invalid strings such as \"([)]\".",
    "invariant": "After each accepted prefix, the stack contains exactly its still-unmatched openings from outermost at the bottom to innermost at the top.",
    "steps": [
      {
        "title": "Push unfinished regions",
        "body": "Teaching example: \"[(){()}]\". Read [ then (: the stack contains [ followed by (. Read ): it matches the top (, so pop. Only the square opening [ remains unmatched."
      },
      {
        "title": "Nest again",
        "body": "Read { then (: stack contains [, {, (. Read ): pop (, leaving [, {."
      },
      {
        "title": "Finish in reverse opening order",
        "body": "Read }: top is {, so pop. Read ]: top is [, so pop. At the end the stack is empty, so the example is balanced."
      },
      {
        "title": "Contrast a crossing case",
        "body": "For \"([)]\", after ( and [ the top is [. The next ) expects (, so reject immediately. Both types have equal opening and closing counts, but that does not repair crossing order."
      }
    ],
    "javascript": "function acceptsNesting(text) {\n  const stack = [];\n  const opener = { \")\": \"(\", \"]\": \"[\", \"}\": \"{\" };\n  for (const c of text) {\n    if (\"([{\".includes(c)) stack.push(c);\n    else if (!stack.length || stack.pop() !== opener[c]) return false;\n  }\n  return stack.length === 0;\n}",
    "python": "def acceptsNesting(text):\n    stack = []\n    opener = {')': '(', ']': '[', '}': '{'}\n    for c in text:\n        if c in '([{':\n            stack.append(c)\n        elif not stack or stack.pop() != opener[c]:\n            return False\n    return not stack",
    "example": {
      "functionName": "acceptsNesting",
      "args": [
        "[(){()}]"
      ],
      "expected": true
    },
    "complexity": {
      "time": "O(n): each bracket is pushed or checked once.",
      "space": "O(n) worst-case unmatched openings."
    },
    "pitfalls": [
      "The exercises contain only six bracket characters; for arbitrary text, define whether other characters are rejected or ignored.",
      "Final empty-stack testing is necessary: \"((\" has no mismatched closer but remains invalid.",
      "Reading only counts accepts crossing types.",
      "Do not pop an empty stack and treat a missing opener as a match."
    ],
    "check": {
      "question": "After accepting the prefix \"{[\", which next character can close the current innermost region?",
      "options": [
        {
          "id": "a",
          "label": "]",
          "feedback": "The top is [. Only ] closes that innermost region; the outer { remains unfinished afterward."
        },
        {
          "id": "b",
          "label": "}",
          "feedback": "That would close the outer region while [ is still unfinished, crossing the nesting order."
        },
        {
          "id": "c",
          "label": ")",
          "feedback": "There is no unmatched ( on top. A closer must match both the position and the type of the latest opening."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-basics"
    ]
  },
  {
    "id": "technique-monotonic-stack",
    "title": "Which unresolved readings can this warmer day settle?",
    "group": "Stacks & Linked Structures",
    "summary": "Keep unresolved positions in decreasing-value order so one new reading can settle several next-greater queries.",
    "prerequisites": [
      "array-indexing",
      "technique-stack-nesting"
    ],
    "objectives": [
      "Maintain a stack of indices rather than values.",
      "Explain why a nested pop loop performs only linear total work."
    ],
    "recognition": "Use a monotonic stack when every position needs its first greater or smaller neighbor and a new item can resolve earlier candidates. The strictness of the comparison must match the question: warmer means strictly greater, so equal readings stay unresolved.",
    "why": "Unresolved indices in the stack have nonincreasing readings from bottom to top. A new reading greater than the top is the first greater reading for that index: no intervening reading settled it, or it would already have been removed. Pop that index, write the index distance, and repeat until the new reading cannot settle the top. Older unresolved readings deeper in the stack can be reached only after the later top entries have been settled; their values are at least as high as the values above them. Each index is pushed once and popped at most once, giving O(n) total work even though one arrival can pop many indices.",
    "invariant": "The stack holds increasing indices with nonincreasing reading values. None has seen a strictly greater value to its right among positions already processed; resolved answers record the first such position.",
    "steps": [
      {
        "title": "Store positions that still need answers",
        "body": "Teaching example: readings=[6,5,5,8,7]. At i=0 push 0; at i=1 push 1. At i=2, 5 is not greater than 5, so push 2. Stack indices [0,1,2] represent readings [6,5,5]."
      },
      {
        "title": "Settle the newest unresolved position",
        "body": "At i=3, reading 8>reading[2]=5. Pop j=2 and write answer[2]=3-2=1."
      },
      {
        "title": "Settle every newly eligible position",
        "body": "Still at i=3, pop j=1 with answer 2, then j=0 with answer 3. Push index 3. The same warmer arrival is first for all three earlier positions."
      },
      {
        "title": "Leave unresolved answers zero",
        "body": "At i=4, 7 is not greater than 8, so push 4. No later readings remain. Indices 3 and 4 keep 0. Verified output: [3,2,1,0,0]."
      }
    ],
    "javascript": "function nextGreaterDistances(readings) {\n  const answers = Array(readings.length).fill(0), unresolved = [];\n  for (let i = 0; i < readings.length; i++) {\n    while (unresolved.length && readings[i] > readings[unresolved[unresolved.length - 1]]) {\n      const j = unresolved.pop();\n      answers[j] = i - j;\n    }\n    unresolved.push(i);\n  }\n  return answers;\n}",
    "python": "def nextGreaterDistances(readings):\n    answers = [0] * len(readings)\n    unresolved = []\n    for i, reading in enumerate(readings):\n        while unresolved and reading > readings[unresolved[-1]]:\n            j = unresolved.pop()\n            answers[j] = i - j\n        unresolved.append(i)\n    return answers",
    "example": {
      "functionName": "nextGreaterDistances",
      "args": [
        [
          6,
          5,
          5,
          8,
          7
        ]
      ],
      "expected": [
        3,
        2,
        1,
        0,
        0
      ]
    },
    "complexity": {
      "time": "O(n) total pushes and pops.",
      "space": "O(n) stack plus O(n) output."
    },
    "pitfalls": [
      "Store indices: equal values at different positions need different distances.",
      "Using >= incorrectly treats equal readings as warmer.",
      "A single arrival may be O(n); linear total work does not imply every arrival is constant time.",
      "Unresolved positions need output 0, not their distance to the end."
    ],
    "check": {
      "question": "For [5,5,6], which answers follow the strictly-greater rule?",
      "options": [
        {
          "id": "a",
          "label": "[2,1,0].",
          "feedback": "The equal 5 does not settle the first 5. The later 6 settles indices 0 and 1 at distances 2 and 1."
        },
        {
          "id": "b",
          "label": "[1,1,0].",
          "feedback": "The first answer 1 treats equal 5 as greater, violating the strict comparison."
        },
        {
          "id": "c",
          "label": "[2,0,0].",
          "feedback": "The second 5 also has the later 6 as its first greater reading, at distance 1."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-basics"
    ]
  },
  {
    "id": "technique-two-stack-queue",
    "title": "When may a queue safely reverse its incoming stack?",
    "group": "Stacks & Linked Structures",
    "summary": "Reverse incoming arrivals only when the outgoing stack is empty, preserving FIFO with amortized constant work.",
    "prerequisites": [
      "technique-stack-nesting",
      "complexity-tradeoffs"
    ],
    "objectives": [
      "Simulate FIFO reads with two LIFO stacks.",
      "Distinguish amortized cost from one operation’s worst-case cost."
    ],
    "recognition": "Choose two stacks when only push/pop at one end are available but the API needs first-in-first-out order. New arrivals belong on incoming; the oldest ready item belongs on top of outgoing.",
    "why": "Popping all incoming items onto an empty outgoing stack reverses their order, putting the oldest arrival on top. While outgoing still has items, they are older than every incoming item, so transferring again would bury those older items below newer ones. Defer transfer until outgoing empties. Each item is pushed into incoming once, moved to outgoing once, and eventually popped once. That bounds the total stack work over q operations by O(q), although the operation that performs a large transfer can take linear time.",
    "invariant": "Outgoing items leave from top to bottom before any incoming items. Within incoming, arrival order runs bottom to top; within outgoing, future dequeue order runs top to bottom.",
    "steps": [
      {
        "title": "Accumulate arrivals",
        "body": "Teaching operations begin enqueue(2), enqueue(5), peek. Incoming becomes [2,5] bottom-to-top; outgoing is empty. Each enqueue returns null."
      },
      {
        "title": "Transfer only when needed",
        "body": "For peek, move 5 then 2 from incoming to outgoing. Outgoing=[5,2], so top 2 is oldest. Peek returns 2 without removal."
      },
      {
        "title": "Keep newer arrivals separate",
        "body": "Enqueue(9) leaves incoming=[9], outgoing=[5,2]. Dequeue returns 2, then dequeue returns 5. Transferring 9 earlier would wrongly let it leave first."
      },
      {
        "title": "Transfer after exhaustion",
        "body": "Now outgoing is empty. The final dequeue transfers 9 and returns it. Results for enqueue,enqueue,peek,enqueue,dequeue,dequeue,dequeue are [null,null,2,null,2,5,9]."
      }
    ],
    "javascript": "function fifoFromStacks(operations) {\n  const incoming = [], outgoing = [], results = [];\n  for (const [operation, value] of operations) {\n    if (operation === \"enqueue\") {\n      incoming.push(value); results.push(null); continue;\n    }\n    if (!outgoing.length) {\n      while (incoming.length) outgoing.push(incoming.pop());\n    }\n    if (!outgoing.length) results.push(null);\n    else if (operation === \"peek\") results.push(outgoing[outgoing.length - 1]);\n    else results.push(outgoing.pop());\n  }\n  return results;\n}",
    "python": "def fifoFromStacks(operations):\n    incoming, outgoing, results = [], [], []\n    for operation_data in operations:\n        operation = operation_data[0]\n        if operation == 'enqueue':\n            incoming.append(operation_data[1])\n            results.append(None)\n            continue\n        if not outgoing:\n            while incoming:\n                outgoing.append(incoming.pop())\n        if not outgoing:\n            results.append(None)\n        elif operation == 'peek':\n            results.append(outgoing[-1])\n        else:\n            results.append(outgoing.pop())\n    return results",
    "example": {
      "functionName": "fifoFromStacks",
      "args": [
        [
          [
            "enqueue",
            2
          ],
          [
            "enqueue",
            5
          ],
          [
            "peek"
          ],
          [
            "enqueue",
            9
          ],
          [
            "dequeue"
          ],
          [
            "dequeue"
          ],
          [
            "dequeue"
          ]
        ]
      ],
      "expected": [
        null,
        null,
        2,
        null,
        2,
        5,
        9
      ]
    },
    "complexity": {
      "time": "O(q) total; O(1) amortized per operation, O(q) worst-case for a transfer operation.",
      "space": "O(q) worst-case stored items and results."
    },
    "pitfalls": [
      "Transfer only when outgoing is empty.",
      "Peek may transfer internally, but must not remove the oldest item.",
      "Empty peek and dequeue return null; enqueue always returns null.",
      "Amortized constant time is a guarantee about a whole sequence, not each individual dequeue."
    ],
    "check": {
      "question": "Incoming contains [8,10] bottom-to-top and outgoing contains [6,4] bottom-to-top. What should the next dequeue do?",
      "options": [
        {
          "id": "a",
          "label": "Pop outgoing and return 4.",
          "feedback": "Outgoing still holds older arrivals. Its top 4 must leave before 6,8,10."
        },
        {
          "id": "b",
          "label": "Transfer incoming first and return 8.",
          "feedback": "Transferring while outgoing is nonempty places newer arrivals ahead of 4 and 6, breaking FIFO."
        },
        {
          "id": "c",
          "label": "Pop incoming and return 10.",
          "feedback": "That is LIFO order for the newest arrivals, not queue order."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-basics"
    ]
  },
  {
    "id": "technique-augmented-stack",
    "title": "How can a popped minimum restore the previous minimum?",
    "group": "Stacks & Linked Structures",
    "summary": "Store each value alongside the minimum of its entire stack prefix, making all reads and pops constant time.",
    "prerequisites": [
      "technique-stack-nesting"
    ],
    "objectives": [
      "Maintain one minimum summary per stack entry.",
      "Handle repeated minima without losing the remaining minimum."
    ],
    "recognition": "Use augmentation when a local update can maintain a summary that would otherwise require a scan. A stack’s push and pop operate on one end, so each prefix summary can be stored with its endpoint.",
    "why": "A single global minimum is easy to update when pushing but insufficient when popping that minimum: the earlier minimum must be recovered. Instead each entry stores [value,minimum-so-far]. A new entry’s minimum is min(value,old-top-minimum). Popping reveals the previous prefix and its already-correct summary. Duplicate minima are naturally preserved because each stack depth has its own summary. This achieves constant-time min without rescanning or searching a separate structure.",
    "invariant": "Entry i’s second field equals the minimum of values from entry 0 through i. Therefore the top summary is exactly the current stack minimum.",
    "steps": [
      {
        "title": "Attach prefix summaries",
        "body": "Teaching operations: push(7),push(3),push(3). Entries are [7,7],[3,3],[3,3]. Every push returns null."
      },
      {
        "title": "Read without removing",
        "body": "min returns 3 from the top summary. Pop returns the top value 3 and leaves [7,7],[3,3]."
      },
      {
        "title": "Preserve repeated minima",
        "body": "The next min still returns 3 because another 3 remains. Pop removes that second 3 and exposes [7,7]."
      },
      {
        "title": "Recover the older summary",
        "body": "The last min returns 7. Results for all eight operations are [null,null,null,3,3,3,3,7]; an empty min/top/pop would return null."
      }
    ],
    "javascript": "function stackWithMinimum(operations) {\n  const entries = [], results = [];\n  for (const [operation, value] of operations) {\n    if (operation === \"push\") {\n      const minimum = entries.length ? Math.min(value, entries[entries.length - 1][1]) : value;\n      entries.push([value, minimum]); results.push(null);\n    } else if (!entries.length) results.push(null);\n    else if (operation === \"pop\") results.push(entries.pop()[0]);\n    else results.push(entries[entries.length - 1][operation === \"min\" ? 1 : 0]);\n  }\n  return results;\n}",
    "python": "def stackWithMinimum(operations):\n    entries, results = [], []\n    for operation_data in operations:\n        operation = operation_data[0]\n        if operation == 'push':\n            value = operation_data[1]\n            minimum = min(value, entries[-1][1]) if entries else value\n            entries.append([value, minimum]); results.append(None)\n        elif not entries:\n            results.append(None)\n        elif operation == 'pop':\n            results.append(entries.pop()[0])\n        else:\n            results.append(entries[-1][1 if operation == 'min' else 0])\n    return results",
    "example": {
      "functionName": "stackWithMinimum",
      "args": [
        [
          [
            "push",
            7
          ],
          [
            "push",
            3
          ],
          [
            "push",
            3
          ],
          [
            "min"
          ],
          [
            "pop"
          ],
          [
            "min"
          ],
          [
            "pop"
          ],
          [
            "min"
          ]
        ]
      ],
      "expected": [
        null,
        null,
        null,
        3,
        3,
        3,
        3,
        7
      ]
    },
    "complexity": {
      "time": "O(q) total; O(1) abstract stack work per operation; dynamic-array pushes are amortized O(1) when resizing is included.",
      "space": "O(q) entries and returned results."
    },
    "pitfalls": [
      "An entry’s summary is the minimum of the full prefix, not just the neighboring two values.",
      "A global minimum variable cannot restore an older minimum after a pop without additional state.",
      "Repeated minima need separate depth records or explicit counts.",
      "min and top are reads; neither removes an entry."
    ],
    "check": {
      "question": "Entries are [9,9],[4,4],[6,4] bottom-to-top. After one pop, what should min return?",
      "options": [
        {
          "id": "a",
          "label": "4.",
          "feedback": "Pop removes value 6; the exposed entry [4,4] still summarizes the minimum of the remaining stack."
        },
        {
          "id": "b",
          "label": "6.",
          "feedback": "6 was removed, and even before removal it was not the minimum."
        },
        {
          "id": "c",
          "label": "9.",
          "feedback": "Value 4 remains in the stack, so restoring 9 would ignore an existing smaller value."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-basics"
    ]
  },
  {
    "id": "technique-linked-rewiring",
    "title": "Which link must be saved before reversing an edge?",
    "group": "Stacks & Linked Structures",
    "summary": "Save the old successor before overwriting a reachable link, separating node identity from payload and storage order.",
    "prerequisites": [
      "array-indexing"
    ],
    "objectives": [
      "Reverse a reachable linked chain with three cursors.",
      "Preserve unreachable links and the original representation."
    ],
    "recognition": "Use pointer rewiring when the requested order is the order of links, not the order of an array storing node values. Here node indices identify nodes; next[index] identifies a successor, and null ends a chain.",
    "why": "Changing current.next to previous would destroy the only known path to the unprocessed suffix unless the old successor is saved first. Keep previous at the head of the reversed prefix and current at the head of the remaining suffix; save after=next[current], flip the current edge, then advance both cursors. The supplied representation requires a new values/next result, so copy both arrays before editing. Follow only the reachable chain: unreachable nodes and their next pointers are not part of the reversal. An acyclic reachable chain is required for this loop to terminate.",
    "invariant": "At each iteration, previous heads the reversed already-processed prefix and current heads the untouched remaining suffix. The saved after pointer connects to that suffix before any edge is overwritten.",
    "steps": [
      {
        "title": "Follow links rather than indices",
        "body": "Teaching input: values=[10,20,30,99], next=[2,null,1,3], head=0. Reachable order is 0→2→1→null. Node 3 is unreachable and self-linked; it must remain untouched."
      },
      {
        "title": "Reverse the first reachable edge",
        "body": "Save after=next[0]=2; set next[0]=null. Move previous=0,current=2. Reversed prefix is 0→null; suffix is 2→1→null."
      },
      {
        "title": "Keep the suffix before each write",
        "body": "At node 2 save after=1, set next[2]=0, then advance. At node 1 save null, set next[1]=2, then current becomes null."
      },
      {
        "title": "Return the new head and preserve the rest",
        "body": "Result: values unchanged, next=[null,2,0,3], head=1. Reachable order is 1→2→0→null. Unreachable next[3]=3 and the caller’s original arrays stay unchanged."
      }
    ],
    "javascript": "function reverseReachable(list) {\n  const values = list.values.slice(), next = list.next.slice();\n  let previous = null, current = list.head;\n  while (current !== null) {\n    const after = next[current];\n    next[current] = previous;\n    previous = current;\n    current = after;\n  }\n  return { values, next, head: previous };\n}",
    "python": "def reverseReachable(chain):\n    values, links = chain['values'][:], chain['next'][:]\n    previous, current = None, chain['head']\n    while current is not None:\n        after = links[current]\n        links[current] = previous\n        previous, current = current, after\n    return {'values': values, 'next': links, 'head': previous}",
    "example": {
      "functionName": "reverseReachable",
      "args": [
        {
          "values": [
            10,
            20,
            30,
            99
          ],
          "next": [
            2,
            null,
            1,
            3
          ],
          "head": 0
        }
      ],
      "expected": {
        "values": [
          10,
          20,
          30,
          99
        ],
        "next": [
          null,
          2,
          0,
          3
        ],
        "head": 1
      }
    },
    "complexity": {
      "time": "O(n) array copying plus O(k) rewiring for k reachable nodes.",
      "space": "O(n) result copies; O(1) auxiliary cursors."
    },
    "pitfalls": [
      "Reversing values or reversing the whole next array does not reverse the chain.",
      "Save next[current] before replacing it.",
      "Use an explicit null check: index 0 is a valid node, even though it is falsy in JavaScript.",
      "Do not apply this acyclic-chain algorithm to a reachable cycle without a separate termination rule."
    ],
    "check": {
      "question": "Current node 2 points to node 5, and previous is node 1. Which operation must happen before assigning next[2]=1?",
      "options": [
        {
          "id": "a",
          "label": "Save the old successor 5.",
          "feedback": "After the overwrite, next[2] no longer tells you where the unprocessed suffix begins. Save 5 so the cursor can continue there."
        },
        {
          "id": "b",
          "label": "Swap values[2] and values[1].",
          "feedback": "Values are payloads, not links. Swapping them does not preserve or reverse the linked structure."
        },
        {
          "id": "c",
          "label": "Set current=next[2] after the overwrite.",
          "feedback": "After overwriting, next[2] is 1, so this walks backward into the processed prefix rather than onward to node 5."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-basics"
    ]
  },
  {
    "id": "technique-fast-slow",
    "title": "Why does a two-speed walk find the second middle?",
    "group": "Stacks & Linked Structures",
    "summary": "Advance one cursor by one link and another by two, using the stop condition to define the even-length middle convention.",
    "prerequisites": [
      "technique-linked-rewiring"
    ],
    "objectives": [
      "Find the middle by following links rather than using array length.",
      "Explain the second-middle result for an even reachable chain."
    ],
    "recognition": "Use coordinated cursor speeds when a linked chain must be inspected with constant extra state. The number of reachable nodes and their link order may differ from the storage array’s length and index order.",
    "why": "After t complete iterations, slow has moved t links and fast has moved 2t links. Continue only if fast and its successor both exist. For an even chain of length 2m, m iterations make fast null and place slow at zero-based position m, the second middle. For an odd chain of length 2m+1, m iterations leave fast at the final node and slow at position m, the unique middle. A null head needs no special movement. This assumes the reachable chain is acyclic; a cycle never supplies an end.",
    "invariant": "After each iteration, fast has traversed twice as many links as slow. The next two-link fast move occurs only when both intermediate nodes are valid.",
    "steps": [
      {
        "title": "Ignore storage order",
        "body": "Teaching input: values=[8,9,10,11], next=[3,2,null,1], head=0. Reachable order is 0→3→1→2→null, four nodes. Start slow=fast=0."
      },
      {
        "title": "Advance at different speeds",
        "body": "Iteration 1: slow follows 0→3, fast follows 0→3→1. Thus slow=3,fast=1."
      },
      {
        "title": "Stop at the chain end",
        "body": "Iteration 2: slow follows 3→1, fast follows 1→2→null. Now slow=1,fast=null; the loop stops."
      },
      {
        "title": "Interpret the chosen middle",
        "body": "Reachable positions are [0,3,1,2]. The two middle positions are nodes 3 and 1; return node index 1, the second middle. Returning its value 9 would violate the node-index output contract."
      }
    ],
    "javascript": "function secondMiddle(chain) {\n  let slow = chain.head, fast = chain.head;\n  while (fast !== null && chain.next[fast] !== null) {\n    slow = chain.next[slow];\n    fast = chain.next[chain.next[fast]];\n  }\n  return slow;\n}",
    "python": "def secondMiddle(chain):\n    slow = fast = chain['head']\n    links = chain['next']\n    while fast is not None and links[fast] is not None:\n        slow = links[slow]\n        fast = links[links[fast]]\n    return slow",
    "example": {
      "functionName": "secondMiddle",
      "args": [
        {
          "values": [
            8,
            9,
            10,
            11
          ],
          "next": [
            3,
            2,
            null,
            1
          ],
          "head": 0
        }
      ],
      "expected": 1
    },
    "complexity": {
      "time": "O(k) for k reachable nodes.",
      "space": "O(1) cursor state."
    },
    "pitfalls": [
      "Array midpoint is unrelated when node indices are not in chain order or unreachable nodes exist.",
      "The requested answer is an index, not values[index].",
      "Check fast before dereferencing next[fast].",
      "Changing the fast initialization or guard can select the first middle; specify the desired convention first."
    ],
    "check": {
      "question": "For the acyclic chain 4→0→7→2→null, which node index does the second-middle rule return?",
      "options": [
        {
          "id": "a",
          "label": "7.",
          "feedback": "After two iterations, fast reaches null and slow reaches the third reachable node, index 7."
        },
        {
          "id": "b",
          "label": "0.",
          "feedback": "0 is the first middle. The stated guard and equal starting cursors choose the second middle of four nodes."
        },
        {
          "id": "c",
          "label": "2.",
          "feedback": "2 is the final node, reached by a one-speed walk to the end rather than the coordinated middle walk."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog"
    ]
  },
  {
    "id": "technique-floyd-entry",
    "title": "Why is the collision not necessarily the cycle entrance?",
    "group": "Stacks & Linked Structures",
    "summary": "First detect a repeated node by two speeds, then reset one cursor to the head to locate the entrance with constant space.",
    "prerequisites": [
      "technique-fast-slow"
    ],
    "objectives": [
      "Distinguish node identity from repeated payload values.",
      "Derive the reset-and-walk phase of Floyd’s cycle algorithm."
    ],
    "recognition": "Choose Floyd’s algorithm when links may cycle, the required answer is the first cycle node, and a visited set is disallowed. Equality compares node indices here, not values; equal values in different nodes do not imply a cycle.",
    "why": "Inside a cycle of length λ, fast gains one link per iteration relative to slow, so they eventually collide. If slow has traveled d links at collision, fast has traveled 2d; their distance difference d is a multiple of λ. Let μ be the head-to-entrance length. The collision position is (d-μ) modulo λ after the entrance. Moving from that collision another μ links therefore returns to the entrance, because d is a multiple of λ. A cursor reset to the head also reaches the entrance after μ links. Advance both one link at a time: their first common node is the entrance. If fast reaches null first, the chain has no reachable cycle.",
    "invariant": "Detection uses node identity with two speeds. After resetting one cursor to the head, both move one link per step; they converge at the cycle entrance because the collision distance traveled by slow is a multiple of the cycle length.",
    "steps": [
      {
        "title": "Detect with two speeds",
        "body": "Teaching chain: 0→1→2→3→4→2. The prefix length μ=2 and cycle length λ=3. Start slow=fast=0. Iteration 1 gives slow=1,fast=2; iteration 2 gives slow=2,fast=4."
      },
      {
        "title": "Observe the collision",
        "body": "Iteration 3 gives slow=3,fast=3. This collision is at node 3, while the entrance is node 2. Slow traveled d=3, a multiple of λ=3."
      },
      {
        "title": "Reset and use equal speeds",
        "body": "Reset entry=0; keep slow=3. One equal-speed step gives entry=1,slow=4. A second gives entry=2,slow=2."
      },
      {
        "title": "Return identity, not a payload",
        "body": "Return node index 2. Values can all be 5 without changing this result; a separate acyclic 0→1→null with two values of 5 still returns null."
      }
    ],
    "javascript": "function cycleEntrance(chain) {\n  const links = chain.next;\n  let slow = chain.head, fast = chain.head;\n  while (fast !== null && links[fast] !== null) {\n    slow = links[slow];\n    fast = links[links[fast]];\n    if (slow === fast) {\n      let entry = chain.head;\n      while (entry !== slow) {\n        entry = links[entry];\n        slow = links[slow];\n      }\n      return entry;\n    }\n  }\n  return null;\n}",
    "python": "def cycleEntrance(chain):\n    links = chain['next']\n    slow = fast = chain['head']\n    while fast is not None and links[fast] is not None:\n        slow = links[slow]\n        fast = links[links[fast]]\n        if slow == fast:\n            entry = chain['head']\n            while entry != slow:\n                entry = links[entry]\n                slow = links[slow]\n            return entry\n    return None",
    "example": {
      "functionName": "cycleEntrance",
      "args": [
        {
          "values": [
            5,
            5,
            5,
            5,
            5
          ],
          "next": [
            1,
            2,
            3,
            4,
            2
          ],
          "head": 0
        }
      ],
      "expected": 2
    },
    "complexity": {
      "time": "O(μ+λ) for the reachable prefix and cycle; O(k) for an acyclic chain.",
      "space": "O(1) auxiliary cursors."
    },
    "pitfalls": [
      "The first collision is generally not the entrance.",
      "Compare node indices rather than payload values.",
      "A self-loop is a cycle of length one and is handled by the same reset phase.",
      "Only cycles reachable from head matter; unreachable cycles do not affect the result."
    ],
    "check": {
      "question": "In 0→1→2→3→1, detection collides at node 3. After resetting one cursor to 0, where do one-link-at-a-time cursors first meet?",
      "options": [
        {
          "id": "a",
          "label": "Node 1.",
          "feedback": "One step gives the reset cursor 1 and the collision cursor 1. This is the first reachable cycle node."
        },
        {
          "id": "b",
          "label": "Node 3.",
          "feedback": "That is the detection collision. Resetting changes the task from detecting a cycle to locating its entrance."
        },
        {
          "id": "c",
          "label": "Node 0.",
          "feedback": "Node 0 lies before the cycle and cannot be revisited from the collision inside it."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog"
    ]
  },
  {
    "id": "technique-tree-recursion",
    "title": "What answer must each subtree return?",
    "group": "Trees & Heaps",
    "summary": "Define a null base case and combine child results to measure tree height or construct a mirrored copy.",
    "prerequisites": [
      "loops-and-growth"
    ],
    "objectives": [
      "Distinguish node-count height from edge-count height.",
      "Build a recursive result without mutating the input tree."
    ],
    "recognition": "Use tree recursion when each child has the same shape as the whole input and a node’s result can be built from its children’s results. Here a tree is null or an object with value,left,right; it is not a BST unless an ordering condition is separately stated.",
    "why": "A recursion contract tells each call exactly what to return. For height measured in nodes, null returns 0; a non-null node adds 1 to the maximum child height because a longest path chooses one child, not both. For a mirrored copy, null returns null; a node returns a new object whose left is the mirror of the old right and whose right is the mirror of the old left. Calls need smaller subtrees and a terminating base case. Child-first combination corresponds to postorder reasoning: their answers must exist before the parent’s answer is complete.",
    "invariant": "Every completed height call returns the correct node-count height of its subtree. Every completed mirror call returns a new subtree with all child directions exchanged recursively and all values preserved.",
    "steps": [
      {
        "title": "Set the base cases",
        "body": "Teaching tree: root 6, left leaf 2, right node 9 with left leaf 7 and null right. Null contributes height 0; each leaf contributes 1."
      },
      {
        "title": "Combine the deeper child",
        "body": "Node 9 has child heights 1 and 0, so height(9)=1+max(1,0)=2. Root 6 has child heights 1 and 2, so height(6)=3."
      },
      {
        "title": "Construct the mirror from child answers",
        "body": "mirror(9) has left=null and right=leaf 7. Root’s mirrored left is that new 9 subtree; root’s mirrored right is a new leaf 2."
      },
      {
        "title": "Verify the full result",
        "body": "The original longest path is 6→9→7, three nodes. The mirrored path is 6→9→7 through opposite child directions, still three nodes. Height does not count both branches or depend on left/right orientation."
      }
    ],
    "javascript": "function nodeHeight(root) {\n  if (root === null) return 0;\n  return 1 + Math.max(nodeHeight(root.left), nodeHeight(root.right));\n}\nfunction mirroredCopy(root) {\n  if (root === null) return null;\n  return { value: root.value, left: mirroredCopy(root.right), right: mirroredCopy(root.left) };\n}",
    "python": "def nodeHeight(root):\n    if root is None:\n        return 0\n    return 1 + max(nodeHeight(root['left']), nodeHeight(root['right']))\n\ndef mirroredCopy(root):\n    if root is None:\n        return None\n    return {'value': root['value'], 'left': mirroredCopy(root['right']), 'right': mirroredCopy(root['left'])}",
    "example": {
      "functionName": "nodeHeight",
      "args": [
        {
          "value": 6,
          "left": {
            "value": 2,
            "left": null,
            "right": null
          },
          "right": {
            "value": 9,
            "left": {
              "value": 7,
              "left": null,
              "right": null
            },
            "right": null
          }
        }
      ],
      "expected": 3
    },
    "complexity": {
      "time": "O(n): visit every node once.",
      "space": "O(h) call stack; mirror additionally allocates O(n) result nodes."
    },
    "pitfalls": [
      "Summing child heights counts two branches and does not measure one root-to-leaf path.",
      "The exercise uses node-count height: null=0, leaf=1. Edge-count conventions differ.",
      "Recursion needs O(h) stack, and deeply skewed unconstrained trees can exceed language recursion limits.",
      "Swapping only the root’s children is not a complete mirror; recurse through every subtree."
    ],
    "check": {
      "question": "A root has a leaf on one side and a subtree of node-count height 4 on the other. What is the root’s height?",
      "options": [
        {
          "id": "a",
          "label": "5.",
          "feedback": "The longest path goes through the height-4 child and includes the root: 1+max(1,4)=5."
        },
        {
          "id": "b",
          "label": "6.",
          "feedback": "1+1+4 adds both branches. A single root-to-leaf path uses only one child at each node."
        },
        {
          "id": "c",
          "label": "4.",
          "feedback": "That omits the root itself under the required node-count convention."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-basics"
    ]
  },
  {
    "id": "technique-tree-visit-order",
    "title": "Where should the root be recorded in a traversal?",
    "group": "Trees & Heaps",
    "summary": "Keep left-before-right recursion fixed and place the visit before, between, or after child calls to obtain three orders.",
    "prerequisites": [
      "technique-tree-recursion",
      "technique-stack-nesting"
    ],
    "objectives": [
      "Trace preorder, inorder, and postorder through the same tree.",
      "Explain why inorder is sorted only when the tree satisfies the BST ordering contract."
    ],
    "recognition": "Choose an order by when the root’s contribution is needed: before its descendants, between child regions, or after child results. The exercise asks for all three value arrays, always visiting left before right.",
    "why": "A recursive visit has three meaningful event locations: entering a node, returning from its left child, and returning from its right child. Record its value at the first for preorder, at the second for inorder, and at the third for postorder. Each child follows the same contract, so the whole traversal inherits the required order. Postorder naturally supports computations that need completed child answers. Inorder produces sorted values for a strict BST because every left-subtree value is smaller and every right-subtree value is greater; an arbitrary binary tree has no such guarantee.",
    "invariant": "Each subtree contributes its full requested traversal in the correct child order; each non-null node is recorded once into each result array at its specified event.",
    "steps": [
      {
        "title": "Start at the root",
        "body": "Teaching tree: root 5, left node 8 with left leaf 1, and right leaf 3. This is a binary tree, not a BST. Enter 5: preorder=[5]. Recurse left before right."
      },
      {
        "title": "Trace the left subtree",
        "body": "Enter 8, then leaf 1. Preorder accumulates [5,8,1]. Leaf 1 contributes to inorder and postorder immediately; returning to 8 places 8 after 1 in inorder and postorder."
      },
      {
        "title": "Record the root between children",
        "body": "After the left subtree finishes, inorder is [1,8]. Append 5, then visit right leaf 3. Inorder becomes [1,8,5,3], which is intentionally not sorted."
      },
      {
        "title": "Finish after both children",
        "body": "Preorder finishes [5,8,1,3]. Postorder records left subtree [1,8], then right 3, then root 5: [1,8,3,5]. A null tree contributes three empty arrays."
      }
    ],
    "javascript": "function allVisitOrders(root) {\n  const preorder = [], inorder = [], postorder = [];\n  function visit(node) {\n    if (node === null) return;\n    preorder.push(node.value);\n    visit(node.left);\n    inorder.push(node.value);\n    visit(node.right);\n    postorder.push(node.value);\n  }\n  visit(root);\n  return { preorder, inorder, postorder };\n}",
    "python": "def allVisitOrders(root):\n    preorder, inorder, postorder = [], [], []\n    def visit(node):\n        if node is None:\n            return\n        preorder.append(node['value'])\n        visit(node['left'])\n        inorder.append(node['value'])\n        visit(node['right'])\n        postorder.append(node['value'])\n    visit(root)\n    return {'preorder': preorder, 'inorder': inorder, 'postorder': postorder}",
    "example": {
      "functionName": "allVisitOrders",
      "args": [
        {
          "value": 5,
          "left": {
            "value": 8,
            "left": {
              "value": 1,
              "left": null,
              "right": null
            },
            "right": null
          },
          "right": {
            "value": 3,
            "left": null,
            "right": null
          }
        }
      ],
      "expected": {
        "preorder": [
          5,
          8,
          1,
          3
        ],
        "inorder": [
          1,
          8,
          5,
          3
        ],
        "postorder": [
          1,
          8,
          3,
          5
        ]
      }
    },
    "complexity": {
      "time": "O(n), with three constant-time recordings per node.",
      "space": "O(n) result arrays; O(h) recursive stack."
    },
    "pitfalls": [
      "Inorder is a visit order, not a sorting function for an arbitrary tree.",
      "Repeated values identify separate visits; do not deduplicate output.",
      "An iterative DFS must push right before left if its stack must visit left first.",
      "Preorder and postorder cannot be interchanged when a computation requires child results first."
    ],
    "check": {
      "question": "For root 4 with left leaf 9 and right leaf 2, which list is postorder with left visited before right?",
      "options": [
        {
          "id": "a",
          "label": "[9,2,4].",
          "feedback": "Finish the left leaf, then right leaf, then root. The root is recorded after both child calls."
        },
        {
          "id": "b",
          "label": "[4,9,2].",
          "feedback": "That records the root first and is preorder."
        },
        {
          "id": "c",
          "label": "[9,4,2].",
          "feedback": "That places the root between its children and is inorder; the tree need not be a BST."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-basics"
    ]
  },
  {
    "id": "technique-bst-search-insert",
    "title": "Which branch can a BST comparison rule out?",
    "group": "Trees & Heaps",
    "summary": "Follow a single ordered search path, copy only the insertion path, and preserve duplicate and closest-value tie conventions.",
    "prerequisites": [
      "technique-tree-recursion",
      "complexity-tradeoffs"
    ],
    "objectives": [
      "Use the whole-subtree BST contract to justify branch elimination.",
      "Insert without restructuring existing nodes and ignore duplicate values.",
      "Track the closest candidate with the smaller-value tie rule."
    ],
    "recognition": "Use comparison-guided descent only when the input is a strict BST: every left-subtree value is smaller than the current root and every right-subtree value is greater. An arbitrary binary tree cannot support this branch elimination.",
    "why": "If target is smaller than the current value, the entire right subtree is too large to contain it; choose left. Insert uses the same descent until a null child can become a new leaf, returning the original node for an equal value. For a new tree representation, construct replacement nodes along that path and reuse untouched subtrees. Closest-value search also follows one path: after considering the current value, every value on the discarded side is at least as far from target as that current boundary value. Compare absolute distance first and smaller value on an equal distance. Tree height controls descent cost; an unbalanced tree may be a length-n chain, and ordered repeated insertion can take O(n²) overall.",
    "invariant": "The current subtree is the only one that can contain target or improve on the considered boundary along the chosen side. During immutable insertion, only the search path changes; all other subtree positions and values are preserved.",
    "steps": [
      {
        "title": "Choose the legal branch",
        "body": "Teaching tree: root 6, left leaf 2, right leaf 10. Insert 4. Since 4<6 choose left, then since 4>2 choose right."
      },
      {
        "title": "Create one leaf at the missing child",
        "body": "Node 2’s right child is null, so create leaf 4. Rebuild the path as new nodes 2 and 6, retaining the original leaf 10. New structure is root 6, left 2 with right 4, right 10."
      },
      {
        "title": "Trace exact and absent lookups",
        "body": "Searching 4 in the new tree visits [6,2,4]. Searching 5 visits the same values, then stops at 4’s missing right child. The visited path does not include a null placeholder."
      },
      {
        "title": "Apply closest-value ties explicitly",
        "body": "For target 8, consider 6 (distance 2), then 10 (distance 2). Return 6 because the tie prefers the smaller value. Inserting 6 again leaves the structure unchanged rather than adding a duplicate node."
      }
    ],
    "javascript": "function orderedInsert(root, value) {\n  if (root === null) return { value, left: null, right: null };\n  if (value === root.value) return root;\n  return {\n    value: root.value,\n    left: value < root.value ? orderedInsert(root.left, value) : root.left,\n    right: value > root.value ? orderedInsert(root.right, value) : root.right\n  };\n}\nfunction closestOrderedValue(root, target) {\n  let node = root, best = null;\n  while (node !== null) {\n    const value = node.value;\n    if (best === null || Math.abs(value - target) < Math.abs(best - target) ||\n        (Math.abs(value - target) === Math.abs(best - target) && value < best)) best = value;\n    if (value === target) break;\n    node = target < value ? node.left : node.right;\n  }\n  return best;\n}\nfunction buildLookupPath(values, target) {\n  let root = null;\n  for (const value of values) root = orderedInsert(root, value);\n  const path = [];\n  let node = root;\n  while (node !== null) {\n    path.push(node.value);\n    if (target === node.value) break;\n    node = target < node.value ? node.left : node.right;\n  }\n  return path;\n}",
    "python": "def orderedInsert(root, value):\n    if root is None:\n        return {'value': value, 'left': None, 'right': None}\n    if value == root['value']:\n        return root\n    return {\n        'value': root['value'],\n        'left': orderedInsert(root['left'], value) if value < root['value'] else root['left'],\n        'right': orderedInsert(root['right'], value) if value > root['value'] else root['right']\n    }\n\ndef closestOrderedValue(root, target):\n    node, best = root, None\n    while node is not None:\n        value = node['value']\n        if best is None or abs(value - target) < abs(best - target) or (abs(value - target) == abs(best - target) and value < best):\n            best = value\n        if value == target:\n            break\n        node = node['left'] if target < value else node['right']\n    return best\n\ndef buildLookupPath(values, target):\n    root = None\n    for value in values:\n        root = orderedInsert(root, value)\n    path, node = [], root\n    while node is not None:\n        path.append(node['value'])\n        if target == node['value']:\n            break\n        node = node['left'] if target < node['value'] else node['right']\n    return path",
    "example": {
      "functionName": "orderedInsert",
      "args": [
        {
          "value": 6,
          "left": {
            "value": 2,
            "left": null,
            "right": null
          },
          "right": {
            "value": 10,
            "left": null,
            "right": null
          }
        },
        4
      ],
      "expected": {
        "value": 6,
        "left": {
          "value": 2,
          "left": null,
          "right": {
            "value": 4,
            "left": null,
            "right": null
          }
        },
        "right": {
          "value": 10,
          "left": null,
          "right": null
        }
      }
    },
    "complexity": {
      "time": "Lookup, closest, and one insertion O(h), worst-case O(n); constructing an unbalanced BST by repeated insertion O(n²) worst case.",
      "space": "Iterative lookup O(1) auxiliary; insertion O(h) copied path and call stack; construction O(n) final tree."
    },
    "pitfalls": [
      "BSTs are not automatically balanced; do not promise O(log n) without a height guarantee.",
      "A duplicate is ignored in this strict-BST contract.",
      "Closest ties require the smaller value, not the most recently visited one.",
      "Immutable path copying reuses untouched subtrees; it need not deeply copy the entire tree."
    ],
    "check": {
      "question": "A strict BST has root 7 and right leaf 11. For target 9, what does the closest-value tie rule return?",
      "options": [
        {
          "id": "a",
          "label": "7.",
          "feedback": "Both 7 and 11 are distance 2 from 9. The required tie rule selects the smaller value, 7."
        },
        {
          "id": "b",
          "label": "11.",
          "feedback": "Being visited later does not win a tie. Compare the values when distances are equal."
        },
        {
          "id": "c",
          "label": "null.",
          "feedback": "Null is reserved for an empty input tree; this tree contains two candidate values."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-bst"
    ]
  },
  {
    "id": "technique-bst-ancestor-bounds",
    "title": "Why can a child pass its parent’s test but fail the BST?",
    "group": "Trees & Heaps",
    "summary": "Carry strict lower and upper bounds from every ancestor, rather than checking only parent-child comparisons.",
    "prerequisites": [
      "technique-bst-search-insert"
    ],
    "objectives": [
      "Propagate allowed value intervals down both children.",
      "Reject ancestor violations and duplicates while accepting null subtrees."
    ],
    "recognition": "Use inherited bounds to validate a strict BST when every descendant must respect its ancestors’ ordering decisions. This is stronger than checking just a node’s immediate children.",
    "why": "A left descent introduces an upper bound equal to the parent, but it keeps any existing lower bound. A right descent introduces a lower bound and keeps the upper bound. Therefore a node is valid only if lower<value<upper, and both children recursively satisfy their narrowed intervals. Keeping bounds from all ancestors catches values that are locally plausible but lie on the wrong side of an earlier branch. Strict inequalities reject duplicates anywhere in the tree. Null contains no value to violate an interval, so it returns true.",
    "invariant": "Every call receives the intersection of all ancestor constraints as an open interval (lower,upper). A valid subtree contains only values inside that interval and respects newly narrowed child intervals.",
    "steps": [
      {
        "title": "Start with no finite restriction",
        "body": "Teaching tree: root 8, left node 3 with right leaf 9, and right leaf 12. Root 8 lies between -Infinity and Infinity."
      },
      {
        "title": "Narrow on a left branch",
        "body": "The left subtree of 8 must lie in (-Infinity,8). Node 3 satisfies that interval. Its right subtree narrows the lower bound to 3 but retains upper bound 8."
      },
      {
        "title": "Detect an ancestor violation",
        "body": "Leaf 9 receives (3,8). Although 9>3 passes its parent’s right-child test, 9<8 fails the inherited root constraint. Return false."
      },
      {
        "title": "Check a valid replacement and equality",
        "body": "Replacing leaf 9 with 6 makes its interval test 3<6<8 pass. Replacing it with 8 fails because the upper bound is strict; duplicates of an ancestor are not allowed."
      }
    ],
    "javascript": "function obeysAncestorBounds(root) {\n  function check(node, lower, upper) {\n    if (node === null) return true;\n    if (!(lower < node.value && node.value < upper)) return false;\n    return check(node.left, lower, node.value) && check(node.right, node.value, upper);\n  }\n  return check(root, -Infinity, Infinity);\n}",
    "python": "def obeysAncestorBounds(root):\n    def check(node, lower, upper):\n        if node is None:\n            return True\n        if not lower < node['value'] < upper:\n            return False\n        return check(node['left'], lower, node['value']) and check(node['right'], node['value'], upper)\n    return check(root, float('-inf'), float('inf'))",
    "example": {
      "functionName": "obeysAncestorBounds",
      "args": [
        {
          "value": 8,
          "left": {
            "value": 3,
            "left": null,
            "right": {
              "value": 9,
              "left": null,
              "right": null
            }
          },
          "right": {
            "value": 12,
            "left": null,
            "right": null
          }
        }
      ],
      "expected": false
    },
    "complexity": {
      "time": "O(n) worst case; a violation can stop the traversal early.",
      "space": "O(h) recursive stack."
    },
    "pitfalls": [
      "Parent-child tests alone miss ancestor violations.",
      "Replacing bounds on both sides loses an earlier constraint; retain the opposite bound.",
      "<= or >= accepts duplicates and violates strict ordering.",
      "The input values are finite integers; Infinity acts only as the initial sentinel, not as a valid node value."
    ],
    "check": {
      "question": "Root 10 has left child 4 whose right child is 12. Which interval must that 12 satisfy?",
      "options": [
        {
          "id": "a",
          "label": "4 < value < 10.",
          "feedback": "Going left from 10 retains upper bound 10; going right from 4 adds lower bound 4. Value 12 fails the ancestor upper bound."
        },
        {
          "id": "b",
          "label": "value > 4 only.",
          "feedback": "That checks the immediate parent and drops the root’s upper bound, allowing an invalid descendant."
        },
        {
          "id": "c",
          "label": "value < 4 only.",
          "feedback": "The node is on 4’s right side, so 4 is a lower bound, not an upper bound."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-bst"
    ]
  },
  {
    "id": "technique-bst-rotations",
    "title": "Where does the pivot’s middle subtree go in a left rotation?",
    "group": "Trees & Heaps",
    "summary": "Lift the right child and reconnect its left subtree so inorder order and all values remain unchanged.",
    "prerequisites": [
      "technique-bst-ancestor-bounds",
      "technique-tree-visit-order"
    ],
    "objectives": [
      "Perform one left rotation without dropping the pivot’s left subtree.",
      "Explain how subtree intervals preserve the BST ordering contract."
    ],
    "recognition": "Use a left rotation when a BST’s root should move down to its right child’s left position. Rotation is a local restructuring operation; one rotation by itself does not promise that the whole tree becomes balanced.",
    "why": "Let old root be x and its right child y. Before rotation, x.left contains A with values<x, y.left contains B with x<values<y, and y.right contains C with values>y. Promote y, place x as y.left, and place B as x.right. The same inequalities now hold for both new nodes, so inorder remains A,x,B,y,C. Losing B or attaching it to x.left would respectively discard values or violate ordering. If x or its right child is null, there is no pivot to lift and the existing structure is returned. The pattern constructs two new nodes while reusing unchanged subtrees.",
    "invariant": "The inorder sequence and every value occurrence remain unchanged. The middle subtree B remains between old root x and pivot y in the ordered sequence.",
    "steps": [
      {
        "title": "Name the three regions",
        "body": "Teaching tree: root 4 with left leaf 2, right node 9 with left leaf 6 and right leaf 12. Inorder is [2,4,6,9,12]. Set x=4,y=9,A=2,B=6,C=12."
      },
      {
        "title": "Promote the pivot",
        "body": "New root is 9, and its right child remains leaf 12. The old root 4 becomes the new left child."
      },
      {
        "title": "Reconnect the middle subtree",
        "body": "Node 4 keeps left leaf 2 and gains right leaf 6, the pivot’s old left subtree. Because 4<6<9, leaf 6 belongs exactly there."
      },
      {
        "title": "Verify preservation",
        "body": "New inorder is still [2,4,6,9,12]. Only two parent nodes need construction; leaves are reused. Without a right child, return the original shape."
      }
    ],
    "javascript": "function rotateLeftCopy(root) {\n  if (root === null || root.right === null) return root;\n  const pivot = root.right;\n  const lowered = { value: root.value, left: root.left, right: pivot.left };\n  return { value: pivot.value, left: lowered, right: pivot.right };\n}",
    "python": "def rotateLeftCopy(root):\n    if root is None or root['right'] is None:\n        return root\n    pivot = root['right']\n    lowered = {'value': root['value'], 'left': root['left'], 'right': pivot['left']}\n    return {'value': pivot['value'], 'left': lowered, 'right': pivot['right']}",
    "example": {
      "functionName": "rotateLeftCopy",
      "args": [
        {
          "value": 4,
          "left": {
            "value": 2,
            "left": null,
            "right": null
          },
          "right": {
            "value": 9,
            "left": {
              "value": 6,
              "left": null,
              "right": null
            },
            "right": {
              "value": 12,
              "left": null,
              "right": null
            }
          }
        }
      ],
      "expected": {
        "value": 9,
        "left": {
          "value": 4,
          "left": {
            "value": 2,
            "left": null,
            "right": null
          },
          "right": {
            "value": 6,
            "left": null,
            "right": null
          }
        },
        "right": {
          "value": 12,
          "left": null,
          "right": null
        }
      }
    },
    "complexity": {
      "time": "O(1): a fixed number of node references change.",
      "space": "O(1): two new node objects, with unchanged subtrees reused."
    },
    "pitfalls": [
      "The pivot’s left subtree cannot be discarded.",
      "Rotations preserve inorder order, not preorder order.",
      "A left rotation needs a non-null right child.",
      "Balanced-tree algorithms decide when and which rotations to perform; the exercise asks only for one root rotation."
    ],
    "check": {
      "question": "Old root is 5, its right child is 10, and 10’s left subtree is rooted at 7. After a left rotation, where is subtree 7 attached?",
      "options": [
        {
          "id": "a",
          "label": "As the right subtree of 5.",
          "feedback": "All its values were constrained between 5 and 10. Placing it to 5’s right and inside 10’s left subtree preserves both constraints."
        },
        {
          "id": "b",
          "label": "As the left subtree of 5.",
          "feedback": "Those values are greater than 5, so attaching them to its left breaks the BST ordering."
        },
        {
          "id": "c",
          "label": "As the right subtree of 10.",
          "feedback": "Those values are less than 10, so attaching them to its right breaks the BST ordering."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-bst"
    ]
  },
  {
    "id": "technique-heap-top-k",
    "title": "Why should the largest-k heap expose its smallest member?",
    "group": "Trees & Heaps",
    "summary": "Keep at most k candidates in a min-heap, using its root as the boundary for admission of larger values.",
    "prerequisites": [
      "array-indexing",
      "complexity-tradeoffs"
    ],
    "objectives": [
      "Implement sift-up and sift-down on an array-based binary heap.",
      "Maintain the k largest occurrences, including duplicates, and read the kth-largest boundary."
    ],
    "recognition": "Use a bounded heap when the output needs only the strongest k values rather than the full sorted order. To retain largest values, make the weakest retained value easy to replace: a min-heap exposes that boundary at its root.",
    "why": "In a zero-based array heap, parent(i)=floor((i-1)/2), left(i)=2i+1, and right(i)=2i+2. Every parent is no greater than its children, which makes the root the minimum; the rest of the array is not globally sorted. Push into a vacant leaf and exchange upward while the parent rule fails. Once the heap contains k values, discard incoming values at or below the root; a larger incoming value replaces the root, then exchanges downward with the smaller child until order is restored. After each processed prefix the retained multiset consists of its k largest occurrences, or all occurrences if fewer than k. Consequently the heap minimum is the kth largest after all inputs. The exercise guarantees 1≤k≤n.",
    "invariant": "Heap length never exceeds k and every parent is at most its children. After a prefix, it retains the largest min(k,prefix length) occurrences; duplicates occupy separate heap slots.",
    "steps": [
      {
        "title": "Fill the first k slots",
        "body": "Teaching example: values=[5,1,8,8,3,10],k=3. Push 5, then 1 (sift above 5), then 8. Heap array is [1,5,8]; its minimum boundary is 1."
      },
      {
        "title": "Admit a larger duplicate",
        "body": "The next 8 is larger than root 1. Replace the root and sift down using the smaller child 5, producing [5,8,8]. Both occurrences of 8 count toward the top three."
      },
      {
        "title": "Discard a weaker candidate",
        "body": "The next value 3≤root 5, so it cannot improve the top-three multiset. Leave [5,8,8] unchanged."
      },
      {
        "title": "Read the weakest retained member",
        "body": "Replace 5 with 10 and sift down to get [8,10,8]. The retained multiset is {8,8,10}; root 8 is the third largest. Full descending ranks [10,8,8,5,3,1] confirm the result."
      }
    ],
    "javascript": "function heapRank(values, k) {\n  const heap = [];\n  function push(value) {\n    heap.push(value);\n    let index = heap.length - 1;\n    while (index > 0) {\n      const parent = Math.floor((index - 1) / 2);\n      if (heap[parent] <= heap[index]) break;\n      [heap[parent], heap[index]] = [heap[index], heap[parent]];\n      index = parent;\n    }\n  }\n  function repairRoot() {\n    let index = 0;\n    while (true) {\n      let smallest = index;\n      const left = 2 * index + 1, right = left + 1;\n      if (left < heap.length && heap[left] < heap[smallest]) smallest = left;\n      if (right < heap.length && heap[right] < heap[smallest]) smallest = right;\n      if (smallest === index) return;\n      [heap[index], heap[smallest]] = [heap[smallest], heap[index]];\n      index = smallest;\n    }\n  }\n  for (const value of values) {\n    if (heap.length < k) push(value);\n    else if (value > heap[0]) { heap[0] = value; repairRoot(); }\n  }\n  return heap[0];\n}",
    "python": "def heapRank(values, k):\n    heap = []\n    def push(value):\n        heap.append(value)\n        index = len(heap) - 1\n        while index > 0:\n            parent = (index - 1) // 2\n            if heap[parent] <= heap[index]:\n                break\n            heap[parent], heap[index] = heap[index], heap[parent]\n            index = parent\n    def repair_root():\n        index = 0\n        while True:\n            smallest = index\n            left, right = 2 * index + 1, 2 * index + 2\n            if left < len(heap) and heap[left] < heap[smallest]:\n                smallest = left\n            if right < len(heap) and heap[right] < heap[smallest]:\n                smallest = right\n            if smallest == index:\n                return\n            heap[index], heap[smallest] = heap[smallest], heap[index]\n            index = smallest\n    for value in values:\n        if len(heap) < k:\n            push(value)\n        elif value > heap[0]:\n            heap[0] = value\n            repair_root()\n    return heap[0]",
    "example": {
      "functionName": "heapRank",
      "args": [
        [
          5,
          1,
          8,
          8,
          3,
          10
        ],
        3
      ],
      "expected": 8
    },
    "complexity": {
      "time": "O(n log(k+1)), with O(log k) heap height for k>1.",
      "space": "O(k) auxiliary heap; it never grows beyond k entries."
    },
    "pitfalls": [
      "A min-heap, not a max-heap, exposes the weakest of the largest k retained values.",
      "Heap order does not mean the entire array is sorted.",
      "Do not deduplicate: equal values count as separate ranking positions.",
      "Sift down must compare both existing children and exchange with the smaller one."
    ],
    "check": {
      "question": "After processing a prefix, a k=2 heap retains [6,9]. The next value is another 9. What should the retained multiset become?",
      "options": [
        {
          "id": "a",
          "label": "{9,9}.",
          "feedback": "The new 9 outranks boundary 6. Replace 6 and keep both occurrences; the second-largest boundary becomes 9."
        },
        {
          "id": "b",
          "label": "{6,9}.",
          "feedback": "Ignoring the duplicate treats ranking as distinct-value ranking, contrary to the exercise contract."
        },
        {
          "id": "c",
          "label": "{6,9,9}.",
          "feedback": "The heap must stay bounded at k=2; the weakest retained occurrence 6 is replaced."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-pq"
    ]
  },
  {
    "id": "technique-heap-streams",
    "title": "Why is one head per sorted stream enough?",
    "group": "Trees & Heaps",
    "summary": "Merge many sorted streams using a heap of current heads, replenishing only the stream that supplied the next output.",
    "prerequisites": [
      "technique-sequence-cursors",
      "technique-heap-top-k"
    ],
    "objectives": [
      "Represent heap candidates with value, stream index, and item index.",
      "Preserve all duplicates while advancing one sorted stream at a time."
    ],
    "recognition": "Use a priority queue when many sorted sources each expose one next candidate. A two-run merge compares two heads directly; a heap extends that decision to k heads without rescanning all streams for every output value.",
    "why": "Every later value in a sorted stream is at least its current head, so the smallest value remaining anywhere must be among the current heads. Pop the smallest head, emit it, and replace its candidacy with its stream’s next value. Other streams remain unchanged. Candidate metadata identifies which stream and position to advance. Ties compare stream index after value for deterministic processing; duplicates are still emitted as separate occurrences. The root is repaired with the same parent/child rules as a numeric heap, now using a tuple comparator. Empty streams contribute no candidate.",
    "invariant": "The heap contains exactly one current head from each nonexhausted stream. Output is the sorted prefix of all input occurrences, and each stream position before its head has been emitted exactly once.",
    "steps": [
      {
        "title": "Seed the current heads",
        "body": "Teaching streams: [[0,4],[0,3,9],[],[2,4]]. Candidates are (0,stream0,index0),(0,stream1,index0),(2,stream3,index0). Stream 2 contributes none."
      },
      {
        "title": "Emit and refill the winning source",
        "body": "Pop 0 from stream 0 first under the stream-index tie rule, then add its next head 4. Pop 0 from stream 1, then add its next head 3. Output=[0,0]."
      },
      {
        "title": "Advance only that source",
        "body": "Pop 2 from stream 3 and replace it with 4; pop 3 from stream 1 and replace it with 9. Output=[0,0,2,3]; candidates are 4 from streams 0 and 3 plus 9 from stream 1."
      },
      {
        "title": "Finish every occurrence",
        "body": "Pop both 4s, exhausting streams 0 and 3, then pop 9. Result=[0,0,2,3,4,4,9]. There were seven input values and seven output values; no duplicate was lost."
      }
    ],
    "javascript": "function mergeHeadHeap(streams) {\n  const heap = [], result = [];\n  const before = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);\n  function push(item) {\n    heap.push(item);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const parent = Math.floor((i - 1) / 2);\n      if (!before(heap[i], heap[parent])) break;\n      [heap[i], heap[parent]] = [heap[parent], heap[i]];\n      i = parent;\n    }\n  }\n  function pop() {\n    const first = heap[0], last = heap.pop();\n    if (heap.length) {\n      heap[0] = last;\n      let i = 0;\n      while (true) {\n        let best = i;\n        const left = 2 * i + 1, right = left + 1;\n        if (left < heap.length && before(heap[left], heap[best])) best = left;\n        if (right < heap.length && before(heap[right], heap[best])) best = right;\n        if (best === i) break;\n        [heap[i], heap[best]] = [heap[best], heap[i]];\n        i = best;\n      }\n    }\n    return first;\n  }\n  for (let stream = 0; stream < streams.length; stream++) {\n    if (streams[stream].length) push([streams[stream][0], stream, 0]);\n  }\n  while (heap.length) {\n    const [value, stream, index] = pop();\n    result.push(value);\n    if (index + 1 < streams[stream].length) push([streams[stream][index + 1], stream, index + 1]);\n  }\n  return result;\n}",
    "python": "def mergeHeadHeap(streams):\n    heap, result = [], []\n    def before(a, b):\n        return a[0] < b[0] or (a[0] == b[0] and a[1] < b[1])\n    def push(item):\n        heap.append(item)\n        i = len(heap) - 1\n        while i > 0:\n            parent = (i - 1) // 2\n            if not before(heap[i], heap[parent]):\n                break\n            heap[i], heap[parent] = heap[parent], heap[i]\n            i = parent\n    def pop():\n        first, last = heap[0], heap.pop()\n        if heap:\n            heap[0] = last\n            i = 0\n            while True:\n                best = i\n                left, right = 2 * i + 1, 2 * i + 2\n                if left < len(heap) and before(heap[left], heap[best]):\n                    best = left\n                if right < len(heap) and before(heap[right], heap[best]):\n                    best = right\n                if best == i:\n                    break\n                heap[i], heap[best] = heap[best], heap[i]\n                i = best\n        return first\n    for stream, values in enumerate(streams):\n        if values:\n            push([values[0], stream, 0])\n    while heap:\n        value, stream, index = pop()\n        result.append(value)\n        if index + 1 < len(streams[stream]):\n            push([streams[stream][index + 1], stream, index + 1])\n    return result",
    "example": {
      "functionName": "mergeHeadHeap",
      "args": [
        [
          [
            0,
            4
          ],
          [
            0,
            3,
            9
          ],
          [],
          [
            2,
            4
          ]
        ]
      ],
      "expected": [
        0,
        0,
        2,
        3,
        4,
        4,
        9
      ]
    },
    "complexity": {
      "time": "O(k + N log(k+1)) for k supplied streams and N values; scanning even empty streams costs O(k).",
      "space": "O(k) candidate heap plus O(N) returned output."
    },
    "pitfalls": [
      "Keeping every input value in the heap loses the one-head-per-stream space advantage.",
      "After popping a candidate, advance its stream rather than all streams.",
      "A value-only candidate cannot identify the stream to replenish.",
      "The O(k) initialization scan matters when many or all streams are empty."
    ],
    "check": {
      "question": "Current heads are 4 from stream A and 6 from stream B. After emitting A’s 4, its next value is 9. Which candidate is emitted next?",
      "options": [
        {
          "id": "a",
          "label": "B’s 6.",
          "feedback": "Replace A’s candidate with 9, then compare current heads 9 and 6. B’s 6 is the smallest remaining value."
        },
        {
          "id": "b",
          "label": "A’s 9.",
          "feedback": "The source that just won does not keep priority. The heap must recompare updated heads."
        },
        {
          "id": "c",
          "label": "Both 9 and 6 together.",
          "feedback": "Each extraction emits the smallest single candidate and advances only its source; emitting 9 before 6 breaks sorted order."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-pq"
    ]
  },
  {
    "id": "technique-trie-prefix",
    "title": "Where does the shared prefix end and a complete word begin?",
    "group": "Trees & Heaps",
    "summary": "Store characters along trie edges, mark word endings explicitly, and enumerate a matching subtree in ASCII lexicographic order.",
    "prerequisites": [
      "technique-hash-membership",
      "technique-tree-visit-order"
    ],
    "objectives": [
      "Build a trie that deduplicates words without losing prefix words.",
      "Navigate a prefix once and bound lexicographic suggestions by a limit."
    ],
    "recognition": "Use a trie when queries share character prefixes and should reach only the matching dictionary subtree. A node’s path spells a prefix; it is a complete word only when its terminal flag is true.",
    "why": "Insert each lowercase ASCII word by creating or following one child per character, then mark the final node terminal. Repeated insertion sets the same flag and therefore does not emit duplicate words. To query, follow prefix characters; a missing edge means no word matches. From the matching node, emit a terminal word before its descendants because a string precedes its longer extensions lexicographically. Visit child letters in sorted ASCII order and stop at limit. Empty words mark the root terminal; an empty prefix starts at the root. A trie reduces the part of the dictionary visited by a prefix query, but building it still reads the whole supplied dictionary and materializing outputs still costs their character lengths.",
    "invariant": "Each node represents exactly the character path from the root. Its terminal flag means that complete word exists. During collection, sorted child visits and terminal-first emission produce distinct matching words in lexicographic order.",
    "steps": [
      {
        "title": "Build shared paths",
        "body": "Teaching dictionary: [\"to\",\"tea\",\"ten\",\"tea\",\"\", \"team\"]. The t edge is shared, then e or o. The repeated tea changes no terminal count. The empty word marks the root."
      },
      {
        "title": "Navigate the query prefix",
        "body": "Query prefix=\"te\",limit=3 follows t then e. Its matching subtree contains tea, team, ten; to is outside it. The te node is not terminal, so te itself is not emitted."
      },
      {
        "title": "Emit prefix words before extensions",
        "body": "At the a child, emit terminal \"tea\" first, then visit its m child and emit \"team\". Return to the e node and visit n to emit \"ten\"."
      },
      {
        "title": "Check ordering and boundaries",
        "body": "Result=[\"tea\",\"team\",\"ten\"]. A limit of 2 would stop after team. Empty prefix with limit 1 returns [\"\"] because the root is terminal and the empty string precedes all nonempty words."
      }
    ],
    "javascript": "function trieSuggestions(words, prefix, limit) {\n  const makeNode = () => ({ terminal: false, children: new Map() });\n  const root = makeNode();\n  for (const word of words) {\n    let node = root;\n    for (const character of word) {\n      if (!node.children.has(character)) node.children.set(character, makeNode());\n      node = node.children.get(character);\n    }\n    node.terminal = true;\n  }\n  let node = root;\n  for (const character of prefix) {\n    if (!node.children.has(character)) return [];\n    node = node.children.get(character);\n  }\n  const result = [];\n  function collect(current, text) {\n    if (result.length >= limit) return;\n    if (current.terminal) result.push(text);\n    for (const character of [...current.children.keys()].sort()) {\n      if (result.length >= limit) break;\n      collect(current.children.get(character), text + character);\n    }\n  }\n  collect(node, prefix);\n  return result;\n}",
    "python": "def trieSuggestions(words, prefix, limit):\n    def make_node():\n        return {'terminal': False, 'children': {}}\n    root = make_node()\n    for word in words:\n        node = root\n        for character in word:\n            if character not in node['children']:\n                node['children'][character] = make_node()\n            node = node['children'][character]\n        node['terminal'] = True\n    node = root\n    for character in prefix:\n        if character not in node['children']:\n            return []\n        node = node['children'][character]\n    result = []\n    def collect(current, text):\n        if len(result) >= limit:\n            return\n        if current['terminal']:\n            result.append(text)\n        for character in sorted(current['children']):\n            if len(result) >= limit:\n                break\n            collect(current['children'][character], text + character)\n    collect(node, prefix)\n    return result",
    "example": {
      "functionName": "trieSuggestions",
      "args": [
        [
          "to",
          "tea",
          "ten",
          "tea",
          "",
          "team"
        ],
        "te",
        3
      ],
      "expected": [
        "tea",
        "team",
        "ten"
      ]
    },
    "complexity": {
      "time": "O(w+C+p+v·a log(a+1)+L) for w dictionary entries, dictionary characters C, prefix length p, visited nodes v, maximum branching a≤26, and constructed path-string work L.",
      "space": "O(C+1) trie nodes/edges including the root; O(h) traversal stack plus path strings and returned words."
    },
    "pitfalls": [
      "A prefix node is not automatically a complete word; keep a terminal flag.",
      "Insertion order does not guarantee lexicographic child order; sort child letters.",
      "Emit a terminal before longer descendants, so tea precedes team.",
      "limit=0 must return [] even when the prefix node is terminal.",
      "For non-ASCII alphabets, define normalization and collation instead of assuming default JavaScript sorting matches a language’s dictionary order."
    ],
    "check": {
      "question": "Dictionary contains [\"a\",\"ab\",\"a\",\"b\"]. For prefix=\"a\" and limit=2, what should the trie emit?",
      "options": [
        {
          "id": "a",
          "label": "[\"a\",\"ab\"].",
          "feedback": "Terminal-first visitation emits the complete prefix before its extension, and repeated insertion of a does not create another word."
        },
        {
          "id": "b",
          "label": "[\"a\",\"a\"].",
          "feedback": "Duplicates set the same terminal flag and must appear only once in suggestions."
        },
        {
          "id": "c",
          "label": "[\"ab\",\"a\"].",
          "feedback": "A string precedes its longer extension in ASCII lexicographic order, so emit a before descending to b."
        }
      ],
      "correctOptionId": "a"
    },
    "sourceIds": [
      "public-catalog",
      "princeton-trie"
    ]
  }
];
