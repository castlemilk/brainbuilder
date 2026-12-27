export const typescript = String.raw`
# move-letters-on
function moveOn(text: string, places: number): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  let out = "";
  for (const letter of text) {
    const at = alphabet.indexOf(letter);
    if (at === -1) out += letter;
    else out += alphabet[(at + places) % 26];
  }
  return out;
}

# in-every-name
function sharedLetters(names: string[]): string {
  const tally = new Map<string, number>();
  for (const name of names) {
    for (const letter of new Set(name)) {
      tally.set(letter, (tally.get(letter) ?? 0) + 1);
    }
  }
  let out = "";
  for (const letter of "abcdefghijklmnopqrstuvwxyz") {
    if (tally.get(letter) === names.length) out += letter;
  }
  return out;
}

# fridge-magnets
function canSpell(message: string, magnets: string): boolean {
  const left = new Map<string, number>();
  for (const magnet of magnets) left.set(magnet, (left.get(magnet) ?? 0) + 1);
  for (const letter of message) {
    if (letter === " ") continue;
    const have = left.get(letter) ?? 0;
    if (have === 0) return false;
    left.set(letter, have - 1);
  }
  return true;
}

# mirror-words
function mirrorPairs(words: string[]): string[][] {
  const passed = new Set<string>(), out: string[][] = [];
  for (const word of words) {
    const backwards = [...word].reverse().join("");
    if (passed.has(backwards)) out.push([backwards, word]);
    passed.add(word);
  }
  return out;
}

# longest-mirror
function longestMirror(text: string): string {
  function grow(left: number, right: number): string {
    while (left >= 0 && right < text.length && text[left] === text[right]) {
      left--;
      right++;
    }
    return text.slice(left + 1, right);
  }
  let best = "";
  for (let i = 0; i < text.length; i++) {
    const odd = grow(i, i), even = grow(i, i + 1);
    if (odd.length > best.length) best = odd;
    if (even.length > best.length) best = even;
  }
  return best;
}

# lost-dots
function fits(part: string): boolean {
  if (part.length > 3) return false;
  if (part.length > 1 && part[0] === "0") return false;
  return Number(part) <= 255;
}

function addDots(digits: string): string[] {
  const n = digits.length, out: string[] = [];
  for (let a = 1; a <= 3 && a < n; a++) {
    for (let b = a + 1; b <= a + 3 && b < n; b++) {
      for (let c = b + 1; c <= b + 3 && c < n; c++) {
        const one = digits.slice(0, a), two = digits.slice(a, b);
        const three = digits.slice(b, c), four = digits.slice(c);
        if (fits(one) && fits(two) && fits(three) && fits(four)) {
          out.push(one + "." + two + "." + three + "." + four);
        }
      }
    }
  }
  return out;
}

# last-word-first
function lastWordFirst(sentence: string): string {
  const words: string[] = [];
  let word = "";
  for (const letter of sentence + " ") {
    if (letter !== " ") {
      word += letter;
    } else if (word !== "") {
      words.push(word);
      word = "";
    }
  }
  let out = "";
  for (let i = 0; i < sentence.length; i++) {
    if (sentence[i] === " ") out += " ";
    else if (i === 0 || sentence[i - 1] === " ") out += words.pop()!;
  }
  return out;
}

# enough-tiles
function tilesNeeded(words: string[]): string {
  const need = new Map<string, number>();
  for (const word of words) {
    const count = new Map<string, number>();
    for (const letter of word) count.set(letter, (count.get(letter) ?? 0) + 1);
    for (const [letter, times] of count) {
      need.set(letter, Math.max(need.get(letter) ?? 0, times));
    }
  }
  let out = "";
  for (const letter of "abcdefghijklmnopqrstuvwxyz") {
    out += letter.repeat(need.get(letter) ?? 0);
  }
  return out;
}

# one-slip
function oneSlip(first: string, second: string): boolean {
  if (Math.abs(first.length - second.length) > 1) return false;
  let i = 0, j = 0, slips = 0;
  while (i < first.length && j < second.length) {
    if (first[i] === second[j]) {
      i++;
      j++;
      continue;
    }
    slips++;
    if (slips > 1) return false;
    if (first.length >= second.length) i++;
    if (second.length >= first.length) j++;
  }
  return true;
}

# highlighter-pen
function highlight(text: string, word: string): string {
  const stretches: number[][] = [];
  for (let from = 0; from + word.length <= text.length; from++) {
    const to = from + word.length;
    if (text.slice(from, to) !== word) continue;
    const last = stretches.at(-1);
    if (last && from <= last[1]) last[1] = to;
    else stretches.push([from, to]);
  }
  let out = "", written = 0;
  for (const [from, to] of stretches) {
    out += text.slice(written, from);
    out += "<" + text.slice(from, to) + ">";
    written = to;
  }
  return out + text.slice(written);
}

# what-are-x-and-y
function whatAreThey(pattern: string, text: string): string[] {
  function cutUp(xSize: number, ySize: number): string[] {
    let x = "", y = "", at = 0;
    for (const sign of pattern) {
      const size = sign === "x" ? xSize : ySize;
      const piece = text.slice(at, at + size);
      at += size;
      const wanted = sign === "x" ? x : y;
      if (wanted !== "" && piece !== wanted) return [];
      if (sign === "x") x = piece;
      else y = piece;
    }
    return [x, y];
  }
  let xs = 0;
  for (const sign of pattern) {
    if (sign === "x") xs++;
  }
  const ys = pattern.length - xs;
  for (let xSize = 1; xs * xSize < text.length; xSize++) {
    const rest = text.length - xs * xSize;
    if (rest % ys !== 0) continue;
    const found = cutUp(xSize, rest / ys);
    if (found.length > 0) return found;
  }
  return [];
}

# longest-tidy-stretch
function longestTidy(brackets: string): number {
  let best = 0, opened = 0, closed = 0;
  for (let i = 0; i < brackets.length; i++) {
    if (brackets[i] === "(") opened++;
    else closed++;
    if (opened === closed) best = Math.max(best, 2 * closed);
    if (closed > opened) {
      opened = 0;
      closed = 0;
    }
  }
  opened = 0;
  closed = 0;
  for (let i = brackets.length - 1; i >= 0; i--) {
    if (brackets[i] === "(") opened++;
    else closed++;
    if (opened === closed) best = Math.max(best, 2 * opened);
    if (opened > closed) {
      opened = 0;
      closed = 0;
    }
  }
  return best;
}

# boxes-in-boxes
function boxPoints(pieces: string[]): number {
  let at = 0;
  function addUp(depth: number): number {
    let total = 0;
    while (at < pieces.length) {
      const piece = pieces[at];
      at++;
      if (piece === "]") return total;
      if (piece === "[") total += addUp(depth + 1);
      else total += depth * Number(piece);
    }
    return total;
  }
  return addUp(1);
}

# old-phone-keys
function couldSpell(digits: string): string[] {
  const keys = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"];
  const out: string[] = [];
  function spell(at: number, soFar: string): void {
    if (at === digits.length) {
      out.push(soFar);
      return;
    }
    const choices = keys[Number(digits[at])];
    for (const letter of choices) spell(at + 1, soFar + letter);
  }
  if (digits.length > 0) spell(0, "");
  return out;
}

# every-tidy-row
function everyWay(pairs: number, deep: number): string[] {
  const out: string[] = [];
  function write(row: string, opened: number, closed: number): void {
    if (closed === pairs) {
      out.push(row);
      return;
    }
    if (opened < pairs && opened - closed < deep) write(row + "(", opened + 1, closed);
    if (closed < opened) write(row + ")", opened, closed + 1);
  }
  write("", 0, 0);
  return out;
}

# laced-together
function canLace(first: string, second: string, whole: string): boolean {
  const n = first.length, m = second.length;
  if (n + m !== whole.length) return false;
  const can = Array.from({ length: n + 1 }, () => new Array<boolean>(m + 1).fill(false));
  can[0][0] = true;
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= m; j++) {
      if (i + j === 0) continue;
      const next = whole[i + j - 1];
      if (i > 0 && can[i - 1][j] && first[i - 1] === next) can[i][j] = true;
      if (j > 0 && can[i][j - 1] && second[j - 1] === next) can[i][j] = true;
    }
  }
  return can[n][m];
}

# worn-out-cups
function canMeasure(cups: number[][], low: number, high: number): boolean {
  const sure = new Array<number>(high + 1).fill(0);
  for (let limit = 1; limit <= high; limit++) {
    for (const [least, most] of cups) {
      if (most > limit) continue;
      sure[limit] = Math.max(sure[limit], sure[limit - most] + least);
    }
  }
  return sure[high] >= low;
}
`;
export const java = String.raw`
# move-letters-on
public String moveOn(String text, int places) {
  StringBuilder out = new StringBuilder();
  for (char letter : text.toCharArray()) {
    if (letter < 'a' || letter > 'z') {
      out.append(letter);
      continue;
    }
    int at = letter - 'a';
    out.append((char) ('a' + (at + places) % 26));
  }
  return out.toString();
}

# in-every-name
public String sharedLetters(String[] names) {
  Map<Character, Integer> tally = new HashMap<>();
  for (String name : names) {
    Set<Character> different = new HashSet<>();
    for (char letter : name.toCharArray()) different.add(letter);
    for (char letter : different) tally.merge(letter, 1, Integer::sum);
  }
  StringBuilder out = new StringBuilder();
  for (char letter = 'a'; letter <= 'z'; letter++) {
    if (tally.getOrDefault(letter, 0) == names.length) out.append(letter);
  }
  return out.toString();
}

# fridge-magnets
public boolean canSpell(String message, String magnets) {
  Map<Character, Integer> left = new HashMap<>();
  for (char magnet : magnets.toCharArray()) left.merge(magnet, 1, Integer::sum);
  for (char letter : message.toCharArray()) {
    if (letter == ' ') continue;
    int have = left.getOrDefault(letter, 0);
    if (have == 0) return false;
    left.put(letter, have - 1);
  }
  return true;
}

# mirror-words
public List<List<String>> mirrorPairs(String[] words) {
  Set<String> passed = new HashSet<>();
  List<List<String>> out = new ArrayList<>();
  for (String word : words) {
    String backwards = new StringBuilder(word).reverse().toString();
    if (passed.contains(backwards)) out.add(List.of(backwards, word));
    passed.add(word);
  }
  return out;
}

# longest-mirror
private String grow(String text, int left, int right) {
  while (left >= 0 && right < text.length() && text.charAt(left) == text.charAt(right)) {
    left--;
    right++;
  }
  return text.substring(left + 1, right);
}

public String longestMirror(String text) {
  String best = "";
  for (int i = 0; i < text.length(); i++) {
    String odd = grow(text, i, i), even = grow(text, i, i + 1);
    if (odd.length() > best.length()) best = odd;
    if (even.length() > best.length()) best = even;
  }
  return best;
}

# lost-dots
private boolean fits(String part) {
  if (part.length() > 3) return false;
  if (part.length() > 1 && part.charAt(0) == '0') return false;
  return Integer.parseInt(part) <= 255;
}

public List<String> addDots(String digits) {
  int n = digits.length();
  List<String> out = new ArrayList<>();
  for (int a = 1; a <= 3 && a < n; a++) {
    for (int b = a + 1; b <= a + 3 && b < n; b++) {
      for (int c = b + 1; c <= b + 3 && c < n; c++) {
        String one = digits.substring(0, a), two = digits.substring(a, b);
        String three = digits.substring(b, c), four = digits.substring(c);
        if (fits(one) && fits(two) && fits(three) && fits(four)) {
          out.add(one + "." + two + "." + three + "." + four);
        }
      }
    }
  }
  return out;
}

# last-word-first
public String lastWordFirst(String sentence) {
  Deque<String> words = new ArrayDeque<>();
  StringBuilder word = new StringBuilder();
  for (char letter : (sentence + " ").toCharArray()) {
    if (letter != ' ') {
      word.append(letter);
    } else if (word.length() > 0) {
      words.push(word.toString());
      word = new StringBuilder();
    }
  }
  StringBuilder out = new StringBuilder();
  for (int i = 0; i < sentence.length(); i++) {
    if (sentence.charAt(i) == ' ') out.append(' ');
    else if (i == 0 || sentence.charAt(i - 1) == ' ') out.append(words.pop());
  }
  return out.toString();
}

# enough-tiles
public String tilesNeeded(String[] words) {
  Map<Character, Integer> need = new HashMap<>();
  for (String word : words) {
    Map<Character, Integer> count = new HashMap<>();
    for (char letter : word.toCharArray()) count.merge(letter, 1, Integer::sum);
    for (char letter : count.keySet()) {
      need.put(letter, Math.max(need.getOrDefault(letter, 0), count.get(letter)));
    }
  }
  StringBuilder out = new StringBuilder();
  for (char letter = 'a'; letter <= 'z'; letter++) {
    int times = need.getOrDefault(letter, 0);
    for (int i = 0; i < times; i++) out.append(letter);
  }
  return out.toString();
}

# one-slip
public boolean oneSlip(String first, String second) {
  if (Math.abs(first.length() - second.length()) > 1) return false;
  int i = 0, j = 0, slips = 0;
  while (i < first.length() && j < second.length()) {
    if (first.charAt(i) == second.charAt(j)) {
      i++;
      j++;
      continue;
    }
    slips++;
    if (slips > 1) return false;
    if (first.length() >= second.length()) i++;
    if (second.length() >= first.length()) j++;
  }
  return true;
}

# highlighter-pen
public String highlight(String text, String word) {
  List<int[]> stretches = new ArrayList<>();
  for (int from = 0; from + word.length() <= text.length(); from++) {
    if (!text.startsWith(word, from)) continue;
    int to = from + word.length();
    int[] last = stretches.isEmpty() ? null : stretches.get(stretches.size() - 1);
    if (last != null && from <= last[1]) last[1] = to;
    else stretches.add(new int[] {from, to});
  }
  StringBuilder out = new StringBuilder();
  int written = 0;
  for (int[] one : stretches) {
    out.append(text.substring(written, one[0]));
    out.append("<").append(text.substring(one[0], one[1])).append(">");
    written = one[1];
  }
  out.append(text.substring(written));
  return out.toString();
}

# what-are-x-and-y
private List<String> cutUp(String pattern, String text, int xSize, int ySize) {
  String x = "", y = "";
  int at = 0;
  for (char sign : pattern.toCharArray()) {
    int size = sign == 'x' ? xSize : ySize;
    String piece = text.substring(at, at + size);
    at += size;
    String wanted = sign == 'x' ? x : y;
    if (!wanted.isEmpty() && !piece.equals(wanted)) return List.of();
    if (sign == 'x') x = piece;
    else y = piece;
  }
  return List.of(x, y);
}

public List<String> whatAreThey(String pattern, String text) {
  int xs = 0;
  for (char sign : pattern.toCharArray()) {
    if (sign == 'x') xs++;
  }
  int ys = pattern.length() - xs;
  for (int xSize = 1; xs * xSize < text.length(); xSize++) {
    int rest = text.length() - xs * xSize;
    if (rest % ys != 0) continue;
    List<String> found = cutUp(pattern, text, xSize, rest / ys);
    if (!found.isEmpty()) return found;
  }
  return List.of();
}

# longest-tidy-stretch
public int longestTidy(String brackets) {
  int best = 0, opened = 0, closed = 0;
  for (int i = 0; i < brackets.length(); i++) {
    if (brackets.charAt(i) == '(') opened++;
    else closed++;
    if (opened == closed) best = Math.max(best, 2 * closed);
    if (closed > opened) {
      opened = 0;
      closed = 0;
    }
  }
  opened = 0;
  closed = 0;
  for (int i = brackets.length() - 1; i >= 0; i--) {
    if (brackets.charAt(i) == '(') opened++;
    else closed++;
    if (opened == closed) best = Math.max(best, 2 * opened);
    if (opened > closed) {
      opened = 0;
      closed = 0;
    }
  }
  return best;
}

# boxes-in-boxes
private int at = 0;

private int addUp(String[] pieces, int depth) {
  int total = 0;
  while (at < pieces.length) {
    String piece = pieces[at];
    at++;
    if (piece.equals("]")) return total;
    if (piece.equals("[")) total += addUp(pieces, depth + 1);
    else total += depth * Integer.parseInt(piece);
  }
  return total;
}

public int boxPoints(String[] pieces) {
  at = 0;
  return addUp(pieces, 1);
}

# old-phone-keys
private void spell(String digits, int at, String soFar, List<String> out) {
  String[] keys = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
  if (at == digits.length()) {
    out.add(soFar);
    return;
  }
  String choices = keys[digits.charAt(at) - '0'];
  for (char letter : choices.toCharArray()) spell(digits, at + 1, soFar + letter, out);
}

public List<String> couldSpell(String digits) {
  List<String> out = new ArrayList<>();
  if (digits.length() > 0) spell(digits, 0, "", out);
  return out;
}

# every-tidy-row
private void write(int pairs, int deep, String row, int opened, int closed, List<String> out) {
  if (closed == pairs) {
    out.add(row);
    return;
  }
  if (opened < pairs && opened - closed < deep) {
    write(pairs, deep, row + "(", opened + 1, closed, out);
  }
  if (closed < opened) write(pairs, deep, row + ")", opened, closed + 1, out);
}

public List<String> everyWay(int pairs, int deep) {
  List<String> out = new ArrayList<>();
  write(pairs, deep, "", 0, 0, out);
  return out;
}

# laced-together
public boolean canLace(String first, String second, String whole) {
  int n = first.length(), m = second.length();
  if (n + m != whole.length()) return false;
  boolean[][] can = new boolean[n + 1][m + 1];
  can[0][0] = true;
  for (int i = 0; i <= n; i++) {
    for (int j = 0; j <= m; j++) {
      if (i + j == 0) continue;
      char next = whole.charAt(i + j - 1);
      if (i > 0 && can[i - 1][j] && first.charAt(i - 1) == next) can[i][j] = true;
      if (j > 0 && can[i][j - 1] && second.charAt(j - 1) == next) can[i][j] = true;
    }
  }
  return can[n][m];
}

# worn-out-cups
public boolean canMeasure(int[][] cups, int low, int high) {
  int[] sure = new int[high + 1];
  for (int limit = 1; limit <= high; limit++) {
    for (int[] cup : cups) {
      int least = cup[0], most = cup[1];
      if (most > limit) continue;
      sure[limit] = Math.max(sure[limit], sure[limit - most] + least);
    }
  }
  return sure[high] >= low;
}
`;
export const cpp = String.raw`
# move-letters-on
string moveOn(const string& text, int places) {
  string out;
  for (char letter : text) {
    if (letter < 'a' || letter > 'z') {
      out += letter;
      continue;
    }
    int at = letter - 'a';
    out += char('a' + (at + places) % 26);
  }
  return out;
}

# in-every-name
string sharedLetters(const vector<string>& names) {
  unordered_map<char, int> tally;
  for (const string& name : names) {
    unordered_set<char> different(name.begin(), name.end());
    for (char letter : different) tally[letter]++;
  }
  string out;
  for (char letter = 'a'; letter <= 'z'; letter++) {
    if (tally[letter] == names.size()) out += letter;
  }
  return out;
}

# fridge-magnets
bool canSpell(const string& message, const string& magnets) {
  unordered_map<char, int> left;
  for (char magnet : magnets) left[magnet]++;
  for (char letter : message) {
    if (letter == ' ') continue;
    if (left[letter] == 0) return false;
    left[letter]--;
  }
  return true;
}

# mirror-words
vector<vector<string>> mirrorPairs(const vector<string>& words) {
  unordered_set<string> passed;
  vector<vector<string>> out;
  for (const string& word : words) {
    string backwards(word.rbegin(), word.rend());
    if (passed.count(backwards)) out.push_back({backwards, word});
    passed.insert(word);
  }
  return out;
}

# longest-mirror
string grow(const string& text, int left, int right) {
  while (left >= 0 && right < text.size() && text[left] == text[right]) {
    left--;
    right++;
  }
  return text.substr(left + 1, right - left - 1);
}

string longestMirror(const string& text) {
  string best;
  for (int i = 0; i < text.size(); i++) {
    string odd = grow(text, i, i), even = grow(text, i, i + 1);
    if (odd.size() > best.size()) best = odd;
    if (even.size() > best.size()) best = even;
  }
  return best;
}

# lost-dots
bool fits(const string& part) {
  if (part.size() > 3) return false;
  if (part.size() > 1 && part[0] == '0') return false;
  return stoi(part) <= 255;
}

vector<string> addDots(const string& digits) {
  int n = digits.size();
  vector<string> out;
  for (int a = 1; a <= 3 && a < n; a++) {
    for (int b = a + 1; b <= a + 3 && b < n; b++) {
      for (int c = b + 1; c <= b + 3 && c < n; c++) {
        string one = digits.substr(0, a), two = digits.substr(a, b - a);
        string three = digits.substr(b, c - b), four = digits.substr(c);
        if (fits(one) && fits(two) && fits(three) && fits(four)) {
          out.push_back(one + "." + two + "." + three + "." + four);
        }
      }
    }
  }
  return out;
}

# last-word-first
string lastWordFirst(const string& sentence) {
  vector<string> words;
  string word;
  for (char letter : sentence + " ") {
    if (letter != ' ') {
      word += letter;
    } else if (!word.empty()) {
      words.push_back(word);
      word = "";
    }
  }
  string out;
  for (int i = 0; i < sentence.size(); i++) {
    if (sentence[i] == ' ') {
      out += ' ';
    } else if (i == 0 || sentence[i - 1] == ' ') {
      out += words.back();
      words.pop_back();
    }
  }
  return out;
}

# enough-tiles
string tilesNeeded(const vector<string>& words) {
  unordered_map<char, int> need;
  for (const string& word : words) {
    unordered_map<char, int> count;
    for (char letter : word) count[letter]++;
    for (auto [letter, times] : count) need[letter] = max(need[letter], times);
  }
  string out;
  for (char letter = 'a'; letter <= 'z'; letter++) {
    out += string(need[letter], letter);
  }
  return out;
}

# one-slip
bool oneSlip(const string& first, const string& second) {
  int n = first.size(), m = second.size();
  if (abs(n - m) > 1) return false;
  int i = 0, j = 0, slips = 0;
  while (i < n && j < m) {
    if (first[i] == second[j]) {
      i++;
      j++;
      continue;
    }
    slips++;
    if (slips > 1) return false;
    if (n >= m) i++;
    if (m >= n) j++;
  }
  return true;
}

# highlighter-pen
string highlight(const string& text, const string& word) {
  vector<pair<int, int>> stretches;
  int size = word.size();
  for (int from = 0; from + size <= text.size(); from++) {
    if (text.substr(from, size) != word) continue;
    int to = from + size;
    if (!stretches.empty() && from <= stretches.back().second) stretches.back().second = to;
    else stretches.push_back({from, to});
  }
  string out;
  int written = 0;
  for (auto [from, to] : stretches) {
    out += text.substr(written, from - written);
    out += "<" + text.substr(from, to - from) + ">";
    written = to;
  }
  return out + text.substr(written);
}

# what-are-x-and-y
vector<string> cutUp(const string& pattern, const string& text, int xSize, int ySize) {
  string x, y;
  int at = 0;
  for (char sign : pattern) {
    int size = sign == 'x' ? xSize : ySize;
    string piece = text.substr(at, size);
    at += size;
    string wanted = sign == 'x' ? x : y;
    if (!wanted.empty() && piece != wanted) return {};
    if (sign == 'x') x = piece;
    else y = piece;
  }
  return {x, y};
}

vector<string> whatAreThey(const string& pattern, const string& text) {
  int n = text.size(), xs = 0;
  for (char sign : pattern) {
    if (sign == 'x') xs++;
  }
  int ys = pattern.size() - xs;
  for (int xSize = 1; xs * xSize < n; xSize++) {
    int rest = n - xs * xSize;
    if (rest % ys != 0) continue;
    vector<string> found = cutUp(pattern, text, xSize, rest / ys);
    if (!found.empty()) return found;
  }
  return {};
}

# longest-tidy-stretch
int longestTidy(const string& brackets) {
  int best = 0, opened = 0, closed = 0;
  for (int i = 0; i < brackets.size(); i++) {
    if (brackets[i] == '(') opened++;
    else closed++;
    if (opened == closed) best = max(best, 2 * closed);
    if (closed > opened) {
      opened = 0;
      closed = 0;
    }
  }
  opened = 0;
  closed = 0;
  for (int i = brackets.size() - 1; i >= 0; i--) {
    if (brackets[i] == '(') opened++;
    else closed++;
    if (opened == closed) best = max(best, 2 * opened);
    if (opened > closed) {
      opened = 0;
      closed = 0;
    }
  }
  return best;
}

# boxes-in-boxes
int addUp(const vector<string>& pieces, int& at, int depth) {
  int total = 0;
  while (at < pieces.size()) {
    string piece = pieces[at];
    at++;
    if (piece == "]") return total;
    if (piece == "[") total += addUp(pieces, at, depth + 1);
    else total += depth * stoi(piece);
  }
  return total;
}

int boxPoints(const vector<string>& pieces) {
  int at = 0;
  return addUp(pieces, at, 1);
}

# old-phone-keys
void spell(const string& digits, int at, const string& soFar, vector<string>& out) {
  vector<string> keys = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
  if (at == digits.size()) {
    out.push_back(soFar);
    return;
  }
  string choices = keys[digits[at] - '0'];
  for (char letter : choices) spell(digits, at + 1, soFar + letter, out);
}

vector<string> couldSpell(const string& digits) {
  vector<string> out;
  if (!digits.empty()) spell(digits, 0, "", out);
  return out;
}

# every-tidy-row
void write(int pairs, int deep, const string& row, int opened, int closed, vector<string>& out) {
  if (closed == pairs) {
    out.push_back(row);
    return;
  }
  if (opened < pairs && opened - closed < deep) {
    write(pairs, deep, row + "(", opened + 1, closed, out);
  }
  if (closed < opened) write(pairs, deep, row + ")", opened, closed + 1, out);
}

vector<string> everyWay(int pairs, int deep) {
  vector<string> out;
  write(pairs, deep, "", 0, 0, out);
  return out;
}

# laced-together
bool canLace(const string& first, const string& second, const string& whole) {
  int n = first.size(), m = second.size();
  if (n + m != whole.size()) return false;
  vector<vector<bool>> can(n + 1, vector<bool>(m + 1, false));
  can[0][0] = true;
  for (int i = 0; i <= n; i++) {
    for (int j = 0; j <= m; j++) {
      if (i + j == 0) continue;
      char next = whole[i + j - 1];
      if (i > 0 && can[i - 1][j] && first[i - 1] == next) can[i][j] = true;
      if (j > 0 && can[i][j - 1] && second[j - 1] == next) can[i][j] = true;
    }
  }
  return can[n][m];
}

# worn-out-cups
bool canMeasure(const vector<vector<int>>& cups, int low, int high) {
  vector<int> sure(high + 1, 0);
  for (int limit = 1; limit <= high; limit++) {
    for (const vector<int>& cup : cups) {
      int least = cup[0], most = cup[1];
      if (most > limit) continue;
      sure[limit] = max(sure[limit], sure[limit - most] + least);
    }
  }
  return sure[high] >= low;
}
`;
export const go = String.raw`
# move-letters-on
func moveOn(text string, places int) string {
	out := []byte{}
	for i := range text {
		letter := text[i]
		if letter < 'a' || letter > 'z' {
			out = append(out, letter)
			continue
		}
		at := int(letter - 'a')
		out = append(out, byte('a'+(at+places)%26))
	}
	return string(out)
}

# in-every-name
func sharedLetters(names []string) string {
	tally := map[byte]int{}
	for _, name := range names {
		different := map[byte]bool{}
		for i := range name {
			different[name[i]] = true
		}
		for letter := range different {
			tally[letter]++
		}
	}
	out := []byte{}
	for letter := byte('a'); letter <= 'z'; letter++ {
		if tally[letter] == len(names) {
			out = append(out, letter)
		}
	}
	return string(out)
}

# fridge-magnets
func canSpell(message string, magnets string) bool {
	left := map[byte]int{}
	for i := range magnets {
		left[magnets[i]]++
	}
	for i := range message {
		letter := message[i]
		if letter == ' ' {
			continue
		}
		if left[letter] == 0 {
			return false
		}
		left[letter]--
	}
	return true
}

# mirror-words
func turnedRound(word string) string {
	out := []byte{}
	for i := len(word) - 1; i >= 0; i-- {
		out = append(out, word[i])
	}
	return string(out)
}

func mirrorPairs(words []string) [][]string {
	passed := map[string]bool{}
	out := [][]string{}
	for _, word := range words {
		backwards := turnedRound(word)
		if passed[backwards] {
			out = append(out, []string{backwards, word})
		}
		passed[word] = true
	}
	return out
}

# longest-mirror
func grow(text string, left int, right int) string {
	for left >= 0 && right < len(text) && text[left] == text[right] {
		left--
		right++
	}
	return text[left+1 : right]
}

func longestMirror(text string) string {
	best := ""
	for i := range text {
		odd, even := grow(text, i, i), grow(text, i, i+1)
		if len(odd) > len(best) {
			best = odd
		}
		if len(even) > len(best) {
			best = even
		}
	}
	return best
}

# lost-dots
func fits(part string) bool {
	if len(part) > 3 {
		return false
	}
	if len(part) > 1 && part[0] == '0' {
		return false
	}
	value, _ := strconv.Atoi(part)
	return value <= 255
}

func addDots(digits string) []string {
	n := len(digits)
	out := []string{}
	for a := 1; a <= 3 && a < n; a++ {
		for b := a + 1; b <= a+3 && b < n; b++ {
			for c := b + 1; c <= b+3 && c < n; c++ {
				one, two, three, four := digits[:a], digits[a:b], digits[b:c], digits[c:]
				if fits(one) && fits(two) && fits(three) && fits(four) {
					out = append(out, one+"."+two+"."+three+"."+four)
				}
			}
		}
	}
	return out
}

# last-word-first
func lastWordFirst(sentence string) string {
	words := strings.Fields(sentence)
	out := ""
	for i := range sentence {
		if sentence[i] == ' ' {
			out += " "
		} else if i == 0 || sentence[i-1] == ' ' {
			out += words[len(words)-1]
			words = words[:len(words)-1]
		}
	}
	return out
}

# enough-tiles
func tilesNeeded(words []string) string {
	need := map[byte]int{}
	for _, word := range words {
		count := map[byte]int{}
		for i := range word {
			count[word[i]]++
		}
		for letter, times := range count {
			need[letter] = max(need[letter], times)
		}
	}
	out := ""
	for letter := byte('a'); letter <= 'z'; letter++ {
		out += strings.Repeat(string(letter), need[letter])
	}
	return out
}

# one-slip
func oneSlip(first string, second string) bool {
	n, m := len(first), len(second)
	if max(n, m)-min(n, m) > 1 {
		return false
	}
	i, j, slips := 0, 0, 0
	for i < n && j < m {
		if first[i] == second[j] {
			i++
			j++
			continue
		}
		slips++
		if slips > 1 {
			return false
		}
		if n >= m {
			i++
		}
		if m >= n {
			j++
		}
	}
	return true
}

# highlighter-pen
func highlight(text string, word string) string {
	stretches := [][]int{}
	for from := range text {
		if !strings.HasPrefix(text[from:], word) {
			continue
		}
		to := from + len(word)
		if len(stretches) > 0 && from <= stretches[len(stretches)-1][1] {
			stretches[len(stretches)-1][1] = to
		} else {
			stretches = append(stretches, []int{from, to})
		}
	}
	out, written := "", 0
	for _, one := range stretches {
		out += text[written:one[0]]
		out += "<" + text[one[0]:one[1]] + ">"
		written = one[1]
	}
	return out + text[written:]
}

# what-are-x-and-y
func cutUp(pattern string, text string, xSize int, ySize int) []string {
	x, y, at := "", "", 0
	for _, sign := range pattern {
		size, wanted := xSize, x
		if sign == 'y' {
			size, wanted = ySize, y
		}
		piece := text[at : at+size]
		at += size
		if wanted != "" && piece != wanted {
			return []string{}
		}
		if sign == 'x' {
			x = piece
		} else {
			y = piece
		}
	}
	return []string{x, y}
}

func whatAreThey(pattern string, text string) []string {
	xs := 0
	for _, sign := range pattern {
		if sign == 'x' {
			xs++
		}
	}
	ys := len(pattern) - xs
	for xSize := 1; xs*xSize < len(text); xSize++ {
		rest := len(text) - xs*xSize
		if rest%ys != 0 {
			continue
		}
		found := cutUp(pattern, text, xSize, rest/ys)
		if len(found) > 0 {
			return found
		}
	}
	return []string{}
}

# longest-tidy-stretch
func longestTidy(brackets string) int {
	best, opened, closed := 0, 0, 0
	for i := 0; i < len(brackets); i++ {
		if brackets[i] == '(' {
			opened++
		} else {
			closed++
		}
		if opened == closed {
			best = max(best, 2*closed)
		}
		if closed > opened {
			opened, closed = 0, 0
		}
	}
	opened, closed = 0, 0
	for i := len(brackets) - 1; i >= 0; i-- {
		if brackets[i] == '(' {
			opened++
		} else {
			closed++
		}
		if opened == closed {
			best = max(best, 2*opened)
		}
		if opened > closed {
			opened, closed = 0, 0
		}
	}
	return best
}

# boxes-in-boxes
func boxPoints(pieces []string) int {
	at := 0
	var addUp func(depth int) int
	addUp = func(depth int) int {
		total := 0
		for at < len(pieces) {
			piece := pieces[at]
			at++
			if piece == "]" {
				return total
			}
			if piece == "[" {
				total += addUp(depth + 1)
			} else {
				value, _ := strconv.Atoi(piece)
				total += depth * value
			}
		}
		return total
	}
	return addUp(1)
}

# old-phone-keys
func couldSpell(digits string) []string {
	keys := []string{"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"}
	out := []string{}
	var spell func(at int, soFar string)
	spell = func(at int, soFar string) {
		if at == len(digits) {
			out = append(out, soFar)
			return
		}
		choices := keys[digits[at]-'0']
		for _, letter := range choices {
			spell(at+1, soFar+string(letter))
		}
	}
	if len(digits) > 0 {
		spell(0, "")
	}
	return out
}

# every-tidy-row
func everyWay(pairs int, deep int) []string {
	out := []string{}
	var write func(row string, opened int, closed int)
	write = func(row string, opened int, closed int) {
		if closed == pairs {
			out = append(out, row)
			return
		}
		if opened < pairs && opened-closed < deep {
			write(row+"(", opened+1, closed)
		}
		if closed < opened {
			write(row+")", opened, closed+1)
		}
	}
	write("", 0, 0)
	return out
}

# laced-together
func canLace(first string, second string, whole string) bool {
	n, m := len(first), len(second)
	if n+m != len(whole) {
		return false
	}
	can := make([][]bool, n+1)
	for i := range can {
		can[i] = make([]bool, m+1)
	}
	can[0][0] = true
	for i := 0; i <= n; i++ {
		for j := 0; j <= m; j++ {
			if i+j == 0 {
				continue
			}
			next := whole[i+j-1]
			if i > 0 && can[i-1][j] && first[i-1] == next {
				can[i][j] = true
			}
			if j > 0 && can[i][j-1] && second[j-1] == next {
				can[i][j] = true
			}
		}
	}
	return can[n][m]
}

# worn-out-cups
func canMeasure(cups [][]int, low int, high int) bool {
	sure := make([]int, high+1)
	for limit := 1; limit <= high; limit++ {
		for _, cup := range cups {
			least, most := cup[0], cup[1]
			if most > limit {
				continue
			}
			sure[limit] = max(sure[limit], sure[limit-most]+least)
		}
	}
	return sure[high] >= low
}
`;
