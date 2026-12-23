/** What a machine is made of. Each part is one idea a learner can hold, use and reuse. */
export const partIds = ["scale", "dial", "switch", "loop", "stack", "queue", "drawers", "columns", "tree", "network", "table", "gears"] as const;
export type PartId = (typeof partIds)[number];
export type PartInfo = { name: string; does: string; idea: string; alt: string };
export const parts: Record<PartId, PartInfo> = {
  scale: { name: "Scale", does: "Weighs one side against the other.", idea: "Comparing and deciding", alt: "A white balance scale with red marbles in one dish and navy blocks in the other" },
  dial: { name: "Dial", does: "Sets how much something counts.", idea: "Weights and settings", alt: "A white box with a large red dial" },
  switch: { name: "Switch", does: "Sends things one way or the other.", idea: "Yes or no conditions", alt: "A white track switch with a red lever and a yellow handle" },
  loop: { name: "Loop", does: "Goes round until it’s told to stop.", idea: "Repetition", alt: "A small conveyor with a clear tube carrying red balls back to the start" },
  stack: { name: "Stack", does: "Gives back the last thing you put in.", idea: "Last in, first out", alt: "A clear upright tube holding five coloured balls" },
  queue: { name: "Queue", does: "Gives back whatever waited longest.", idea: "First in, first out", alt: "A clear hopper feeding a sloping tube of blue balls" },
  drawers: { name: "Drawers", does: "Knows which drawer without looking.", idea: "Hash maps", alt: "A white cabinet of nine drawers, one red, one yellow and one blue" },
  columns: { name: "Columns", does: "Keeps things in order, so half can go at once.", idea: "Sorting and searching", alt: "Seven coloured columns rising from left to right" },
  tree: { name: "Tree", does: "Splits a big choice into small ones.", idea: "Trees and branching", alt: "A white stand branching from one yellow ball to four small dishes" },
  network: { name: "Network", does: "Finds a way across.", idea: "Graphs and routes", alt: "White posts joined by clear tubes of yellow and blue balls" },
  table: { name: "Table", does: "Remembers answers so they’re never worked out twice.", idea: "Dynamic programming", alt: "A white peg board filled with yellow pegs and one red one" },
  gears: { name: "Gears", does: "Lets one machine drive another.", idea: "Ratios and working together", alt: "Three meshing gears, red, yellow and blue, on a white panel" },
};

/** Honest states for anything a learner is building. They come from real records and never from time spent. */
export const machineStates = ["boxed", "building", "running", "drifting"] as const;
export type MachineState = (typeof machineStates)[number];
export const machineStateText: Record<MachineState, { label: string; means: string }> = {
  boxed: { label: "In its box", means: "Not started." },
  building: { label: "On the bench", means: "Started. It picks up where you left it." },
  running: { label: "Running", means: "You built it and passed its checks." },
  drifting: { label: "Drifting", means: "A dial has slipped. A two-minute retune is due." },
};

export type CasingId = "chalk" | "butter" | "mint" | "sky" | "rose" | "night";
export const casings: { id: CasingId; label: string }[] = [
  { id: "chalk", label: "Chalk" }, { id: "butter", label: "Butter" }, { id: "mint", label: "Mint" },
  { id: "sky", label: "Sky" }, { id: "rose", label: "Rose" }, { id: "night", label: "Night" },
];

/** How each word is used across the product, so web, native and lessons say the same thing. */
export const vocabulary = [
  { say: "Machine", meaning: "A topic you can operate. You build it from parts.", avoid: "Module, unit" },
  { say: "Part", meaning: "One idea, small enough to learn in a minute or two.", avoid: "Card, bite, item" },
  { say: "Bench", meaning: "The place where you’re building right now.", avoid: "Dashboard, home feed" },
  { say: "Shelf", meaning: "Everything you’ve built. It’s yours.", avoid: "Library, achievements" },
  { say: "Open it up", meaning: "See how something works, one level down.", avoid: "Read more, details" },
  { say: "Drifting", meaning: "Due for a short review.", avoid: "Overdue, streak lost" },
  { say: "Retune", meaning: "The review itself.", avoid: "Revise, test" },
] as const;
