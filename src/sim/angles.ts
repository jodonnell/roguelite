/*
 * Sines and angles that are the same everywhere, to the last digit.
 *
 * `Math.sin` and its like may be rounded differently by each browser, and are: a run that
 * was played in one went another way in the next, by that one digit, after some minutes.
 * What is used here instead is exact by rule: adding, multiplying, dividing and roots.
 */

/** A quarter of a turn in two parts, so that taking many of them away loses nothing. */
const QUARTER = Math.PI / 2
const QUARTER_HEAD = 1.5707963267341256
const QUARTER_TAIL = 6.077100506506192e-11

/** What is left of the series from `first` on, the smallest part of all added first. */
const series = (square: number, first: number, last: number) => {
  let sum = 1
  for (let n = last; n >= first; n -= 2)
    sum = 1 - (square / (n * (n - 1))) * sum
  return sum
}

/** Each for no more than an eighth of a turn either way. */
const smallSin = (turn: number) => turn * series(turn * turn, 3, 19)
const smallCos = (turn: number) => series(turn * turn, 2, 18)

const quarterTurned = (turn: number, quarters: number): number => {
  const count = Math.round(turn / QUARTER)
  const rest = turn - count * QUARTER_HEAD - count * QUARTER_TAIL
  const side = (((count + quarters) % 4) + 4) % 4
  const value = side % 2 === 0 ? smallSin(rest) : smallCos(rest)
  return side < 2 ? value : -value
}

export const sinOf = (turn: number): number => quarterTurned(turn, 0)
export const cosOf = (turn: number): number => quarterTurned(turn, 1)

const ATAN_HALF = 0.4636476090008061

const nearZero = (slope: number): number => {
  const square = slope * slope
  let sum = 0
  for (let n = 27; n >= 1; n -= 2) sum = 1 / n - square * sum
  return slope * sum
}

/** For 0 to 1. What is taken away first leaves no more than a quarter for the series. */
const atanOf = (slope: number): number => {
  if (slope > 0.75) return Math.PI / 4 + nearZero((slope - 1) / (1 + slope))
  if (slope > 0.25) return ATAN_HALF + nearZero((slope - 0.5) / (1 + slope / 2))
  return nearZero(slope)
}
/** The way from here to a spot, as `Math.atan2` has it. */
export const atan2Of = (y: number, x: number): number => {
  const [high, wide] = [Math.abs(y), Math.abs(x)]
  if (high === 0 && wide === 0) return 0
  const steep =
    high > wide ? QUARTER - atanOf(wide / high) : atanOf(high / wide)
  const turn = x < 0 ? Math.PI - steep : steep
  return y < 0 ? -turn : turn
}

export const acosOf = (cosine: number): number =>
  atan2Of(Math.sqrt((1 - cosine) * (1 + cosine)), cosine)
