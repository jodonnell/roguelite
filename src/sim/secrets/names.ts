/** Every kind of secret. What each is like is in the file of its name. */
export const SECRET_NAMES = [
  "thinWall",
  "sealedDoor",
  "roomBehind",
  "inTurn",
  "tellingWindow",
  "strayKey",
  "foesBell",
  "shyShutters",
  "sleepyDrum",
  "pinwheels",
  "politeKnight",
  "mothShelf",
] as const

/**
 * Small ones, that are answered where they are and pay at once. They keep no pane, but a
 * line of the recipe: see `recipe.ts`. What each is like is in `oddments/`.
 */
export const ODDMENT_NAMES = [
  "shadowJar",
  "fullCup",
  "crookedAunt",
  "porthole",
  "shyPot",
  "heightMarks",
  "hatTree",
  "tableForTwo",
  "frontRow",
  "guestClock",
] as const

export type OddmentName = (typeof ODDMENT_NAMES)[number]

export type SecretName = (typeof SECRET_NAMES)[number]
