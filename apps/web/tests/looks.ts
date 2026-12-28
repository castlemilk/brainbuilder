import { expect, type Page } from "@playwright/test";

/**
 * What somebody looking at the page would notice: words cut off, words on top of each other, words too faint or too small
 * to read, and things to press that are too small to hit. It says which words, so nobody has to go hunting.
 */
export async function expectItToLookRight(page: Page, label: string) {
  const faults = await page.evaluate(() => {
    const said: string[] = [], pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    pen.canvas.width = pen.canvas.height = 1;
    type Color = readonly [number, number, number, number];
    const cache = new Map<string, Color>();
    const read = (text: string): Color => { let one = cache.get(text); if (!one) { pen.clearRect(0, 0, 1, 1); pen.fillStyle = "#000"; pen.fillStyle = text; pen.fillRect(0, 0, 1, 1); const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data; one = [r, g, b, a / 255]; cache.set(text, one); } return one; };
    const over = (top: Color, under: Color): Color => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1) as unknown as Color;
    const light = ([r, g, b]: Color) => [r, g, b].map((one) => one / 255).map((one) => (one <= 0.04045 ? one / 12.92 : ((one + 0.055) / 1.055) ** 2.4)).reduce((sum, one, i) => sum + one * [0.2126, 0.7152, 0.0722][i], 0);
    const short = (text: string) => `“${text.replace(/\s+/g, " ").trim().slice(0, 50)}”`;
    const drawn = (element: Element) => { const box = element.getBoundingClientRect(); return box.width > 1 && box.height > 1 && element.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
    /** The part of each box that shows. Lines of code further down than the editor scrolls aren't on top of anything. */
    const showing = (element: Element, boxes: DOMRect[]) => { let left = boxes; for (let at: Element | null = element; at && at !== document.body; at = at.parentElement) { const { overflowX, overflowY } = getComputedStyle(at); if (overflowX === "visible" && overflowY === "visible") continue; const edge = at.getBoundingClientRect(); left = left.map((one) => { const x = Math.max(one.left, edge.left), y = Math.max(one.top, edge.top); return new DOMRect(x, y, Math.min(one.right, edge.right) - x, Math.min(one.bottom, edge.bottom) - y); }).filter((one) => one.width > 1 && one.height > 1); } return left; };
    /** What's behind some words, or nothing if a picture is. */
    const behind = (element: Element) => { const layers: Color[] = []; for (let at: Element | null = element; at; at = at.parentElement) { const style = getComputedStyle(at); if (style.backgroundImage !== "none") return undefined; const color = read(style.backgroundColor); if (color[3] > 0) layers.push(color); if (color[3] === 1) break; } return layers.reverse().reduce((under, top) => over(top, under), [255, 255, 255, 1] as Color); };
    const placed: { text: string; owner: Element; boxes: DOMRect[] }[] = [], walk = document.createTreeWalker(document.querySelector("main") ?? document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const text = walk.currentNode.textContent ?? "", owner = walk.currentNode.parentElement;
      if (!text.trim() || !owner || !drawn(owner) || owner.closest("svg, .sr-only, .ck-table thead, script, style, textarea, option")) continue;
      const range = document.createRange(); range.selectNodeContents(walk.currentNode);
      const boxes = [...range.getClientRects()].filter((box) => box.width > 1 && box.height > 1); if (!boxes.length) continue;
      const style = getComputedStyle(owner), size = parseFloat(style.fontSize), back = behind(owner);
      placed.push({ text, owner, boxes: showing(owner, boxes) });
      if (size < 13) said.push(`small, ${size}px: ${short(text)}`);
      if (back && !owner.closest(":disabled, [aria-disabled='true']")) { const front = over(read(style.color), back), [a, b] = [light(front), light(back)].sort((x, y) => y - x), ratio = (a + 0.05) / (b + 0.05), big = size >= 24 || (size >= 18.6 && Number(style.fontWeight) >= 700); if (ratio < (big ? 3 : 4.5)) said.push(`faint, ${ratio.toFixed(1)} to 1: ${short(text)} in .${owner.className}, ${style.color} on ${back.slice(0, 3)}`); }
      if (text.trim().length < 4 && new Set(boxes.map((box) => Math.round(box.top))).size > 1) said.push(`broken over two lines: ${short(text)}`);
      // Cut off by something that hides what doesn't fit. A box that scrolls isn't cutting anything off.
      for (let at: Element | null = owner; at && at !== document.body; at = at.parentElement) { const { overflowX, overflowY } = getComputedStyle(at), box = at.getBoundingClientRect(); if (/auto|scroll/.test(overflowX + overflowY)) break;
        if ((/hidden|clip/.test(overflowX) && boxes.some((one) => one.right > box.right + 2 || one.left < box.left - 2)) || (/hidden|clip/.test(overflowY) && boxes.some((one) => one.bottom > box.bottom + 4 || one.top < box.top - 4))) { said.push(`cut off: ${short(text)}`); break; } }
    }
    // Two lots of words in the same place. Lines sit close together, so a sliver of overlap is only the space around the letters.
    const laid = placed.flatMap((one) => one.boxes.map((box) => ({ ...one, box }))).sort((a, b) => a.box.top - b.box.top);
    for (const [i, one] of laid.entries()) for (let j = i + 1; j < laid.length && laid[j].box.top < one.box.bottom; j += 1) {
      const other = laid[j]; if (one.owner === other.owner || one.owner.closest("[style*='position: sticky'], header.ck-top, .wb-top") || other.owner.closest("header.ck-top, .wb-top")) continue;
      const wide = Math.min(one.box.right, other.box.right) - Math.max(one.box.left, other.box.left), high = Math.min(one.box.bottom, other.box.bottom) - Math.max(one.box.top, other.box.top);
      if (wide > 3 && high > Math.min(one.box.height, other.box.height) * 0.45) said.push(`on top of each other: ${short(one.text)} and ${short(other.text)}`);
    }
    // On a phone the page scrolls inside the app. If the screen scrolls as well, there's something left hanging below the end of it.
    if (innerWidth < 1024 && document.querySelector(".app-shell") && document.documentElement.scrollHeight > innerHeight + 1) said.push(`goes on for ${document.documentElement.scrollHeight - innerHeight}px after the end`);
    // A mouse can hit something smaller than a thumb can.
    if (innerWidth < 700) for (const element of document.querySelectorAll("main :is(button, a, summary, input, select, textarea)")) {
      if (!drawn(element) || element.closest(".sr-only") || element.classList.contains("ck-term")) continue;
      const target = element.closest("label") ?? element, box = target.getBoundingClientRect(), inWords = element.tagName === "A" && getComputedStyle(element).display === "inline";
      if (!inWords && (box.height < 40 || box.width < 40)) said.push(`small to press, ${Math.round(box.width)} by ${Math.round(box.height)}: ${short(element.getAttribute("aria-label") ?? element.textContent ?? element.tagName)}`);
    }
    return [...new Set(said)];
  });
  expect.soft(faults, `${label} looks right`).toEqual([]);
}
