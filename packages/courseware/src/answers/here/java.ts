/** Worked answers in Java for the problems the page checks itself. */
export const java = String.raw`
# stretch-totals
public int countStretches(int[] values, int target) {
  Map<Integer, Integer> seen = new HashMap<>();
  seen.put(0, 1);
  int total = 0, count = 0;
  for (int value : values) {
    total += value;
    count += seen.getOrDefault(total - target, 0);
    seen.merge(total, 1, Integer::sum);
  }
  return count;
}

# three-that-cancel
public List<List<Integer>> threeThatCancel(int[] values) {
  int[] list = values.clone();
  Arrays.sort(list);
  List<List<Integer>> out = new ArrayList<>();
  for (int i = 0; i < list.length - 2 && list[i] <= 0; i++) {
    if (i > 0 && list[i] == list[i - 1]) continue;
    int left = i + 1, right = list.length - 1;
    while (left < right) {
      int sum = list[i] + list[left] + list[right];
      if (sum < 0) left++;
      else if (sum > 0) right--;
      else {
        out.add(List.of(list[i], list[left], list[right]));
        left++;
        right--;
        while (left < right && list[left] == list[left - 1]) left++;
      }
    }
  }
  return out;
}

# widest-tank
public int biggestTank(int[] heights) {
  int left = 0, right = heights.length - 1, best = 0;
  while (left < right) {
    int deep = Math.min(heights[left], heights[right]);
    best = Math.max(best, deep * (right - left));
    if (heights[left] < heights[right]) left++;
    else right--;
  }
  return best;
}

# zeroes-last
public int[] zeroesLast(int[] values) {
  int[] list = values.clone();
  int write = 0;
  for (int read = 0; read < list.length; read++) {
    if (list[read] != 0) {
      int held = list[write];
      list[write] = list[read];
      list[read] = held;
      write++;
    }
  }
  return list;
}

# best-days
public int bestDays(int[] takings, int days) {
  int total = 0;
  for (int i = 0; i < days; i++) total += takings[i];
  int best = total;
  for (int i = days; i < takings.length; i++) {
    total += takings[i] - takings[i - days];
    best = Math.max(best, total);
  }
  return best;
}

# shortest-enough
public int shortestEnough(int[] values, int target) {
  int left = 0, total = 0, best = values.length + 1;
  for (int right = 0; right < values.length; right++) {
    total += values[right];
    while (total >= target) {
      best = Math.min(best, right - left + 1);
      total -= values[left];
      left++;
    }
  }
  return best > values.length ? 0 : best;
}

# all-one-letter
public int longestAfterChanges(String text, int changes) {
  Map<Character, Integer> count = new HashMap<>();
  int left = 0, best = 0;
  for (int right = 0; right < text.length(); right++) {
    count.merge(text.charAt(right), 1, Integer::sum);
    while (right - left + 1 - Collections.max(count.values()) > changes) {
      count.merge(text.charAt(left), -1, Integer::sum);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}

# smallest-cover
public String smallestCover(String text, String wanted) {
  Map<Character, Integer> need = new HashMap<>();
  for (char letter : wanted.toCharArray()) need.merge(letter, 1, Integer::sum);
  int missing = wanted.length(), left = 0, from = 0, size = text.length() + 1;
  for (int right = 0; right < text.length(); right++) {
    char letter = text.charAt(right);
    if (need.getOrDefault(letter, 0) > 0) missing--;
    need.put(letter, need.getOrDefault(letter, 0) - 1);
    while (missing == 0) {
      if (right - left + 1 < size) {
        size = right - left + 1;
        from = left;
      }
      char first = text.charAt(left);
      need.put(first, need.get(first) + 1);
      if (need.get(first) > 0) missing++;
      left++;
    }
  }
  return size > text.length() ? "" : text.substring(from, from + size);
}

# backwards-sums
public int workOut(String[] tokens) {
  Deque<Integer> pile = new ArrayDeque<>();
  for (String token : tokens) {
    if (!"+-*/".contains(token)) {
      pile.push(Integer.parseInt(token));
      continue;
    }
    int right = pile.pop(), left = pile.pop();
    if (token.equals("+")) pile.push(left + right);
    else if (token.equals("-")) pile.push(left - right);
    else if (token.equals("*")) pile.push(left * right);
    else pile.push(left / right);
  }
  return pile.pop();
}

# biggest-poster
public int biggestPoster(int[] heights) {
  Deque<Integer> waiting = new ArrayDeque<>();
  int best = 0;
  for (int i = 0; i <= heights.length; i++) {
    int height = i == heights.length ? 0 : heights[i];
    while (!waiting.isEmpty() && heights[waiting.peek()] >= height) {
      int tall = heights[waiting.pop()];
      int left = waiting.isEmpty() ? -1 : waiting.peek();
      best = Math.max(best, tall * (i - left - 1));
    }
    waiting.push(i);
  }
  return best;
}

# smallest-boat
private int daysFor(int[] parcels, int limit) {
  int used = 1, load = 0;
  for (int parcel : parcels) {
    if (load + parcel > limit) {
      used++;
      load = 0;
    }
    load += parcel;
  }
  return used;
}

public int smallestBoat(int[] parcels, int days) {
  int low = 0, high = 0;
  for (int parcel : parcels) {
    low = Math.max(low, parcel);
    high += parcel;
  }
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (daysFor(parcels, mid) <= days) high = mid;
    else low = mid + 1;
  }
  return low;
}

# join-bookings
public List<int[]> joinBookings(int[][] bookings) {
  int[][] inOrder = bookings.clone();
  Arrays.sort(inOrder, (a, b) -> a[0] - b[0]);
  List<int[]> out = new ArrayList<>();
  for (int[] one : inOrder) {
    int[] last = out.isEmpty() ? null : out.get(out.size() - 1);
    if (last != null && one[0] <= last[1]) last[1] = Math.max(last[1], one[1]);
    else out.add(new int[] {one[0], one[1]});
  }
  return out;
}

# rooms-needed
public int roomsNeeded(int[][] meetings) {
  int[] starts = new int[meetings.length], ends = new int[meetings.length];
  for (int i = 0; i < meetings.length; i++) {
    starts[i] = meetings[i][0];
    ends[i] = meetings[i][1];
  }
  Arrays.sort(starts);
  Arrays.sort(ends);
  int ended = 0, most = 0;
  for (int i = 0; i < starts.length; i++) {
    while (ends[ended] <= starts[i]) ended++;
    most = Math.max(most, i + 1 - ended);
  }
  return most;
}
`;
