/** The games made from the bench's own bits. Kept apart from the games, so knowing their names doesn't load them. */
export const benchGames = ["coats", "storm", "birthdays", "coins", "stones", "run"] as const;
export type BenchGameId = (typeof benchGames)[number];
export const isBenchGame = (id?: string): id is BenchGameId => benchGames.includes(id as BenchGameId);
