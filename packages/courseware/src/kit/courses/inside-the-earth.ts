import { airs, drift, energyRatio, layerAt, meltsAt, pressureAt, shadowStart, temperatureAt } from "../earth";
import type { EarthFrame, GroundFrame, KitCourse, Knobs, Term, WavesFrame } from "../types";

const first = "a-long-way-down", hear = "listen-to-an-earthquake", creep = "rock-that-creeps", plates = "the-moving-skin", quakes = "stuck-then-not", fire = "where-the-fire-comes-from";
const terms: Term[] = [
  { id: "crust", word: "crust", means: "The thin, cool, brittle rock we live on.", more: "About 30 km thick under land on average, and only about 5 km under the sea.", lesson: first },
  { id: "mantle", word: "mantle", means: "The thick layer of hot rock under the crust.", more: "It’s solid, but it creeps. It’s most of the Earth: about 84% of it by volume.", lesson: first },
  { id: "outer-core", word: "outer core", means: "A layer of liquid iron and nickel, more than 2,000 km thick.", more: "It’s the only layer that’s liquid all the way through. As it swirls it makes the Earth’s magnetic field.", lesson: first },
  { id: "inner-core", word: "inner core", means: "A ball of solid iron and nickel at the very middle.", more: "It’s hotter than the liquid around it on average. The pressure is what keeps it solid.", lesson: first },
  { id: "seismometer", word: "seismometer", means: "A machine that writes down how the ground shakes.", more: "A good one feels an earthquake on the other side of the world.", lesson: hear },
  { id: "p-wave", word: "P wave", means: "A push that travels through the ground, like a shove passed along a queue.", more: "It’s the fastest, so it arrives first. It goes through solids and liquids.", also: ["P waves"], lesson: hear },
  { id: "s-wave", word: "S wave", means: "A shake from side to side that travels through the ground, like a wave down a rope.", more: "It’s slower than a P wave, and it can’t get through a liquid at all.", also: ["S waves"], lesson: hear },
  { id: "shadow", word: "shadow zone", means: "The part of the world an earthquake’s straight-through waves never reach.", more: "It’s a shadow cast by the core.", lesson: hear },
  { id: "convection", word: "convection", means: "Hot stuff rising, cooling, and sinking again.", more: "It happens in soup, in the air over a heater, and in solid rock if you give it long enough.", lesson: creep },
  { id: "melting-point", word: "melting point", means: "The temperature where a solid starts to melt.", more: "It isn’t fixed. Squeezing rock raises it, and adding water lowers it.", lesson: creep },
  { id: "plate", word: "plate", means: "A huge slab of the Earth’s stiff outer shell, moving as one piece.", more: "It’s the crust and the stiff top of the mantle together, often around 100 km thick.", also: ["plates", "tectonic plate"], lesson: plates },
  { id: "ridge", word: "ridge", means: "A crack where two plates pull apart and new sea floor is made.", more: "Most of them are at the bottom of the sea.", also: ["mid-ocean ridge"], lesson: plates },
  { id: "subduction", word: "subduction", means: "One plate sliding down under another.", more: "It makes the deepest trenches in the sea, and long lines of volcanoes.", lesson: plates },
  { id: "fault", word: "fault", means: "A crack in the ground where one side slips past the other.", more: "Most of the time it’s stuck. That’s the trouble.", lesson: quakes },
  { id: "magnitude", word: "magnitude", means: "One number for how big an earthquake was.", more: "Each whole step up is about 32 times the energy.", lesson: quakes },
  { id: "magma", word: "magma", means: "Melted rock under the ground.", more: "Once it comes out, it’s called lava.", also: ["lava"], lesson: fire },
  { id: "hotspot", word: "hot spot", means: "A place where hot rock rises from deep down and keeps melting, whatever plate is passing over it.", more: "Hawaii sits on one.", also: ["hotspot"], lesson: fire },
];

const n = (value: number) => Math.round(value).toLocaleString("en-GB");
const near = (value: number, step: number) => n(Math.round(value / step) * step);
const deepest = 12.262;

/* ---------- 1. A long way down ---------- */
const down: readonly EarthFrame[] = [{ face: [134, -20] }, { open: true }, { open: true, lit: "crust" }, { open: true, lit: "mantle" }, { open: true, lit: "outer" }, { open: true, lit: "inner" }];
const ride = (depth: number) => {
  if (!depth) return "You’re at the surface. One step down and it starts getting warmer.";
  const layer = layerAt(depth), heat = temperatureAt(depth), air = airs(pressureAt(depth));
  return `${n(depth)} km down, in the ${layer.name.toLowerCase()}: ${layer.is}. It’s about ${near(heat, heat < 1000 ? 50 : 100)}°C, and the squeeze is about ${air < 950_000 ? `${near(air, 1000)} times` : `${(air / 1_000_000).toFixed(1)} million times`} the air pressing on you now.`;
};

/* ---------- 2. Listen to an earthquake ---------- */
const listen: readonly WavesFrame[] = [{ waves: ["p"], minutes: 2 }, { waves: ["p"], minutes: 8 }, { waves: ["p"], minutes: 14 }, { waves: ["p"], plain: true, shadow: true }, { waves: ["p"], plain: true, shadow: true, inside: true }];
const sides: readonly WavesFrame[] = [{ waves: ["s"], minutes: 8 }, { waves: ["s"] }, { waves: ["s"], inside: true }];
const realEdge = Math.round(shadowStart());

/* ---------- 3. Rock that creeps ---------- */
const turning: readonly GroundFrame[] = [{ at: 0 }, { at: 0.25 }, { at: 0.5 }, { at: 0.75 }, { at: 1 }];

/* ---------- 5. Stuck, then not ---------- */
const rate = 3.5;
const stuck: readonly GroundFrame[] = [{ at: 0, pulled: 0, slipped: 0 }, { at: 0, pulled: 2, slipped: 0 }, { at: 0, pulled: 4, slipped: 0 }, { at: 0, pulled: 0, slipped: 4 }, { at: 0, pulled: 2, slipped: 4 }];

/* ---------- 6. Where the fire comes from ---------- */
/** Hot mantle rock on its way up. It cools a little as it rises, because it's let out a bit. */
const rising = (depth: number) => 1330 + 0.4 * depth;
/** Water makes rock melt sooner. Lots of it can take a few hundred degrees off. */
const meltsWith = ({ depth, water }: Knobs) => meltsAt(depth) - water * 3;
const isMelting = (knobs: Knobs) => rising(knobs.depth) >= meltsWith(knobs);

export const insideTheEarth: KitCourse = {
  id: "inside-the-earth", version: 1, title: "Inside the Earth", subject: "Science", picture: "earth-cutaway",
  promise: "Know what’s under your feet all the way to the middle, how anyone found out, and why the ground moves.",
  opening: "Nobody has been more than a few kilometres down, and nobody ever will go much further. Even so, we know there’s a ball of solid iron at the middle, about 5,000 km below your chair. This is how, and what it has to do with mountains, earthquakes and volcanoes.",
  can: ["Name what you’d meet on the way to the middle", "Explain how earthquakes show us the inside", "Say how solid rock can flow", "Work out what happens where two plates meet", "Explain why an earthquake comes all at once", "Say why a volcano is where it is"],
  terms,
  lessons: [
    {
      id: first, title: "A long way down", promise: "say what’s under your feet, all the way to the middle", minutes: 7, picture: "drill-rig",
      sections: [
        { id: "hole", title: "Start digging", blocks: [
          { kind: "say", text: ["It’s 6,371 km from your feet to the middle of the Earth. In 1970, a team in the far north of Russia started drilling to see how far down they could get. They kept at it for about twenty years."] },
          { kind: "guess", id: "deepest", ask: "How deep is the deepest hole anyone has ever drilled?", min: 1, max: 200, step: 1, start: 90, unit: "km", answer: 12, near: 4, why: "Just over 12 km, and only as wide as a dinner plate. It was about 180°C at the bottom, and the rock had gone soft enough to creep back in." },
          { kind: "figure", id: "how-far", figure: { kind: "bars", label: "How far down 12 km is", max: 6371, frames: [{ bars: [{ label: "To the middle of the Earth", value: 6371, shown: "6,371 km" }, { label: "The deepest hole", value: deepest, shown: "12 km", mark: "bad" }] }] }, caption: `That’s ${(100 * deepest / 6371).toFixed(1)}% of the way. The bar is drawn too long, because the real one would be too thin to see.` },
        ] },
        { id: "open", title: "Cut it open", blocks: [
          { kind: "walk", id: "layers", feed: { title: "What’s inside the Earth?", lead: "Drag it round, then cut it open." }, title: "From the outside in", figure: { kind: "earth", label: "The Earth, turning, then with a wedge cut out of it", frames: down }, steps: [
            { title: "Home", text: "Drag to turn it. Everything you’ve ever seen, every mountain and every sea, is on the outside of this." },
            { title: "Take a slice out", text: "It’s made of layers, and most of it is rock. The blue you can see is only a coat of paint: the sea is about 4 km deep." },
            { title: "The crust", text: "That thin line round the edge is the [[crust]], and it’s drawn about twice as thick as it should be. If the Earth were the size of a basketball, the crust under land would be about half a millimetre." },
            { title: "The mantle", text: "Under it is the [[mantle]]: 2,900 km of hot rock. It’s most of the planet. It isn’t melted, whatever the films say. More on that in lesson three." },
            { title: "The outer core", text: "Then the rock stops and the metal starts. The [[outer-core|outer core]] is iron and nickel, hot enough to be liquid. As it swirls, it makes the field that turns a compass." },
            { title: "The inner core", text: "In the middle is the [[inner-core|inner core]], a solid metal ball about 2,400 km across. It’s far hotter than molten iron in a steelworks, but it’s squeezed so hard that it can’t melt." },
          ] },
          { kind: "order", id: "way-down", ask: "Put these in the order you’d meet them on the way down.", items: ["Crust", "Mantle", "Outer core", "Inner core"], why: "Two layers of rock, then two of metal. In each pair, the outside one is thinner or runnier." },
        ] },
        { id: "ride", title: "Take the lift", blocks: [
          { kind: "model", id: "ride", feed: { title: "Take a lift to the middle of the Earth", lead: "Slide down and see what it’s like." }, title: "Going down", text: "Nobody has measured most of these temperatures. They’re careful estimates, and they get rounder the deeper you go.", knobs: [{ id: "depth", label: "How far down", min: 0, max: 6370, step: 10, start: 0, show: (v) => `${n(v)} km` }],
            figure: ({ depth }) => ({ kind: "earth", label: "The Earth cut open, with a probe going down", frames: [{ open: true, depth }] }), says: ({ depth }) => ride(depth),
            goal: { text: "Stop somewhere that’s liquid.", met: ({ depth }) => layerAt(depth).id === "outer", done: "That’s the outer core. It starts nearly 2,900 km down, which is much deeper than most people expect the first liquid to be." } },
          { kind: "check", id: "first-liquid", ask: "On the way down, where’s the first layer that’s liquid all the way through?", choices: [
            { text: "The outer core, nearly halfway down", right: true, why: "It starts about 2,900 km below you. Everything above it is solid, apart from small pockets." },
            { text: "Just under the crust", why: "It’s what most drawings make you think. That’s the mantle, and it’s solid rock with a few small pockets of melt." },
            { text: "The inner core, at the very middle", why: "It’s the hottest part, but the squeeze is so great that it stays solid." },
          ] },
        ] },
        { id: "size", title: "How much of it is what?", blocks: [
          { kind: "trap", think: "The crust floats on a sea of melted rock.", feed: {}, really: "Under the crust it’s solid rock, for nearly 2,900 km.", why: "Lava comes out of the ground, so it’s fair to think there’s an ocean of it down there. There isn’t. Melted rock turns up in small pockets, in a few special places." },
          { kind: "figure", id: "shares", feed: { title: "What the Earth is mostly made of" }, figure: { kind: "bars", label: "Shares of the Earth by volume", max: 100, frames: [{ bars: [{ label: "Mantle", value: 84, shown: "84%", mark: "good" }, { label: "Core", value: 15, shown: "15%" }, { label: "Crust", value: 1, shown: "1%", mark: "bad" }] }] }, caption: "By volume, from the US Geological Survey. Everything you’ve ever stood on is in the smallest bar." },
          { kind: "explain", id: "say", ask: "A child asks what they’d find if they dug straight down. What do you tell them?", ours: "A thin skin of cool rock first, then nearly 3,000 km of hot rock that’s still solid. After that it’s metal: a thick layer of liquid iron, and a solid iron ball in the middle." },
        ] },
      ],
      keeps: [
        { id: "mantle-solid", idea: "The mantle is solid rock. The first liquid layer is the outer core, about 2,900 km down.", ask: "What’s directly under the Earth’s crust?", choices: [{ text: "Hot, solid rock", right: true, why: "The mantle. It’s solid for nearly 2,900 km." }, { text: "A layer of melted rock", why: "Melt only turns up in small pockets. The first liquid layer is much further down, and it’s metal." }, { text: "The iron core", why: "There’s nearly 2,900 km of mantle in the way." }] },
        { id: "barely-scratched", idea: "The deepest hole ever drilled is about 12 km. The middle of the Earth is 6,371 km down.", ask: "How far towards the middle of the Earth has anybody drilled?", choices: [{ text: "Less than 1% of the way", right: true, why: "About 12 km out of 6,371. That’s a fifth of one percent." }, { text: "About a tenth of the way", why: "That’d be over 600 km. The deepest hole is about 12." }, { text: "Into the mantle, under the land", why: "The hole in Russia didn’t even get halfway through the crust there." }] },
      ],
    },
    {
      id: hear, title: "Listen to an earthquake", promise: "explain how anyone knows what’s down there", minutes: 8, picture: "quake-drum",
      sections: [
        { id: "knock", title: "Knock on it", blocks: [
          { kind: "say", text: ["You can tell a full jar from an empty one without opening it. You tap it and listen. To do that to a planet, you need a very big tap.", "Earthquakes do it for us. There are thousands of [[seismometer|seismometers]] round the world, and a large earthquake sets off nearly all of them, one after another."] },
          { kind: "guess", id: "through", ask: "A big earthquake goes off on one side of the world. How long before the first shake comes up on the exact opposite side?", min: 1, max: 240, step: 1, start: 120, unit: "minutes", answer: 20, near: 6, why: "About 20 minutes, straight through the middle. Waves in rock travel at 8 to 14 km a second. The same trip takes a plane about a day, and it has to go round." },
        ] },
        { id: "quiet", title: "The quiet patch", blocks: [
          { kind: "walk", id: "shadow", feed: { title: "The shadow that found the core", lead: "An earthquake goes off at the top. Its waves spread through the Earth." }, title: "One earthquake, heard everywhere", figure: { kind: "waves", label: "Waves spreading through the Earth from an earthquake at the top", frames: listen }, steps: [
            { title: "Two minutes in", text: "The fastest waves are [[p-wave|P waves]]. Each one is a push, passed along through the rock." },
            { title: "Eight minutes", text: "They bend as they go. Deeper rock is stiffer, so they speed up, and that curves them back towards the surface." },
            { title: "Fourteen minutes", text: "Machines a quarter of the way round the world have felt it by now. So far it all makes sense." },
            { title: "Then silence", text: `Go about ${realEdge} degrees round and the waves stop. There’s a wide ring round the world where nothing comes straight through. Past it, they’re back.` },
            { title: "Something’s in the way", text: "That’s the [[shadow|shadow zone]]. Waves that hit the core are bent inwards and come up further on. The size of the shadow tells you the size of the thing that’s casting it." },
          ] },
          { kind: "model", id: "find-core", feed: { title: "Find the Earth’s core", lead: "Waves from an earthquake leave a quiet ring. Make a core that casts the right shadow." }, title: "Find the core yourself", text: `Real earthquakes go quiet at about ${realEdge} degrees round. Change how far the core reaches from the middle until yours do too.`, knobs: [{ id: "core", label: "Size of the core", min: 1500, max: 5000, step: 50, start: 2200, show: (v) => `${n(v)} km` }],
            figure: ({ core }) => ({ kind: "waves", label: "Waves bending round a core of the size you’ve picked", frames: [{ waves: ["p"], core, plain: true, inside: true, shadow: true }] }),
            says: ({ core }) => { const edge = Math.round(shadowStart(core)); return `With a core that reaches ${n(core)} km out, the waves go quiet at ${edge} degrees. ${Math.abs(edge - realEdge) <= 1 ? "That matches the real Earth." : edge > realEdge ? "Real ones go quiet sooner than that." : "Real ones carry on further than that."}`; },
            goal: { text: `Make the quiet ring start at ${realEdge} degrees.`, met: ({ core }) => Math.abs(shadowStart(core) - shadowStart()) <= 1.2, done: "The real core reaches about 3,480 km out from the middle. You’ve just measured something nobody will ever see, the way people did in the early 1900s." } },
        ] },
        { id: "liquid", title: "Is it solid?", blocks: [
          { kind: "say", text: ["The core is there, and you know how big it is. There’s a second kind of wave that tells you what it’s like.", "An [[s-wave|S wave]] shakes the rock from side to side. Try it with a rope and it runs along nicely. Try it with water and nothing happens, because water doesn’t spring back when you slide it sideways."] },
          { kind: "walk", id: "side-waves", title: "The same earthquake, sideways", figure: { kind: "waves", label: "S waves spreading from the same earthquake", frames: sides }, steps: [
            { title: "Slower", text: "S waves travel at a bit over half the speed. After eight minutes they’ve gone about half as far." },
            { title: "Some never come back", text: "The ones that stay in the mantle get through. The ones that reach the core stop dead. More than a third of the world never feels them." },
            { title: "So it’s liquid", text: "Side-to-side waves can’t cross a liquid. This is how we know the outer core is one." },
          ] },
          { kind: "check", id: "moon", ask: "You put seismometers all over another planet. After a big quake, both kinds of wave turn up everywhere. What does that tell you?", choices: [
            { text: "It has no large liquid layer", right: true, why: "A liquid layer would stop the S waves and leave part of the planet without them." },
            { text: "It has a liquid core like ours", why: "Then the S waves would be missing on the far side." },
            { text: "It’s hollow", why: "Neither kind of wave can cross an empty space. You’d get large gaps." },
          ] },
        ] },
        { id: "lehmann", title: "The faint signal", blocks: [
          { kind: "aside", tone: "story", title: "Inge Lehmann reads the small print", text: "The quiet ring isn’t perfectly quiet. In 1936 the Danish scientist Inge Lehmann looked hard at a few faint wiggles that had no business being there. She worked out that they’d bounced off something inside the core. She’d found the solid inner core, from paper records of earthquakes on the other side of the world." },
          { kind: "sort", id: "who-says", ask: "Which wave would tell you?", bins: ["P waves", "S waves"], items: [
            { text: "How soon the first shake will arrive", bin: 0, why: "P waves are the fastest, so they always get there first." },
            { text: "Whether a layer is liquid", bin: 1, why: "S waves stop at a liquid. P waves carry on." },
            { text: "What it’s like inside the outer core", bin: 0, why: "They’re the only ones that get in there." },
          ] },
          { kind: "explain", id: "say", ask: "A friend says, “How can they know? Nobody’s been there.” What’s your answer?", ours: "Earthquakes shake the whole planet, and machines all over the world time when the waves turn up. The waves bend, speed up or stop depending on what they go through. From where they arrive, and where they don’t, you can work out what’s in between." },
        ] },
      ],
      keeps: [
        { id: "s-stops", idea: "S waves can’t get through liquid. They stop at the core, so the outer core must be liquid.", ask: "How do we know the outer core is liquid?", choices: [{ text: "Side-to-side waves stop when they reach it", right: true, why: "A liquid can’t carry them, so the far side of the world never feels them." }, { text: "Someone drilled down and looked", why: "The deepest hole is 12 km. The core is nearly 2,900 km down." }, { text: "Volcanoes bring some of it up", why: "Lava comes from much nearer the top, and it’s rock, not iron." }] },
      ],
    },
    {
      id: creep, title: "Rock that creeps", promise: "say how something can be solid and still flow", minutes: 6, picture: "slow-putty",
      sections: [
        { id: "putty", title: "Solid, but slow", blocks: [
          { kind: "say", text: ["Leave a ball of silly putty on a table and go to bed. In the morning it’s a puddle. Hit the same ball with a hammer and it shatters.", "So is it solid or liquid? It depends how long you’re willing to wait. The [[mantle]] is like that, only the waiting is longer."] },
          { kind: "check", id: "shake-or-wait", ask: "S waves only travel through solids, and they go through the mantle with no trouble. What does that tell you?", choices: [
            { text: "The mantle is solid, at least to anything as quick as a wave", right: true, why: "A wave is over in seconds. Over millions of years, the same rock flows." },
            { text: "The mantle can’t move", why: "It can. A wave only tells you how it behaves for a few seconds." },
            { text: "The mantle is a thick liquid like honey", why: "Honey would stop an S wave. This is solid rock." },
          ] },
          { kind: "guess", id: "nails", ask: "How far does the rock in the mantle typically creep in a year?", min: 0, max: 100, step: 1, start: 60, unit: "cm", answer: 4, near: 4, why: "A few centimetres, about as fast as your fingernails grow. It varies from place to place. Over ten million years it adds up to hundreds of kilometres." },
        ] },
        { id: "squeeze", title: "Why doesn’t it melt?", blocks: [
          { kind: "say", text: ["At 100 km down, the rock is about 1,250°C. Take a piece of it up to a kitchen table at that heat and it’d start to melt. Down there it doesn’t."] },
          { kind: "figure", id: "melt-line", feed: { title: "Hot enough to melt, and it doesn’t" }, figure: { kind: "chart", label: "How hot the rock is, and how hot it would have to be to melt", x: { label: "Kilometres down", max: 250 }, y: { label: "Temperature in °C", max: 2000 }, lines: [
            { id: "melts", label: "Where it would melt", points: Array.from({ length: 26 }, (_, i) => [i * 10, Math.round(meltsAt(i * 10))] as const) }, { id: "is", label: "How hot it is", points: Array.from({ length: 26 }, (_, i) => [i * 10, Math.round(temperatureAt(i * 10))] as const) },
          ], frames: [{ show: ["melts", "is"], at: 100 }] }, caption: "The lines never cross, so the rock stays solid. They come closest about 100 km down, which is why that’s where rock is softest." },
          { kind: "depth", id: "why-solid", feed: { title: "How can rock be that hot and still be solid?" }, question: "Why does squeezing rock keep it solid?", levels: [
            "To melt, rock has to spread out a little. With 100 km of rock sitting on top of it, there’s no room.",
            `Melted rock takes up more space than solid rock. The harder you squeeze, the more heat it takes to push everything apart. At the surface, mantle rock starts to melt at about ${near(meltsAt(0), 10)}°C. At 100 km down it needs nearly ${near(meltsAt(100), 100)}°C.`,
            "The [[melting-point|melting point]] of dry mantle rock climbs by about four degrees for every kilometre near the top, and more slowly further down. The rock itself warms quickly through the stiff plate, then hardly at all below it, by less than half a degree a kilometre. So after about 100 km the two pull apart again.",
          ] },
        ] },
        { id: "turn", title: "The slowest pan of soup", blocks: [
          { kind: "walk", id: "turning", feed: { title: "Solid rock, going round like soup", lead: "The core heats the mantle from below. Watch one patch of rock." }, title: "Once round the mantle", figure: { kind: "ground", scene: "turning", label: "A slice of the mantle, with rock rising in the middle and sinking at the sides", frames: turning }, steps: [
            { title: "Warm at the bottom", text: "The core heats the rock above it. Warm rock is a tiny bit lighter than cool rock." },
            { title: "Up it goes", text: "Lighter means it rises. It’s still solid. It creeps upwards a few centimetres a year." },
            { title: "Along the top", text: "Near the surface it spreads sideways and loses its heat to the sea and the sky." },
            { title: "Down again", text: "Cool rock is heavier, so it sinks. The whole trip takes a hundred million years or so." },
            { title: "And round", text: "This is [[convection]]. The real thing is messier than two neat loops, but this is what shifts the heat out of the Earth, and it takes the surface along with it." },
          ] },
          { kind: "order", id: "loop", ask: "Follow one patch of mantle rock, starting next to the core.", items: ["It’s heated from below", "It gets lighter and rises", "It spreads out and cools near the top", "It gets heavier and sinks"], why: "Then it’s back at the core, and it all starts again." },
        ] },
        { id: "so", title: "So is it solid?", blocks: [
          { kind: "trap", think: "If it flows, it must be melted.", feed: {}, really: "Solids can flow too, if they’re hot and you wait.", why: "Glaciers do it. A river of ice slides down a valley, and every bit of it is solid. Hot rock does the same, only slower." },
          { kind: "sort", id: "how-flows", ask: "How is it managing to flow?", bins: ["It’s solid, and slow", "It’s liquid"], items: [
            { text: "A glacier sliding down a valley", bin: 0, why: "It’s solid ice all the way through. It creeps a little every day." },
            { text: "Lava running down a hillside", bin: 1, why: "Lava is rock that really has melted." },
            { text: "The mantle under your feet", bin: 0, why: "Solid rock, creeping a few centimetres a year." },
            { text: "The iron in the outer core", bin: 1, why: "S waves stop there, so it has to be liquid." },
          ] },
          { kind: "explain", id: "say", ask: "Explain to a friend how solid rock can go round and round like soup.", ours: "It’s hot, it’s under huge pressure, and there’s no hurry. The bottom gets heated, so it creeps up. The top cools, so it creeps down. It only moves a few centimetres a year, but it’s had billions of years." },
        ] },
      ],
      keeps: [
        { id: "solid-flows", idea: "Mantle rock is solid, and it still flows, a few centimetres a year.", ask: "How can the mantle flow if it isn’t melted?", choices: [{ text: "It’s hot solid rock that creeps very slowly", right: true, why: "Like a glacier, only slower: a few centimetres a year." }, { text: "It melts, moves, then sets again", why: "It hardly melts at all. It moves while it’s solid." }, { text: "It can’t. Only the core moves", why: "The mantle turns over too. It just takes a hundred million years or so." }] },
        { id: "squeeze-solid", idea: "Squeezing rock raises its melting point. That’s why it stays solid deep down.", ask: "The rock 100 km down is hot enough to melt on a kitchen table. Why doesn’t it melt down there?", choices: [{ text: "The weight on top keeps it solid", right: true, why: "Melted rock needs more room, and there isn’t any." }, { text: "There’s no air down there", why: "Melting doesn’t need air. Burning does." }, { text: "It’s a different kind of rock that never melts", why: "It’s ordinary mantle rock. Lift it up without cooling it and it melts." }] },
      ],
    },
    {
      id: plates, title: "The moving skin", promise: "work out what happens where two plates meet", minutes: 9, picture: "puzzle-globe",
      sections: [
        { id: "pieces", title: "The skin’s in pieces", blocks: [
          { kind: "say", text: ["The Earth’s stiff outer shell is cracked into about fifteen main pieces, some huge and some small. Each one is a [[plate]]. They ride on the soft, hot rock underneath, and they never stop."] },
          { kind: "walk", id: "edges", feed: { title: "The cracks in the world", lead: "Drag it round, and look for the one nearest you." }, title: "Three kinds of edge", figure: { kind: "earth", label: "The Earth with the edges of its plates drawn on", frames: [{ edges: "all", face: [150, -10] }, { edges: "apart", face: [-30, 10] }, { edges: "together", face: [150, 20] }, { edges: "past", face: [-120, 30] }] }, steps: [
            { title: "Where they meet", text: "These lines are the edges of the plates, a little simplified. Most of the world’s earthquakes and volcanoes are along them. In the middle of a plate, it’s mostly quiet." },
            { title: "Pulling apart", text: "Down the middle of the Atlantic, two plates are moving away from each other. Most edges like this are deep under the sea." },
            { title: "Pushing together", text: "All round the Pacific, plates run into each other, and one goes under. That’s why Japan and Indonesia have so many earthquakes." },
            { title: "Sliding past", text: "In California, one plate is grinding along beside another. Nothing’s made and nothing’s lost, but it isn’t gentle." },
          ] },
        ] },
        { id: "fast", title: "How fast?", blocks: [
          { kind: "guess", id: "australia", ask: "Australia is on one of the fastest plates. How far does it move in a year?", min: 0, max: 100, step: 1, start: 40, unit: "cm", answer: 7, near: 3, why: "About 7 cm, to the north-east. In 2017, Australia’s official map positions were moved 1.8 metres, to catch up with where the country had got to and get a little ahead." },
          { kind: "worked", id: "atlantic", title: "When did the Atlantic open?", problem: "The Atlantic is about 5,000 km wide between Africa and North America. It’s getting wider by about 2.5 cm a year. How long has it been at it?", steps: [
            { say: `At 2.5 cm a year, a million years gets you ${n(drift(2.5, 1e6))} km.` },
            { say: "So how many million years for the whole width?", yours: { ask: "5,000 km, at 25 km every million years. How long is that?", choices: [{ text: "About 200 million years", right: true, why: "5,000 ÷ 25 is 200. The rocks agree: the sea floor there is up to about 180 million years old, so it used to go a bit faster." }, { text: "About 200,000 years", why: "That’s a thousand times too quick. At this speed it’d only have opened 5 km." }, { text: "About 2 billion years", why: "Ten times too long. Check it: 25 km × 2,000 is 50,000 km." }] } },
            { say: "Dinosaurs were already about when it started.", yours: { ask: "What did the map look like just before then?", choices: [{ text: "Africa and the Americas were joined", right: true, why: "The coasts still nearly fit. It’s one of the things that gave the whole idea away." }, { text: "The same as now, but with a lower sea", why: "The sea floor itself has been made since. Before that there was nothing between them." }, { text: "There was only sea", why: "There was plenty of land. It was all in one lump." }] } },
          ] },
        ] },
        { id: "three", title: "What happens at the edges", blocks: [
          { kind: "walk", id: "apart", feed: { title: "Where new sea floor comes from" }, title: "Pulling apart makes new floor", figure: { kind: "ground", scene: "ridge", label: "Two plates moving apart under the sea, with new rock filling the gap", frames: [{ at: 0 }, { at: 0.35 }, { at: 1 }] }, steps: [
            { title: "A crack at the bottom of the sea", text: "Two plates start to move apart. The hot rock underneath rises to fill the space." },
            { title: "New rock", text: "As it comes up, some of it melts. It sets in the gap and becomes new sea floor. This is a [[ridge]]." },
            { title: "Again and again", text: "The plates keep going, and another strip fills in behind them. So the sea floor is youngest in the middle and oldest at the edges." },
          ] },
          { kind: "check", id: "youngest", ask: "You drill into the sea floor halfway across the Atlantic, right on the ridge. How old is the rock?", choices: [
            { text: "Brand new, more or less", right: true, why: "This is where it’s made. Sail towards either coast and it gets older." },
            { text: "As old as the Earth", why: "No sea floor is anywhere near that old. It gets swallowed again long before." },
            { text: "The same age as the coasts", why: "The rock by the coasts was made first, when the sea was a narrow crack." },
          ] },
          { kind: "walk", id: "under", feed: { title: "Where old sea floor goes" }, title: "Pushing together, one goes under", figure: { kind: "ground", scene: "trench", label: "A sea plate bending down under a land plate", frames: [{ at: 0 }, { at: 0.35 }, { at: 0.7 }, { at: 1 }] }, steps: [
            { title: "Heavy meets light", text: "Sea floor is thinner, colder and heavier than land. When they meet, the sea floor loses." },
            { title: "Down it goes", text: "It bends and slides into the mantle. This is [[subduction]], and it’s where the world’s deepest trenches are." },
            { title: "It carries water", text: "The old sea floor is soaked. About 100 km down, the water’s driven out, and it rises into the hot rock above." },
            { title: "A line of volcanoes", text: "The wet rock starts to melt, and the melt finds its way up. Lesson six explains why water does that." },
          ] },
          { kind: "walk", id: "crash", title: "When neither will sink", figure: { kind: "ground", scene: "crash", label: "Two pieces of land pushing into each other and piling up", frames: [{ at: 0 }, { at: 0.5 }, { at: 1 }] }, steps: [
            { title: "Land meets land", text: "Land’s too light to sink. So when two pieces of it meet, neither goes under." },
            { title: "It crumples", text: "It folds and piles up on itself, like a rug pushed against a wall." },
            { title: "The Himalayas", text: "India ran into Asia about 50 million years ago, and it’s still pushing. The top of Everest is rock that was once at the bottom of a sea." },
          ] },
        ] },
        { id: "practise", title: "Which edge is it?", blocks: [
          { kind: "sort", id: "which", ask: "What are the plates doing here?", bins: ["Pulling apart", "Pushing together", "Sliding past"], items: [
            { text: "Iceland gets about 2 cm wider every year", bin: 0, why: "It sits on the ridge down the middle of the Atlantic." },
            { text: "A trench 11 km deep in the western Pacific", bin: 1, why: "A trench is where one plate bends down under another." },
            { text: "The Himalayas are still being pushed up", bin: 1, why: "India is still running into Asia, and neither will sink." },
            { text: "A road in California is slowly being bent sideways", bin: 2, why: "The two sides are moving past each other along the San Andreas Fault." },
          ] },
          { kind: "check", id: "old-floor", ask: "The oldest land is about 4 billion years old. Almost no sea floor is older than about 200 million. Why?", choices: [
            { text: "It keeps sliding back into the mantle", right: true, why: "It’s made at ridges and swallowed at trenches, so it never gets the chance to grow old." },
            { text: "The sea wears it away", why: "It’s a quiet place. Mud settles on it, if anything." },
            { text: "The sea is only 200 million years old", why: "There’s been sea for billions of years. It’s the floor that’s been replaced." },
          ] },
          { kind: "explain", id: "say", ask: "Why are there lots of earthquakes in Japan, and hardly any big ones in the middle of Australia?", ours: "Japan is where several plates meet and one slides under another. The middle of Australia is a long way from any edge. The edges are where plates catch and slip, so that’s where most of the shaking is." },
        ] },
      ],
      keeps: [
        { id: "three-edges", idea: "Plates pull apart, push together or slide past. Most earthquakes and volcanoes are at those edges.", ask: "Where are most of the world’s earthquakes?", choices: [{ text: "Along the edges of plates", right: true, why: "That’s where they catch on each other and slip." }, { text: "In the hottest countries", why: "Weather has nothing to do with it." }, { text: "Spread evenly over the world", why: "The middles of plates are mostly quiet." }] },
        { id: "sea-sinks", idea: "Sea floor is heavier than land, so when they meet, the sea floor goes under.", ask: "A plate of sea floor runs into a plate of land. What happens?", choices: [{ text: "The sea floor slides under the land", right: true, why: "It’s colder and heavier. That’s subduction." }, { text: "The land slides under the sea floor", why: "Land’s too light to sink." }, { text: "They both stop", why: "They keep coming for millions of years. Something has to give." }] },
      ],
    },
    {
      id: quakes, title: "Stuck, then not", promise: "explain why an earthquake comes all at once", minutes: 7, picture: "fault-blocks",
      sections: [
        { id: "stick", title: "It’s stuck", blocks: [
          { kind: "say", text: ["Plates move a few centimetres a year. If they slid smoothly, you’d never notice. They don’t. Rock catches on rock, and the crack between them, the [[fault]], stays stuck while everything on either side keeps going."] },
          { kind: "walk", id: "fence", feed: { title: "Why an earthquake comes all at once", lead: "A fence crosses a crack in the ground. The two sides want to go different ways." }, title: "A fence across a fault", figure: { kind: "ground", scene: "slide", label: "A fence seen from above, crossing a stuck fault", frames: stuck }, steps: [
            { title: "Year 0", text: "You’re looking straight down. Somebody builds a straight fence across the fault." },
            { title: "Sixty years later", text: "The far side has been moving right and the near side left. The middle’s stuck, so the ground bends, and the fence with it. It’s far too slow to see." },
            { title: "Over a century", text: "It’s bent by about four metres now. The rock’s wound up like a spring." },
            { title: "Snap", text: "The stuck part lets go. The ground springs straight in a few seconds, and that’s the earthquake. The fence is straight again, in two pieces." },
            { title: "And again", text: "It sticks, and it starts to bend all over again. After San Francisco’s earthquake in 1906, there were real fences like this, about 2.5 metres out." },
          ] },
        ] },
        { id: "wind", title: "Wind it up", blocks: [
          { kind: "model", id: "wind", title: "How much is stored up?", text: `This fault moves ${rate} cm a year, if only it would. It let go in year 0.`, knobs: [{ id: "years", label: "Years since it last slipped", min: 0, max: 300, step: 5, start: 40, show: (v) => `${v} years` }],
            figure: ({ years }) => ({ kind: "ground", scene: "slide", label: "How far the ground has bent since the last earthquake", frames: [{ at: 0, pulled: (years * rate) / 100, slipped: 0 }] }),
            says: ({ years }) => years ? `After ${years} years, ${((years * rate) / 100).toFixed(1)} metres of movement is waiting. If it all went at once, that’s how far a fence would jump.` : "It’s only just slipped. There’s nothing stored up yet.",
            goal: { text: "Store up more than 7 metres, about what a very large earthquake needs.", met: ({ years }) => (years * rate) / 100 > 7, done: "It takes about 200 years at this speed. That’s why a place can go for generations without one, and why that isn’t good news." } },
          { kind: "check", id: "overdue", ask: "A fault slips every 150 years or so. It’s been 160. Is an earthquake about to happen?", choices: [
            { text: "It’s more likely than it was, but nobody can say when", right: true, why: "Faults don’t keep to a timetable. The gaps can be 80 years or 300." },
            { text: "Yes, any day now", why: "It could be tomorrow or in a century. “Overdue” makes it sound like a bus." },
            { text: "No, it’s missed its turn", why: "The movement’s still being stored up. It hasn’t gone anywhere." },
          ] },
        ] },
        { id: "big", title: "How big is big?", blocks: [
          { kind: "say", text: ["An earthquake’s size is its [[magnitude]]. It looks like a mark out of ten. It’s nothing like one."] },
          { kind: "guess", id: "step", ask: "How many magnitude 5 earthquakes would it take to match the energy of one magnitude 7?", min: 2, max: 2000, step: 1, start: 20, unit: "earthquakes", answer: Math.round(energyRatio(7, 5)), near: 200, why: "A thousand. Each whole step is about 32 times the energy, and 32 × 32 is about a thousand." },
          { kind: "model", id: "sizes", feed: { title: "Magnitude 6 or 8: how much worse?", lead: "It looks like a small step up. Compare the energy." }, title: "Compare two earthquakes", text: "Pick a size and see it against a magnitude 5, which rattles the crockery and not much more.", knobs: [{ id: "size", label: "Magnitude", min: 5, max: 9, step: 0.5, start: 6, show: (v) => v.toFixed(1) }],
            figure: ({ size }) => ({ kind: "bars", label: `Energy of a magnitude ${size}, against a magnitude 5`, max: energyRatio(7, 5), frames: [{ bars: [{ label: "Magnitude 5", value: 1, shown: "1" }, { label: `Magnitude ${size.toFixed(1)}`, value: Math.min(energyRatio(7, 5), energyRatio(size, 5)), shown: near(energyRatio(size, 5), energyRatio(size, 5) > 5000 ? 1000 : 1), mark: "bad" }] }] }),
            says: ({ size }) => `A magnitude ${size.toFixed(1)} lets go of about ${near(energyRatio(size, 5), energyRatio(size, 5) > 5000 ? 1000 : 1)} times the energy of a magnitude 5.${size > 7 ? " The bar ran out of room a while ago." : ""}`,
            goal: { text: "Find one with a million times the energy of a magnitude 5.", met: ({ size }) => size >= 9, done: "Magnitude 9. Japan had one in 2011. There’s about one magnitude 8 or larger somewhere in the world each year, and a 9 every decade or two." } },
        ] },
        { id: "warn", title: "Can anyone see it coming?", blocks: [
          { kind: "trap", think: "Scientists could predict earthquakes if they told us.", feed: {}, really: "Nobody has ever predicted a large earthquake.", why: "They can say how likely one is in the next 30 years, and that’s enough to build for. The day and the place are beyond anybody. Someone who says they know is guessing." },
          { kind: "check", id: "warning", ask: "Even so, phones in Japan sometimes buzz a few seconds before the shaking. How?", choices: [
            { text: "The earthquake has already started, and the warning outruns it", right: true, why: "The fast P waves reach a machine near the fault. A radio signal beats the slower, stronger waves to the city." },
            { text: "They predicted it that morning", why: "Nobody can. This is quick work after it’s begun." },
            { text: "Animals warned them", why: "It’d be lovely, but nobody’s found an animal you can rely on." },
          ] },
          { kind: "explain", id: "say", ask: "Why don’t plates just slide past each other gently?", ours: "The rock on each side catches. The plates keep moving, so the ground near the crack bends and stores it up, like a spring. When the rock can’t hold any more it all slips at once." },
        ] },
      ],
      keeps: [
        { id: "spring", idea: "A fault sticks while the plates keep moving. The ground bends like a spring, then slips all at once.", ask: "Plates move slowly and steadily. Why are earthquakes sudden?", choices: [{ text: "The fault sticks, stores up the movement and lets go at once", right: true, why: "Decades of movement happen in a few seconds." }, { text: "The plates speed up now and then", why: "They keep the same slow pace. It’s the crack that catches." }, { text: "Hot liquid pushes them", why: "Most earthquakes have nothing to do with melted rock. It’s cold rock catching on rock." }] },
        { id: "magnitude-32", idea: "Each whole step in magnitude is about 32 times the energy. Two steps is a thousand times.", ask: "How does a magnitude 8 compare with a magnitude 6?", choices: [{ text: "About a thousand times the energy", right: true, why: "32 times for each step, and there are two steps." }, { text: "A third bigger", why: "The scale isn’t a ruler. Each step multiplies." }, { text: "Twice the energy", why: "Even one step is about 32 times." }] },
      ],
    },
    {
      id: fire, title: "Where the fire comes from", promise: "say why a volcano is where it is", minutes: 8, picture: "volcano",
      sections: [
        { id: "puzzle", title: "A puzzle", blocks: [
          { kind: "say", text: ["Here’s something that ought to bother you. The mantle’s solid. So where does [[magma]] come from?", "It has to be made, and there are only a few ways to do it. Turning up the heat is the obvious one. It’s hardly ever the answer."] },
          { kind: "model", id: "melt", feed: { title: "Melt a rock without heating it", lead: "This piece of mantle is 100 km down and solid. You can lift it, or add water." }, title: "Melt it without heating it", text: "A piece of hot mantle rock, 100 km down, not quite melting. A simple model, to show which way things push.", knobs: [
            { id: "depth", label: "How deep it is", min: 10, max: 150, step: 5, start: 100, show: (v) => `${v} km` }, { id: "water", label: "Water in it", min: 0, max: 100, step: 10, start: 0, show: (v) => (v === 0 ? "dry" : v < 50 ? "damp" : v < 100 ? "wet" : "soaked") }],
            figure: (knobs) => ({ kind: "bars", label: "How hot the rock is, against how hot it has to be to melt", max: 1800, frames: [{ bars: [{ label: "The rock is at", value: Math.round(rising(knobs.depth)), shown: `${near(rising(knobs.depth), 10)}°C`, mark: isMelting(knobs) ? "bad" : "plain" }, { label: "It melts at", value: Math.round(meltsWith(knobs)), shown: `${near(meltsWith(knobs), 10)}°C`, mark: "good" }] }] }),
            says: (knobs) => isMelting(knobs) ? `It’s melting. The rock’s at ${near(rising(knobs.depth), 10)}°C, and here it only takes ${near(meltsWith(knobs), 10)}°C.` : `Still solid. It would have to be ${near(meltsWith(knobs) - rising(knobs.depth), 10)} degrees hotter, or something else has to change.`,
            goal: { text: "Melt it. There are two ways, so find both if you can.", met: isMelting, done: "Lift it and the squeeze comes off. Wet it and it melts more easily. Neither one made it any hotter." } },
        ] },
        { id: "ways", title: "Two ways to make magma", blocks: [
          { kind: "figure", id: "two-ways", caption: "Most of the world’s volcanoes are one or the other.", figure: { kind: "compare", label: "Two ways rock melts without getting hotter", sides: [
            { title: "Let it up", picture: "earth-cutaway", points: ["Hot rock rises, and the squeeze comes off", "Its [[melting-point|melting point]] drops below how hot it already is", "Happens where plates pull apart", "Iceland, and the floor of every ocean"] },
            { title: "Get it wet", picture: "volcano", points: ["A sinking plate gives off water", "Wet rock melts hundreds of degrees sooner", "Happens above a plate that’s going under", "Japan, Indonesia, the Andes"] },
          ], frames: [{ points: 4 }] } },
          { kind: "depth", id: "salt", question: "Why does water help rock to melt?", levels: [
            "It gets in between and loosens things, a bit like salt on an icy path. The salt doesn’t warm the ice. It lets it melt while it’s still cold.",
            "Rock is held together by links between its atoms. Water breaks some of them, so it takes less heat to undo the rest. A sinking plate is full of water, and it lets it go about 100 km down.",
            "Dry mantle rock at that depth needs nearly 1,500°C. With plenty of water it can start to melt several hundred degrees sooner. That’s why the volcanoes run in a line: they stand above the place where the sinking plate gets about 100 km down.",
          ] },
          { kind: "sort", id: "how-made", ask: "How was the magma made?", bins: ["It was let up", "It got wet"], items: [
            { text: "Mount Fuji, above a plate that’s sliding under Japan", bin: 1, why: "Water from the sinking plate melts the rock above it." },
            { text: "The long crack along the middle of the Atlantic", bin: 0, why: "The plates part, hot rock rises, and it melts as the squeeze comes off." },
            { text: "The volcanoes of the Andes", bin: 1, why: "The floor of the Pacific is going under South America." },
          ] },
        ] },
        { id: "spot", title: "A volcano in the wrong place", blocks: [
          { kind: "say", text: ["Hawaii breaks the rule. It’s in the middle of the largest plate on Earth, thousands of kilometres from any edge. And yet it has some of the busiest volcanoes in the world."] },
          { kind: "walk", id: "hawaii", feed: { title: "How Hawaii got its line of islands", lead: "The heat stays where it is. The plate moves." }, title: "A moving plate over a still flame", figure: { kind: "ground", scene: "hotspot", label: "A plate moving left over a fixed hot spot, carrying a line of islands", frames: [{ at: 0 }, { at: 0.34 }, { at: 0.67 }, { at: 1 }] }, steps: [
            { title: "One hot place", text: "Deep under the plate, hot rock rises in one spot and keeps on rising. It’s called a [[hotspot|hot spot]]. As the rock comes up, it melts, and a volcano grows above it." },
            { title: "The plate moves on", text: "The volcano’s carried away from the heat, so it goes out. A new one starts where it used to be." },
            { title: "And again", text: "Out of the heat, the old islands wear down and sink. The further along the line, the older and smaller they are." },
            { title: "A trail 6,000 km long", text: "Kauai, at the old end of the main islands, is about 5.5 million years old. The Big Island is under a million and still growing. The rest of the line carries on under the sea, nearly to Russia." },
          ] },
          { kind: "check", id: "direction", ask: "The islands get older towards the north-west. Which way is the plate moving?", choices: [
            { text: "North-west", right: true, why: "The old ones have been carried furthest. They point the way it’s been going." },
            { text: "South-east", why: "Then the oldest islands would be on the south-east side." },
            { text: "It isn’t moving. The hot spot is", why: "If the plate stood still, you’d get one enormous volcano. Hot spots do drift a little, but much more slowly." },
          ] },
        ] },
        { id: "put-together", title: "Put it all together", blocks: [
          { kind: "drive", id: "new-planet", title: "Read a map like a geologist", text: "You’re shown a map of a planet you’ve never seen. All you’ve got is what’s on the surface.", figure: { kind: "table", label: "What you’ve found so far", head: ["On the map", "What it means"], rows: [["A long ridge down the middle of a sea", "Plates pulling apart"], ["A deep trench beside a coast", "One plate going under"], ["Volcanoes in a line behind the trench", "Water’s melting the rock above it"], ["A row of islands, older towards one end", "A plate moving over a hot spot"]], frames: [{}, { row: 0 }, { row: 1 }, { row: 2 }, { row: 3 }] }, turns: [
            { ask: "There’s a long, straight ridge down the middle of a sea. What’s going on?", choices: [{ text: "Two plates are pulling apart", right: true, why: "Yes. New sea floor is being made along it." }, { text: "Two plates are crashing", why: "That gives you a trench or tall mountains." }, { text: "It’s over a hot spot", why: "A hot spot makes a dot or a trail of dots." }] },
            { ask: "On the far side of that sea, there’s a deep trench close to the coast. What’s happening there?", choices: [{ text: "The sea floor’s sliding under the land", right: true, why: "Yes. It was made at the ridge, and this is where it goes." }, { text: "The land’s splitting", why: "You’d see a rift, with new rock filling it." }, { text: "Nothing. It’s just deep", why: "Trenches don’t happen by themselves. Something’s pulling the floor down." }] },
            { ask: "Where do you expect to find volcanoes?", choices: [{ text: "In a line on land, behind the trench", right: true, why: "Yes. They’re above the spot where the sinking plate gives up its water." }, { text: "In the bottom of the trench", why: "It’s cold there. The plate has to get about 100 km down first." }, { text: "Nowhere near it", why: "This is one of the best places to look." }] },
            { ask: "Out at sea there’s a row of islands. The one at the east end is still erupting. Which way’s the plate going?", choices: [{ text: "West", right: true, why: "Yes. The older islands have been carried off to the west." }, { text: "East", why: "Then the live one would be at the west end." }, { text: "You can’t tell", why: "You can. The line of old islands points the way." }] },
          ], done: "You’ve worked out how a whole planet moves from a map of its surface. That’s very nearly how it was done here, and it only took until the 1960s." },
          { kind: "explain", id: "say", ask: "Someone says volcanoes are holes that let the lava out from under the crust. What would you tell them?", ours: "There isn’t a layer of lava to let out. The rock down there is solid. It only melts in special places: where plates part and hot rock can rise, where a sinking plate adds water, or over a hot spot. The volcano is where that melt gets out." },
        ] },
      ],
      keeps: [
        { id: "melt-two-ways", idea: "Mantle rock melts when it rises and the squeeze comes off, or when water gets into it. It doesn’t have to get hotter.", ask: "What usually makes the solid mantle melt?", choices: [{ text: "It rises, or it gets wet", right: true, why: "Both lower the temperature it melts at. The rock’s already hot enough." }, { text: "Something heats it up", why: "It’s the obvious answer, and it’s rarely the right one." }, { text: "Nothing. It’s always melted", why: "It’s solid almost everywhere. That’s the puzzle." }] },
        { id: "hawaii-trail", idea: "Hawaii’s islands are a trail: the plate moves over a hot spot that stays put.", ask: "Why do Hawaii’s islands get older along the line?", choices: [{ text: "The plate carried each one away from the hot spot", right: true, why: "The youngest is still over the heat. The oldest has travelled furthest." }, { text: "They all formed together and wore down at different speeds", why: "Their rocks have quite different ages." }, { text: "The hot spot runs along under the plate", why: "It’s the plate that does nearly all the moving." }] },
      ],
    },
  ],
  sources: [
    { title: "Inside the Earth", by: "US Geological Survey, This Dynamic Earth", url: "https://pubs.usgs.gov/gip/dynamic/inside.html", for: "How thick each layer is, and what it’s made of" },
    { title: "The interior of the Earth", by: "US Geological Survey", url: "https://pubs.usgs.gov/gip/interior/", for: "How much of the Earth is mantle, core and crust, and how earthquakes show it" },
    { title: "How deep is the deepest hole in the world?", by: "Scientific American", url: "https://www.scientificamerican.com/article/how-deep-is-the-deepest-hole-in-the-world/", for: "12,262 metres, 180°C at the bottom, and why they stopped" },
    { title: "Preliminary Reference Earth Model", by: "Dziewonski and Anderson, 1981, table from the University of Hawaii", url: "https://www.soest.hawaii.edu/GG/FACULTY/smithkonter/GG631/problemsets/PS14_PREM.pdf", for: "How fast waves travel at each depth, and the pressure there" },
    { title: "Seismic shadow zone", by: "EarthScope (IRIS)", url: "https://www.iris.edu/hq/inclass/animation/seismic_shadow_zone_basic_introduction", for: "Where P and S waves don’t arrive. It gives the edge as 103 to 104 degrees; tracing the waves here gives a few degrees less, because real ones creep a little way round the core" },
    { title: "Core, and Mantle", by: "National Geographic Education", url: "https://education.nationalgeographic.org/resource/core/", for: "Estimated temperatures, and why the inner core is solid" },
    { title: "Are the tectonic plates floating on magma?", by: "US Geological Survey", url: "https://www.usgs.gov/faqs/are-tectonic-plates-floating-magma", for: "Solid rock that flows about as fast as fingernails grow" },
    { title: "Mantle solidus", by: "Hirschmann, 2000", url: "https://experts.umn.edu/en/publications/mantle-solidus-experimental-constraints-and-the-effects-of-perido/", for: "How hot dry mantle rock has to be to start melting" },
    { title: "Understanding plate motions", by: "US Geological Survey, This Dynamic Earth", url: "https://pubs.usgs.gov/gip/dynamic/understanding.html", for: "The three kinds of edge, and how fast the Atlantic is widening" },
    { title: "Australia officially moves 1.8 metres northeast", by: "Geoscience Australia", url: "https://www.ga.gov.au/news/news-archive/australia-officially-moves-1.8-metres-northeast", for: "About 7 cm a year" },
    { title: "Reid’s elastic rebound theory", by: "US Geological Survey", url: "https://earthquake.usgs.gov/earthquakes/events/1906calif/18april/reid.php", for: "The fence, and how far it moved in 1906" },
    { title: "Earthquake magnitude, energy release, and shaking intensity", by: "US Geological Survey", url: "https://www.usgs.gov/programs/earthquake-hazards/earthquake-magnitude-energy-release-and-shaking-intensity", for: "32 times the energy for each whole step" },
    { title: "Can you predict earthquakes?", by: "US Geological Survey", url: "https://www.usgs.gov/faqs/can-you-predict-earthquakes", for: "Nobody has, and what they can do instead" },
    { title: "Volcanism in a plate tectonics perspective", by: "US Geological Survey", url: "https://pubs.usgs.gov/gip/19/downloads/Appendixes/I_Volcanism%20in%20a%20Plate%20Tectonics%20Perspective.pdf", for: "Melting when the squeeze comes off, melting when water’s added, and the 100 km line" },
    { title: "Hotspots: mantle thermal plumes", by: "US Geological Survey, This Dynamic Earth", url: "https://pubs.usgs.gov/gip/dynamic/hotspots.html", for: "How Hawaii’s islands formed, and how old they are" },
  ],
};
