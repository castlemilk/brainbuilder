/** Every game by a picture of itself. */
const files = import.meta.glob<string>("./art/*.webp", { eager: true, query: "?url", import: "default" });
export const gameArt = (id: string): string | undefined => files[`./art/${id}.webp`];
