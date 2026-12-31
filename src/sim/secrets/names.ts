/** Every kind of secret. What each is like is in the file of its name. */
export const SECRET_NAMES = [
  "inTurn",
  "tellingWindow",
  "strayKey",
  "shyShutters",
  "sleepyDrum",
  "pinwheels",
  "politeKnight",
  "mothShelf",
] as const

export type SecretName = (typeof SECRET_NAMES)[number]
