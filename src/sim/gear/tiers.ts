/** What a piece is framed in, the plainest first. Its number is its tier. */
export const TIERS = [
  "lead",
  "brass",
  "silver",
  "amethyst",
  "starlight",
] as const

/**
 * How much a piece does, by its tier. One of lead is felt in the first fight, and does
 * clearly more than a feather of the hen for as much gold.
 */
export const MIGHT: readonly number[] = [2.4, 3.8, 5.3, 6.5, 7.3]

/** One more of what comes in whole numbers, and two from amethyst on. */
export const onceOrTwice = (might: number) => (might < MIGHT[3] ? 1 : 2)
