import type { ShortLesson } from "../types";

const parts = ["Departure time", "Platform", "Booking number"] as const;
const loudness = ["Tiny", "Small", "Medium", "Big", "Huge"];
export const firstGlance: ShortLesson = {
  id: "design-hierarchy", subject: "Design", title: "What should you see first?", promise: "decide what on a page deserves to be big", minutes: 2, picture: "station",
  sections: [
    { id: "late", title: "Two minutes to your train", blocks: [
      { kind: "check", id: "biggest", ask: "Your train leaves in two minutes. You pull out your ticket as you run. What should be the biggest thing on it?", choices: [
        { text: "The time and the platform", right: true, why: "They’re what you need while you’re running. Everything else can wait until you’ve sat down." },
        { text: "The train company’s logo", why: "You know who you bought it from. It won’t help you catch the train." },
        { text: "The booking number", why: "It’s useful one day in a hundred, when something’s gone wrong. Small print is fine for that." },
      ] },
    ] },
    { id: "make", title: "Design the ticket", blocks: [
      { kind: "model", id: "ticket", feed: { title: "Make a ticket you can read while running" }, title: "Set the sizes", text: "Your eye goes to the biggest thing first. This ticket’s been set by somebody who’s never missed a train.", knobs: [
        { id: "time", label: "Departure time", min: 1, max: 5, step: 1, start: 2, show: (v) => loudness[v - 1] }, { id: "platform", label: "Platform", min: 1, max: 5, step: 1, start: 2, show: (v) => loudness[v - 1] }, { id: "booking", label: "Booking number", min: 1, max: 5, step: 1, start: 5, show: (v) => loudness[v - 1] } ],
        figure: ({ time, platform, booking }) => ({ kind: "bars", label: "How much each part of the ticket stands out", max: 5, frames: [{ bars: [time, platform, booking].map((value, i) => ({ label: parts[i], value, shown: loudness[value - 1], mark: value === Math.max(time, platform, booking) ? "now" as const : "plain" as const })) }] }),
        says: ({ time, platform, booking }) => { const top = Math.max(time, platform, booking), first = parts.filter((_, i) => [time, platform, booking][i] === top); return first.length === 3 ? "Everything’s the same size, so nothing stands out. You have to read it all." : `You see the ${first.join(" and the ").toLowerCase()} first.`; },
        goal: { text: "Make it so a runner sees the time and the platform, and only then the booking number.", met: ({ time, platform, booking }) => Math.min(time, platform) - booking >= 2, done: "That works. You made one thing quieter, and that helped as much as making the others louder." } },
      { kind: "trap", think: "If it’s important, make it bigger. If it’s all important, make it all bigger.", really: "When everything shouts, nothing’s heard.", why: "Big only works next to small. Deciding what can be quiet is most of the job." },
    ] },
    { id: "try", title: "Somebody else’s page", blocks: [
      { kind: "order", id: "clinic", ask: "A text from a clinic reminds you about tomorrow. Put it in the order you’d want to see it.", items: ["When it is", "Where to go", "What to bring", "The clinic’s privacy policy"], why: "When and where decide your day. What to bring matters once you know you’re going. The policy should be there, and it can be the last line." },
    ] },
  ],
  keeps: [{ id: "task", idea: "Start with what the person’s trying to do. Make that easy to see, and let the rest be quiet.", ask: "You’re designing a recipe to read while cooking. What should stand out most?", choices: [{ text: "The step you’re on and its amounts", right: true, why: "That’s what you glance at with flour on your hands." }, { text: "The story behind the dish", why: "Lovely, and for another time." }, { text: "A photo of the finished plate", why: "It helps you choose the recipe. It doesn’t help with step four." }] }],
};

export const whoWroteThis: ShortLesson = {
  id: "history-source-context", subject: "History", title: "Who wrote this, and why?", promise: "get something true out of a source you don’t trust", minutes: 2, picture: "old-letter",
  sections: [
    { id: "letter", title: "A letter from the mill", blocks: [
      { kind: "check", id: "proves", ask: "A mill owner in 1850 writes to a newspaper: “My workers are healthy and content.” What does the letter tell you for certain?", choices: [
        { text: "What the owner wanted readers to believe", right: true, why: "That much is solid, and it’s worth having. Whether it was so is the next question." },
        { text: "That the workers were healthy and content", why: "The owner had good reasons to say so either way. You need somebody else’s word." },
        { text: "Nothing, because the owner’s biased", why: "Everybody writes from somewhere. A slanted source still tells you what somebody wanted people to think, and when." },
      ] },
      { kind: "say", text: ["We made this letter up. Plenty like it were really written."] },
    ] },
    { id: "ask", title: "Ask four things", blocks: [
      { kind: "walk", id: "four", feed: { title: "Four questions for an old letter", lead: "A mill owner in 1850 writes that the workers are “healthy and content”." }, title: "What to ask the letter", figure: { kind: "timeline", label: "Four questions, and what this letter answers", events: [
        { when: "Maker", title: "The owner of the mill", body: "Not somebody who works there." }, { when: "Reader", title: "Newspaper readers", body: "Customers, neighbours and politicians." }, { when: "Moment", title: "People were asking", body: "New laws about factory hours were being argued over." }, { when: "Others", title: "Nobody, yet", body: "So far you’ve heard one voice." },
      ], frames: [{ at: 0 }, { at: 1 }, { at: 2 }, { at: 3 }] }, steps: [
        { text: "**Who made it?** Think about what they could see, and what they’d rather not say." },
        { text: "**Who was it for?** People write differently to a newspaper than to a sister." },
        { text: "**Why then?** Something usually makes a person pick up a pen." },
        { text: "**Who else says so?** If somebody with different reasons says the same, you’re getting somewhere." },
      ] },
    ] },
    { id: "try", title: "Check the claim", blocks: [
      { kind: "sort", id: "evidence", ask: "You want to know if the workers really were healthy. Which of these would help you check?", bins: ["Helps check it", "Doesn’t"], items: [
        { text: "A government inspector’s notes on injuries", bin: 0, why: "Somebody else, with a different job to do." },
        { text: "A second letter from the same owner", bin: 1, why: "It’s the same voice again." },
        { text: "A worker’s diary", bin: 0, why: "It’s one person’s view, from the other side of the machines." },
        { text: "Another paper that reprinted the letter", bin: 1, why: "It looks like a second source, but it’s only an echo." },
        { text: "The mill’s record of days off sick", bin: 0, why: "Nobody wrote it to win an argument." },
      ] },
    ] },
  ],
  keeps: [{ id: "voices", idea: "A source always tells you what somebody wanted to say. To find out if it’s so, look for somebody with different reasons.", ask: "Ten websites say the same thing, and all of them quote one press release. How many sources have you got?", choices: [{ text: "One", right: true, why: "Nine of them are echoes." }, { text: "Ten", why: "Ten places to read it. They all got it from the same one." }, { text: "None", why: "The press release is a source. You know who wrote it, and you can guess why." }] }],
};
