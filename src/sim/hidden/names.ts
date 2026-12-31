/** The one that is behind the wall of every castle: see `knockingWall.ts`. */
export const NEXT_DOOR = "otherSide"

/** Every room that nobody knows of. What each is like is in `src/sim/rooms/`. */
export const HIDDEN_NAMES = [
  "starRoof",
  "carpBank",
  "backOfPictures",
  "quiltHills",
  "leaveOne",
  "thirteenth",
  "smallHouse",
  "otherSide",
] as const

/** Those, and the one that no castle has by chance: see `nobody.ts`. */
export type HiddenName = (typeof HIDDEN_NAMES)[number] | "underTheBed"
