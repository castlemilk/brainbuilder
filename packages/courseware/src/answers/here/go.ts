/** Worked answers in Go for the problems the page checks itself. */
export const go = String.raw`
# stretch-totals
func countStretches(values []int, target int) int {
	seen := map[int]int{0: 1}
	total, count := 0, 0
	for _, value := range values {
		total += value
		count += seen[total-target]
		seen[total]++
	}
	return count
}

# three-that-cancel
func threeThatCancel(values []int) [][]int {
	list := slices.Clone(values)
	slices.Sort(list)
	out := [][]int{}
	for i := 0; i < len(list)-2 && list[i] <= 0; i++ {
		if i > 0 && list[i] == list[i-1] {
			continue
		}
		left, right := i+1, len(list)-1
		for left < right {
			sum := list[i] + list[left] + list[right]
			if sum < 0 {
				left++
			} else if sum > 0 {
				right--
			} else {
				out = append(out, []int{list[i], list[left], list[right]})
				left++
				right--
				for left < right && list[left] == list[left-1] {
					left++
				}
			}
		}
	}
	return out
}

# widest-tank
func biggestTank(heights []int) int {
	left, right, best := 0, len(heights)-1, 0
	for left < right {
		deep := min(heights[left], heights[right])
		best = max(best, deep*(right-left))
		if heights[left] < heights[right] {
			left++
		} else {
			right--
		}
	}
	return best
}

# zeroes-last
func zeroesLast(values []int) []int {
	list := slices.Clone(values)
	write := 0
	for read := range list {
		if list[read] != 0 {
			list[write], list[read] = list[read], list[write]
			write++
		}
	}
	return list
}

# best-days
func bestDays(takings []int, days int) int {
	total := 0
	for i := 0; i < days; i++ {
		total += takings[i]
	}
	best := total
	for i := days; i < len(takings); i++ {
		total += takings[i] - takings[i-days]
		best = max(best, total)
	}
	return best
}

# shortest-enough
func shortestEnough(values []int, target int) int {
	left, total, best := 0, 0, len(values)+1
	for right, value := range values {
		total += value
		for total >= target {
			best = min(best, right-left+1)
			total -= values[left]
			left++
		}
	}
	if best > len(values) {
		return 0
	}
	return best
}

# all-one-letter
func longestAfterChanges(text string, changes int) int {
	count := make([]int, 26)
	left, best := 0, 0
	for right := range text {
		count[text[right]-'A']++
		for right-left+1-slices.Max(count) > changes {
			count[text[left]-'A']--
			left++
		}
		best = max(best, right-left+1)
	}
	return best
}

# smallest-cover
func smallestCover(text string, wanted string) string {
	need := map[byte]int{}
	for i := range wanted {
		need[wanted[i]]++
	}
	missing, left, from, size := len(wanted), 0, 0, len(text)+1
	for right := range text {
		if need[text[right]] > 0 {
			missing--
		}
		need[text[right]]--
		for missing == 0 {
			if right-left+1 < size {
				size = right - left + 1
				from = left
			}
			need[text[left]]++
			if need[text[left]] > 0 {
				missing++
			}
			left++
		}
	}
	if size > len(text) {
		return ""
	}
	return text[from : from+size]
}

# backwards-sums
func workOut(tokens []string) int {
	pile := []int{}
	for _, token := range tokens {
		if token != "+" && token != "-" && token != "*" && token != "/" {
			value, _ := strconv.Atoi(token)
			pile = append(pile, value)
			continue
		}
		left, right := pile[len(pile)-2], pile[len(pile)-1]
		pile = pile[:len(pile)-2]
		if token == "+" {
			pile = append(pile, left+right)
		} else if token == "-" {
			pile = append(pile, left-right)
		} else if token == "*" {
			pile = append(pile, left*right)
		} else {
			pile = append(pile, left/right)
		}
	}
	return pile[0]
}

# biggest-poster
func biggestPoster(heights []int) int {
	waiting := []int{}
	best := 0
	for i := 0; i <= len(heights); i++ {
		height := 0
		if i < len(heights) {
			height = heights[i]
		}
		for len(waiting) > 0 && heights[waiting[len(waiting)-1]] >= height {
			tall := heights[waiting[len(waiting)-1]]
			waiting = waiting[:len(waiting)-1]
			left := -1
			if len(waiting) > 0 {
				left = waiting[len(waiting)-1]
			}
			best = max(best, tall*(i-left-1))
		}
		waiting = append(waiting, i)
	}
	return best
}

# smallest-boat
func smallestBoat(parcels []int, days int) int {
	daysFor := func(limit int) int {
		used, load := 1, 0
		for _, parcel := range parcels {
			if load+parcel > limit {
				used++
				load = 0
			}
			load += parcel
		}
		return used
	}
	low, high := 0, 0
	for _, parcel := range parcels {
		low = max(low, parcel)
		high += parcel
	}
	for low < high {
		mid := low + (high-low)/2
		if daysFor(mid) <= days {
			high = mid
		} else {
			low = mid + 1
		}
	}
	return low
}

# join-bookings
func joinBookings(bookings [][]int) [][]int {
	inOrder := slices.Clone(bookings)
	sort.Slice(inOrder, func(a, b int) bool { return inOrder[a][0] < inOrder[b][0] })
	out := [][]int{}
	for _, one := range inOrder {
		if len(out) > 0 && one[0] <= out[len(out)-1][1] {
			last := out[len(out)-1]
			last[1] = max(last[1], one[1])
		} else {
			out = append(out, []int{one[0], one[1]})
		}
	}
	return out
}

# rooms-needed
func roomsNeeded(meetings [][]int) int {
	starts, ends := []int{}, []int{}
	for _, one := range meetings {
		starts = append(starts, one[0])
		ends = append(ends, one[1])
	}
	sort.Ints(starts)
	sort.Ints(ends)
	ended, most := 0, 0
	for i, start := range starts {
		for ends[ended] <= start {
			ended++
		}
		most = max(most, i+1-ended)
	}
	return most
}

# drop-from-end
type Node struct {
	value int
	next  *Node
}

func dropFromEnd(first *Node, place int) *Node {
	start := &Node{0, first}
	front, back := start, start
	for i := 0; i < place; i++ {
		front = front.next
	}
	for front.next != nil {
		front = front.next
		back = back.next
	}
	back.next = back.next.next
	return start.next
}

# longest-way
+Node

func longestWay(root *Node) int {
	best := 0
	var deep func(node *Node) int
	deep = func(node *Node) int {
		if node == nil {
			return 0
		}
		left, right := deep(node.left), deep(node.right)
		best = max(best, left+right)
		return 1 + max(left, right)
	}
	deep(root)
	return best
}

# shared-boss
+Node

func find(node *Node, first, second int) *Node {
	if node == nil || node.value == first || node.value == second {
		return node
	}
	left, right := find(node.left, first, second), find(node.right, first, second)
	if left != nil && right != nil {
		return node
	}
	if left != nil {
		return left
	}
	return right
}

func sharedBoss(root *Node, first, second int) int {
	return find(root, first, second).value
}

# tree-rows
+Node

func treeRows(root *Node) [][]int {
	rows := [][]int{}
	waiting := []*Node{}
	if root != nil {
		waiting = append(waiting, root)
	}
	for len(waiting) > 0 {
		row, next := []int{}, []*Node{}
		for _, node := range waiting {
			row = append(row, node.value)
			if node.left != nil {
				next = append(next, node.left)
			}
			if node.right != nil {
				next = append(next, node.right)
			}
		}
		rows = append(rows, row)
		waiting = next
	}
	return rows
}

# most-common
type Entry struct{ value, count int }
type Worst []Entry

func (h Worst) Len() int { return len(h) }
func (h Worst) Less(i, j int) bool {
	if h[i].count != h[j].count {
		return h[i].count < h[j].count
	}
	return h[i].value > h[j].value
}
func (h Worst) Swap(i, j int)   { h[i], h[j] = h[j], h[i] }
func (h *Worst) Push(entry any) { *h = append(*h, entry.(Entry)) }
func (h *Worst) Pop() any {
	last := (*h)[len(*h)-1]
	*h = (*h)[:len(*h)-1]
	return last
}

func mostCommon(values []int, k int) []int {
	counts := map[int]int{}
	for _, value := range values {
		counts[value]++
	}
	best := &Worst{}
	for value, count := range counts {
		heap.Push(best, Entry{value, count})
		if best.Len() > k {
			heap.Pop(best)
		}
	}
	out := make([]int, best.Len())
	for i := len(out) - 1; i >= 0; i-- {
		out[i] = heap.Pop(best).(Entry).value
	}
	return out
}

# running-middle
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

func runningMiddle(values []int) []float64 {
	// The small half is kept as minuses, so its biggest is on top.
	small, big := &Smallest{}, &Smallest{}
	out := []float64{}
	for _, value := range values {
		heap.Push(small, -value)
		heap.Push(big, -heap.Pop(small).(int))
		if big.Len() > small.Len() {
			heap.Push(small, -heap.Pop(big).(int))
		}
		if small.Len() > big.Len() {
			out = append(out, float64(-(*small)[0]))
		} else {
			out = append(out, float64((*big)[0]-(*small)[0])/2)
		}
	}
	return out
}
`;
