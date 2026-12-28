import type { Figure, KitLesson } from "../types";
import { check, depth, drive, explain, keep, lesson, no, ok, part, say, sort, trap, walk } from "../algorithms/write";
import { named } from "../algorithms/run";

type Span = readonly [number, number];
const hours = Array.from({ length: 11 }, (_, i) => i);
const bar = (name: string, [from, to]: Span, mark: "now" | "keep" | "good" | "gone" = "keep") => ({ ...named(name, hours.map(() => ""), (i) => (i >= from && i < to ? mark : "plain"), { under: (i) => String(i) }) });
const bookings: readonly Span[] = [[1, 3], [2, 6], [4, 5], [8, 10]];
export function joinSteps(list: readonly Span[]) {
  const out: [number, number][] = [], steps: { out: Span[]; next?: Span }[] = [];
  for (const [from, to] of [...list].sort((a, b) => a[0] - b[0])) { const last = out.at(-1); if (last && from <= last[1]) last[1] = Math.max(last[1], to); else out.push([from, to]); steps.push({ out: out.map(([a, b]) => [a, b] as const) }); }
  return steps;
}
const joined = joinSteps(bookings);
const joinFrame = (at: number) => { const last = joined[at].out.at(-1)!, next = bookings[at + 1]; return { rows: [bar("Joined", last, "good"), ...(next ? [bar("Next", next, "now")] : [])] }; };
const joinFigure: Figure = { kind: "rows", label: "The group so far, and the next booking", frames: [joinFrame(0), joinFrame(1), joinFrame(2), { rows: [{ ...named("Joined", hours.map(() => ""), (i) => (joined[3].out.some(([from, to]) => i >= from && i < to) ? "good" : "plain"), { under: (i) => String(i) }) }] }] };

const meetings: readonly Span[] = [[0, 9], [1, 4], [3, 6], [6, 8]];
export function roomSteps(list: readonly Span[]) {
  const starts = list.map(([from]) => from).sort((a, b) => a - b), ends = list.map(([, to]) => to).sort((a, b) => a - b);
  let ended = 0;
  return starts.map((start, i) => { while (ends[ended] <= start) ended += 1; return { start, i, ended, rooms: i + 1 - ended }; });
}
const rooms = roomSteps(meetings), starts = meetings.map(([from]) => from).sort((a, b) => a - b), ends = meetings.map(([, to]) => to).sort((a, b) => a - b);
const roomFigure: Figure = { kind: "rows", label: "Starts and ends, each in order", frames: rooms.map((step) => ({ rows: [named("Starts", starts, (i) => (i === step.i ? "now" : i < step.i ? "keep" : "plain")), named("Ends", ends, (i) => (i < step.ended ? "gone" : "plain"))], count: { label: "Rooms in use", value: step.rooms } })) };

export const intervalsLesson: KitLesson = lesson("by-start-or-end", "By start, or by end?", "sort overlapping times the way that makes the question easy", 10, "station", [
  part("spot", "How you’d know", say("Anything with a **start and an end**: bookings, meetings, shifts, stretches of road. The first thing you do is nearly always put them in order. The whole question is **in order of what?**"),
    sort("which", "Put them in order of…", ["Their start", "Their end", "Both, separately"], ["Join up bookings that overlap", 0, "Then the next one can only join the group you’re building."], ["Fit in as many meetings as you can in one room", 1, "The one that finishes first leaves the most time for everyone else."], ["How many rooms do you need?", 2, "Count up at every start and down at every end."], ["Do any two of these clash?", 0, "In order of start, you only have to check neighbours."], ["The fewest meetings to cancel so that none clash", 1, "It’s “fit in as many as you can”, and cancel the rest."], ["What’s the busiest moment in the shop?", 2, "It’s the same as counting rooms."])),
  part("touch", "Ask about touching", say("Before anything else, ask: **if one ends at 3 and another starts at 3, do they overlap?** People mean different things, and it decides whether you write `<` or `<=`."),
    check("touch", "A meeting ends at 3 and the next starts at 3. They say one room’s fine. When do two meetings clash?", ok("When each starts before the other ends", "`a.start < b.end` and `b.start < a.end`. With `<`, touching doesn’t count."), no("When the second ends after the first starts", "1 to 2 and 5 to 6 pass that, and they’re nowhere near each other. You need both halves."), no("When they start at different times", "Starting at different times says nothing about it."))),
  part("join", "Joining up", say("In order of start: 1 to 3, 2 to 6, 4 to 5, 8 to 10. Keep one group going. For each new one there’s a single question: **does it start before the group ends, or just as it ends?** Here touching counts, so it’s `<=`."),
    drive("join", "Join up the bookings", "The first group is 1 to 3. Each square’s an hour.", joinFigure, [
      ["Next is 2 to 6. What happens to the group?", ok("It becomes 1 to 6", "2’s before 3, so it joins, and the end moves on to 6."), no("Start a new one", "It starts before the group ends."), no("It becomes 2 to 6", "The group still starts at 1.")],
      ["Next is 4 to 5. Now what?", ok("It joins, and the end stays at 6", "It’s completely inside. Take the later of the two ends."), no("It becomes 1 to 5", "That’s the slip everybody makes. The room’s taken until 6."), no("Start a new one", "4’s before 6.")],
      ["Next is 8 to 10.", ok("Start a new group", "8’s after 6, and nothing later can start any sooner. The first group’s finished for good."), no("It becomes 1 to 10", "The room’s free from 6 to 8.")],
    ], "1 to 6, and 8 to 10. You never looked back past the last group."),
    { kind: "program", id: "join-code", title: "In code", text: "Find where it takes the later end. Leave that out, and only a booking inside another would show it up.", problem: "join-bookings" }),
  part("rooms", "Counting rooms", say("How many rooms do you need? As many as there are meetings at the **busiest moment**. And that only changes when one starts or one ends.", "It doesn’t matter **whose** end it is. A room’s come free, and that’s all you need. So put the starts in order, put the ends in order, and walk along the starts."),
    walk("rooms", "Up at a start, down at an end", roomFigure, [["A meeting starts at 0", "Nothing’s ended. One room."], ["One starts at 1", "Still nothing’s ended. Two rooms."], ["One starts at 3", "The first end’s at 4, so nothing’s ended yet. Three rooms."], ["One starts at 6", "The ones that ended at 4 and at 6 are out. That’s four started and two ended: two rooms. So the most was three."]], { title: "How many rooms do four meetings need?", lead: "Put all the starts in order, and all the ends. It doesn’t matter which end belongs to which start." }),
    check("same-time", "One ends at 6 and one starts at 6, and they can share a room. Which do you count first?", ok("The end", "Let one out before you let one in."), no("The start", "Then you’d count a room that isn’t needed."), no("It makes no difference", "It does. You’d ask for one room too many.")),
    { kind: "program", id: "rooms-code", title: "In code", text: "One place in the starts, one in the ends. You’ve seen that before: it’s two pointers, one on each list.", problem: "rooms-needed" }),
  part("most", "Fitting in the most", say("One room, and you want to hold as many meetings as you can. Sort by **end**. Take the first one. Then take each one that starts when the last one you took ends, or later, and skip the rest.", "It works because whoever finishes first leaves the most time for everybody still waiting."),
    check("most-next", "They run 1 to 4, 3 to 5, 0 to 6 and 5 to 7, already in order of end. You took 1 to 4. Which do you take next?", ok("5 to 7", "3 to 5 and 0 to 6 both start before 4, so they’re out. That’s two meetings, and nobody could fit in three."), no("3 to 5", "It starts at 3, and the room’s taken until 4."), no("0 to 6", "It was going on before the first one had finished."))),
  part("say", "How to say it", trap("I’ll just try sorting and see.", "Say **why** that order makes it easy.", "“If they’re in order of start, the next one can only overlap the group I’m building.” Or: “the one that ends first leaves the most room, so it’s always safe to take.” That sentence is the answer. The code’s short."),
    depth("cost", "“What’s the complexity?”", "“O(n log n), because of the sort.”", "“Sorting’s O(n log n), and then it’s one walk, which is O(n). The sort’s the bigger part. The room’s O(n) for the answer and the sorted copy.”", "“If they came already in order, it’d be O(n). And if times were small whole numbers, like minutes in a day, I could count in 1,440 boxes and not sort at all.”"),
    explain("Explain how you’d work out how many rooms you need.", "“It’s the most meetings going on at once. I sort the starts and the ends separately, because it doesn’t matter whose room comes free. For each start, I count off everything that’s ended by then, and what’s left is how many rooms are in use. The biggest that gets is the answer. O(n log n) for the sorting, and O(n) space.”")),
], [keep("later-end", "When a booking joins, keep the later end. It might be inside.", "The group’s 2 to 9, and next is 3 to 5. What’s the group now?", ok("2 to 9", "It was inside. The end doesn’t move back."), no("2 to 5", "The room’s still taken until 9."), no("3 to 9", "The start never moves.")),
  keep("by-what", "To join them, sort by start. To fit in the most, sort by end.", "You’ve got one room and too many meetings, and want to hold as many as you can. Sort by?", ok("When they end", "Whoever finishes first leaves the most time."), no("When they start", "The first to start could last all day."), no("How long they are", "A short one in the middle can knock out two others.")),
  keep("whose-end", "To count rooms, it doesn’t matter whose end it is.", "Why can you sort the starts and the ends separately?", ok("All that matters is that a room’s come free", "Any room will do."), no("They’re already in pairs", "Sorting them apart breaks the pairs, and that’s fine."), no("It’s quicker than sorting once", "It’s two sorts. It’s simpler to walk along."))]);
