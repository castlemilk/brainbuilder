import birthdays from "./art/birthdays.webp";
import coats from "./art/coats.webp";
import coins from "./art/coins.webp";
import run from "./art/run.webp";
import stones from "./art/stones.webp";
import storm from "./art/storm.webp";

/** Each of the bench games by a shot of itself. The older ones have a picture already. */
const shots: Record<string, string> = { birthdays, coats, coins, run, stones, storm };
export const gameArt = (id: string) => shots[id] ?? `/images/art/game-${id}.webp`;
