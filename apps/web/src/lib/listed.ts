/** "a", "a and b" or "a, b, and c". The phone's own JavaScript has no `Intl.ListFormat`, and the bench is drawn there. */
export const listed = (words: readonly string[]) => (words.length < 3 ? words.join(" and ") : `${words.slice(0, -1).join(", ")}, and ${words[words.length - 1]}`);
