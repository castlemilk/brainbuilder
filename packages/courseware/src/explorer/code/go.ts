/** The explorer's code in Go, by entry and act. It keeps the same marks as the JavaScript, so the same words go with it. */
export const go = String.raw`
# linear-search.find
func find(numbers []int, wanted int) int { //= start
	for i := 0; i < len(numbers); i++ {
		if numbers[i] == wanted { //= look
			return i //= found
		}
	}
	return -1 //= none
}

# binary-search.find
func find(numbers []int, wanted int) int {
	low := 0
	high := len(numbers) - 1 //= start
	for low <= high {
		mid := (low + high) / 2
		if numbers[mid] == wanted { //= look
			return mid //= found
		}
		if numbers[mid] < wanted {
			low = mid + 1 //= right
		} else {
			high = mid - 1 //= left
		}
	}
	return -1 //= none
}

# jump-search.find
func find(numbers []int, wanted int) int {
	leap := int(math.Sqrt(float64(len(numbers)))) //= start
	start := 0
	end := leap
	for end < len(numbers) && numbers[end-1] < wanted { //= leap
		start = end
		end = start + leap
	}
	for i := start; i < end && i < len(numbers); i++ {
		if numbers[i] == wanted { //= look
			return i //= found
		}
	}
	return -1 //= none
}

# array.put
func putIn(row []int, place, value int) []int { //= start
	row = append(row, 0) //= room
	for i := len(row) - 1; i > place; i-- {
		row[i] = row[i-1] //= shift
	}
	row[place] = value //= put
	return row
}

# array.take
func takeOut(row []int, place int) []int { //= start
	for i := place; i < len(row)-1; i++ {
		row[i] = row[i+1] //= shift
	}
	row = row[:len(row)-1] //= end
	return row
}

# array.read
func read(row []int, place int) int { //= start
	found := row[place] //= found
	return found
}

# linked-list.put
type Node struct {
	value int
	next  *Node
}

func putIn(first *Node, place, value int) *Node { //= start
	if first == nil || place == 0 { //= front
		return &Node{value, first} //= first
	}
	before := first
	for i := 0; i < place-1; i++ {
		before = before.next //= walk
	}
	fresh := &Node{value, before.next} //= fresh
	before.next = fresh //= join
	return first
}

# linked-list.take
type Node struct {
	value int
	next  *Node
}

func takeOut(first *Node, place int) *Node { //= start
	if place == 0 {
		return first.next //= front
	}
	before := first
	for i := 0; i < place-1; i++ {
		before = before.next //= walk
	}
	before.next = before.next.next //= skip
	return first
}

# linked-list.read
type Node struct {
	value int
	next  *Node
}

func read(first *Node, place int) int { //= start
	node := first
	for i := 0; i < place; i++ {
		node = node.next //= walk
	}
	return node.value //= found
}

# every-pair.pair
func pair(numbers []int, wanted int) []int { //= start
	for i := 0; i < len(numbers); i++ {
		for j := i + 1; j < len(numbers); j++ {
			if numbers[i]+numbers[j] == wanted { //= try
				return []int{i, j} //= found
			}
		}
	}
	return []int{} //= none
}

# two-fingers.pair
func pair(numbers []int, wanted int) []int {
	left := 0
	right := len(numbers) - 1 //= start
	for left < right {
		sum := numbers[left] + numbers[right] //= add
		if sum == wanted {
			return []int{left, right} //= found
		}
		if sum < wanted {
			left++ //= up
		} else {
			right-- //= down
		}
	}
	return []int{} //= none
}

# remember.pair
func pair(numbers []int, wanted int) []int {
	seen := map[int]int{} //= start
	for i := 0; i < len(numbers); i++ {
		partner := wanted - numbers[i] //= need
		place, ok := seen[partner]
		if ok { //= been
			return []int{place, i} //= found
		}
		seen[numbers[i]] = i //= note
	}
	return []int{} //= none
}

# add-each-stretch.best
func best(numbers []int, size int) int {
	most := math.MinInt
	for start := 0; start+size <= len(numbers); start++ {
		total := 0 //= start
		for i := start; i < start+size; i++ {
			total += numbers[i] //= add
		}
		if total > most { //= better
			most = total
		}
	}
	return most //= done
}

# sliding-window.best
func best(numbers []int, size int) int {
	total := 0
	most := math.MinInt
	for i := 0; i < len(numbers); i++ {
		total += numbers[i] //= in
		if i >= size {
			total -= numbers[i-size] //= out
		}
		if i >= size-1 && total > most {
			most = total //= better
		}
	}
	return most //= done
}

# turn-one-at-a-time.turn
func turn(row []int, by int) []int {
	for turns := 0; turns < by; turns++ {
		last := row[len(row)-1] //= lift
		for i := len(row) - 1; i > 0; i-- {
			row[i] = row[i-1] //= shift
		}
		row[0] = last //= front
	}
	return row //= done
}

# three-flips.turn
func flip(row []int, left, right int) { //= flip
	for left < right {
		row[left], row[right] = row[right], row[left] //= swap
		left++
		right--
	}
}

func turn(row []int, by int) []int {
	k := by % len(row) //= start
	flip(row, 0, len(row)-1)
	flip(row, 0, k-1)
	flip(row, k, len(row)-1)
	return row //= done
}

# second-row.turn
func turn(row []int, by int) []int {
	out := make([]int, len(row)) //= start
	for i := 0; i < len(row); i++ {
		to := (i + by) % len(row)
		out[to] = row[i] //= put
	}
	return out //= done
}

# merge.join
func join(left, right []int) []int {
	out := []int{} //= start
	i := 0
	j := 0
	for i < len(left) && j < len(right) {
		if left[i] <= right[j] { //= compare
			out = append(out, left[i]) //= left
			i++
		} else {
			out = append(out, right[j]) //= right
			j++
		}
	}
	for i < len(left) {
		out = append(out, left[i]) //= rest
		i++
	}
	for j < len(right) {
		out = append(out, right[j]) //= rest
		j++
	}
	return out //= done
}

# tip-in-and-sort.join
func join(left, right []int) []int {
	out := slices.Concat(left, right) //= tip
	for i := 1; i < len(out); i++ {
		for j := i; j > 0 && out[j-1] > out[j]; j-- { //= check
			out[j-1], out[j] = out[j], out[j-1] //= swap
		}
	}
	return out //= done
}

# start-over.without
func without(numbers []int) []int {
	out := []int{}
	for i := 0; i < len(numbers); i++ {
		product := 1 //= start
		for j := 0; j < len(numbers); j++ {
			if j != i {
				product *= numbers[j] //= times
			}
		}
		out = append(out, product) //= put
	}
	return out //= done
}

# there-and-back.without
func without(numbers []int) []int {
	out := []int{}
	carried := 1
	for i := 0; i < len(numbers); i++ {
		out = append(out, carried) //= left
		carried *= numbers[i]
	}
	carried = 1 //= turn
	for i := len(numbers) - 1; i >= 0; i-- {
		out[i] *= carried //= right
		carried *= numbers[i]
	}
	return out //= done
}

# each-start.longest
func longest(word string) int {
	best := 0
	for start := 0; start < len(word); start++ {
		seen := map[byte]bool{} //= start
		i := start
		for i < len(word) && !seen[word[i]] {
			seen[word[i]] = true //= add
			i++
		}
		best = max(best, i-start) //= stop
	}
	return best //= done
}

# distinct-window.longest
func longest(word string) int {
	last := map[byte]int{}
	left := 0
	best := 0
	for i := 0; i < len(word); i++ {
		letter := word[i] //= next
		at, ok := last[letter]
		if ok && at >= left {
			left = at + 1 //= pull
		}
		last[letter] = i
		best = max(best, i-left+1) //= best
	}
	return best //= done
}

# bubble-sort.sort
func sort(row []int) []int {
	for end := len(row) - 1; end > 0; end-- {
		swapped := false //= pass
		for i := 0; i < end; i++ {
			if row[i] > row[i+1] { //= look
				row[i], row[i+1] = row[i+1], row[i] //= swap
				swapped = true
			}
		}
		if !swapped { //= early
			break
		}
	}
	return row //= done
}

# selection-sort.sort
func sort(row []int) []int {
	for start := 0; start < len(row)-1; start++ {
		least := start //= pass
		for i := start + 1; i < len(row); i++ {
			if row[i] < row[least] { //= look
				least = i
			}
		}
		row[start], row[least] = row[least], row[start] //= swap
	}
	return row //= done
}

# insertion-sort.sort
func sort(row []int) []int {
	for next := 1; next < len(row); next++ {
		i := next //= take
		for i > 0 && row[i-1] > row[i] { //= look
			row[i-1], row[i] = row[i], row[i-1] //= swap
			i--
		}
	}
	return row //= done
}

# merge-sort.sort
func sort(row []int) []int { //= start
	if len(row) < 2 {
		return row
	}
	middle := len(row) / 2
	left := sort(row[:middle])
	right := sort(row[middle:]) //= halves
	out := []int{}
	i := 0
	j := 0
	for i < len(left) && j < len(right) {
		if left[i] <= right[j] {
			out = append(out, left[i]) //= left
			i++
		} else {
			out = append(out, right[j]) //= right
			j++
		}
	}
	return slices.Concat(out, left[i:], right[j:]) //= done
}

# quick-sort.sort
func part(row []int, low, high int) { //= part
	if low >= high {
		return
	}
	pivot := row[high] //= pick
	edge := low
	for i := low; i < high; i++ {
		if row[i] < pivot { //= look
			row[i], row[edge] = row[edge], row[i] //= swap
			edge++
		}
	}
	row[edge], row[high] = row[high], row[edge] //= home
	part(row, low, edge-1)
	part(row, edge+1, high)
}

func sort(row []int) []int {
	part(row, 0, len(row)-1)
	return row //= done
}
`;
