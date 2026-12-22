// A new delivery on replay keeps the first three searches reproducible.
const deliveries = [
  [
    { orders: [16, 28, 42, 64, 83], target: 64 },
    { orders: [14, 22, 35, 47, 52, 69, 88], target: 35 },
    { orders: [11, 17, 21, 37, 46, 58, 68, 82, 97], target: 76 },
  ],
  [
    { orders: [12, 29, 51, 62, 74], target: 29 },
    { orders: [18, 27, 33, 42, 56, 71, 94], target: 94 },
    { orders: [13, 21, 39, 44, 59, 70, 73, 85, 91], target: 44 },
  ],
];

type Parcel = {
  state: "closed" | "excluded" | "opened" | "found";
  order: number | null;
  label: string;
};

export type ParcelHuntState = {
  round: number;
  delivery: number;
  target: number;
  parcels: Parcel[];
  allowMissing: boolean;
  prompt: string;
  status: string;
  feedback: string;
  outcome: "idle" | "hint" | "error" | "good" | "won";
  hinted: boolean;
  retried: boolean;
  mistakes: number;
  offCenter: number;
};

export type ParcelAction = { type: "open"; index: number } | { type: "missing" | "hint" | "reset" | "next" };

export function createParcelHunt(round = 0, delivery = 0): ParcelHuntState {
  if (!deliveries[delivery]?.[round]) return createParcelHunt();
  const { orders, target } = deliveries[delivery][round];
  return {
    round,
    delivery,
    target,
    parcels: orders.map((_, i) => ({ state: "closed", order: null, label: `Open parcel ${i + 1}` })),
    allowMissing: round === 2,
    prompt: `Find order ${target}`,
    status: "0 opened",
    feedback: [
      "Open a parcel to see its order number. Numbers increase from parcel 1 to parcel 5.",
      "Seven parcels in order. Can you find yours by opening three or fewer?",
      "This order might be missing. Only report it missing when you can prove it.",
    ][round],
    outcome: "idle",
    hinted: false,
    retried: false,
    mistakes: 0,
    offCenter: 0,
  };
}

export function parcelTurn(s: ParcelHuntState, action: ParcelAction): ParcelHuntState {
  const { hinted, mistakes, offCenter, retried } = s;
  if (action.type === "next") {
    if (s.outcome !== "won") return s;
    return s.round === 2
      ? createParcelHunt(0, (s.delivery + 1) % deliveries.length)
      : { ...createParcelHunt(s.round + 1, s.delivery), hinted, mistakes, offCenter, retried };
  }
  if (action.type === "reset") {
    return {
      ...createParcelHunt(s.round, s.delivery),
      hinted,
      mistakes,
      offCenter,
      retried: retried || s.parcels.some((p) => p.order !== null),
    };
  }
  if (s.outcome === "won") return s;

  const slots = s.parcels.flatMap((p, i) => (p.state === "closed" ? [i] : []));
  const half = Math.floor(slots.length / 2);
  const middle = slots[Math.floor((slots.length - 1) / 2)];
  if (action.type === "hint") {
    const feedback = !slots.length
      ? "No possible slot remains. Report the order missing."
      : slots.length === 1
        ? `Parcel ${middle + 1} is the only one left to check.`
        : `Try parcel ${middle + 1}. Even if you miss, at most ${half} will remain.`;
    return { ...s, hinted: true, outcome: "hint", feedback };
  }
  if (action.type === "missing") {
    if (!s.allowMissing) return s;
    if (slots.length)
      return {
        ...s,
        outcome: "error",
        mistakes: s.mistakes + 1,
        feedback: `Parcel ${slots[0] + 1} could still hold order ${s.target}. Keep checking until none can.`,
      };
    return {
      ...s,
      outcome: "won",
      feedback: `Order ${s.target} is missing. Binary search can prove that as soon as the search range is empty.`,
    };
  }
  if (action.type !== "open" || !slots.includes(action.index)) return s;

  const { index } = action;
  const order = deliveries[s.delivery][s.round].orders[index];
  const found = order === s.target;
  const low = order < s.target;
  // Both middles give the same worst-case bound for an even number of slots.
  const centered = index === middle || index === slots[half];
  const parcels = s.parcels.map((p, i): Parcel => {
    if (i === index)
      return {
        state: found ? "found" : "opened",
        order,
        label: `Parcel ${i + 1}, order ${order}${found ? ", found" : ""}`,
      };
    if (p.state === "closed" && (found || (low ? i < index : i > index))) {
      return { state: "excluded", order: null, label: `Parcel ${i + 1}, ruled out` };
    }
    return p;
  });
  const opened = parcels.filter((p) => p.order !== null).length;
  const left = parcels.filter((p) => p.state === "closed").length;
  const next = { ...s, parcels, offCenter: offCenter + Number(!centered), status: `${opened} opened` };
  if (found) {
    const feedback = opened === 1
      ? `You found ${order} in one go. A middle pick rules out at least half the parcels even on a miss.`
      : opened > 3 && s.round === 1
        ? `You found ${order}. Checking the middle each time finds any of these seven orders in three tries or fewer.`
        : `You found ${order}. Checking the middle of each remaining group is binary search.`;
    return { ...next, outcome: "won", feedback };
  }
  const comparison = `${order} is too ${low ? "low" : "high"}.`;
  if (!left) {
    const neighbour = parcels[low ? index + 1 : index - 1]?.order;
    const feedback = neighbour
      ? `Order ${s.target} would fall between ${Math.min(order, neighbour)} and ${Math.max(order, neighbour)}, but those parcels sit side by side.`
      : `${comparison} No parcel can hold order ${s.target}.`;
    return { ...next, outcome: "good", feedback };
  }
  const result = left > half
    ? `${left} parcels remain. A middle pick would leave at most ${half}.`
    : low
      ? "Earlier parcels are smaller, so check the later ones."
      : "Later parcels are larger, so check the earlier ones.";
  return { ...next, outcome: "good", feedback: `${comparison} ${result}` };
}
