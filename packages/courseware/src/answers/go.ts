/** Worked answers in Go. Every one is compiled and run against the examples by `scripts/check-answers.mjs`. */
export const go = String.raw`
# pair-indices
func twoSum(values []int, target int) []int {
	seen := map[int]int{}
	for j, value := range values {
		if i, ok := seen[target-value]; ok {
			return []int{i, j}
		}
		if _, ok := seen[value]; !ok {
			seen[value] = j
		}
	}
	return []int{}
}

# merge-runs
func mergeSortedArrays(left, right []int) []int {
	out := []int{}
	i, j := 0, 0
	for i < len(left) || j < len(right) {
		if j == len(right) || (i < len(left) && left[i] <= right[j]) {
			out = append(out, left[i])
			i++
		} else {
			out = append(out, right[j])
			j++
		}
	}
	return out
}

# deduplicate-run
func deduplicateRun(values []int) []int {
	out := []int{}
	for _, value := range values {
		if len(out) == 0 || out[len(out)-1] != value {
			out = append(out, value)
		}
	}
	return out
}

# rotate-array
func reverse(list []int, from, to int) {
	for from < to {
		list[from], list[to] = list[to], list[from]
		from++
		to--
	}
}

func rotateArray(values []int, steps int) []int {
	n := len(values)
	if n == 0 {
		return values
	}
	k := steps % n
	reverse(values, 0, n-1)
	reverse(values, 0, k-1)
	reverse(values, k, n-1)
	return values
}

# maximum-subarray
func maximumSubarray(values []int) int {
	if len(values) == 0 {
		return 0
	}
	ending, best := values[0], values[0]
	for _, value := range values[1:] {
		ending = max(value, ending+value)
		best = max(best, ending)
	}
	return best
}

# products-without-self
func productsWithoutSelf(values []int) []int {
	out := make([]int, len(values))
	before, after := 1, 1
	for i, value := range values {
		out[i] = before
		before *= value
	}
	for i := len(values) - 1; i >= 0; i-- {
		out[i] *= after
		after *= values[i]
	}
	return out
}

# consecutive-span
func consecutiveSpan(values []int) int {
	have := map[int]bool{}
	for _, value := range values {
		have[value] = true
	}
	best := 0
	for start := range have {
		if have[start-1] {
			continue
		}
		end := start
		for have[end] {
			end++
		}
		best = max(best, end-start)
	}
	return best
}

# clean-palindrome
func usable(letter byte) bool {
	return (letter >= 'a' && letter <= 'z') || (letter >= '0' && letter <= '9')
}

func cleanPalindrome(text string) bool {
	text = strings.ToLower(text)
	a, b := 0, len(text)-1
	for a < b {
		if !usable(text[a]) {
			a++
		} else if !usable(text[b]) {
			b--
		} else if text[a] != text[b] {
			return false
		} else {
			a++
			b--
		}
	}
	return true
}

# first-unique
func firstUnique(text string) int {
	count := map[rune]int{}
	for _, letter := range text {
		count[letter]++
	}
	for i, letter := range text {
		if count[letter] == 1 {
			return i
		}
	}
	return -1
}

# distinct-window
func distinctWindow(text string) int {
	last := map[rune]int{}
	left, best := 0, 0
	for right, letter := range text {
		if at, ok := last[letter]; ok {
			left = max(left, at+1)
		}
		last[letter] = right
		best = max(best, right-left+1)
	}
	return best
}

# run-encoding
type Run struct {
	letter string
	count  int
}

func runEncoding(text string) []Run {
	out := []Run{}
	for i := 0; i < len(text); {
		end := i
		for end < len(text) && text[end] == text[i] {
			end++
		}
		out = append(out, Run{string(text[i]), end - i})
		i = end
	}
	return out
}

# anagram-groups
func anagramGroups(words []string) [][]string {
	groups := [][]string{}
	index := map[string]int{}
	for _, word := range words {
		letters := []byte(word)
		slices.Sort(letters)
		key := string(letters)
		at, ok := index[key]
		if !ok {
			at = len(groups)
			index[key] = at
			groups = append(groups, []string{})
		}
		groups[at] = append(groups[at], word)
	}
	return groups
}

# balanced-brackets
func balancedBrackets(text string) bool {
	pairs := map[rune]rune{')': '(', ']': '[', '}': '{'}
	open := []rune{}
	for _, one := range text {
		wanted, closes := pairs[one]
		if !closes {
			open = append(open, one)
			continue
		}
		if len(open) == 0 || open[len(open)-1] != wanted {
			return false
		}
		open = open[:len(open)-1]
	}
	return len(open) == 0
}

# warmer-days
func warmerDays(readings []int) []int {
	out := make([]int, len(readings))
	waiting := []int{}
	for day, reading := range readings {
		for len(waiting) > 0 && reading > readings[waiting[len(waiting)-1]] {
			cold := waiting[len(waiting)-1]
			waiting = waiting[:len(waiting)-1]
			out[cold] = day - cold
		}
		waiting = append(waiting, day)
	}
	return out
}

# queue-from-stacks
+Op

func queueFromStacks(operations []Op) []any {
	incoming, outgoing := []int{}, []int{}
	out := []any{}
	for _, op := range operations {
		if op.name == "enqueue" {
			incoming = append(incoming, op.values[0])
			out = append(out, nil)
			continue
		}
		if len(outgoing) == 0 {
			for len(incoming) > 0 {
				outgoing = append(outgoing, incoming[len(incoming)-1])
				incoming = incoming[:len(incoming)-1]
			}
		}
		if len(outgoing) == 0 {
			out = append(out, nil)
			continue
		}
		out = append(out, outgoing[len(outgoing)-1])
		if op.name == "dequeue" {
			outgoing = outgoing[:len(outgoing)-1]
		}
	}
	return out
}

# minimum-stack
+Op

func minimumStack(operations []Op) []any {
	values, least := []int{}, []int{}
	out := []any{}
	for _, op := range operations {
		top := len(values) - 1
		if op.name == "push" {
			value := op.values[0]
			values = append(values, value)
			if top >= 0 {
				value = min(value, least[top])
			}
			least = append(least, value)
			out = append(out, nil)
		} else if top < 0 {
			out = append(out, nil)
		} else if op.name == "min" {
			out = append(out, least[top])
		} else {
			out = append(out, values[top])
			if op.name == "pop" {
				values = values[:top]
				least = least[:top]
			}
		}
	}
	return out
}

# reverse-links
+Links

func reverseLinks(list Links) Links {
	previous, current := -1, list.head
	for current != -1 {
		after := list.next[current]
		list.next[current] = previous
		previous, current = current, after
	}
	list.head = previous
	return list
}

# middle-link
+Links

func middleLink(list Links) any {
	slow, fast := list.head, list.head
	for fast != -1 && list.next[fast] != -1 {
		slow = list.next[slow]
		fast = list.next[list.next[fast]]
	}
	if slow == -1 {
		return nil
	}
	return slow
}

# cycle-entry
+Links

func cycleEntry(list Links) any {
	slow, fast := list.head, list.head
	for fast != -1 && list.next[fast] != -1 {
		slow = list.next[slow]
		fast = list.next[list.next[fast]]
		if slow == fast {
			entry := list.head
			for entry != slow {
				entry, slow = list.next[entry], list.next[slow]
			}
			return entry
		}
	}
	return nil
}

# tree-orders
+Node

func visit(node *Node, orders map[string][]int) {
	if node == nil {
		return
	}
	orders["preorder"] = append(orders["preorder"], node.value)
	visit(node.left, orders)
	orders["inorder"] = append(orders["inorder"], node.value)
	visit(node.right, orders)
	orders["postorder"] = append(orders["postorder"], node.value)
}

func treeOrders(root *Node) map[string][]int {
	orders := map[string][]int{"preorder": {}, "inorder": {}, "postorder": {}}
	visit(root, orders)
	return orders
}

# tree-height
+Node

func treeHeight(root *Node) int {
	if root == nil {
		return 0
	}
	return 1 + max(treeHeight(root.left), treeHeight(root.right))
}

# mirror-tree
+Node

func mirrorTree(root *Node) *Node {
	if root == nil {
		return nil
	}
	return &Node{value: root.value, left: mirrorTree(root.right), right: mirrorTree(root.left)}
}

# validate-search-tree
+Node

func fits(node *Node, low, high int) bool {
	if node == nil {
		return true
	}
	if node.value <= low || node.value >= high {
		return false
	}
	return fits(node.left, low, node.value) && fits(node.right, node.value, high)
}

func validateSearchTree(root *Node) bool {
	return fits(root, math.MinInt, math.MaxInt)
}

# closest-search-value
+Node

func closestSearchValue(root *Node, target float64) any {
	if root == nil {
		return nil
	}
	best := root.value
	for node := root; node != nil; {
		value := float64(node.value)
		gap, least := math.Abs(value-target), math.Abs(float64(best)-target)
		if gap < least || (gap == least && node.value < best) {
			best = node.value
		}
		if value == target {
			break
		}
		if target < value {
			node = node.left
		} else {
			node = node.right
		}
	}
	return best
}

# insert-search-value
+Node

func insertSearchValue(root *Node, value int) *Node {
	if root == nil {
		return &Node{value: value}
	}
	if value < root.value {
		root.left = insertSearchValue(root.left, value)
	} else if value > root.value {
		root.right = insertSearchValue(root.right, value)
	}
	return root
}

# left-rotation
+Node

func leftRotation(root *Node) *Node {
	if root == nil || root.right == nil {
		return root
	}
	pivot := root.right
	root.right = pivot.left
	pivot.left = root
	return pivot
}

# kth-largest
type Smallest []int

func (h Smallest) Len() int           { return len(h) }
func (h Smallest) Less(i, j int) bool { return h[i] < h[j] }
func (h Smallest) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *Smallest) Push(value any)    { *h = append(*h, value.(int)) }
func (h *Smallest) Pop() any {
	last := (*h)[len(*h)-1]
	*h = (*h)[:len(*h)-1]
	return last
}

func kthLargest(values []int, k int) int {
	biggest := &Smallest{}
	for _, value := range values {
		heap.Push(biggest, value)
		if biggest.Len() > k {
			heap.Pop(biggest)
		}
	}
	return (*biggest)[0]
}

# merge-streams
type Front struct{ value, from, at int }
type Fronts []Front

func (h Fronts) Len() int           { return len(h) }
func (h Fronts) Less(i, j int) bool { return h[i].value < h[j].value }
func (h Fronts) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *Fronts) Push(front any)    { *h = append(*h, front.(Front)) }
func (h *Fronts) Pop() any {
	last := (*h)[len(*h)-1]
	*h = (*h)[:len(*h)-1]
	return last
}

func mergeStreams(streams [][]int) []int {
	fronts := &Fronts{}
	for i, stream := range streams {
		if len(stream) > 0 {
			heap.Push(fronts, Front{stream[0], i, 0})
		}
	}
	out := []int{}
	for fronts.Len() > 0 {
		front := heap.Pop(fronts).(Front)
		out = append(out, front.value)
		stream, next := streams[front.from], front.at+1
		if next < len(stream) {
			heap.Push(fronts, Front{stream[next], front.from, next})
		}
	}
	return out
}

# hop-distances
func hopDistances(numNodes int, edges [][]int, source int) []int {
	next := make([][]int, numNodes)
	for _, edge := range edges {
		next[edge[0]] = append(next[edge[0]], edge[1])
	}
	distances := make([]int, numNodes)
	for i := range distances {
		distances[i] = -1
	}
	distances[source] = 0
	queue := []int{source}
	for len(queue) > 0 {
		here := queue[0]
		queue = queue[1:]
		for _, there := range next[here] {
			if distances[there] != -1 {
				continue
			}
			distances[there] = distances[here] + 1
			queue = append(queue, there)
		}
	}
	return distances
}

# depth-first-order
func depthFirstOrder(numNodes int, edges [][]int, source int) []int {
	next := make([][]int, numNodes)
	for _, edge := range edges {
		next[edge[0]] = append(next[edge[0]], edge[1])
	}
	seen := make([]bool, numNodes)
	out := []int{}
	var visit func(here int)
	visit = func(here int) {
		if seen[here] {
			return
		}
		seen[here] = true
		out = append(out, here)
		for _, there := range next[here] {
			visit(there)
		}
	}
	visit(source)
	return out
}

# count-islands
func sink(grid [][]int, row, col int) {
	if row < 0 || row >= len(grid) || col < 0 || col >= len(grid[0]) || grid[row][col] == 0 {
		return
	}
	grid[row][col] = 0
	sink(grid, row-1, col)
	sink(grid, row+1, col)
	sink(grid, row, col-1)
	sink(grid, row, col+1)
}

func countIslands(grid [][]int) int {
	count := 0
	for row := range grid {
		for col := range grid[row] {
			if grid[row][col] == 0 {
				continue
			}
			count++
			sink(grid, row, col)
		}
	}
	return count
}

# weighted-distances
func shortestDistances(numNodes int, edges [][]int, source int) []int {
	roads := make([][][]int, numNodes)
	for _, edge := range edges {
		roads[edge[0]] = append(roads[edge[0]], edge)
	}
	distances := make([]int, numNodes)
	for i := range distances {
		distances[i] = -1
	}
	distances[source] = 0
	settled := make([]bool, numNodes)
	for {
		here := -1
		for i, far := range distances {
			if !settled[i] && far != -1 && (here == -1 || far < distances[here]) {
				here = i
			}
		}
		if here == -1 {
			return distances
		}
		settled[here] = true
		for _, road := range roads[here] {
			there, far := road[1], distances[here]+road[2]
			if distances[there] == -1 || far < distances[there] {
				distances[there] = far
			}
		}
	}
}

# dependency-order
func topoOrder(numNodes int, edges [][]int) []int {
	next := make([][]int, numNodes)
	waiting := make([]int, numNodes)
	for _, edge := range edges {
		next[edge[0]] = append(next[edge[0]], edge[1])
		waiting[edge[1]]++
	}
	order := []int{}
	for i, count := range waiting {
		if count == 0 {
			order = append(order, i)
		}
	}
	for at := 0; at < len(order); at++ {
		for _, there := range next[order[at]] {
			waiting[there]--
			if waiting[there] == 0 {
				order = append(order, there)
			}
		}
	}
	if len(order) != numNodes {
		return []int{}
	}
	return order
}

# linear-lookup
func linearLookup(values []int, target int) int {
	for i, value := range values {
		if value == target {
			return i
		}
	}
	return -1
}

# binary-first
func binaryFirst(values []int, target int) int {
	low, high := 0, len(values)
	for low < high {
		mid := low + (high-low)/2
		if values[mid] >= target {
			high = mid
		} else {
			low = mid + 1
		}
	}
	if low < len(values) && values[low] == target {
		return low
	}
	return -1
}

# jump-lookup
func jumpLookup(values []int, target int) int {
	n := len(values)
	if n == 0 {
		return -1
	}
	width, start := int(math.Sqrt(float64(n))), 0
	for start+width < n && values[start+width-1] < target {
		start += width
	}
	for i := start; i < n && values[i] <= target; i++ {
		if values[i] == target {
			return i
		}
	}
	return -1
}

# rotated-lookup
func rotatedLookup(values []int, target int) int {
	low, high := 0, len(values)-1
	for low <= high {
		mid := low + (high-low)/2
		if values[mid] == target {
			return mid
		}
		if values[low] <= values[mid] {
			if values[low] <= target && target < values[mid] {
				high = mid - 1
			} else {
				low = mid + 1
			}
		} else {
			if values[mid] < target && target <= values[high] {
				low = mid + 1
			} else {
				high = mid - 1
			}
		}
	}
	return -1
}

# bubble-sort
func bubbleSort(values []int) []int {
	for end := len(values) - 1; end > 0; end-- {
		swapped := false
		for i := 0; i < end; i++ {
			if values[i] > values[i+1] {
				values[i], values[i+1] = values[i+1], values[i]
				swapped = true
			}
		}
		if !swapped {
			break
		}
	}
	return values
}

# merge-sort
func mergeSort(values []int) []int {
	if len(values) < 2 {
		return values
	}
	mid := len(values) / 2
	left, right := mergeSort(values[:mid]), mergeSort(values[mid:])
	out := []int{}
	i, j := 0, 0
	for i < len(left) || j < len(right) {
		if j == len(right) || (i < len(left) && left[i] <= right[j]) {
			out = append(out, left[i])
			i++
		} else {
			out = append(out, right[j])
			j++
		}
	}
	return out
}

# quick-sort
func sortPart(list []int, low, high int) {
	if low >= high {
		return
	}
	pivot := list[low+(high-low)/2]
	i, j := low, high
	for i <= j {
		for list[i] < pivot {
			i++
		}
		for list[j] > pivot {
			j--
		}
		if i > j {
			break
		}
		list[i], list[j] = list[j], list[i]
		i++
		j--
	}
	sortPart(list, low, j)
	sortPart(list, i, high)
}

func quickSort(values []int) []int {
	sortPart(values, 0, len(values)-1)
	return values
}

# target-subsets
func subsetsWithSum(nums []int, target int) [][]int {
	out := [][]int{}
	picks := []int{}
	var visit func(i, left int)
	visit = func(i, left int) {
		if left == 0 {
			out = append(out, slices.Clone(picks))
			return
		}
		if left < 0 || i == len(nums) {
			return
		}
		picks = append(picks, nums[i])
		visit(i+1, left-nums[i])
		picks = picks[:len(picks)-1]
		visit(i+1, left)
	}
	visit(0, target)
	return out
}

# unique-permutations
func uniquePermutations(values []int) [][]int {
	slices.Sort(values)
	used := make([]bool, len(values))
	path := []int{}
	out := [][]int{}
	var visit func()
	visit = func() {
		if len(path) == len(values) {
			out = append(out, slices.Clone(path))
			return
		}
		for i, value := range values {
			if used[i] || (i > 0 && value == values[i-1] && !used[i-1]) {
				continue
			}
			used[i] = true
			path = append(path, value)
			visit()
			path = path[:len(path)-1]
			used[i] = false
		}
	}
	visit()
	return out
}

# queen-placements
func safe(path []int, col int) bool {
	for above, other := range path {
		down := len(path) - above
		if other == col || other == col-down || other == col+down {
			return false
		}
	}
	return true
}

func queenPlacements(size int) [][]int {
	path := []int{}
	out := [][]int{}
	var place func()
	place = func() {
		if len(path) == size {
			out = append(out, slices.Clone(path))
			return
		}
		for col := 0; col < size; col++ {
			if !safe(path, col) {
				continue
			}
			path = append(path, col)
			place()
			path = path[:len(path)-1]
		}
	}
	place()
	return out
}

# fibonacci-value
func fibonacciValue(n int) int {
	previous, current := 0, 1
	for i := 0; i < n; i++ {
		previous, current = current, previous+current
	}
	return previous
}

# zero-one-knapsack
func knapsack(weights, values []int, capacity int) int {
	best := make([]int, capacity+1)
	for i, weight := range weights {
		for room := capacity; room >= weight; room-- {
			best[room] = max(best[room], best[room-weight]+values[i])
		}
	}
	return best[capacity]
}

# common-subsequence
func commonSubsequence(a, b string) int {
	best := make([][]int, len(a)+1)
	for i := range best {
		best[i] = make([]int, len(b)+1)
	}
	for i := 1; i <= len(a); i++ {
		for j := 1; j <= len(b); j++ {
			if a[i-1] == b[j-1] {
				best[i][j] = best[i-1][j-1] + 1
			} else {
				best[i][j] = max(best[i-1][j], best[i][j-1])
			}
		}
	}
	return best[len(a)][len(b)]
}

# fewest-coins
func coinChangeMin(coins []int, amount int) int {
	fewest := make([]int, amount+1)
	for total := 1; total <= amount; total++ {
		fewest[total] = amount + 1
		for _, coin := range coins {
			if coin <= total {
				fewest[total] = min(fewest[total], fewest[total-coin]+1)
			}
		}
	}
	if fewest[amount] > amount {
		return -1
	}
	return fewest[amount]
}

# edit-distance
func editDistance(a, b string) int {
	steps := make([][]int, len(a)+1)
	for i := range steps {
		steps[i] = make([]int, len(b)+1)
		for j := range steps[i] {
			if i == 0 || j == 0 {
				steps[i][j] = i + j
			} else if a[i-1] == b[j-1] {
				steps[i][j] = steps[i-1][j-1]
			} else {
				steps[i][j] = 1 + min(steps[i-1][j-1], steps[i-1][j], steps[i][j-1])
			}
		}
	}
	return steps[len(a)][len(b)]
}

# obstacle-paths
func obstaclePaths(grid [][]int) int {
	if len(grid) == 0 || len(grid[0]) == 0 {
		return 0
	}
	ways := make([]int, len(grid[0]))
	ways[0] = 1
	for _, row := range grid {
		for col, stone := range row {
			if stone == 1 {
				ways[col] = 0
			} else if col > 0 {
				ways[col] += ways[col-1]
			}
		}
	}
	return ways[len(ways)-1]
}

# word-segmentation
func wordSegmentation(text string, words []string) bool {
	reach := make([]bool, len(text)+1)
	reach[0] = true
	for i := range text {
		if !reach[i] {
			continue
		}
		for _, word := range words {
			if strings.HasPrefix(text[i:], word) {
				reach[i+len(word)] = true
			}
		}
	}
	return reach[len(text)]
}

# meeting-schedule
type Meeting struct{ start, end int }

func maxMeetings(start []int, end []int) int {
	meetings := []Meeting{}
	for i := range start {
		meetings = append(meetings, Meeting{start[i], end[i]})
	}
	slices.SortFunc(meetings, func(a, b Meeting) int {
		if a.end != b.end {
			return a.end - b.end
		}
		return a.start - b.start
	})
	count, last := 0, math.MinInt
	for _, meeting := range meetings {
		if meeting.start >= last {
			count++
			last = meeting.end
		}
	}
	return count
}

# jump-reachability
func jumpReachability(jumps []int) bool {
	farthest := 0
	for i, jump := range jumps {
		if i > farthest {
			return false
		}
		farthest = max(farthest, i+jump)
	}
	return len(jumps) > 0
}

# prefix-suggestions
type Letter struct {
	ends bool
	next map[byte]*Letter
}

func newLetter() *Letter {
	return &Letter{next: map[byte]*Letter{}}
}

func collect(node *Letter, text string, limit int, out *[]string) {
	if len(*out) >= limit {
		return
	}
	if node.ends {
		*out = append(*out, text)
	}
	for letter := byte('a'); letter <= 'z'; letter++ {
		if child, ok := node.next[letter]; ok {
			collect(child, text+string(letter), limit, out)
		}
	}
}

func prefixSuggestions(words []string, prefix string, limit int) []string {
	root := newLetter()
	for _, word := range words {
		node := root
		for i := 0; i < len(word); i++ {
			if node.next[word[i]] == nil {
				node.next[word[i]] = newLetter()
			}
			node = node.next[word[i]]
		}
		node.ends = true
	}
	out := []string{}
	node := root
	for i := 0; i < len(prefix); i++ {
		node = node.next[prefix[i]]
		if node == nil {
			return out
		}
	}
	collect(node, prefix, limit, &out)
	return out
}

# connected-components
func find(parent []int, one int) int {
	for parent[one] != one {
		parent[one] = parent[parent[one]]
		one = parent[one]
	}
	return one
}

func countComponents(n int, edges [][]int) int {
	parent := make([]int, n)
	for i := range parent {
		parent[i] = i
	}
	count := n
	for _, edge := range edges {
		a, b := find(parent, edge[0]), find(parent, edge[1])
		if a != b {
			parent[b] = a
			count--
		}
	}
	return count
}

# first-redundant-edge
func find(parent []int, one int) int {
	for parent[one] != one {
		parent[one] = parent[parent[one]]
		one = parent[one]
	}
	return one
}

func firstRedundantEdge(n int, edges [][]int) []int {
	parent := make([]int, n)
	for i := range parent {
		parent[i] = i
	}
	for _, edge := range edges {
		a, b := find(parent, edge[0]), find(parent, edge[1])
		if a == b {
			return edge
		}
		parent[b] = a
	}
	return []int{}
}

# least-recent-cache
+Op

func leastRecentCache(capacity int, operations []Op) []any {
	cache, used := map[int]int{}, map[int]int{}
	out := []any{}
	for time, op := range operations {
		key := op.values[0]
		if op.name == "get" {
			value, ok := cache[key]
			if !ok {
				value = -1
			} else {
				used[key] = time
			}
			out = append(out, value)
			continue
		}
		cache[key] = op.values[1]
		used[key] = time
		if len(cache) > capacity {
			oldest := key
			for other, when := range used {
				if when < used[oldest] {
					oldest = other
				}
			}
			delete(cache, oldest)
			delete(used, oldest)
		}
		out = append(out, nil)
	}
	return out
}

# mutable-range-sums
+Op

func add(tree []int, index, change int) {
	for i := index + 1; i < len(tree); i += i & -i {
		tree[i] += change
	}
}

func before(tree []int, end int) int {
	total := 0
	for i := end; i > 0; i -= i & -i {
		total += tree[i]
	}
	return total
}

func mutableRangeSums(values []int, operations []Op) []any {
	tree := make([]int, len(values)+1)
	for i, value := range values {
		add(tree, i, value)
	}
	out := []any{}
	for _, op := range operations {
		a, b := op.values[0], op.values[1]
		if op.name == "set" {
			add(tree, a, b-values[a])
			values[a] = b
			out = append(out, nil)
		} else {
			out = append(out, before(tree, b+1)-before(tree, a))
		}
	}
	return out
}

# search-path
+Node

func insert(node *Node, value int) *Node {
	if node == nil {
		return &Node{value: value}
	}
	if value < node.value {
		node.left = insert(node.left, value)
	} else if value > node.value {
		node.right = insert(node.right, value)
	}
	return node
}

func searchPath(values []int, target int) []int {
	var root *Node
	for _, value := range values {
		root = insert(root, value)
	}
	out := []int{}
	for node := root; node != nil; {
		out = append(out, node.value)
		if node.value == target {
			break
		}
		if target < node.value {
			node = node.left
		} else {
			node = node.right
		}
	}
	return out
}
`;
