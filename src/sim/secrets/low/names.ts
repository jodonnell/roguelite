/** Secrets of the two lowest parts. What each is like is in the file of its name. */
export const LOW_NAMES = [
  "leak",
  "supper",
  "soot",
  "strayPage",
  "catBooks",
  "bookAhead",
] as const

export type LowName = (typeof LOW_NAMES)[number]

/** Which of them are at home in which part, from the lowest up. */
export const LOW_IN: readonly (readonly LowName[] | undefined)[] = [
  ["leak", "supper", "soot"],
  ["strayPage", "catBooks", "bookAhead"],
]
