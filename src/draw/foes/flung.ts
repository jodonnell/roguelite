/*
 * How a blow goes through a lord. It is thrown at once, swings back, and is quiet again, and
 * what hangs on it does the same a little later. Each lord takes it in a way of its own.
 */

/**
 * How far the last blow throws it now, or so many steps ago: 1 the way that it faces, -1
 * back, and 0 when it is over.
 */
export type Flung = (late?: number) => number

const RISES = 2
const CALMS = 9
/** It has to be seen beside a flash and a star. */
const STRENGTH = 1.7
const SWINGS = 0.34
const OVER = 45

/** Who is about to strike, or does, takes it more calmly: its warning comes first. */
const BUSY = 0.7

export const createFlung = () => {
  let since = OVER
  let by = 0
  let busy = 1
  const at = (steps: number) => {
    if (steps <= 0 || steps >= OVER) return 0
    if (steps < RISES) return steps / RISES
    const past = steps - RISES
    return Math.cos(past * SWINGS) * Math.exp(-past / CALMS)
  }
  const now: Flung = (late = 0) => by * STRENGTH * busy * at(since - late)
  return {
    hit(away: number) {
      since = 0
      by = away
    },
    step(isBusy: boolean) {
      since += 1
      busy = isBusy ? BUSY : 1
    },
    now,
  }
}
