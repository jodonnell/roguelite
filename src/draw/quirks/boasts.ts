const BOASTS = [
  "a thousand!",
  "ten thousand!",
  "7,000,000!",
  "with one hand!",
  "a hundred at once!",
  "99,999!",
  "it was a dragon!",
  "all of them!",
  "blindfolded!",
  "1,000,001!",
  "half a million!",
  "twice as big!",
]

/** What a blow has done, as told by somebody who exaggerates. */
export const boastOf = (number: number): string =>
  BOASTS[(number * 5) % BOASTS.length]
