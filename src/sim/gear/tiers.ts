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
export const MIGHT: readonly number[] = [2.4, 3.3, 4.3, 5.3, 6.5]
