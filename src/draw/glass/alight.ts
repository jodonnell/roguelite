import { createAir } from "./air"
import type { Painted } from "./paint"
import { MOST_PANES } from "./sheet"

/*
 * Which panes are alight, and the colored light that they throw into the room.
 * Both are small enough to work out here, and only while something changes: so
 * the filter needn't do it for every pixel.
 */

/** Light runs from pane to pane this many pixels in a step. */
const SPEED = 11
/** A pane catches up to this much later than its place says. */
const MOST_DELAY = 190
const CATCH_STEPS = 11
const FLASH_STEPS = 40
/** How fast a pane goes out, and what is left of it. */
const QUENCH_STEPS = 7
const QUENCHED = 0.05
/** How much panes that go out differ, as a part of the time it takes. */
const UNEVEN = 0.3
/** What lasted from the castle before is only a glimmer. */
const LASTING = 0.4

const smooth = (from: number, to: number, value: number) => {
  const part = Math.max(0, Math.min(1, (value - from) / (to - from)))
  return part * part * (3 - 2 * part)
}

export type Alight = Readonly<{
  /** Four bytes for each pane: how lit, its flash, its light when unlit, chance. */
  panes: Uint8Array<ArrayBuffer>
  /** The light in each block: red, green and blue, and whether it falls on stone. */
  air: Uint8Array<ArrayBuffer>
  /** Panes catch light from a place, as far as `reach`. */
  spread: (x: number, y: number, reach: number) => void
  /** The same, but it was long ago. */
  settle: (x: number, y: number, reach: number) => void
  /** All goes out in so many steps, the panes nearest to this place last. */
  quench: (x: number, y: number, steps: number) => void
  /** Turns the beams: the sun is so far aside of its place. */
  turn: (aside: number) => void
  /** Goes on by a step. Tells whether anything has changed. */
  step: () => boolean
}>

/** `lasting` is the part of all panes that glimmer from the start. */
export const createAlight = (room: Painted, lasting: number): Alight => {
  const { count, paneX, paneY, unlit, chance } = room
  const panes = new Uint8Array(MOST_PANES * 4)
  /** When each pane catches light. */
  const starts = new Float64Array(count).fill(Infinity)
  let now = 0
  /** When each pane goes out. */
  const ends = new Float64Array(count).fill(Infinity)
  let aside = 0
  let hasTurned = false
  /** Until when something changes. */
  let changesUntil = 0

  for (let pane = 0; pane < count; pane += 1) {
    panes[pane * 4] = chance[pane] < lasting ? LASTING * 255 : 0
    panes[pane * 4 + 2] = unlit[pane] * 255
    panes[pane * 4 + 3] = chance[pane] * 255
  }

  const forEachNear = (
    x: number,
    y: number,
    reach: number,
    found: (pane: number, far: number) => void,
  ) => {
    for (let pane = 0; pane < count; pane += 1) {
      const far = Math.hypot(paneX[pane] - x, paneY[pane] - y)
      if (far <= reach) found(pane, far)
    }
  }

  const air = createAir(room)
  const lightAir = () => air.light(panes, aside)
  lightAir()

  return {
    panes,
    air: air.map,
    spread(x, y, reach) {
      forEachNear(x, y, reach, (pane, far) => {
        const start = now + (far + chance[pane] * MOST_DELAY) / SPEED
        if (start >= starts[pane]) return
        starts[pane] = start
        changesUntil = Math.max(changesUntil, start + FLASH_STEPS + 1)
      })
    },
    settle(x, y, reach) {
      forEachNear(x, y, reach, (pane) => {
        starts[pane] = -Infinity
        panes[pane * 4] = 255
      })
      lightAir()
    },
    quench(x, y, steps) {
      let most = 1
      forEachNear(x, y, Infinity, (_, far) => {
        most = Math.max(most, far)
      })
      forEachNear(x, y, Infinity, (pane, far) => {
        const early = (1 - far / most) * (1 - UNEVEN) + chance[pane] * UNEVEN
        ends[pane] = now + early * (steps - QUENCH_STEPS)
      })
      changesUntil = Math.max(changesUntil, now + steps + 1)
    },
    turn(to) {
      hasTurned = to !== aside
      aside = to
    },
    step() {
      now += 1
      if (now > changesUntil) {
        if (hasTurned) lightAir()
        return hasTurned
      }
      for (let pane = 0; pane < count; pane += 1) {
        const gone = smooth(0, QUENCH_STEPS, now - ends[pane])
        if (gone > 0) {
          panes[pane * 4] = Math.min(panes[pane * 4], (1 - gone) * 255)
          panes[pane * 4 + 1] = 0
          const left = 1 - gone * (1 - QUENCHED)
          panes[pane * 4 + 2] = unlit[pane] * left * 255
          continue
        }
        const age = now - starts[pane]
        if (age <= 0 || age > FLASH_STEPS + 1) continue
        const lit = smooth(0, CATCH_STEPS, age)
        panes[pane * 4] = Math.max(panes[pane * 4], lit * 255)
        const flash =
          smooth(0, CATCH_STEPS / 2, age) *
          (1 - smooth(CATCH_STEPS / 2, FLASH_STEPS, age))
        panes[pane * 4 + 1] = flash * 255
      }
      lightAir()
      return true
    },
  }
}
