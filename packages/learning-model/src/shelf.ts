export const shelfColours = { teal: "#08756F", orange: "#D64B20", violet: "#7152A4", berry: "#AD244E" };
export const shelfOptions = {
  colour: ["teal", "orange", "violet", "berry"],
  mark: ["sun", "peak", "wave", "leaf"],
  pattern: ["stripe", "dots", "plain", "checks"],
} as const;
type Feature = keyof typeof shelfOptions;
type Label = { [K in Feature]: typeof shelfOptions[K][number] };
export type ShelfCan = Label & { name: string };
type Identity = Pick<Label, "colour" | "mark">;
type ShelfAction = { [K in Feature]: { type: K; value: Label[K] } }[Feature]
  | { type: "identify"; index: number }
  | { type: "check" | "hint" | "reset" | "next" };

export type ShelfState = {
  round: number;
  identity: Identity;
  cans: readonly ShelfCan[];
  controls: readonly Feature[];
  monochrome: boolean;
  recognition: boolean;
  slot: number;
  prompt: string;
  status: string;
  feedback: string;
  outcome: "idle" | "hint" | "error" | "won";
  mistakes: number;
  hinted: boolean;
};

function brief(round: number, { colour, mark }: Identity) {
  const vale: ShelfCan = { name: "Vale", colour: "orange", mark: "sun", pattern: "plain" };
  const pico: ShelfCan = { name: "Pico", colour: "violet", mark: "wave", pattern: "dots" };
  if (round === 0) return {
    prompt: "Give Kite a colour neither rival uses.",
    status: "Colour",
    controls: ["colour"],
    feedback: "Compare the three cans. Change the one in the middle.",
    hint: "Vale already uses orange. Pico uses violet. Which two colours are left?",
    cans: [vale, { ...vale, name: "Kite", pattern: "stripe" }, pico],
  } as const;
  if (round === 1) return {
    prompt: "In a one-colour print ad, give Kite a symbol of its own.",
    status: "Symbol",
    controls: ["mark"],
    feedback: "The inks now look identical. Which shapes can you still tell apart?",
    hint: "Look above each name. A sun and a wave are already taken.",
    cans: [vale, { ...vale, name: "Kite", colour }, { ...pico, pattern: "plain" }],
  } as const;
  return {
    prompt: `Keep Kite’s ${mark} for a new flavour. Give it a pattern neither rival uses.`,
    status: "New flavour",
    controls: ["mark", "pattern"],
    feedback: `Vale has a ${mark} too. Look at the bottom of each can for a second way to stand out.`,
    hint: `Keep the ${mark}. Vale is plain and Pico has dots.`,
    cans: [{ ...vale, colour, mark }, { ...pico, name: "Kite", colour }, { ...pico, colour: "orange" }],
  } as const;
}

export function createShelf(round = 0, slot = 2, identity: Identity = { colour: "teal", mark: "peak" }): ShelfState {
  if (![0, 1, 2].includes(round)) round = 0;
  const { cans, controls, prompt, status, feedback } = brief(round, identity);
  return { round, identity, cans, controls, monochrome: round === 1, recognition: false, slot, prompt, status, feedback,
    outcome: "idle", mistakes: 0, hinted: false };
}

function conflict({ cans, round, identity }: ShelfState): string | undefined {
  const [left, mine, right] = cans;
  if (round === 2 && mine.mark !== identity.mark) return `The original Kite used a ${identity.mark}. Keep that symbol so the two flavours look related.`;
  const feature = (["colour", "mark", "pattern"] as const)[round];
  const rival = [left, right].find(can => can[feature] === mine[feature]);
  if (!rival) return;
  if (feature === "colour") return `${rival.name} is also ${mine.colour}. From a distance those two could look alike.`;
  if (feature === "mark") return `${rival.name} uses the same ${mine.mark}. With no colour to help, try another symbol.`;
  return mine.pattern === "plain"
    ? `Kite and Vale now have the same ${mine.mark} and plain base. Try a pattern.`
    : `Pico already has dots. Keep your ${mine.mark} and change the pattern.`;
}

export function shelfTurn(state: ShelfState, action: ShelfAction): ShelfState {
  if (action.type === "reset") return { ...createShelf(state.round, state.slot, state.identity), mistakes: state.mistakes, hinted: state.hinted };
  const mine = state.cans[state.recognition ? state.slot : 1];
  if (state.outcome === "won") {
    if (action.type !== "next") return state;
    if (state.round === 2) return createShelf(0, (state.slot + 1) % 3);
    const identity = { colour: mine.colour, mark: mine.mark };
    return { ...createShelf(state.round + 1, state.slot, identity), mistakes: state.mistakes, hinted: state.hinted };
  }
  const design = brief(state.round, state.identity);
  if (state.recognition) {
    const pattern = mine.pattern === "stripe" ? "stripes" : "checks";
    if (action.type === "hint") return { ...state, outcome: "hint", hinted: true, feedback: `Look for the ${mine.mark} and ${pattern} together.` };
    if (action.type !== "identify") return state;
    const pick = state.cans[action.index];
    if (!pick) return state;
    if (pick !== mine) return { ...state, mistakes: state.mistakes + 1, outcome: "error",
      feedback: pick.mark !== mine.mark ? `The pattern matches, but Kite kept its ${mine.mark}. Look again.` : `The ${mine.mark} matches, but the new flavour had ${pattern}.` };
    return { ...state, recognition: false, outcome: "won", prompt: "You spotted Kite without its name.",
      feedback: `The ${mine.mark} ties the two flavours together. The ${pattern} distinguish the new can even beside another ${mine.mark}.`,
      cans: design.cans.map(can => can.name === "Kite" ? mine : can) };
  }
  switch (action.type) {
    case "identify": case "next": return state;
    case "hint": return { ...state, outcome: "hint", hinted: true, feedback: design.hint };
    case "check": {
      const issue = conflict(state);
      if (issue) return { ...state, outcome: "error", mistakes: state.mistakes + 1, feedback: issue };
      if (state.round < 2) return { ...state, outcome: "won", feedback: state.round === 0
        ? `Only Kite uses ${mine.colour}. You can pick it out on this shelf before you read the name.`
        : `The ${mine.mark} still identifies Kite when colour disappears. Keep it for the next launch.` };
      // Each lookalike copies one cue. Only their combination identifies the new flavour.
      const lineup: ShelfCan[] = [{ ...mine, name: "Vale", pattern: "dots" }, { ...mine, name: "Pico", mark: "wave" }];
      lineup.splice(state.slot, 0, mine);
      return { ...state, cans: lineup, controls: [], recognition: true, outcome: "idle",
        prompt: "Can you spot Kite without its name?", status: "Shelf test",
        feedback: `Two other drinks now use ${mine.colour}. Pick the can you designed.` };
    }
    case "colour": case "mark": case "pattern": {
      if (!state.controls.includes(action.type) || mine[action.type] === action.value) return state;
      const can = { ...mine, [action.type]: action.value };
      return { ...state, cans: [state.cans[0], can, state.cans[2]], outcome: "idle", feedback: design.feedback };
    }
  }
}
