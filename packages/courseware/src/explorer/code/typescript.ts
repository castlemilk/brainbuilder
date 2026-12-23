/** The explorer's code in TypeScript, by entry and act. It keeps the same marks as the JavaScript, so the same words go with it. */
export const typescript = String.raw`
# linear-search.find
function find(numbers: number[], wanted: number): number { //= start
  for (let i = 0; i < numbers.length; i++) {
    if (numbers[i] === wanted) { //= look
      return i; //= found
    }
  }
  return -1; //= none
}

# binary-search.find
function find(numbers: number[], wanted: number): number {
  let low = 0;
  let high = numbers.length - 1; //= start
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (numbers[mid] === wanted) { //= look
      return mid; //= found
    }
    if (numbers[mid] < wanted) {
      low = mid + 1; //= right
    } else {
      high = mid - 1; //= left
    }
  }
  return -1; //= none
}

# jump-search.find
function find(numbers: number[], wanted: number): number {
  const leap = Math.floor(Math.sqrt(numbers.length)); //= start
  let start = 0;
  let end = leap;
  while (end < numbers.length && numbers[end - 1] < wanted) { //= leap
    start = end;
    end = start + leap;
  }
  for (let i = start; i < end && i < numbers.length; i++) {
    if (numbers[i] === wanted) { //= look
      return i; //= found
    }
  }
  return -1; //= none
}

# array.put
function putIn(row: number[], place: number, value: number): number[] { //= start
  row.push(0); //= room
  for (let i = row.length - 1; i > place; i--) {
    row[i] = row[i - 1]; //= shift
  }
  row[place] = value; //= put
  return row;
}

# array.take
function takeOut(row: number[], place: number): number[] { //= start
  for (let i = place; i < row.length - 1; i++) {
    row[i] = row[i + 1]; //= shift
  }
  row.pop(); //= end
  return row;
}

# array.read
function read(row: number[], place: number): number { //= start
  const found = row[place]; //= found
  return found;
}

# linked-list.put
type Node = { value: number; next: Node | null };

function putIn(first: Node | null, place: number, value: number): Node { //= start
  if (first === null || place === 0) { //= front
    return { value, next: first }; //= first
  }
  let before: Node = first;
  for (let i = 0; i < place - 1; i++) {
    before = before.next!; //= walk
  }
  const fresh: Node = { value, next: before.next }; //= fresh
  before.next = fresh; //= join
  return first;
}

# linked-list.take
type Node = { value: number; next: Node | null };

function takeOut(first: Node, place: number): Node | null { //= start
  if (place === 0) {
    return first.next; //= front
  }
  let before: Node = first;
  for (let i = 0; i < place - 1; i++) {
    before = before.next!; //= walk
  }
  before.next = before.next!.next; //= skip
  return first;
}

# linked-list.read
type Node = { value: number; next: Node | null };

function read(first: Node, place: number): number { //= start
  let node: Node = first;
  for (let i = 0; i < place; i++) {
    node = node.next!; //= walk
  }
  return node.value; //= found
}

# every-pair.pair
function pair(numbers: number[], wanted: number): number[] { //= start
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === wanted) { //= try
        return [i, j]; //= found
      }
    }
  }
  return []; //= none
}

# two-fingers.pair
function pair(numbers: number[], wanted: number): number[] {
  let left = 0;
  let right = numbers.length - 1; //= start
  while (left < right) {
    const sum = numbers[left] + numbers[right]; //= add
    if (sum === wanted) {
      return [left, right]; //= found
    }
    if (sum < wanted) {
      left++; //= up
    } else {
      right--; //= down
    }
  }
  return []; //= none
}

# remember.pair
function pair(numbers: number[], wanted: number): number[] {
  const seen = new Map<number, number>(); //= start
  for (let i = 0; i < numbers.length; i++) {
    const partner = wanted - numbers[i]; //= need
    if (seen.has(partner)) { //= been
      return [seen.get(partner)!, i]; //= found
    }
    seen.set(numbers[i], i); //= note
  }
  return []; //= none
}

# add-each-stretch.best
function best(numbers: number[], size: number): number {
  let most = -Infinity;
  for (let start = 0; start + size <= numbers.length; start++) {
    let total = 0; //= start
    for (let i = start; i < start + size; i++) {
      total += numbers[i]; //= add
    }
    if (total > most) { //= better
      most = total;
    }
  }
  return most; //= done
}

# sliding-window.best
function best(numbers: number[], size: number): number {
  let total = 0;
  let most = -Infinity;
  for (let i = 0; i < numbers.length; i++) {
    total += numbers[i]; //= in
    if (i >= size) {
      total -= numbers[i - size]; //= out
    }
    if (i >= size - 1 && total > most) {
      most = total; //= better
    }
  }
  return most; //= done
}

# turn-one-at-a-time.turn
function turn(row: number[], by: number): number[] {
  for (let turns = 0; turns < by; turns++) {
    const last = row[row.length - 1]; //= lift
    for (let i = row.length - 1; i > 0; i--) {
      row[i] = row[i - 1]; //= shift
    }
    row[0] = last; //= front
  }
  return row; //= done
}

# three-flips.turn
function flip(row: number[], left: number, right: number): void { //= flip
  while (left < right) {
    [row[left], row[right]] = [row[right], row[left]]; //= swap
    left++;
    right--;
  }
}

function turn(row: number[], by: number): number[] {
  const k = by % row.length; //= start
  flip(row, 0, row.length - 1);
  flip(row, 0, k - 1);
  flip(row, k, row.length - 1);
  return row; //= done
}

# second-row.turn
function turn(row: number[], by: number): (number | null)[] {
  const out = new Array<number | null>(row.length).fill(null); //= start
  for (let i = 0; i < row.length; i++) {
    const to = (i + by) % row.length;
    out[to] = row[i]; //= put
  }
  return out; //= done
}

# merge.join
function join(left: number[], right: number[]): number[] {
  const out: number[] = []; //= start
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) { //= compare
      out.push(left[i]); //= left
      i++;
    } else {
      out.push(right[j]); //= right
      j++;
    }
  }
  while (i < left.length) {
    out.push(left[i]); //= rest
    i++;
  }
  while (j < right.length) {
    out.push(right[j]); //= rest
    j++;
  }
  return out; //= done
}

# tip-in-and-sort.join
function join(left: number[], right: number[]): number[] {
  const out: number[] = [...left, ...right]; //= tip
  for (let i = 1; i < out.length; i++) {
    for (let j = i; j > 0 && out[j - 1] > out[j]; j--) { //= check
      [out[j - 1], out[j]] = [out[j], out[j - 1]]; //= swap
    }
  }
  return out; //= done
}

# start-over.without
function without(numbers: number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < numbers.length; i++) {
    let product = 1; //= start
    for (let j = 0; j < numbers.length; j++) {
      if (j !== i) {
        product *= numbers[j]; //= times
      }
    }
    out.push(product); //= put
  }
  return out; //= done
}

# there-and-back.without
function without(numbers: number[]): number[] {
  const out: number[] = [];
  let carried = 1;
  for (let i = 0; i < numbers.length; i++) {
    out.push(carried); //= left
    carried *= numbers[i];
  }
  carried = 1; //= turn
  for (let i = numbers.length - 1; i >= 0; i--) {
    out[i] *= carried; //= right
    carried *= numbers[i];
  }
  return out; //= done
}

# each-start.longest
function longest(word: string): number {
  let best = 0;
  for (let start = 0; start < word.length; start++) {
    const seen = new Set<string>(); //= start
    let i = start;
    while (i < word.length && !seen.has(word[i])) {
      seen.add(word[i]); //= add
      i++;
    }
    best = Math.max(best, i - start); //= stop
  }
  return best; //= done
}

# distinct-window.longest
function longest(word: string): number {
  const last = new Map<string, number>();
  let left = 0;
  let best = 0;
  for (let i = 0; i < word.length; i++) {
    const letter = word[i]; //= next
    if (last.has(letter) && last.get(letter)! >= left) {
      left = last.get(letter)! + 1; //= pull
    }
    last.set(letter, i);
    best = Math.max(best, i - left + 1); //= best
  }
  return best; //= done
}

# bubble-sort.sort
function sort(row: number[]): number[] {
  for (let end = row.length - 1; end > 0; end--) {
    let swapped = false; //= pass
    for (let i = 0; i < end; i++) {
      if (row[i] > row[i + 1]) { //= look
        [row[i], row[i + 1]] = [row[i + 1], row[i]]; //= swap
        swapped = true;
      }
    }
    if (!swapped) break; //= early
  }
  return row; //= done
}

# selection-sort.sort
function sort(row: number[]): number[] {
  for (let start = 0; start < row.length - 1; start++) {
    let least = start; //= pass
    for (let i = start + 1; i < row.length; i++) {
      if (row[i] < row[least]) { //= look
        least = i;
      }
    }
    [row[start], row[least]] = [row[least], row[start]]; //= swap
  }
  return row; //= done
}

# insertion-sort.sort
function sort(row: number[]): number[] {
  for (let next = 1; next < row.length; next++) {
    let i = next; //= take
    while (i > 0 && row[i - 1] > row[i]) { //= look
      [row[i - 1], row[i]] = [row[i], row[i - 1]]; //= swap
      i--;
    }
  }
  return row; //= done
}

# merge-sort.sort
function sort(row: number[]): number[] { //= start
  if (row.length < 2) return row;
  const middle = Math.floor(row.length / 2);
  const left = sort(row.slice(0, middle));
  const right = sort(row.slice(middle)); //= halves
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) {
      out.push(left[i]); //= left
      i++;
    } else {
      out.push(right[j]); //= right
      j++;
    }
  }
  return [...out, ...left.slice(i), ...right.slice(j)]; //= done
}

# quick-sort.sort
function part(row: number[], low: number, high: number): void { //= part
  if (low >= high) return;
  const pivot = row[high]; //= pick
  let edge = low;
  for (let i = low; i < high; i++) {
    if (row[i] < pivot) { //= look
      [row[i], row[edge]] = [row[edge], row[i]]; //= swap
      edge++;
    }
  }
  [row[edge], row[high]] = [row[high], row[edge]]; //= home
  part(row, low, edge - 1);
  part(row, edge + 1, high);
}

function sort(row: number[]): number[] {
  part(row, 0, row.length - 1);
  return row; //= done
}
`;
