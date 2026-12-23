/** Search that forgives. It takes everyday words, half a word or a slip of the finger, and puts the likeliest thing first. */

/** Words people use that the lessons don't. Kept by where they lead. */
const everyday: Record<string, string> = {
  "binary-search-window": "guess number halve half dictionary phone book",
  "stack-undo": "ctrl z back button browser history",
  "water-cycle": "weather rain cloud storm snow evaporation condensation steam climate change geography chemistry physics",
  "food-web-energy": "photosynthesis biology ecology ecosystem food chain web plants animals nature sunlight",
  "design-hierarchy": "layout poster typography font graphic art ui ux drawing",
  "history-source-context": "primary source evidence fake news bias essay past letters war",
  "ecd-notice-the-whole-child": "parenting parent toddler preschool kids sport",
  "ecd-return-a-childs-cue": "parenting parent toddler baby talking language kids",
  "ecd-share-a-book": "parenting parent toddler reading bedtime story kids",
  "ecd-support-play": "parenting parent toddler teaching puzzle kids",
  "ecd-support-big-feelings": "parenting parent toddler tantrum emotions anger crying kids psychology",
  "ecd-notice-and-seek-support": "parenting parent milestones delay doctor kids",
  "probability-chance-and-counts": "maths math statistics fractions odds percentage dice luck",
  "probability-independent-draws": "maths math statistics gambling coin luck streak",
  "probability-without-replacement": "maths math statistics fractions cards sweets",
  "probability-sample-variation": "maths math statistics average survey random sampling",
  "coding-practice": "code coding program programming programmer developer software python javascript typescript java c++ go golang interview leetcode exercise",
  "algorithms-data-structures": "code programming software computer science interview",
  "dynamic-programming": "memoization recursion money change optimisation optimization",
  "coin-change": "money change cash",
  "technique-hash-membership": "dictionary map set lookup",
  "hash-table-load": "dictionary map hashmap lookup",
  "shortest-paths": "maps directions route sat nav",
  "dijkstra": "maps directions route sat nav",
  "edit-distance": "spelling spell check autocorrect",
  "backtracking-prune": "maze",
  "greedy-intervals": "calendar meeting timetable",
  "technique-trie-prefix": "autocomplete",
  "technique-lru-recency": "cache memory",
};

const filler = new Set("a an and are about as at be by can computer computers do does for from get how i im in is it its learn learning lesson lessons me my of on or teach the this to understand want what whats when why with work works working you your course courses".split(" "));
const asked = new Set(Object.values(everyday).flatMap((words) => words.split(" ")));
/** Words that join a sentence up. Nobody's looking for these. */
const joining = new Set("after again before both each every first into just last like more most much never once only other same than that then there these they through until where whether which while whose without would".split(" "));
const small = (text: string) => text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’']/g, "");
const split = (text: string) => small(text).split(/[^a-z0-9+#]+/).filter(Boolean);
/** Near enough for matching: sorts, sorting and sorted all come down to sort. */
export function stem(word: string) {
  if (word.length < 5) return word.length === 4 && /[^s]s$/.test(word) ? word.slice(0, -1) : word;
  const cut = word.replace(/(?<=ss|x|z|ch|sh)es$|(?<!s)s$/, "").replace(/(ations?|ings?|ers?|ed|ie|y)$/, "");
  const base = cut.length >= 3 ? cut : word;
  return (/([bdgklmnprt])\1$/.test(base) ? base.slice(0, -1) : base.length > 4 ? base.replace(/e$/, "") : base);
}
/** How many slips apart two words are: one letter wrong, missing, extra, or two swapped. Stops counting past `most`. */
export function slips(a: string, b: string, most: number) {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before: number[] = [], last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    if (Math.min(...row) > most) return most + 1;
    [before, last] = [last, row];
  }
  return last[b.length];
}

type Findable = { id: string; title: string; summary: string; subject: string; keywords: string; label?: string };
type Field = { tokens: string[]; weight: number };
const read = (item: Findable): Field[] => [
  { tokens: split(item.label ?? ""), weight: 12 },
  { tokens: split(item.title), weight: 10 }, { tokens: split(item.subject), weight: 5 },
  { tokens: split(`${item.keywords} ${everyday[item.id] ?? ""} ${item.id.replace(/^(technique|challenge|ecd)-/, "")}`), weight: 4 }, { tokens: split(item.summary), weight: 2 },
];
function fit(word: string, token: string) {
  if (token === word) return 1;
  if (stem(token) === stem(word)) return 0.9;
  if (token.startsWith(word)) return word.length > 1 ? 0.7 : 0.3;
  return word.length > 3 && token.includes(word) ? 0.4 : 0;
}
export type Found<Item> = { items: Item[]; /** What it looked for, when that isn't what was typed. */ read?: string; /** Nothing had every word, so these have some of them. */ near: boolean };

export function findInCatalog<Item extends Findable>(items: readonly Item[], query: string): Found<Item> {
  const typed = split(query), useful = typed.filter((word) => !filler.has(word)), words = useful.length ? useful : typed;
  if (!words.length) return { items: [...items], near: false };
  const fields = items.map(read), vocabulary = [...new Set(fields.flatMap((all) => all.flatMap((field) => field.tokens)))];
  // A slip only ever becomes a word somebody might look for, never one that just happens to be in a sentence.
  const known = [...new Set(fields.flatMap((all) => all.flatMap((field) => (field.weight > 2 ? field.tokens : []))))].filter((token) => token.length > 3 && !filler.has(token) && !joining.has(token));
  const meant = words.map((word) => {
    if (vocabulary.some((token) => fit(word, token))) return word;
    const most = word.length < 4 ? 0 : word.length < 8 ? 1 : 2;
    const close = known.map((token) => ({ token, away: slips(word, token, most) })).filter((one) => one.away <= most);
    close.sort((a, b) => a.away - b.away || Number(b.token[0] === word[0]) - Number(a.token[0] === word[0]) || Number(asked.has(b.token)) - Number(asked.has(a.token)));
    return close[0]?.token ?? word;
  });
  const phrase = meant.join(" "), scored = items.map((item, i) => {
    const each = meant.map((word) => Math.max(...fields[i].map((field) => field.weight * Math.max(0, ...field.tokens.map((token) => fit(word, token))))));
    return { item, i, hits: each.filter(Boolean).length, score: each.reduce((sum, one) => sum + one, 0) + (split(item.title).join(" ").includes(phrase) ? 6 : 0) };
  });
  const best = Math.max(...scored.map((one) => one.hits)), all = best === meant.length;
  // Half the words landing is worth showing, as long as the page says so.
  const kept = best * 2 >= meant.length && best ? scored.filter((one) => one.hits === best) : [];
  kept.sort((a, b) => b.score - a.score || a.i - b.i);
  const said = meant.some((word, i) => word !== words[i]) ? typed.map((word) => meant[words.indexOf(word)] ?? word).join(" ") : undefined;
  return { items: kept.map((one) => one.item), near: !all && kept.length > 0, ...(said && kept.length ? { read: said } : {}) };
}
