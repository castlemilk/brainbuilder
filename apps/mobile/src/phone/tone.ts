/** Whether a colour, as a browser writes it, is dark enough to want light writing on it. Nothing for one that's mostly see-through. */
export function isDark(colour: string): boolean | undefined {
  const parts = colour.replace(/^[a-z-]+\((srgb\s)?/i, "").match(/[\d.]+%?/g)?.map(Number), whole = /^color\(/i.test(colour) ? 1 : 255;
  if (!parts || parts.length < 3 || (parts[3] ?? 1) < 0.5) return;
  const [r, g, b] = parts.map((part) => { const share = part / whole; return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.18;
}
/** What's behind the clock at the top of the screen, worked out from whatever's there now. */
export function topIsDark(): boolean {
  for (const one of document.elementsFromPoint(innerWidth / 2, 12)) { const dark = isDark(getComputedStyle(one).backgroundColor); if (dark !== undefined) return dark; }
  return false;
}
