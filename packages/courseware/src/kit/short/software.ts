import type { CellsFrame, Mark, ShortLesson } from "../types";

const row = [3, 8, 13, 21, 34, 55, 89];
const search = (gone: number, now: number, mark: Mark, label: string, looks: number): CellsFrame => ({ cells: row.map((value, i) => ({ id: String(value), text: String(value), mark: i < gone ? "gone" : i === now ? mark : "plain" })), pointers: [{ at: now, label }], count: { label: looks === 1 ? "look" : "looks", value: looks } });
const typed = (letters: string, after: string): CellsFrame => ({ cells: ["A", "B", "C"].map((letter) => ({ id: letter, text: letter, mark: !letters.includes(letter) ? "gone" : letters.endsWith(letter) ? "now" : "plain" })), pointers: [{ at: letters.length - 1, label: "top" }], count: { label: "is what you see on the page", value: after } });

export const cutTheSearch: ShortLesson = {
  id: "binary-search-window", subject: "Software engineering", title: "Cut the search in half", promise: "find one thing among a hundred in seven looks", minutes: 2, picture: "sorted-cards",
  sections: [
    { id: "guess", title: "Pick a number", blocks: [
      { kind: "guess", id: "hundred", ask: "I’m thinking of a number from 1 to 100. After each guess I’ll say “higher” or “lower”. How many guesses do you need to be sure of getting it?", min: 1, max: 50, step: 1, start: 25, unit: "guesses", answer: 7, near: 2, why: "Seven. Say 50 first. Whichever way I answer, half the numbers are gone. Then halve what’s left, and again." },
    ] },
    { id: "see", title: "Watch it happen", blocks: [
      { kind: "walk", id: "fifty-five", feed: { title: "Find 55 in two looks", lead: "Seven numbers, smallest first." }, title: "Looking for 55", figure: { kind: "cells", label: "Seven numbers in order", frames: [search(0, 3, "now", "middle", 1), search(4, 5, "now", "middle", 2), search(4, 5, "good", "found", 2)] }, steps: [
        { title: "Start in the middle", text: "It’s 21. You want 55, which is bigger." },
        { title: "Drop everything too small", text: "The numbers are in order, so 21 and all the ones before it are too small. Look in the middle of what’s left." },
        { title: "There it is", text: "Two looks, and you never read five of the numbers. Programmers call this **binary search**." },
      ] },
    ] },
    { id: "try", title: "Now mix them up", blocks: [
      { kind: "check", id: "shuffled", ask: "Same seven numbers, but shuffled. You’re after 55, and the middle one says 21. What can you rule out?", choices: [
        { text: "Only the one you just read", right: true, why: "With no order, 55 could be on either side. One look tells you about one number." },
        { text: "Everything to the left of it", why: "That worked because smaller numbers were on the left. Shuffled, 55 could be over there." },
        { text: "Half of them, you just don’t know which half", why: "Then you can’t skip any. You still have to look at them all." },
      ] },
      { kind: "aside", tone: "wild", title: "It barely notices size", text: "A hundred names takes seven looks. A million takes twenty." },
    ] },
  ],
  keeps: [{ id: "order", idea: "If things are in order, one look in the middle rules out half of them.", ask: "What has to be true before you can throw away half the list after one look?", choices: [{ text: "The list is in order", right: true, why: "Order is what tells you which half can’t have it." }, { text: "The list is short", why: "It works even better on a long one." }, { text: "Nothing’s in there twice", why: "Repeats are fine. Being out of order isn’t." }] }],
};

export const undo: ShortLesson = {
  id: "stack-undo", subject: "Software engineering", title: "Why undo goes backwards", promise: "say what undo will take back next, and why", minutes: 2, picture: "plates",
  sections: [
    { id: "plates", title: "One pile of plates", blocks: [
      { kind: "check", id: "yellow", ask: "In a canteen, clean plates go on top of the pile: a blue one, then a white one, then a yellow one. You take a plate. Which do you get?", choices: [
        { text: "The yellow one", right: true, why: "It went on last, so it’s on top. The blue one waits until everything above it has gone." },
        { text: "The blue one", why: "It’s been there longest, but it’s at the bottom with two plates on it." },
        { text: "Any of them", why: "You could dig one out. A pile only makes the top one easy." },
      ] },
    ] },
    { id: "typing", title: "Your typing is a pile too", blocks: [
      { kind: "walk", id: "abc", feed: { title: "What undo is really doing", lead: "You type A, then B, then C." }, title: "Type three letters, undo two", figure: { kind: "cells", label: "What you’ve typed, with the newest on the right", frames: [typed("A", "A"), typed("AB", "AB"), typed("ABC", "ABC"), typed("AB", "AB"), typed("A", "A")] }, steps: [
        { title: "Type A", text: "The editor puts “typed A” on the pile." },
        { title: "Type B", text: "That goes on top." },
        { title: "Type C", text: "And that goes on top again." },
        { title: "Undo", text: "It takes the top one off. That’s C, the last thing you did." },
        { title: "Undo again", text: "Now B’s on top, so B goes. You walk back the way you came." },
      ] },
      { kind: "say", text: ["A pile you only touch at the top is called a **stack**. Adding is a push, taking off is a pop."] },
    ] },
    { id: "try", title: "Pile or queue?", blocks: [
      { kind: "sort", id: "which", ask: "A pile gives you the newest first. A queue gives you the oldest first. Which is each of these?", bins: ["Newest first", "Oldest first"], items: [
        { text: "The back button in a browser", bin: 0, why: "It takes you to the page you just left." },
        { text: "People waiting at a bakery", bin: 1, why: "Whoever’s waited longest is next, or there’ll be words." },
        { text: "Jobs waiting for a printer", bin: 1, why: "First sent, first printed." },
        { text: "Undo", bin: 0, why: "The last thing you did comes off first." },
      ] },
    ] },
  ],
  keeps: [{ id: "last", idea: "A stack gives back the newest thing first. That’s how undo knows what to take back.", ask: "You bold a word, add a picture, then delete a line. You press undo once. What changes?", choices: [{ text: "The line comes back", right: true, why: "Deleting it was the last thing you did, so it’s on top." }, { text: "The word stops being bold", why: "That was first. It’s at the bottom of the pile." }, { text: "All three", why: "One press takes off one thing." }] }],
};
