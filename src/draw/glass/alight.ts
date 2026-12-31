import { AIR_COLUMNS, AIR_ROWS, BLOCK, CLEAR_AIR, type Painted } from "./paint"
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
/** What lasted from the castle before is only a glimmer. */
const LASTING = 0.4
const SHINE = 0.045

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
  /**
   * Goes on by a step. Tells whether anything has changed. What isn't seen is
   * worked out only when it is seen again.
   */
  step: (isSeen: boolean) => boolean
}>

/** `lasting` is the part of all panes that glimmer from the start. */
export const createAlight = (room: Painted, lasting: number): Alight => {
  const { count, paneX, paneY, unlit, chance, shine, shinePane, clear } = room
  const panes = new Uint8Array(MOST_PANES * 4)
  const air = new Uint8Array(AIR_COLUMNS * AIR_ROWS * 4)
  for (let block = 0; block < clear.length; block += 1) {
    air[block * 4 + 3] = clear[block] < CLEAR_AIR ? 255 : 0
  }
  const light = new Float32Array(AIR_COLUMNS * AIR_ROWS * 3)
  /** When each pane catches light. */
  const starts = new Float64Array(count).fill(Infinity)
  let now = 0
  /** Until when something changes. */
  let changesUntil = 0
  /** Something has changed while nobody saw it. */
  let isBehind = false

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

  /** Each row gets the light of the one above, a little nearer to the sun. */
  const lightAir = () => {
    const { sun } = room
    for (let row = 0; row < AIR_ROWS; row += 1) {
      const down = (row + 0.5) * BLOCK - sun.y
      for (let column = 0; column < AIR_COLUMNS; column += 1) {
        const block = row * AIR_COLUMNS + column
        const slope = ((column + 0.5) * BLOCK - sun.x) / down
        const from = column - slope
        const left = Math.floor(from)
        const part = from - left
        const hasAbove = row > 0 && left >= 0 && left + 1 < AIR_COLUMNS
        const above = (block - column - AIR_COLUMNS + left) * 3
        const lit = (panes[shinePane[block] * 4] / 255) * SHINE
        for (let color = 0; color < 3; color += 1) {
          const i = block * 3 + color
          const coming = hasAbove
            ? light[above + color] * (1 - part) +
              light[above + 3 + color] * part
            : 0
          light[i] = coming * clear[block] + shine[i] * lit
          air[block * 4 + color] = Math.min(255, light[i] * 255)
        }
      }
    }
  }
  lightAir()

  return {
    panes,
    air,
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
    step(isSeen) {
      now += 1
      if (!isSeen) isBehind ||= now <= changesUntil
      if (!isSeen || (now > changesUntil && !isBehind)) return false
      for (let pane = 0; pane < count; pane += 1) {
        const age = now - starts[pane]
        if (age <= 0 || (age > FLASH_STEPS + 1 && !isBehind)) continue
        const lit = smooth(0, CATCH_STEPS, age)
        panes[pane * 4] = Math.max(panes[pane * 4], lit * 255)
        const flash =
          smooth(0, CATCH_STEPS / 2, age) *
          (1 - smooth(CATCH_STEPS / 2, FLASH_STEPS, age))
        panes[pane * 4 + 1] = flash * 255
      }
      isBehind = false
      lightAir()
      return true
    },
  }
}
