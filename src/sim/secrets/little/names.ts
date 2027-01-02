/** Little secrets, each at home in several parts. What each is like is in `index.ts`. */
export const LITTLE_NAMES = [
  "lumpyMat",
  "mothWick",
  "lostSteps",
  "hungPurse",
  "stillBird",
  "smallPrint",
  "pushyBooks",
  "restlessLid",
] as const

export type LittleName = (typeof LITTLE_NAMES)[number]

/** Which of them are at home in which part, from the lowest up. */
export const LITTLE_IN: readonly (readonly LittleName[])[] = [
  ["lumpyMat", "mothWick", "lostSteps", "hungPurse", "restlessLid"],
  ["pushyBooks", "smallPrint", "hungPurse", "lostSteps", "lumpyMat"],
  ["restlessLid", "stillBird", "mothWick", "hungPurse", "lostSteps"],
  ["stillBird", "lumpyMat", "restlessLid", "mothWick", "hungPurse"],
  ["smallPrint", "pushyBooks", "mothWick", "lumpyMat", "stillBird"],
]
