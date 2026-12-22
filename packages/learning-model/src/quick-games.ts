export const quickGames = [
  { id: "shelf", title: "Shelf appeal", concept: "Brand identity", description: "Give a drink its own identity." },
  { id: "parcels", title: "Parcel hunt", concept: "Binary search", description: "Find an order with fewer guesses." },
  { id: "islands", title: "Island links", concept: "Minimum spanning trees", description: "Connect every island for the lowest cost." },
  { id: "fort", title: "Factor fort", concept: "Factors and multiples", description: "Build towers and cast spells to defend a 3D island." },
] as const;

export type QuickGameId = typeof quickGames[number]["id"];
