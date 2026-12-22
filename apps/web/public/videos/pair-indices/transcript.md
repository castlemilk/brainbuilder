# Find a Target Pair

Javascript walkthrough. Original narration recorded locally with the installed macOS Samantha synthetic voice.

## 00:00:00.000 — Which matching pair should we return?

Imagine scanning eight, three, five, three while looking for a total of six. The answer uses the two threes, but why should the algorithm choose these positions, and how do we avoid checking every combination? We will build the exact twoSum function from the public exercise. It accepts an integer array and an integer target. Return two different indices, with the smaller index first. The chosen pair must have the smallest ending index, then the smallest starting index. If no pair exists, return an empty array. These ordering rules are part of correctness, not optional presentation.

On-screen explanation:
- Return indices, not values
- Smallest j; then smallest i
- Use each position once

Visual state (diagram):
```json
{
  "kind": "array",
  "values": [
    8,
    3,
    5,
    3
  ],
  "labels": [
    "index 0",
    "index 1",
    "index 2",
    "index 3"
  ],
  "note": "Target 6; the public example returns indices [1,3]."
}
```

## 00:00:34.893 — Replace repeated scans with one lookup

A simple solution considers each ending position in increasing order and scans earlier positions from left to right. That would respect both tie rules. But it repeatedly asks whether a needed value appeared earlier. On a long input, the number of pairs grows quadratically. Instead, ask one focused question: what value would complete the target at the current position? Subtract the current value from the target. A map can tell us whether that complement has appeared. We exchange extra memory for an expected constant-time lookup, so we can make one pass through the array.

On-screen explanation:
- Nested scans: O(n²)
- Complement = target − current
- Remember previously seen values

## 00:01:06.705 — Keep the earliest index of each past value

Here is the invariant that makes the map useful. Just before processing position j, seen contains only values strictly to its left, and each stored value points to its earliest index. The empty map satisfies this before the first iteration. The loop then computes the complement and checks the existing map. If there is a match, both positions are different automatically. Because j moves from left to right, the first match has the smallest possible ending index. Because we keep the first occurrence of each value, its starting index is the smallest possible one too.

On-screen explanation:
- Map contains positions before j
- Store only the first occurrence
- First match satisfies both tie rules

```javascript
function twoSum(values, target) {
      const seen = new Map();
      for (let j = 0; j < values.length; j++) {
        const complement = target - values[j];
        if (seen.has(complement)) return [seen.get(complement), j];
        if (!seen.has(values[j])) seen.set(values[j], j);
```

## 00:01:39.158 — Trace positions zero through two

Let's trace the supplied example exactly. At index zero, the value is eight and its complement is negative two. The map is empty, so we record eight at index zero. At index one, the value is three and the complement is three. We have not seen a three yet, so we record it at index one. At index two, the value is five and the complement is one. There is no one in the map, so we record five at index two. No earlier ending position could produce the required sum.

On-screen explanation:
- Target stays 6
- Look up before recording
- No match through index 2

Visual state (diagram):
```json
{
  "kind": "array",
  "values": [
    8,
    3,
    5,
    3
  ],
  "activeIndices": [
    2
  ],
  "labels": [
    "stored: 8\u21920",
    "stored: 3\u21921",
    "current j=2",
    "not visited"
  ],
  "note": "After j=2, seen contains 8\u21920, 3\u21921 and 5\u21922."
}
```

Visual state (table):
```json
{
  "columns": [
    "j",
    "Value",
    "Complement",
    "Action"
  ],
  "rows": [
    [
      "0",
      "8",
      "\u22122",
      "store 8\u21920"
    ],
    [
      "1",
      "3",
      "3",
      "store 3\u21921"
    ],
    [
      "2",
      "5",
      "1",
      "store 5\u21922"
    ]
  ]
}
```

## 00:02:06.579 — The second three finds the first three

At index three, the value is three again, so the complement is three. The map already associates three with index one. Return one, three immediately. The two values sum to six, and the indices are in increasing order. Notice what we did not do: overwrite the earlier three, sort the input, or keep searching for a later pair. Overwriting would risk losing the smallest starting index. Sorting would change the positions we are required to return. Continuing after this match would work against the smallest-ending-index rule.

On-screen explanation:
- 3 + 3 = 6
- Return [1,3]
- Keep original positions

Visual state (diagram):
```json
{
  "kind": "array",
  "values": [
    8,
    3,
    5,
    3
  ],
  "activeIndices": [
    1,
    3
  ],
  "labels": [
    "index 0",
    "first 3: i=1",
    "index 2",
    "current 3: j=3"
  ],
  "note": "The first matching ending index is 3; its earliest complement is at index 1."
}
```

## 00:02:37.192 — Why lookup must happen before insertion

The second public example is two, two with target four. At index zero, the map does not contain two, so we record it and continue. At index one, lookup finds the two at index zero, giving zero, one. If we inserted before checking, a lone two could incorrectly match itself. The conditional insertion also matters: seen.has prevents later duplicates from replacing the original index. Finally, if the loop finishes without a match, the empty array is the contract's no-solution result. An empty input and a single-element input naturally take that path.

On-screen explanation:
- Check, then insert
- Duplicates retain their first index
- No match returns []

```javascript
function twoSum(values, target) {
      const seen = new Map();
      for (let j = 0; j < values.length; j++) {
        const complement = target - values[j];
        if (seen.has(complement)) return [seen.get(complement), j];
        if (!seen.has(values[j])) seen.set(values[j], j);
      }
      return [];
    }

```

## 00:03:10.889 — The same invariant in Python

In the supplied Python version, a dictionary replaces the JavaScript Map. enumerate supplies both the index and the value. Membership testing checks the complement before storing the current value, and the second membership test preserves the earliest occurrence. The return is still a list of indices or an empty list. The syntax changes, but the proof does not: the dictionary contains exactly the earliest positions to the left. Negative integers need no special branch, since subtraction and dictionary keys already support them under the stated integer constraints.

On-screen explanation:
- dict corresponds to Map
- enumerate gives index and value
- Preserve the same ordering

```javascript
def twoSum(values, target):
        seen = {}
        for j, value in enumerate(values):
            if target - value in seen:
                return [seen[target-value], j]
            if value not in seen:
                seen[value] = j
        return []

```

## 00:03:43.603 — Use examples to check the contract

When implementing this exercise, run the two public examples and compare the exact returned indices, not just whether their values add up. The expected results are one, three and zero, one. Also reason about empty input, one element, missing complements, duplicates, negative values, and competing pairs. Those are contract considerations; this narration is not reporting a test execution. In the practice editor, use Run for visible examples and Submit for the full grading suite. Only the actual runner response can establish that your current code passed those checks.

On-screen explanation:
- Public examples have exact outputs
- Check ordering and distinct indices
- Read the actual runner result

Visual state (table):
```json
{
  "columns": [
    "Public input",
    "Target",
    "Expected"
  ],
  "rows": [
    [
      "[8,3,5,3]",
      "6",
      "[1,3]"
    ],
    [
      "[2,2]",
      "4",
      "[0,1]"
    ]
  ]
}
```

## 00:04:18.368 — One pass, with a precise guarantee

For n values, the reference performs at most n iterations and uses expected constant-time map operations. Its expected runtime is linear, and its extra space is linear in the number of distinct values visited. It leaves the input order intact. The key idea is to make past information directly searchable without losing the tie rules. Before you move on, pause and explain why replacing the first stored index with a later duplicate could change the answer. Then try the exercise yourself: compute a complement, check before inserting, preserve the earliest index, and return on the first match.

On-screen explanation:
- O(n) expected time; O(n) space
- Earliest index + first match
- Explain the insertion order
