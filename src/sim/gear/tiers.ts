/** What a piece is framed in, the plainest first. Its number is its tier. */
export const TIERS = [
  "lead",
  "brass",
  "silver",
  "amethyst",
  "starlight",
] as const

/** How much more a piece does than one of lead. */
export const MIGHT: readonly number[] = [1, 1.6, 2.3, 3.1, 4]
