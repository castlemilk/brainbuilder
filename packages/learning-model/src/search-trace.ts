export type SearchFrame = { low: number; high: number; middle: number | null; found: boolean; note: string };
export function buildBinarySearchTrace(values: readonly number[], target: number): SearchFrame[] {
  const frames: SearchFrame[] = [{ low: 0, high: values.length - 1, middle: null, found: false, note: `Find ${target} in this sorted list. Start with all ${values.length} candidates.` }];
  let low = 0; let high = values.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2); const value = values[middle];
    if (value === target) { frames.push({ low, high, middle, found: true, note: `Found ${target} at position ${middle + 1}. Each earlier comparison removed candidates without losing the target.` }); return frames; }
    const smaller = value < target;
    frames.push({ low, high, middle, found: false, note: `Compare the middle: ${value}. ${target} is ${smaller ? "larger" : "smaller"}, so discard ${value} and everything ${smaller ? "to its left" : "to its right"}.` });
    if (smaller) low = middle + 1; else high = middle - 1;
    frames.push({ low, high, middle: null, found: false, note: low <= high ? `The remaining window has ${high - low + 1} ${high === low ? "candidate" : "candidates"}. Compare the middle of this smaller window next.` : `${target} is not in the list: there are no candidates left.` });
  }
  return frames;
}
