/** Worked answers in Python, written the way you'd put them on a whiteboard. */
export const python = String.raw`
# pair-indices
def twoSum(values, target):
    seen = {}
    for j, value in enumerate(values):
        wanted = target - value
        if wanted in seen:
            return [seen[wanted], j]
        if value not in seen:
            seen[value] = j
    return []

# merge-runs
def mergeSortedArrays(left, right):
    out = []
    i = j = 0
    while i < len(left) or j < len(right):
        if j == len(right) or (i < len(left) and left[i] <= right[j]):
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out

# deduplicate-run
def deduplicateRun(values):
    out = []
    for value in values:
        if not out or out[-1] != value:
            out.append(value)
    return out

# rotate-array
def reverse(items, start, end):
    while start < end:
        items[start], items[end] = items[end], items[start]
        start += 1
        end -= 1

def rotateArray(values, steps):
    out = values[:]
    n = len(out)
    if n == 0:
        return out
    k = steps % n
    reverse(out, 0, n - 1)
    reverse(out, 0, k - 1)
    reverse(out, k, n - 1)
    return out

# maximum-subarray
def maximumSubarray(values):
    if not values:
        return 0
    ending = best = values[0]
    for i in range(1, len(values)):
        ending = max(values[i], ending + values[i])
        best = max(best, ending)
    return best

# products-without-self
def productsWithoutSelf(values):
    out = [1] * len(values)
    before = after = 1
    for i in range(len(values)):
        out[i] = before
        before *= values[i]
    for i in range(len(values) - 1, -1, -1):
        out[i] *= after
        after *= values[i]
    return out

# consecutive-span
def consecutiveSpan(values):
    have = set(values)
    best = 0
    for start in have:
        if start - 1 in have:
            continue
        end = start
        while end in have:
            end += 1
        best = max(best, end - start)
    return best

# clean-palindrome
def cleanPalindrome(text):
    clean = [letter for letter in text.lower() if letter.isalnum()]
    left = 0
    right = len(clean) - 1
    while left < right:
        if clean[left] != clean[right]:
            return False
        left += 1
        right -= 1
    return True

# first-unique
def firstUnique(text):
    count = {}
    for letter in text:
        count[letter] = count.get(letter, 0) + 1
    for i, letter in enumerate(text):
        if count[letter] == 1:
            return i
    return -1

# distinct-window
def distinctWindow(text):
    last = {}
    left = best = 0
    for right, letter in enumerate(text):
        if letter in last:
            left = max(left, last[letter] + 1)
        last[letter] = right
        best = max(best, right - left + 1)
    return best

# run-encoding
def runEncoding(text):
    out = []
    for letter in text:
        if out and out[-1][0] == letter:
            out[-1][1] += 1
        else:
            out.append([letter, 1])
    return out

# anagram-groups
def letterCounts(word):
    counts = [0] * 26
    for letter in word:
        counts[ord(letter) - ord("a")] += 1
    return tuple(counts)

def anagramGroups(words):
    groups = {}
    for word in words:
        key = letterCounts(word)
        if key not in groups:
            groups[key] = []
        groups[key].append(word)
    return list(groups.values())

# balanced-brackets
def balancedBrackets(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    opened = []
    for bracket in text:
        if bracket not in pairs:
            opened.append(bracket)
        elif not opened or opened.pop() != pairs[bracket]:
            return False
    return not opened

# warmer-days
def warmerDays(readings):
    out = [0] * len(readings)
    waiting = []
    for day, reading in enumerate(readings):
        while waiting and reading > readings[waiting[-1]]:
            cold = waiting.pop()
            out[cold] = day - cold
        waiting.append(day)
    return out

# queue-from-stacks
def queueFromStacks(operations):
    incoming = []
    outgoing = []
    out = []
    for operation in operations:
        name = operation[0]
        if name == "enqueue":
            incoming.append(operation[1])
            out.append(None)
            continue
        if not outgoing:
            while incoming:
                outgoing.append(incoming.pop())
        if not outgoing:
            out.append(None)
        elif name == "peek":
            out.append(outgoing[-1])
        else:
            out.append(outgoing.pop())
    return out

# minimum-stack
def minimumStack(operations):
    values = []
    least = []
    out = []
    for operation in operations:
        name = operation[0]
        if name == "push":
            value = operation[1]
            values.append(value)
            least.append(min(value, least[-1]) if least else value)
            out.append(None)
        elif not values:
            out.append(None)
        elif name == "min":
            out.append(least[-1])
        elif name == "top":
            out.append(values[-1])
        else:
            least.pop()
            out.append(values.pop())
    return out

# reverse-links
def reverseLinks(list):
    values = list["values"][:]
    links = list["next"][:]
    previous = None
    current = list["head"]
    while current is not None:
        after = links[current]
        links[current] = previous
        previous = current
        current = after
    return {"values": values, "next": links, "head": previous}

# middle-link
def middleLink(list):
    links = list["next"]
    slow = fast = list["head"]
    while fast is not None and links[fast] is not None:
        slow = links[slow]
        fast = links[links[fast]]
    return slow

# cycle-entry
def cycleEntry(list):
    links = list["next"]
    slow = fast = list["head"]
    while fast is not None and links[fast] is not None:
        slow = links[slow]
        fast = links[links[fast]]
        if slow == fast:
            entry = list["head"]
            while entry != slow:
                entry = links[entry]
                slow = links[slow]
            return entry
    return None

# tree-orders
def treeOrders(root):
    preorder = []
    inorder = []
    postorder = []

    def visit(node):
        if node is None:
            return
        preorder.append(node["value"])
        visit(node["left"])
        inorder.append(node["value"])
        visit(node["right"])
        postorder.append(node["value"])

    visit(root)
    return {"preorder": preorder, "inorder": inorder, "postorder": postorder}

# tree-height
def treeHeight(root):
    if root is None:
        return 0
    return 1 + max(treeHeight(root["left"]), treeHeight(root["right"]))

# mirror-tree
def mirrorTree(root):
    if root is None:
        return None
    left = mirrorTree(root["right"])
    right = mirrorTree(root["left"])
    return {"value": root["value"], "left": left, "right": right}

# validate-search-tree
def fits(node, low, high):
    if node is None:
        return True
    value = node["value"]
    if value <= low or value >= high:
        return False
    return fits(node["left"], low, value) and fits(node["right"], value, high)

def validateSearchTree(root):
    return fits(root, float("-inf"), float("inf"))

# closest-search-value
def closestSearchValue(root, target):
    if root is None:
        return None
    best = root["value"]
    node = root
    while node is not None:
        value = node["value"]
        gap = abs(value - target)
        least = abs(best - target)
        if gap < least or (gap == least and value < best):
            best = value
        if value == target:
            break
        node = node["left"] if target < value else node["right"]
    return best

# insert-search-value
def insertSearchValue(root, value):
    if root is None:
        return {"value": value, "left": None, "right": None}
    left = root["left"]
    right = root["right"]
    if value < root["value"]:
        left = insertSearchValue(left, value)
    elif value > root["value"]:
        right = insertSearchValue(right, value)
    return {"value": root["value"], "left": left, "right": right}

# left-rotation
def leftRotation(root):
    if root is None or root["right"] is None:
        return root
    pivot = root["right"]
    left = {"value": root["value"], "left": root["left"], "right": pivot["left"]}
    return {"value": pivot["value"], "left": left, "right": pivot["right"]}

# kth-largest
import heapq

def kthLargest(values, k):
    heap = []
    for value in values:
        heapq.heappush(heap, value)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]

# merge-streams
import heapq

def mergeStreams(streams):
    heap = []
    for which, stream in enumerate(streams):
        if stream:
            heapq.heappush(heap, (stream[0], which, 0))
    out = []
    while heap:
        value, which, i = heapq.heappop(heap)
        out.append(value)
        i += 1
        if i < len(streams[which]):
            heapq.heappush(heap, (streams[which][i], which, i))
    return out

# hop-distances
from collections import deque

def hopDistances(numNodes, edges, source):
    neighbors = [[] for _ in range(numNodes)]
    for start, end in edges:
        neighbors[start].append(end)
    distances = [-1] * numNodes
    distances[source] = 0
    queue = deque([source])
    while queue:
        here = queue.popleft()
        for there in neighbors[here]:
            if distances[there] == -1:
                distances[there] = distances[here] + 1
                queue.append(there)
    return distances

# depth-first-order
def depthFirstOrder(numNodes, edges, source):
    neighbors = [[] for _ in range(numNodes)]
    for start, end in edges:
        neighbors[start].append(end)
    seen = set()
    order = []
    waiting = [source]
    while waiting:
        here = waiting.pop()
        if here in seen:
            continue
        seen.add(here)
        order.append(here)
        for there in reversed(neighbors[here]):
            if there not in seen:
                waiting.append(there)
    return order

# count-islands
def sink(grid, row, col):
    grid[row][col] = 0
    waiting = [(row, col)]
    while waiting:
        row, col = waiting.pop()
        sides = [(row - 1, col), (row + 1, col), (row, col - 1), (row, col + 1)]
        for r, c in sides:
            inside = 0 <= r < len(grid) and 0 <= c < len(grid[0])
            if inside and grid[r][c] == 1:
                grid[r][c] = 0
                waiting.append((r, c))

def countIslands(grid):
    left = [row[:] for row in grid]
    count = 0
    for row in range(len(left)):
        for col in range(len(left[row])):
            if left[row][col] == 1:
                count += 1
                sink(left, row, col)
    return count

# weighted-distances
def shortestDistances(numNodes, edges, source):
    roads = [[] for _ in range(numNodes)]
    for start, end, length in edges:
        roads[start].append((end, length))
    distances = [float("inf")] * numNodes
    distances[source] = 0
    waiting = {source}
    while waiting:
        here = min(waiting, key=lambda node: distances[node])
        waiting.remove(here)
        for there, length in roads[here]:
            if distances[here] + length < distances[there]:
                distances[there] = distances[here] + length
                waiting.add(there)
    return [-1 if far == float("inf") else far for far in distances]

# dependency-order
from collections import deque

def topoOrder(numNodes, edges):
    neighbors = [[] for _ in range(numNodes)]
    waiting = [0] * numNodes
    for before, after in edges:
        neighbors[before].append(after)
        waiting[after] += 1
    queue = deque(i for i in range(numNodes) if waiting[i] == 0)
    order = []
    while queue:
        here = queue.popleft()
        order.append(here)
        for there in neighbors[here]:
            waiting[there] -= 1
            if waiting[there] == 0:
                queue.append(there)
    return order if len(order) == numNodes else []

# linear-lookup
def linearLookup(values, target):
    for i, value in enumerate(values):
        if value == target:
            return i
    return -1

# binary-first
def binaryFirst(values, target):
    low = 0
    high = len(values)
    while low < high:
        mid = low + (high - low) // 2
        if values[mid] >= target:
            high = mid
        else:
            low = mid + 1
    if low < len(values) and values[low] == target:
        return low
    return -1

# jump-lookup
import math

def jumpLookup(values, target):
    n = len(values)
    if n == 0:
        return -1
    width = math.isqrt(n)
    start = 0
    while start + width < n and values[start + width - 1] < target:
        start += width
    for i in range(start, min(start + width, n)):
        if values[i] == target:
            return i
    return -1

# rotated-lookup
def rotatedLookup(values, target):
    low = 0
    high = len(values) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if values[mid] == target:
            return mid
        if values[low] <= values[mid]:
            if values[low] <= target < values[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:
            if values[mid] < target <= values[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1

# bubble-sort
def bubbleSort(values):
    out = values[:]
    for end in range(len(out) - 1, 0, -1):
        swapped = False
        for i in range(end):
            if out[i] > out[i + 1]:
                out[i], out[i + 1] = out[i + 1], out[i]
                swapped = True
        if not swapped:
            break
    return out

# merge-sort
def mergeSort(values):
    if len(values) < 2:
        return values[:]
    mid = len(values) // 2
    left = mergeSort(values[:mid])
    right = mergeSort(values[mid:])
    out = []
    i = j = 0
    while i < len(left) or j < len(right):
        if j == len(right) or (i < len(left) and left[i] <= right[j]):
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out

# quick-sort
def quickSort(values):
    out = values[:]
    waiting = [(0, len(out) - 1)]
    while waiting:
        low, high = waiting.pop()
        if low >= high:
            continue
        pivot = out[low + (high - low) // 2]
        i, j = low, high
        while i <= j:
            while out[i] < pivot:
                i += 1
            while out[j] > pivot:
                j -= 1
            if i <= j:
                out[i], out[j] = out[j], out[i]
                i += 1
                j -= 1
        waiting.append((low, j))
        waiting.append((i, high))
    return out

# target-subsets
def subsetsWithSum(nums, target):
    out = []
    picks = []

    def visit(i, left):
        if left == 0:
            out.append(picks[:])
            return
        if left < 0 or i == len(nums):
            return
        picks.append(nums[i])
        visit(i + 1, left - nums[i])
        picks.pop()
        visit(i + 1, left)

    visit(0, target)
    return out

# unique-permutations
def uniquePermutations(values):
    ordered = sorted(values)
    used = [False] * len(ordered)
    path = []
    out = []

    def visit():
        if len(path) == len(ordered):
            out.append(path[:])
            return
        for i, value in enumerate(ordered):
            repeat = i > 0 and value == ordered[i - 1] and not used[i - 1]
            if used[i] or repeat:
                continue
            used[i] = True
            path.append(value)
            visit()
            path.pop()
            used[i] = False

    visit()
    return out

# queen-placements
def queenPlacements(size):
    columns = set()
    falling = set()
    rising = set()
    path = []
    out = []

    def place(row):
        if row == size:
            out.append(path[:])
            return
        for col in range(size):
            if col in columns or row - col in falling or row + col in rising:
                continue
            columns.add(col)
            falling.add(row - col)
            rising.add(row + col)
            path.append(col)
            place(row + 1)
            path.pop()
            rising.remove(row + col)
            falling.remove(row - col)
            columns.remove(col)

    place(0)
    return out

# fibonacci-value
def fibonacciValue(n):
    previous, current = 0, 1
    for _ in range(n):
        previous, current = current, previous + current
    return previous

# zero-one-knapsack
def knapsack(weights, values, capacity):
    best = [0] * (capacity + 1)
    for weight, value in zip(weights, values):
        for room in range(capacity, weight - 1, -1):
            best[room] = max(best[room], best[room - weight] + value)
    return best[capacity]

# common-subsequence
def commonSubsequence(a, b):
    previous = [0] * (len(b) + 1)
    for i in range(1, len(a) + 1):
        current = [0] * (len(b) + 1)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                current[j] = previous[j - 1] + 1
            else:
                current[j] = max(previous[j], current[j - 1])
        previous = current
    return previous[len(b)]

# fewest-coins
def coinChangeMin(coins, amount):
    fewest = [float("inf")] * (amount + 1)
    fewest[0] = 0
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                fewest[total] = min(fewest[total], fewest[total - coin] + 1)
    if fewest[amount] == float("inf"):
        return -1
    return fewest[amount]

# edit-distance
def editDistance(a, b):
    previous = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        current = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                current[j] = previous[j - 1]
            else:
                current[j] = 1 + min(previous[j - 1], previous[j], current[j - 1])
        previous = current
    return previous[len(b)]

# obstacle-paths
def obstaclePaths(grid):
    if not grid or not grid[0]:
        return 0
    ways = [0] * len(grid[0])
    ways[0] = 1
    for row in grid:
        for col, cell in enumerate(row):
            if cell == 1:
                ways[col] = 0
            elif col > 0:
                ways[col] += ways[col - 1]
    return ways[-1]

# word-segmentation
def wordSegmentation(text, words):
    reach = [False] * (len(text) + 1)
    reach[0] = True
    for i in range(len(text)):
        if not reach[i]:
            continue
        for word in words:
            if text.startswith(word, i):
                reach[i + len(word)] = True
    return reach[len(text)]

# meeting-schedule
def maxMeetings(start, end):
    meetings = sorted(zip(end, start))
    count = 0
    last = float("-inf")
    for finish, begin in meetings:
        if begin >= last:
            count += 1
            last = finish
    return count

# jump-reachability
def jumpReachability(jumps):
    if not jumps:
        return False
    farthest = 0
    for i, jump in enumerate(jumps):
        if i > farthest:
            return False
        farthest = max(farthest, i + jump)
    return True

# prefix-suggestions
class Letter:
    def __init__(self):
        self.ends = False
        self.next = {}

def prefixSuggestions(words, prefix, limit):
    root = Letter()
    for word in words:
        node = root
        for letter in word:
            if letter not in node.next:
                node.next[letter] = Letter()
            node = node.next[letter]
        node.ends = True

    out = []

    def collect(node, text):
        if len(out) >= limit:
            return
        if node.ends:
            out.append(text)
        for letter in sorted(node.next):
            collect(node.next[letter], text + letter)

    node = root
    for letter in prefix:
        if letter not in node.next:
            return []
        node = node.next[letter]
    collect(node, prefix)
    return out

# connected-components
def find(parent, node):
    while parent[node] != node:
        parent[node] = parent[parent[node]]
        node = parent[node]
    return node

def countComponents(n, edges):
    parent = list(range(n))
    size = [1] * n
    count = n
    for start, end in edges:
        a = find(parent, start)
        b = find(parent, end)
        if a == b:
            continue
        if size[a] < size[b]:
            a, b = b, a
        parent[b] = a
        size[a] += size[b]
        count -= 1
    return count

# first-redundant-edge
def find(parent, node):
    while parent[node] != node:
        parent[node] = parent[parent[node]]
        node = parent[node]
    return node

def firstRedundantEdge(n, edges):
    parent = list(range(n))
    size = [1] * n
    for start, end in edges:
        a = find(parent, start)
        b = find(parent, end)
        if a == b:
            return [start, end]
        if size[a] < size[b]:
            a, b = b, a
        parent[b] = a
        size[a] += size[b]
    return []

# least-recent-cache
from collections import OrderedDict

def leastRecentCache(capacity, operations):
    cache = OrderedDict()
    out = []
    for operation in operations:
        name = operation[0]
        key = operation[1]
        if key in cache:
            cache.move_to_end(key)
        if name == "get":
            out.append(cache.get(key, -1))
            continue
        cache[key] = operation[2]
        if len(cache) > capacity:
            cache.popitem(last=False)
        out.append(None)
    return out

# mutable-range-sums
def add(tree, index, change):
    i = index + 1
    while i < len(tree):
        tree[i] += change
        i += i & -i

def before(tree, end):
    total = 0
    i = end
    while i > 0:
        total += tree[i]
        i -= i & -i
    return total

def mutableRangeSums(values, operations):
    items = values[:]
    tree = [0] * (len(items) + 1)
    for i, value in enumerate(items):
        add(tree, i, value)
    out = []
    for name, a, b in operations:
        if name == "set":
            add(tree, a, b - items[a])
            items[a] = b
            out.append(None)
        else:
            out.append(before(tree, b + 1) - before(tree, a))
    return out

# search-path
def insert(root, value):
    fresh = {"value": value, "left": None, "right": None}
    if root is None:
        return fresh
    node = root
    while node["value"] != value:
        side = "left" if value < node["value"] else "right"
        if node[side] is None:
            node[side] = fresh
        node = node[side]
    return root

def searchPath(values, target):
    root = None
    for value in values:
        root = insert(root, value)
    out = []
    node = root
    while node is not None:
        out.append(node["value"])
        if node["value"] == target:
            break
        node = node["left"] if target < node["value"] else node["right"]
    return out
`;
