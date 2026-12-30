/*
 * The unevenness of glass. It is the same every time, so that a room is always
 * painted the same.
 */

/** The same every time for the same whole numbers, from 0 to 1. */
export const scatter = (a: number, b = 0): number => {
  let bits =
    Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^
    Math.imul((b + 0x7f4a7c15) | 0, 0xc2b2ae35)
  bits = Math.imul(bits ^ (bits >>> 13), 0x5bd1e995)
  bits ^= bits >>> 15
  return (bits >>> 0) / 2 ** 32
}

const SIZE = 512

/** Clouds from 0 to 1 that repeat after `SIZE`. */
const clouds = (seed: number, base: number, octaves: number): Float32Array => {
  const field = new Float32Array(SIZE * SIZE)
  let strength = 1
  let total = 0
  for (let octave = 0; octave < octaves; octave += 1) {
    const count = base << octave
    if (count > SIZE) break
    const knots = Float32Array.from({ length: count * count }, (_, i) =>
      scatter(i, seed + octave * 31),
    )
    const step = count / SIZE
    for (let y = 0; y < SIZE; y += 1) {
      const row = Math.floor(y * step)
      const below = (row + 1) % count
      const down = y * step - row
      const v = down * down * (3 - 2 * down)
      for (let x = 0; x < SIZE; x += 1) {
        const column = Math.floor(x * step)
        const next = (column + 1) % count
        const right = x * step - column
        const u = right * right * (3 - 2 * right)
        const top =
          knots[row * count + column] * (1 - u) + knots[row * count + next] * u
        const bottom =
          knots[below * count + column] * (1 - u) +
          knots[below * count + next] * u
        field[y * SIZE + x] += strength * (top * (1 - v) + bottom * v)
      }
    }
    total += strength
    strength *= 0.55
  }
  return field.map((value) => value / total)
}

/** Reads clouds at any place that isn't far below 0. */
export const cloudAt = (field: Float32Array, x: number, y: number): number =>
  field[((y | 0) & (SIZE - 1)) * SIZE + ((x | 0) & (SIZE - 1))]

type Noise = Readonly<{
  low: Float32Array
  middle: Float32Array
  fine: Float32Array
}>
let made: Noise | null = null

export const noise = (): Noise => {
  made ??= {
    low: clouds(1, 4, 6),
    middle: clouds(2, 16, 5),
    fine: clouds(3, 128, 3),
  }
  return made
}
