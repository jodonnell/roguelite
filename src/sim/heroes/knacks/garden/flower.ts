import { type Body, type Box, boxOf } from "@/src/sim/body"
import { CELL, cellAt, type Grid, isStoneAt } from "@/src/sim/grid"

/*
 * Where a foxglove is, and where the witch comes out at it. Her dash and the bots
 * need this without a run, so nothing here knows of one.
 */

export type Place = Readonly<{ x: number; y: number }>

export type Flower = {
  /** Its number. Those planted later have higher ones. */
  id: number
  /** Where its root is, and which way it grows: 0, -1 is up from a floor. */
  x: number
  y: number
  upX: number
  upY: number
  /** For how many steps it has stood there. */
  steps: number
  isOpen: boolean
  /** Whom it has slapped, by number. It shuts once that attack is over. */
  slapped?: number
  /** The foe that it holds, by number, and where, and for how many more steps. */
  foe: number | null
  holdSteps: number
  holdX: number
  holdY: number
  /**
   * The foe that it grows on, by number, if it doesn't grow on stone. Whatever gets
   * at that one gets at the flower: so far it reaches to each side, and down.
   */
  on?: Readonly<{ foe: number; aside: number; down: number }>
}

/** How high over its root a flower is where the fireflies fly to it. */
const MOUTH = 62
/** As far as an open flower gets, from its root up and to each side. */
const CATCH_UP = 96
const CATCH_ASIDE = 42

export const mouthOf = ({ x, y, upX, upY }: Flower): Place => ({
  x: x + upX * MOUTH,
  y: y + upY * MOUTH,
})

export const boxOfFlower = ({ x, y, upX, upY, on }: Flower): Box => {
  const [endX, endY] = [x + upX * CATCH_UP, y + upY * CATCH_UP]
  const [wide, high] = [Math.abs(upY), Math.abs(upX)].map(
    (part) => part * CATCH_ASIDE,
  )
  if (on) {
    const { aside, down } = on
    return { left: x - aside, right: x + aside, top: endY, bottom: y + down }
  }
  return {
    left: Math.min(x, endX) - wide,
    right: Math.max(x, endX) + wide,
    top: Math.min(y, endY) - high,
    bottom: Math.max(y, endY) + high,
  }
}

export const heartOf = ({ x, y, height }: Body): Place => ({
  x,
  y: y - height / 2,
})

export const isOutside = (grid: Grid, { x, y }: Place) =>
  x < 0 || y < 0 || x > grid[0].length * CELL || y > grid.length * CELL

/** What stands on a slope isn't in it. */
const TINY = 0.01

/** Whether she would stand clear of all that is solid, and not in spikes. */
export const isClear = (hero: Body, grid: Grid, { x, y }: Place) => {
  const { left, right, top, bottom } = boxOf({ ...hero, x, y })
  for (let row = Math.floor(top / CELL); row * CELL < bottom; row += 1) {
    for (let at = Math.floor(left / CELL); at * CELL < right; at += 1) {
      const cell = cellAt(grid, at, row)
      if (cell === "solid" || cell === "spikes") return false
    }
  }
  // On a slope she stands on the middle of her feet. If they were in it, she would sink.
  const isInSlant =
    isStoneAt(grid, x, bottom - TINY) ||
    isStoneAt(grid, left, top) ||
    isStoneAt(grid, right, top)
  return (
    !isInSlant &&
    !isOutside(grid, { x: left, y: top }) &&
    !isOutside(grid, { x: right, y: bottom })
  )
}

/** So far from the flower she may be put, where there is no room beside it. */
const NUDGES = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((n) => (n * CELL) / 2)

/** Where she comes out at a flower, or null if there is no room for her. */
export const placeAt = (
  hero: Body,
  grid: Grid,
  { x, y, upX, upY }: Flower,
  /** Whether she may be there for other reasons. */
  isAllowed: (place: Place) => boolean = () => true,
): Place | null => {
  const { width, height } = hero
  const outX = x + upX * (width / 2 + 1)
  const outY = upY < 0 ? y : upY > 0 ? y + height + 1 : y + height / 2
  // Along what it grows on first, and then away from it.
  for (const away of [0, 1, 2]) {
    for (const along of NUDGES) {
      const place = {
        x: outX + (upX ? upX * away * CELL : along),
        y: outY + (upX ? along : upY * away * CELL),
      }
      if (isClear(hero, grid, place) && isAllowed(place)) return place
    }
  }
  return null
}
