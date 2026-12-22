/** Illustrative workshop inputs. They never write to the learner model. */
export const searchWindowStudy = {
  values: [2, 4, 6, 8, 10, 12, 14, 16],
  target: 14,
  frames: [
    { low: 0, high: 7, mid: 3, found: false, title: "Compare 8 with 14", detail: "14 is greater than 8. The sorted values through 8 cannot contain the target." },
    { low: 4, high: 7, mid: 5, found: false, title: "Compare 12 with 14", detail: "Keep 10, 12, 14 and 16. Since 14 is greater than 12, move the lower bound again." },
    { low: 6, high: 7, mid: 6, found: false, title: "Compare 14 with 14", detail: "The remaining window is 14 and 16. Its midpoint matches the target." },
    { low: 6, high: 6, mid: 6, found: true, title: "Found 14", detail: "The target was found at index 6 after three comparisons. This is an example, not a recorded practice." },
  ],
} as const;
export type HintItem = { id: string; title: string; content: string };
export const searchHintItems: HintItem[] = [
  { id: "midpoint", title: "Why start at 8?", content: "The initial bounds are indices 0 and 7. Rounding (0 + 7) / 2 down gives index 3, whose value is 8." },
  { id: "bounds", title: "Which half can be excluded?", content: "The target, 14, is greater than 8. Because the list is sorted, none of the values through 8 can be the target. Move the lower bound to index 4." },
  { id: "finish", title: "When does the search stop?", content: "Stop when a midpoint matches the target or when the search window is empty. This example matches 14 on its third comparison." },
];
export const studyChoiceItems = [
  { id: "window", label: "Follow the search window", detail: "Watch how the remaining values change." },
  { id: "bounds", label: "Read why the bounds move", detail: "Open a hint when you want the reasoning." },
  { id: "independent", label: "Try an example without hints", detail: "A preview choice, not a learning result." },
] as const;

/** Shared controlled/uncontrolled disclosure behavior; never mutates the owner's array. */
export function nextHintIds(current: readonly string[], id: string, mode: "single" | "multiple", collapsible: boolean) {
  const open = current.includes(id);
  if (open && mode === "single" && !collapsible) return [...current];
  return mode === "single" ? open ? [] : [id] : open ? current.filter(item => item !== id) : [...current, id];
}
