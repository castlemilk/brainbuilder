import type { ShortLesson } from "../types";

export const dropOfWater: ShortLesson = {
  id: "water-cycle", subject: "Science", title: "Follow a drop of water", promise: "explain a wet glass, a cloud and a puddle that vanishes", minutes: 2, picture: "cold-glass",
  sections: [
    { id: "glass", title: "The glass that sweats", blocks: [
      { kind: "check", id: "outside", ask: "You pour a cold drink on a hot day. Two minutes later the outside of the glass is wet. Where did that water come from?", choices: [
        { text: "Out of the air", right: true, why: "There’s water in the air all the time, as a gas you can’t see. The cold glass chills it back into drops." },
        { text: "Through the glass", why: "Glass doesn’t let water through. Try it with coloured juice: the drops outside are clear." },
        { text: "It splashed", why: "Wipe it dry and the drops come back." },
      ] },
    ] },
    { id: "round", title: "The same trick, much bigger", blocks: [
      { kind: "walk", id: "round", feed: { title: "Where a puddle goes", lead: "The sun comes out, and an hour later the puddle’s gone." }, title: "A puddle’s day out", figure: { kind: "flow", label: "Water going from a puddle to a cloud and back", nodes: [
        { id: "puddle", label: "Puddle", x: 20, y: 80 }, { id: "air", label: "In the air", detail: "you can’t see it", x: 20, y: 24 }, { id: "cloud", label: "Cloud", x: 78, y: 22, picture: "rain-cloud" }, { id: "ground", label: "The ground", x: 78, y: 78, picture: "hillside" },
      ], links: [{ from: "puddle", to: "air", label: "warms" }, { from: "air", to: "cloud", label: "cools" }, { from: "cloud", to: "ground", label: "falls" }, { from: "ground", to: "puddle", label: "gathers" }], frames: [{ lit: ["puddle", "air"] }, { lit: ["air", "cloud"] }, { lit: ["cloud", "ground"] }, { lit: ["ground", "puddle"] }] }, steps: [
        { title: "Up", text: "The sun warms the puddle and water drifts off as a gas. That’s **evaporation**." },
        { title: "Back into drops", text: "Higher up it’s cold, so the gas turns to tiny drops. That’s **condensation**, and a cloud is what it looks like from here." },
        { title: "Down", text: "The drops join up until they’re too heavy to float. Rain, snow and hail are all **precipitation**." },
        { title: "And round again", text: "Some soaks in, some runs off, some sits in puddles. It’s the same water going round." },
      ] },
    ] },
    { id: "try", title: "Which way is it going?", blocks: [
      { kind: "sort", id: "way", ask: "Is the water going into the air, or coming out of it?", bins: ["Into the air", "Out of the air"], items: [
        { text: "Washing dries on the line", bin: 0, why: "It leaves the cloth as a gas." },
        { text: "The bathroom mirror fogs up", bin: 1, why: "Warm damp air meets cold glass." },
        { text: "Dew on the grass at sunrise", bin: 1, why: "The ground cooled overnight, and the air next to it let go of some water." },
        { text: "Soup gets thicker as it simmers", bin: 0, why: "Water’s leaving, and everything else stays behind." },
      ] },
    ] },
  ],
  keeps: [{ id: "cold", idea: "Warm water leaves as a gas. Cold air gives it back as drops. That’s a wet glass, and it’s also a cloud.", ask: "Your glasses fog up when you come in from the cold. Why?", choices: [{ text: "The cold lenses turn water in the warm air into drops", right: true, why: "The same thing that wets a cold glass." }, { text: "The lenses are melting frost", why: "It happens on a dry day too. The water comes from the air indoors." }, { text: "Your eyes warm them up", why: "Warming them is what clears the fog." }] }],
};

const names = ["Grass", "Grasshoppers", "Frogs", "The heron"];
/** Of 1,000 units caught by the grass, what's left at each step when this share is passed on. */
export const passedOn = (share: number) => names.map((_, i) => 1000 * (share / 100) ** i);
const amount = (value: number) => (value >= 10 ? Math.round(value).toLocaleString("en-AU") : value >= 1 ? String(Math.round(value * 10) / 10) : "under 1");

export const heronsLunch: ShortLesson = {
  id: "food-web-energy", subject: "Science", title: "What it takes to feed one heron", promise: "say why there are always more grasshoppers than herons", minutes: 2, picture: "food-chain",
  sections: [
    { id: "guess", title: "From the sun to lunch", blocks: [
      { kind: "guess", id: "heron", ask: "Grasshoppers eat grass, frogs eat grasshoppers, and a heron eats frogs. Say the grass stored 1,000 units of energy from the sun. About how much gets to the heron?", min: 0, max: 1000, step: 1, start: 400, unit: "units", answer: 1, near: 15, why: "Around 1. As a rough rule, only about a tenth gets passed on at each step: 1,000, then 100, then 10, then 1." },
    ] },
    { id: "where", title: "Where does the rest go?", blocks: [
      { kind: "walk", id: "chain", feed: { title: "Who eats whom, and what’s lost" }, title: "Along the tray", figure: { kind: "picture", label: "Grass, a grasshopper, a frog and a heron in a row", picture: "food-chain", spots: [
        { id: "grass", x: 16, y: 57, label: "Grass", body: "Makes its own food from sunlight. Everything else here lives off it." },
        { id: "hopper", x: 37, y: 57, label: "Grasshopper", body: "Eats the grass." }, { id: "frog", x: 61, y: 57, label: "Frog", body: "Eats the grasshopper." }, { id: "heron", x: 80, y: 38, label: "Heron", body: "Eats the frog." },
      ], frames: [{ spots: ["grass"] }, { spots: ["grass", "hopper"] }, { spots: ["hopper", "frog"] }, { spots: ["frog", "heron"] }] }, steps: [
        { title: "It starts with light", text: "Grass turns sunlight into food. Living things that do that are called **producers**." },
        { title: "Most of it’s spent", text: "A grasshopper spends nearly all it eats on hopping, growing and keeping going. It ends up as heat." },
        { title: "Spent again", text: "The frog only gets what the grasshopper hadn’t used, and uses most of that itself." },
        { title: "Not much left", text: "So a heron needs a great many frogs, which need a great many more grasshoppers." },
      ] },
      { kind: "model", id: "share", title: "What if more got through?", text: "Real food chains vary. Change how much is passed on at each step.", knobs: [{ id: "share", label: "Passed on each time", min: 5, max: 20, step: 5, start: 10, show: (v) => `${v}%` }],
        figure: ({ share }) => ({ kind: "bars", label: "Energy at each step", max: 1000, frames: [{ bars: passedOn(share).map((value, i) => ({ label: names[i], value, shown: amount(value), mark: i === 3 ? "now" as const : "plain" as const })) }] }),
        says: ({ share }) => `Of 1,000 units in the grass, ${amount(passedOn(share)[3])} ${amount(passedOn(share)[3]) === "1" ? "gets" : "get"} to the heron.`,
        goal: { text: "Get 8 units to the heron.", met: ({ share }) => passedOn(share)[3] >= 7.99, done: "Even with twice as much getting through each time, over 99% is gone before the heron eats." } },
    ] },
    { id: "try", title: "Try it", blocks: [
      { kind: "check", id: "fewer", ask: "A farmer drains half the meadow, so there’s half as much grass. Who’s in trouble?", choices: [
        { text: "All of them, the heron included", right: true, why: "Every step lives off the one before it. Less grass at the start means less all the way along." },
        { text: "Only the grasshoppers", why: "They feel it first. But frogs eat grasshoppers, and herons eat frogs." },
        { text: "Only the heron", why: "It’s at the far end, but the shortage starts at the grass." },
      ] },
    ] },
  ],
  keeps: [{ id: "tenth", idea: "Each animal uses up most of what it eats, so only a little is passed to whoever eats it.", ask: "Why are there usually fewer hunters than the animals they eat?", choices: [{ text: "Little of the energy is left by the time it gets to them", right: true, why: "Most was used up along the way, so there’s only enough for a few." }, { text: "Hunters eat them all", why: "If they did, they’d starve too." }, { text: "Hunters are bigger", why: "Some are and some aren’t. It’s about how much there is to live on." }] }],
};
