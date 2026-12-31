import type { Legacy } from "./legacy"
import type { Run } from "./state"

/** With so many candles, each part of the end of the story is told. */
const ENDING_CANDLES = [0, 5, 10] as const
export type EndingPart = 1 | 2 | 3

/** The part that this win tells, if the family doesn't know it yet. */
export const endingOf = (
  { endings }: Pick<Legacy, "endings">,
  { ending, candles }: Pick<Run, "ending" | "candles">,
): EndingPart | null => {
  if (ending !== "won") return null
  // One after the other, even for who goes straight to the last.
  const next = endings + 1
  const candlesFor = ENDING_CANDLES[endings]
  if (candlesFor === undefined || candles.lit.length < candlesFor) return null
  return next as EndingPart
}
