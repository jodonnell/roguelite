import { CELL } from "@/src/sim/grid"
import { STEPS_PER_SECOND } from "@/src/sim/pace"

/** A time in steps, as 2:05. */
export const clock = (steps: number): string => {
  const seconds = Math.floor(steps / STEPS_PER_SECOND)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}
export const seconds = (steps: number): string =>
  `${Math.round(steps / STEPS_PER_SECOND)} s`
export const secondsIn = (count: number): number => count * STEPS_PER_SECOND

export const times = (count: number, what: string): string =>
  `${count} ${what}${count === 1 ? "" : "s"}`

/** A place in a room, in cells from its left top. */
export const placeOf = ({ x, y }: Readonly<{ x: number; y: number }>) =>
  `column ${Math.floor(x / CELL)}, row ${Math.floor((y - 1) / CELL)}`

/** The same words once, with how often they were there: "3 biters, candleback". */
export const tally = (words: readonly string[]): string => {
  const counts = new Map<string, number>()
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1)
  return [...counts]
    .toSorted(([, a], [, b]) => b - a)
    .map(([word, count]) => (count > 1 ? `${count} ${word}` : word))
    .join(", ")
}
