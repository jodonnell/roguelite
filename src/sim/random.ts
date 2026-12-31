/*
 * Seeded random numbers (mulberry32). The generator is one whole number kept in
 * the game state: each draw returns its value and the number to keep next.
 * Whole-number arithmetic gives the same sequence in every browser.
 */

const RANGE = 2 ** 32

/** The generator's first state. The seed is a whole number: fractions are dropped. */
export const seedRandom = (seed: number): number => seed >>> 0

/** Draws a whole number from 0 to just below `max`. */
export const randomBelow = (
  random: number,
  max: number,
): { value: number; random: number } => {
  if (!Number.isInteger(max) || max < 1 || max > RANGE) {
    throw new RangeError(`Can't draw a whole number below ${max}`)
  }
  const next = (random + 0x6d2b79f5) >>> 0
  let bits = Math.imul(next ^ (next >>> 15), next | 1)
  bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61)
  const drawn = (bits ^ (bits >>> 14)) >>> 0
  return { value: Math.floor((drawn / RANGE) * max), random: next }
}

/** Whatever keeps the generator's state, such as a run. */
export type Keeper = { random: number }

/** Draws like `randomBelow`, and keeps the state for the next draw. */
export const draw = (keeper: Keeper, max: number): number => {
  const { value, random } = randomBelow(keeper.random, max)
  keeper.random = random
  return value
}

export const pick = <Item>(keeper: Keeper, items: readonly Item[]): Item =>
  items[draw(keeper, items.length)]

/** All of them in another order. */
export const shuffled = <Item>(
  keeper: Keeper,
  items: readonly Item[],
): Item[] => {
  const left = [...items]
  const found: Item[] = []
  while (left.length > 0)
    found.push(...left.splice(draw(keeper, left.length), 1))
  return found
}
