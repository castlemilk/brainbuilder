import { storm } from "../figures";
import type { KitCourse, Term } from "../types";

const terms: Term[] = [
  { id: "runoff", word: "runoff", means: "Rain that flows over the ground instead of soaking in.", more: "It gets to a stream quickly, and it carries whatever it crosses.", lesson: "follow-the-rain" },
  { id: "infiltration", word: "infiltration", means: "Water soaking down into the soil.", more: "Dry, loose soil drinks quickly. Wet or trampled soil doesn’t.", lesson: "follow-the-rain" },
  { id: "groundwater", word: "groundwater", means: "Water held in the gaps between grains of soil and rock.", more: "It moves too, though slowly, and it keeps rivers running between storms.", lesson: "follow-the-rain" },
  { id: "transpiration", word: "transpiration", means: "Water a plant drinks through its roots and breathes out through its leaves.", more: "Added to what dries off the ground, it’s called evapotranspiration.", also: ["evapotranspiration"], lesson: "follow-the-rain" },
  { id: "pores", word: "pores", means: "The gaps between grains.", more: "How much of the ground is gaps is its porosity.", also: ["porosity"], lesson: "follow-the-rain" },
  { id: "impervious", word: "hard ground", means: "Surfaces water can’t get through, like roofs, roads and car parks.", more: "The usual word is impervious.", also: ["impervious"], lesson: "when-the-ground-says-no" },
  { id: "peak-flow", word: "peak", means: "The moment a river’s running its hardest.", more: "Floods are mostly about how high the peak is and how soon it comes.", also: ["peak flow"], lesson: "when-the-ground-says-no" },
];
const every = <T,>(list: readonly T[], step: number) => list.filter((_, i) => i % step === 0);
const river = (settings: { rain: number; hard: number; wet: number }) => { const s = storm(settings); return every(s.minutes, 6).map((minute, i) => [minute, Math.round(every(s.river, 6)[i] * 10) / 10] as const); };

export const whereTheRainGoes: KitCourse = {
  id: "where-the-rain-goes", version: 1, title: "Where the rain goes", subject: "Science", picture: "rain-cloud",
  promise: "Follow a raindrop after it lands, and see why paving a field can flood the street below it.",
  opening: "It rains on a hill and it rains on a car park. The same amount falls on both. One of them floods. This is the story of what happens in between.",
  can: ["Say where rain can go once it lands", "Picture what groundwater really is", "Explain why streets flood faster than fields", "Judge what would help"],
  terms,
  lessons: [
    {
      id: "follow-the-rain", title: "Follow the rain", promise: "say where rain goes once it’s landed", minutes: 6, picture: "hillside",
      sections: [
        { id: "lands", title: "It lands. Then what?", blocks: [
          { kind: "say", text: ["A shower passes over a hill and the sun comes out. An hour later the grass is nearly dry. All that water went somewhere."] },
          { kind: "walk", id: "slice", feed: { title: "Where one shower of rain ends up", lead: "Cut a hill open and follow the drops." }, title: "A slice through the hill", figure: { kind: "picture", label: "A hill cut open, with a tree on top and layers underneath", picture: "hillside", spots: [
            { id: "leaves", x: 50, y: 17, label: "Leaves", body: "Some rain never reaches the ground. It sits on the leaves and dries off." },
            { id: "grass", x: 74, y: 40, label: "Surface", body: "Rain that can’t get in runs downhill. That’s [[runoff]]." },
            { id: "soil", x: 30, y: 58, label: "Soil", body: "Water sinks into the gaps between crumbs of soil. That’s [[infiltration]]." },
            { id: "roots", x: 52, y: 50, label: "Roots", body: "Plants drink it, and give most of it back to the air." },
            { id: "deep", x: 62, y: 86, label: "Deep down", body: "What isn’t used keeps sinking until the gaps are full. That’s [[groundwater]]." },
          ], frames: [{ spots: ["leaves"] }, { spots: ["grass"] }, { spots: ["soil"] }, { spots: ["roots", "soil"] }, { spots: ["deep"] }] }, steps: [
            { title: "Caught on the way", text: "Some drops land on leaves and dry off again. They never touch the ground." },
            { title: "Over the top", text: "If it’s falling faster than the ground can drink, the extra runs downhill. That’s [[runoff]]." },
            { title: "In it goes", text: "Most of the rest soaks into the [[pores]] between crumbs of soil. That’s [[infiltration]]." },
            { title: "Up the straw", text: "Roots take some and leaves breathe it out. That’s [[transpiration]], and on a warm day a big tree moves a surprising amount." },
            { title: "Down to the deep", text: "What’s left keeps sinking until it reaches gaps that are already full. That’s [[groundwater]]." },
          ] },
          { kind: "check", id: "dry-soil", ask: "It’s late summer. The soil’s dry and loose, and a light shower falls on it. Where does most of the water go first?", choices: [
            { text: "Into the soil", right: true, why: "The gaps are empty and the rain’s gentle, so the ground can drink it as fast as it comes." },
            { text: "Straight down the hill", why: "That happens when rain comes faster than the ground can take it. This is a light shower on thirsty soil." },
            { text: "Into the groundwater", why: "Some might get there in the end. It has to pass through the soil first, and thirsty plants may take it on the way." },
          ] },
        ] },
        { id: "round", title: "Round it goes", blocks: [
          { kind: "walk", id: "cycle", feed: {}, title: "One drop, all the way round", figure: { kind: "flow", label: "The water cycle", nodes: [
            { id: "cloud", label: "Cloud", x: 28, y: 14, picture: "rain-cloud" }, { id: "hill", label: "Hillside", x: 14, y: 58, picture: "hillside" }, { id: "under", label: "Groundwater", x: 44, y: 86, picture: "pebble-tank" }, { id: "river", label: "River and sea", x: 80, y: 66 }, { id: "air", label: "Back in the air", x: 76, y: 20 },
          ], links: [{ from: "cloud", to: "hill", label: "falls" }, { from: "hill", to: "river", label: "in hours" }, { from: "hill", to: "under", label: "soaks" }, { from: "under", to: "river", label: "in days, or years" }, { from: "river", to: "air", label: "dries up" }, { from: "air", to: "cloud", label: "cools" }], frames: [{ lit: ["cloud", "hill"] }, { lit: ["hill", "river"] }, { lit: ["hill", "under", "river"] }, { lit: ["river", "air"] }, { lit: ["air", "cloud"] }] }, steps: [
            { title: "Down", text: "Rain lands on the hill. From here there are two ways to the river." },
            { title: "The fast way", text: "Over the surface. It gets there in minutes or hours, all at once." },
            { title: "The slow way", text: "Down through the ground and out again lower down. That takes days, or a great deal longer. It’s why a river keeps running when it hasn’t rained for weeks." },
            { title: "Up", text: "The sun lifts water off rivers, seas, soil and leaves." },
            { title: "And round again", text: "It cools, gathers into cloud, and falls somewhere else." },
          ] },
          { kind: "check", id: "dry-week", ask: "It hasn’t rained for three weeks, but the stream’s still running. Where’s the water coming from?", choices: [
            { text: "Groundwater seeping out", right: true, why: "The slow way is still arriving, long after the fast way finished." },
            { text: "Runoff from the last storm", why: "That was gone within hours or days." },
            { text: "The sea", why: "Water only gets from the sea to a hill through the air." },
          ] },
        ] },
        { id: "underground", title: "What’s down there", blocks: [
          { kind: "trap", think: "Groundwater is a lake under the ground.", feed: {}, really: "It’s more like a jar of pebbles with water poured in.", why: "The ground is solid grains with gaps between them. The water sits in the gaps. You could stand on it, and you usually are." },
          { kind: "figure", id: "jar", feed: { title: "The ground, as a jar of pebbles" }, figure: { kind: "picture", label: "A clear tank of pebbles, half full of water", picture: "pebble-tank", spots: [
            { id: "dry", x: 50, y: 24, label: "Damp", body: "Up here the gaps hold mostly air. Water passes through on its way down." },
            { id: "line", x: 26, y: 50, label: "The line", body: "Below here every gap is full. This level is the water table. It rises in wet seasons and drops in dry ones." },
            { id: "full", x: 62, y: 74, label: "Full", body: "This is groundwater. A well is a hole that goes below the line." },
          ], frames: [{ spots: ["dry", "line", "full"] }] }, caption: "Press the dots." },
          { kind: "order", id: "speed", ask: "Put these in order, from the drop that reaches the river first to the one that gets there last.", items: ["Lands on a wet road beside the river", "Lands on a grassy slope in heavy rain and runs off", "Soaks through the hill to a spring"], why: "Over hard ground is quickest, then over grass, then through the ground." },
          { kind: "explain", id: "say", ask: "Someone says the rain just goes down the drain. What would you add?", ours: "On open ground most of it soaks in. Plants use some of it and give it back to the air, some becomes groundwater that feeds rivers slowly, and only what won’t fit runs straight off." },
        ] },
      ],
      keeps: [
        { id: "gaps", idea: "Groundwater sits in the gaps between grains. It isn’t an underground lake.", ask: "What is groundwater?", choices: [{ text: "Water filling the gaps between grains of soil and rock", right: true, why: "Like water poured into a jar of pebbles." }, { text: "A lake in a cave", why: "Caves with water do exist, but nearly all groundwater is in tiny gaps." }, { text: "Water in buried pipes", why: "People drill down to reach it. It got there by itself." }] },
      ],
    },
    {
      id: "when-the-ground-says-no", title: "When the ground says no", promise: "explain why streets flood faster than fields", minutes: 7, picture: "street",
      sections: [
        { id: "guess", title: "A field first", blocks: [
          { kind: "say", text: ["Before we pave anything, get a feel for what a natural hillside does. Think of 100 buckets of rain falling on it over a year or so."] },
          { kind: "guess", id: "natural", ask: "On natural ground, how many of the 100 buckets run straight off the top?", min: 0, max: 100, step: 5, start: 50, unit: "buckets", answer: 10, near: 5, why: "About 10. Around half soaks in, and most of the rest goes back to the air." },
          { kind: "figure", id: "share", feed: { title: "A hundred buckets land on a hill" }, figure: { kind: "bars", label: "Where 100 buckets go on natural ground", max: 100, frames: [{ bars: [{ label: "Soaks in", value: 50, shown: "about 50", mark: "good" }, { label: "Back to the air", value: 40, shown: "about 40" }, { label: "Runs off", value: 10, shown: "about 10", mark: "bad" }] }] }, caption: "Typical figures from the US Environmental Protection Agency. Any one hill will differ. “Back to the air” is what’s left over." },
        ] },
        { id: "pave", title: "Now pave it", blocks: [
          { kind: "figure", id: "versus", caption: "Same rain, different ground.", figure: { kind: "compare", label: "A hillside next to a street", sides: [
            { title: "Hillside", picture: "hillside", points: ["Gaps in the soil let water in", "Grass and roots slow it down", "Reaches the river over days", "The river rises a little, for a while"] },
            { title: "Street", picture: "street", points: ["[[impervious|Hard ground]] lets almost nothing in", "Gutters and pipes speed it up", "Reaches the river in minutes", "The river jumps, then drops"] },
          ], frames: [{ points: 4 }] } },
          { kind: "trap", think: "Drains stop floods.", feed: {}, really: "They move the flood downstream, faster.", why: "A drain clears your street by getting the water to the river sooner. If every street does that at once, it all arrives together." },
        ] },
        { id: "storm", title: "Make a storm", blocks: [
          { kind: "say", text: ["Here’s an hour of steady rain. Change the ground and watch the river. What matters is how high the [[peak-flow|peak]] is, and how soon it comes."] },
          { kind: "model", id: "storm", feed: { title: "Make your own storm" }, title: "One hour of rain", text: "A simple model, made to show which way things push. It isn’t a forecast.", knobs: [
            { id: "hard", label: "Hard ground", min: 0, max: 95, step: 5, start: 60, show: (v) => `${v}%` }, { id: "rain", label: "Rain", min: 5, max: 40, step: 5, start: 25, show: (v) => `${v} mm an hour` }, { id: "wet", label: "Soil already wet", min: 0, max: 100, step: 10, start: 20, show: (v) => `${v}%` } ],
            figure: ({ hard, rain, wet }) => ({ kind: "chart", label: "How hard the river runs after the rain starts", x: { label: "Minutes", max: 240 }, y: { label: "Flow", max: 40 }, lines: [{ id: "field", label: "A field in the same storm", points: river({ hard: 5, rain, wet }) }, { id: "yours", label: "Your ground", points: river({ hard, rain, wet }) }], frames: [{ show: ["field", "yours"], at: storm({ hard, rain, wet }).peakAt }] }),
            says: (knobs) => { const s = storm(knobs as { hard: number; rain: number; wet: number }); return `${Math.round(s.ranOff * 100)}% of the rain runs off. The river peaks at ${s.peak.toFixed(1)}, ${s.peakAt} minutes in.`; },
            goal: { text: "Flood a field without paving it: get the peak over 12 with no more than 5% hard ground.", met: ({ hard, rain, wet }) => hard <= 5 && storm({ hard, rain, wet }).peak > 12, done: "Soaked soil or very heavy rain does it. When the gaps are full, a field behaves a lot like a car park." } },
          { kind: "check", id: "second-storm", ask: "Two identical storms hit the same field, a day apart. The second one floods. Why?", choices: [
            { text: "The first one filled the gaps in the soil", right: true, why: "There was nowhere left for the second one to go." },
            { text: "The second one had more rain", why: "They were identical. It’s the ground that changed." },
            { text: "Rivers get weaker after a storm", why: "The river’s the same. More water reached it, sooner." },
          ] },
        ] },
        { id: "help", title: "What helps?", blocks: [
          { kind: "sort", id: "help", ask: "The town below keeps flooding. What would each of these do to the peak?", bins: ["Lowers it", "Raises it"], items: [
            { text: "A garden dug where water can pool and soak", bin: 0, why: "It holds water back and lets it sink in." },
            { text: "Paving the front gardens for parking", bin: 1, why: "More hard ground, so more runs off, sooner." },
            { text: "Paving with gaps that let water through", bin: 0, why: "It’s still parking, but it drinks." },
            { text: "Straightening the stream into a concrete channel", bin: 1, why: "Everything arrives faster, and together." },
            { text: "Planting trees on the slope", bin: 0, why: "Leaves catch some, roots drink some, and the soil stays loose." },
          ] },
          { kind: "worked", id: "carpark", title: "A new car park", problem: "A shop wants to pave 1,000 square metres of field. A 20 mm storm falls on it. One millimetre on one square metre is one litre.", steps: [
            { say: "20 mm on 1,000 square metres is 20,000 litres. That much lands, whatever the ground is like." },
            { say: "On natural ground, about a tenth runs off over the long run. Use that as a rough guide: about 2,000 litres.", yours: { ask: "And once it’s paved with solid tarmac?", choices: [{ text: "Close to 20,000 litres", right: true, why: "Hardly any gets through. A little stays behind in puddles." }, { text: "Still about 2,000", why: "That needed soil to soak into, and it’s been covered." }, { text: "About 10,000", why: "That’d be so if half of it still soaked in. Solid tarmac doesn’t drink." }] } },
            { say: "So the stream gets something like ten times as much from this patch, and gets it sooner.", yours: { ask: "What could the shop do and still have its car park?", choices: [{ text: "Use paving with gaps, or a soak-away garden beside it", right: true, why: "The water gets a way back into the ground, or at least a place to wait." }, { text: "Fit bigger drains", why: "It keeps the car park dry, and sends the same water to the stream faster." }, { text: "Nothing, rain is rain", why: "The rain’s the same. What happens next is up to the ground." }] } },
          ] },
          { kind: "explain", id: "say", ask: "Your street has started flooding since the new estate went up the hill. Explain it to a neighbour.", ours: "The hill used to soak most of the rain up. Now roofs and roads send it straight down here, more of it and faster, so it all turns up at once." },
        ] },
      ],
      keeps: [
        { id: "hard-ground", idea: "Hard ground sends more rain to the river, and sends it sooner.", ask: "Why can paving a field flood the street below?", choices: [{ text: "More of the rain runs off, and it arrives faster", right: true, why: "It can’t soak in, and nothing slows it down." }, { text: "Tarmac makes it rain more", why: "The rain’s the same. It’s what happens after it lands." }, { text: "The ground underneath fills up with water", why: "The other way round: hardly any gets down there now." }] },
      ],
    },
  ],
  sources: [
    { title: "Impervious surfaces and flooding", by: "US Geological Survey, Water Science School", url: "https://www.usgs.gov/water-science-school/science/impervious-surfaces-and-flooding", for: "Why hard ground floods sooner" },
    { title: "Runoff: surface and overland water runoff", by: "US Geological Survey, Water Science School", url: "https://www.usgs.gov/water-science-school/science/runoff-surface-and-overland-water-runoff", for: "What decides how much runs off" },
    { title: "Streams in the city", by: "US Environmental Protection Agency", url: "https://archive.epa.gov/water/test/web/pdf/streams_city_article.pdf", for: "About half soaks in, and about a tenth runs off, on natural ground" },
  ],
};
