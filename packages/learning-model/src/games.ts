import type { MachineId } from "./workshop";

/**
 * Games are extras. A topic can have one, and most don't: nothing asks for one, and nothing shows when there isn't one.
 * To give a topic a game, add the topic to that game's list.
 */
export type GameTopic = `kit:${string}/${string}` | `lesson:${string}` | `short:${string}` | `machine:${MachineId}`;
export type TopicGame = {
  id: string; title: string;
  /** What you do in it, in one line. */
  play: string;
  subject: string; minutes: number; href: string;
  topics: readonly GameTopic[];
};
const software = "Software engineering";
export const topicGames: readonly TopicGame[] = [
  { id: "coats", title: "Find coat 104", play: "The coats hang in ticket order, and each look can rule out half.", subject: software, minutes: 1, href: "/play?game=coats", topics: ["kit:finding-things-fast/put-it-in-order", "lesson:binary-search-code", "lesson:binary-search-invariants", "short:binary-search-window", "machine:half-and-half"] },
  { id: "storm", title: "Keep the house dry", play: "Get seven clouds of rain into one field.", subject: "Science", minutes: 1, href: "/play?game=storm", topics: ["kit:where-the-rain-goes/when-the-ground-says-no", "short:water-cycle"] },
  { id: "birthdays", title: "Fill the room", play: "Let people in until two of them share a birthday.", subject: "Everyday probability", minutes: 1, href: "/play?game=birthdays", topics: ["kit:finding-things-fast/know-where-it-is", "lesson:hash-table-load", "short:probability-sample-variation"] },
  { id: "coins", title: "Fewest coins", play: "Balance the scale with as few coins as you can.", subject: software, minutes: 1, href: "/play?game=coins", topics: ["lesson:coin-change", "lesson:greedy-choice", "machine:peg-board"] },
  { id: "stones", title: "The quickest way home", play: "Step Pip across the stones in the fewest minutes.", subject: software, minutes: 2, href: "/play?game=stones", topics: ["lesson:dijkstra", "lesson:shortest-paths", "lesson:technique-dijkstra-settling", "machine:way-home"] },
  { id: "run", title: "Today’s run", play: "Put the pieces in order so every ball lands on its own colour. Three new ones a day.", subject: software, minutes: 4, href: "/play?game=run", topics: ["lesson:stack-queue-contracts", "lesson:technique-stack-nesting", "lesson:technique-two-stack-queue", "short:stack-undo", "machine:undo-tube", "machine:next-please"] },
  { id: "parcels", title: "Parcel hunt", play: "Find an order in a warehouse with fewer guesses.", subject: software, minutes: 3, href: "/play?game=parcels", topics: ["lesson:technique-lower-bound", "lesson:jump-search"] },
  { id: "islands", title: "Island links", play: "Connect every island for the lowest cost.", subject: software, minutes: 4, href: "/play?game=islands", topics: ["lesson:union-find-components", "lesson:technique-union-find", "lesson:graph-representations"] },
];
export const gameById = (id: string) => topicGames.find((game) => game.id === id);
/** Usually empty, and that's fine. */
export const gamesFor = (topic: GameTopic) => topicGames.filter((game) => game.topics.includes(topic));
