/** Every room that nobody knows of. What each is like is in `src/sim/rooms/`. */
export const HIDDEN_NAMES = [
  "starRoof",
  "carpBank",
  "backOfPictures",
  "quiltHills",
  "leaveOne",
  "thirteenth",
] as const

export type HiddenName = (typeof HIDDEN_NAMES)[number]
