/** Something the app itself saved after a page opened, numbered so a page takes each one once. */
export type News = { at: number; key: string; value: string | null };

/**
 * A page's own copy of what's saved. It starts from everything the phone has, tells the phone about each change, and
 * takes the phone's changes one at a time. The whole lot is never sent twice, because by then the page may be ahead.
 */
export function shareSaved(saved: Record<string, string>, since: number, tell: (key: string, value: string | null) => void) {
  const values = new Map(Object.entries(saved));
  let heard = since;
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem(key: string, value: string) { const text = String(value); if (values.get(key) === text) return; values.set(key, text); tell(key, text); },
    removeItem(key: string) { if (values.delete(key)) tell(key, null); },
    clear() { for (const key of [...values.keys()]) storage.removeItem(key); },
    key: (at: number) => [...values.keys()][at] ?? null,
    get length() { return values.size; },
  };
  return {
    storage,
    /** Says whether anything's different now. */
    take(news: readonly News[]) {
      let changed = false;
      for (const { at, key, value } of news) {
        if (at <= heard) continue;
        heard = at;
        if ((values.get(key) ?? null) === value) continue;
        if (value === null) values.delete(key); else values.set(key, value);
        changed = true;
      }
      return changed;
    },
  };
}
