/** Worked answers in TypeScript for the problems the page checks itself. */
export const typescript = String.raw`
# stretch-totals
function countStretches(values: number[], target: number): number {
  const seen = new Map<number, number>([[0, 1]]);
  let total = 0, count = 0;
  for (const value of values) {
    total += value;
    count += seen.get(total - target) ?? 0;
    seen.set(total, (seen.get(total) ?? 0) + 1);
  }
  return count;
}

# three-that-cancel
function threeThatCancel(values: number[]): number[][] {
  const list = [...values].sort((a, b) => a - b), out: number[][] = [];
  for (let i = 0; i < list.length - 2 && list[i] <= 0; i++) {
    if (i > 0 && list[i] === list[i - 1]) continue;
    let left = i + 1, right = list.length - 1;
    while (left < right) {
      const sum = list[i] + list[left] + list[right];
      if (sum < 0) left++;
      else if (sum > 0) right--;
      else {
        out.push([list[i], list[left], list[right]]);
        left++;
        right--;
        while (left < right && list[left] === list[left - 1]) left++;
      }
    }
  }
  return out;
}

# widest-tank
function biggestTank(heights: number[]): number {
  let left = 0, right = heights.length - 1, best = 0;
  while (left < right) {
    const deep = Math.min(heights[left], heights[right]);
    best = Math.max(best, deep * (right - left));
    if (heights[left] < heights[right]) left++;
    else right--;
  }
  return best;
}

# zeroes-last
function zeroesLast(values: number[]): number[] {
  const list = [...values];
  let write = 0;
  for (let read = 0; read < list.length; read++) {
    if (list[read] !== 0) {
      [list[write], list[read]] = [list[read], list[write]];
      write++;
    }
  }
  return list;
}

# best-days
function bestDays(takings: number[], days: number): number {
  let total = 0;
  for (let i = 0; i < days; i++) total += takings[i];
  let best = total;
  for (let i = days; i < takings.length; i++) {
    total += takings[i] - takings[i - days];
    best = Math.max(best, total);
  }
  return best;
}

# shortest-enough
function shortestEnough(values: number[], target: number): number {
  let left = 0, total = 0, best = Infinity;
  for (let right = 0; right < values.length; right++) {
    total += values[right];
    while (total >= target) {
      best = Math.min(best, right - left + 1);
      total -= values[left];
      left++;
    }
  }
  return best === Infinity ? 0 : best;
}

# all-one-letter
function longestAfterChanges(text: string, changes: number): number {
  const count = new Map<string, number>();
  let left = 0, best = 0;
  for (let right = 0; right < text.length; right++) {
    count.set(text[right], (count.get(text[right]) ?? 0) + 1);
    while (right - left + 1 - Math.max(...count.values()) > changes) {
      count.set(text[left], count.get(text[left])! - 1);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}

# smallest-cover
function smallestCover(text: string, wanted: string): string {
  const need = new Map<string, number>();
  for (const letter of wanted) need.set(letter, (need.get(letter) ?? 0) + 1);
  let missing = wanted.length, left = 0, from = 0, size = Infinity;
  for (let right = 0; right < text.length; right++) {
    const letter = text[right];
    if ((need.get(letter) ?? 0) > 0) missing--;
    need.set(letter, (need.get(letter) ?? 0) - 1);
    while (missing === 0) {
      if (right - left + 1 < size) {
        size = right - left + 1;
        from = left;
      }
      need.set(text[left], need.get(text[left])! + 1);
      if (need.get(text[left])! > 0) missing++;
      left++;
    }
  }
  return size === Infinity ? "" : text.slice(from, from + size);
}
`;
