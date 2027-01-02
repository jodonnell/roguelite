import { smoothFrom } from "@/src/draw/between"
import { createAir } from "./air"
import type { LitGlass } from "./paint"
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
/** The part of a flare's time in which panes begin, one after another. */
const FLARE_SPREAD = 0.4
/** A pane is brightest after this part of its own time. */
const FLARE_PEAK = 0.25
/** From a blow all of that is quicker, and only the end is as slow. */
const BLOW_SPREAD = 0.22
const BLOW_PEAK = 0.08
/** What lasted from the castle before is only a glimmer. */
const LASTING = 0.4

export type Alight = Readonly<{
  /** Four bytes for each pane: how lit, its flash, its light when unlit, chance. */
  panes: Uint8Array<ArrayBuffer>
  /** The light in each block: red, green and blue, and whether it falls on stone. */
  air: Uint8Array<ArrayBuffer>
  /**
   * Panes catch light from a place, as far as `reach`. With less than 1 for
   * `most` they only glimmer. `isAmong` may leave some out, by where they are from there.
   */
  spread: (
    x: number,
    y: number,
    reach: number,
    most?: number,
    isAmong?: (x: number, y: number) => boolean,
  ) => void
  /** Panes flash up, and all are as dark as before after so many steps. */
  flare: (x: number, y: number, reach: number, steps: number) => void
  /**
   * The same from a blow: light runs out from it. With less than 1 for `most` the panes
   * only shine a little, and not at all while there is a brighter flare.
   */
  ripple: (
    x: number,
    y: number,
    reach: number,
    steps: number,
    most: number,
  ) => void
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
export const createAlight = (room: LitGlass, lasting: number): Alight => {
  const { count, paneX, paneY, unlit, chance } = room
  const panes = new Uint8Array(MOST_PANES * 4)
  /** When each pane catches light. */
  const starts = new Float64Array(count).fill(Infinity)
  /** How lit it gets then. */
  const goals = new Float32Array(count)
  /** How lit each pane is, but for flares. */
  const base = new Float32Array(count)
  /** When each pane last flared up, and for how many steps it does. */
  const flares = new Float64Array(count).fill(-Infinity)
  let flareSteps = 1
  let flareMost = 1
  let flarePeak = FLARE_PEAK
  let flaresUntil = 0
  let now = 0
  /** When each pane goes out. */
  const ends = new Float64Array(count).fill(Infinity)
  let aside = 0
  let hasTurned = false
  /** Until when something changes. */
  let changesUntil = 0

  for (let pane = 0; pane < count; pane += 1) {
    base[pane] = chance[pane] < lasting ? LASTING : 0
    panes[pane * 4] = base[pane] * 255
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

  const flare = (
    how: Readonly<
      Record<
        "x" | "y" | "reach" | "steps" | "spread" | "most" | "uneven",
        number
      >
    >,
  ) => {
    const { x, y, reach, steps, spread, most, uneven } = how
    flareMost = most
    flaresUntil = now + steps
    flareSteps = steps * (1 - spread)
    forEachNear(x, y, reach, (pane, far) => {
      const late = (far / reach) * (1 - uneven) + chance[pane] * uneven
      flares[pane] = now + late * steps * spread
    })
    changesUntil = Math.max(changesUntil, now + steps + 1)
  }

  const air = createAir(room)
  /** Several steps may go by between two frames: it is worked out for the last. */
  let isStale = true
  const lightAir = () => {
    isStale = true
  }

  return {
    panes,
    get air() {
      if (isStale) air.light(panes, aside)
      isStale = false
      return air.map
    },
    spread(x, y, reach, most = 1, isAmong) {
      forEachNear(x, y, reach, (pane, far) => {
        if (isAmong && !isAmong(paneX[pane] - x, paneY[pane] - y)) return
        const start = now + (far + chance[pane] * MOST_DELAY) / SPEED
        if (most <= goals[pane] && start >= starts[pane]) return
        starts[pane] = start
        goals[pane] = Math.max(goals[pane], most)
        changesUntil = Math.max(changesUntil, start + FLASH_STEPS + 1)
      })
    },
    settle(x, y, reach) {
      forEachNear(x, y, reach, (pane) => {
        starts[pane] = -Infinity
        goals[pane] = 1
        base[pane] = 1
        panes[pane * 4] = 255
      })
      lightAir()
    },
    flare: (x, y, reach, steps) => {
      flarePeak = FLARE_PEAK
      const spread = FLARE_SPREAD
      flare({ x, y, reach, steps, spread, most: 1, uneven: 0.3 })
    },
    ripple(x, y, reach, steps, most) {
      if (now < flaresUntil && most < flareMost) return
      flarePeak = BLOW_PEAK
      const spread = BLOW_SPREAD
      flare({ x, y, reach, steps, spread, most, uneven: 0.1 })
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
        const gone = smoothFrom(0, QUENCH_STEPS, now - ends[pane])
        if (gone > 0) {
          panes[pane * 4] = Math.min(panes[pane * 4], (1 - gone) * 255)
          panes[pane * 4 + 1] = 0
          const left = 1 - gone * (1 - QUENCHED)
          panes[pane * 4 + 2] = unlit[pane] * left * 255
          continue
        }
        const age = now - starts[pane]
        const flareAge = (now - flares[pane]) / flareSteps
        const isCatching = age > 0 && age <= FLASH_STEPS + 1
        const isFlaring = flareAge > 0 && flareAge < 1 + 2 / flareSteps
        if (!isCatching && !isFlaring) continue
        const goal = goals[pane]
        if (isCatching) {
          base[pane] = Math.max(
            base[pane],
            smoothFrom(0, CATCH_STEPS, age) * goal,
          )
        }
        const flash = isCatching
          ? goal *
            smoothFrom(0, CATCH_STEPS / 2, age) *
            (1 - smoothFrom(CATCH_STEPS / 2, FLASH_STEPS, age))
          : 0
        const flare = isFlaring
          ? flareMost *
            smoothFrom(0, flarePeak, flareAge) *
            (1 - smoothFrom(flarePeak, 1, flareAge))
          : 0
        panes[pane * 4] = Math.max(base[pane], flare) * 255
        panes[pane * 4 + 1] = Math.max(flash, flare) * 255
      }
      lightAir()
      return true
    },
  }
}
