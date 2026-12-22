import type { MicroLesson } from "./adaptive";
import { parseLearningMaterial } from "./adaptive";
import earlyChildDevelopment from "./content/early-child-development.json";
import probabilityPlayground from "./content/probability-playground.json";

/** Authored starter material. Custom packs use exactly the same renderer and scoring. */
export const microLessons: MicroLesson[] = [
  {
    id: "binary-search-window", subject: "Software engineering", title: "Cut the search in half",
    idea: "Binary search keeps a window of possible answers in a sorted list. Compare the middle item with your target. If the target is larger, everything up to the middle is too small. Keep the other half and repeat. Sorting is the condition that makes this safe.",
    example: "Find 21 in [3, 8, 13, 21, 34, 55, 89]. The middle is 21: found in one comparison. To find 55, first discard 3, 8, 13 and 21, then check the middle of [34, 55, 89].",
    takeaway: "Sorted order lets one comparison rule out half the remaining candidates.",
    games: [
      { kind: "choice", prompt: "Your target is 34. The middle value in a sorted list is 21. Which candidates can you safely discard?", options: ["The middle and everything smaller", "Everything larger than the middle", "Only the first item"], answer: 0, explanation: "34 is greater than 21. In sorted order, everything at or left of 21 is too small." },
      { kind: "match", prompt: "Connect each search idea to its role.", pairs: [{ term: "Sorted order", meaning: "Makes discarding a half safe" }, { term: "Search window", meaning: "Contains the remaining candidates" }, { term: "Middle item", meaning: "The next value to compare" }], explanation: "The sorted order justifies the decision; the window tracks possibilities; the middle divides them." },
      { kind: "order", prompt: "Arrange one unsuccessful search step, from setup to the next iteration.", items: ["Identify the current window", "Choose its middle item", "Compare the middle with the target", "Discard the impossible half"], explanation: "Choose a midpoint within the current window, compare it, then narrow the window based on that comparison." }
    ]
  },
  {
    id: "stack-undo", subject: "Software engineering", title: "Why undo uses a stack",
    idea: "A stack stores items in last-in, first-out order. Push adds an item to the top. Pop removes the top item. This models nested work: the most recently started operation is the first one you finish or reverse.",
    example: "In an editor you type A, then B, then C. The action stack is [A, B, C], with C on top. One undo pops C. Another undo pops B, leaving A.",
    takeaway: "A stack reverses the order in which work arrived.",
    games: [
      { kind: "choice", prompt: "Push red, then blue, then green. Pop once. What is now on top?", options: ["Red", "Blue", "Green"], answer: 1, explanation: "Green arrived last, so it is removed first. Blue is now the most recent remaining item." },
      { kind: "match", prompt: "Match each stack operation to its effect.", pairs: [{ term: "Push", meaning: "Add an item to the top" }, { term: "Pop", meaning: "Remove the top item" }, { term: "Peek", meaning: "Read the top without removing it" }], explanation: "Push and pop change the stack. Peek only inspects it." },
      { kind: "order", prompt: "A stack receives A, B, then C. Order the items as three pops return them.", items: ["C", "B", "A"], explanation: "Last in, first out means C leaves before B, then A." }
    ]
  },
  {
    id: "water-cycle", subject: "Science", title: "Follow a drop of water",
    idea: "Water moves between Earth's surface and atmosphere. Evaporation turns liquid water into vapor. Cooling vapor can condense into tiny liquid droplets that form clouds. When drops or ice particles grow heavy enough, precipitation brings water back down.",
    example: "Sunlight warms a puddle. Some water evaporates into the air. Higher up, cooling water vapor condenses. Later, rain returns water to the ground, where it may run off or soak into the soil.",
    takeaway: "The water cycle changes water's location and state; it does not create new water.",
    games: [
      { kind: "choice", prompt: "Droplets form on the outside of a cold glass. Which process explains them?", options: ["Evaporation from the glass", "Condensation of water vapor in the air", "Water passing through the glass"], answer: 1, explanation: "Air near the cold glass cools. Water vapor can condense on the surface into liquid droplets." },
      { kind: "match", prompt: "Connect each process to the change you can observe.", pairs: [{ term: "Evaporation", meaning: "Liquid water becomes vapor" }, { term: "Condensation", meaning: "Water vapor becomes droplets" }, { term: "Precipitation", meaning: "Water falls from clouds" }], explanation: "Evaporation and condensation are state changes. Precipitation transports water from clouds to the surface." },
      { kind: "order", prompt: "Follow this particular drop: start in a sunlit puddle and end as rain on the ground.", items: ["Liquid water warms in a puddle", "Some water evaporates", "Vapor cools and condenses in a cloud", "Water falls as rain"], explanation: "This is one route through the cycle. Water can take many other routes, including storage in ice and groundwater." }
    ]
  },
  {
    id: "food-web-energy", subject: "Science", title: "Trace energy through a food chain",
    idea: "In a sun-powered food chain, producers turn light energy into chemical energy. Consumers obtain energy by eating other organisms. At each transfer, organisms use energy for life processes and release heat, so less energy is available to the next level.",
    example: "Grass captures sunlight. A grasshopper eats grass, a frog eats the grasshopper, and a heron eats the frog. Arrows point from food to eater because they show the direction of energy transfer.",
    takeaway: "Energy flows through a food chain, with less available at each higher feeding level.",
    games: [
      { kind: "choice", prompt: "Why can a habitat usually support more grasshoppers than frogs that eat them?", options: ["Frogs create extra energy", "Energy is used and released as heat between levels", "All grasshopper energy reaches frogs"], answer: 1, explanation: "Only part of the energy in one feeding level becomes available to the next. Much is used for metabolism or is not eaten and assimilated." },
      { kind: "match", prompt: "Match each organism to its role in this chain.", pairs: [{ term: "Grass", meaning: "Producer" }, { term: "Grasshopper", meaning: "Primary consumer" }, { term: "Frog", meaning: "Secondary consumer" }], explanation: "Producers capture energy; primary consumers eat producers; secondary consumers eat primary consumers." },
      { kind: "order", prompt: "Arrange the direction of energy transfer in the example food chain.", items: ["Grass", "Grasshopper", "Frog", "Heron"], explanation: "Each organism is food for the next in this particular chain." }
    ]
  },
  {
    id: "design-hierarchy", subject: "Design", title: "Give the eye a clear next step",
    idea: "Visual hierarchy helps a reader decide what to notice first. Size, contrast, spacing and position create emphasis. If every element competes for attention, it becomes harder to spot the main action. Start with the reader's task and make that task visually clear.",
    example: "On a train ticket screen, show the destination and departure time prominently. Group the platform number nearby. Keep the receipt reference quieter because it rarely helps someone catch the train.",
    takeaway: "Emphasis should follow the user's task, not how much information you have.",
    games: [
      { kind: "choice", prompt: "A commuter has five seconds to check a ticket. What deserves the most emphasis?", options: ["The receipt number", "A decorative illustration", "Departure time and destination"], answer: 2, explanation: "The commuter needs to confirm where and when to travel. The receipt is useful later, but is secondary to the current task." },
      { kind: "match", prompt: "Connect each design technique to its purpose.", pairs: [{ term: "Contrast", meaning: "Make an important element stand out" }, { term: "Proximity", meaning: "Show which information belongs together" }, { term: "Type scale", meaning: "Signal different levels of importance" }], explanation: "These techniques give the eye clues about priority and relationships. Use them consistently." },
      { kind: "order", prompt: "Order this task-first process for improving a ticket screen.", items: ["Identify the commuter's main task", "Rank the information needed for it", "Apply emphasis to the highest priority", "Check whether someone can find it quickly"], explanation: "Decide what matters before choosing visual treatment, then test whether that treatment helps." }
    ]
  },
  {
    id: "history-source-context", subject: "History", title: "Read a source in context",
    idea: "A historical source is evidence created in a particular time and setting. Ask who made it, when, for whom, and why. A firsthand source can still be mistaken or selective. Comparing independent evidence helps separate what a source claims from what it supports.",
    example: "A factory owner's letter says working conditions are excellent. That tells you the owner's stated view. Workers' diaries, inspection records and payroll evidence can help test the claim and reveal what the letter leaves out.",
    takeaway: "A source's perspective is part of the evidence you need to evaluate.",
    games: [
      { kind: "choice", prompt: "A ruler's victory inscription claims total popular support. What is the strongest next step?", options: ["Treat it as a complete account", "Compare it with independent evidence", "Ignore it because it has a viewpoint"], answer: 1, explanation: "The inscription is useful evidence of the ruler's message. Independent sources help evaluate its claim about the wider population." },
      { kind: "match", prompt: "Match each source question to what it investigates.", pairs: [{ term: "Who made it?", meaning: "Authorship and perspective" }, { term: "Who was it for?", meaning: "Intended audience" }, { term: "What else supports it?", meaning: "Corroborating evidence" }], explanation: "Authorship, audience and corroboration help you evaluate a source without assuming it is either wholly true or useless." },
      { kind: "order", prompt: "Arrange this source investigation from first inspection to a supported conclusion.", items: ["Identify the source and its context", "Describe the claim it makes", "Compare the claim with independent evidence", "State a conclusion and its limits"], explanation: "Establish what the source is, understand its claim, then test the claim before drawing a bounded conclusion." }
    ]
  },
  ...parseLearningMaterial(JSON.stringify(earlyChildDevelopment)),
  ...parseLearningMaterial(JSON.stringify(probabilityPlayground))
];
