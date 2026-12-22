export type CodeSelection = { start: number; end: number };
export type CodeSnapshot = { code: string; selection: CodeSelection };

export function insertCode(snapshot: CodeSnapshot, token: string, closing = ""): CodeSnapshot {
  const { code } = snapshot;
  const start = Math.max(0, Math.min(snapshot.selection.start, code.length));
  const end = Math.max(start, Math.min(snapshot.selection.end, code.length));
  const selected = code.slice(start, end);
  const next = `${code.slice(0, start)}${token}${selected}${closing}${code.slice(end)}`;
  const cursor = start + token.length + selected.length;
  return { code: next, selection: { start: cursor, end: cursor } };
}

export function indentCode(snapshot: CodeSnapshot, remove = false): CodeSnapshot {
  const { code } = snapshot;
  const start = Math.max(0, Math.min(snapshot.selection.start, code.length));
  const end = Math.max(start, Math.min(snapshot.selection.end, code.length));
  const from = code.lastIndexOf("\n", start - 1) + 1;
  // A selection ending at the next line's start excludes that line.
  const to = end > start && code[end - 1] === "\n" ? end - 1 : end;
  const nextBreak = code.indexOf("\n", to);
  const through = nextBreak === -1 ? code.length : nextBreak;
  const lines = code.slice(from, through).split("\n");
  const removed = lines.map(line => remove ? (line.match(/^(?: {1,2}|\t)/)?.[0].length ?? 0) : 0);
  const changed = lines.map((line, index) => remove ? line.slice(removed[index]) : `  ${line}`).join("\n");
  const delta = changed.length - (through - from);
  const startDelta = remove ? -Math.min(removed[0], start - from) : 2;
  return {
    code: `${code.slice(0, from)}${changed}${code.slice(through)}`,
    selection: { start: Math.max(from, start + startDelta), end: Math.max(from, end + delta) },
  };
}
