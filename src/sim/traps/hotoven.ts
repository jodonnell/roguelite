import type { Box } from "@/src/sim/body"
import { CELL, type Grid, isThin } from "@/src/sim/grid"
import { scatterGold } from "@/src/sim/loot"
import {
  around,
  isInside,
  tell,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"

/** For so long it stays shut while somebody is about: enough to run on by one shade. */
const PATIENCE_STEPS = 84
const WINDUP_STEPS = 66
const STRIKE_STEPS = 54
const REST_STEPS = 24
/** Its mouth is so far below its ceiling, and so far from its end, in cells. */
const MOUTH = { down: 6.5, in: 0.2 }
const DOOR = { half: 74, high: 104 }
/** How thick a shelf is, to the light. */
const SHELF = 18
/** Light is asked for in strips this wide. */
const STRIP = CELL / 2
/** What only dips a hem into the light isn't burnt. */
const HEM = 10
const PAY = 130

/** Where the light comes from. */
export const mouthOf = ({ box, way }: Pick<Trap, "box" | "way">) => ({
  x: way > 0 ? box.right - MOUTH.in * CELL : box.left + MOUTH.in * CELL,
  y: box.top + MOUTH.down * CELL,
})

const SIDES = 4
/** All that throws a shade in its light: `order` has the sides of each, in turn. */
export const shadesOf = ({ order }: Pick<Trap, "order">): Box[] =>
  Array.from({ length: order.length / SIDES }, (_, i) => {
    const [left, right, top, bottom] = order.slice(i * SIDES, (i + 1) * SIDES)
    return { left, right, top, bottom }
  })

/** Finds the stones and shelves within a box, as few and as large as they can be. */
const findShades = ({ left, right, top, bottom }: Box, grid: Grid): Box[] => {
  const found: { -readonly [Side in keyof Box]: Box[Side] }[] = []
  const last = right / CELL
  for (let row = top / CELL; row < bottom / CELL; row += 1) {
    for (let column = left / CELL; column < last; column += 1) {
      const cell = grid[row][column]
      if (cell !== "solid" && !isThin(cell)) continue
      const from = column
      while (column + 1 < last && grid[row][column + 1] === cell) column += 1
      const y = row * CELL
      const shade = {
        left: from * CELL,
        right: (column + 1) * CELL,
        top: y,
        bottom: y + (cell === "solid" ? CELL : SHELF),
      }
      const above = found.find(
        (one) =>
          one.bottom === y &&
          one.left === shade.left &&
          one.right === shade.right,
      )
      if (above && cell === "solid") above.bottom = shade.bottom
      else found.push(shade)
    }
  }
  return found
}

type Span = readonly [from: number, to: number]

/** What of the line down at x lies in the shade of this, or null. */
const shadeAt = (
  { left, right, top, bottom }: Box,
  mouth: Readonly<{ x: number; y: number }>,
  x: number,
): Span | null => {
  const isLeft = x < mouth.x
  const near = isLeft ? right : left
  if (isLeft ? x >= near : x <= near) return null
  const far = isLeft ? Math.max(left, x) : Math.min(right, x)
  const through = (cornerX: number, cornerY: number) =>
    mouth.y + ((cornerY - mouth.y) * (x - mouth.x)) / (cornerX - mouth.x)
  return [
    Math.min(through(near, top), through(far, top)),
    Math.max(through(near, bottom), through(far, bottom)),
  ]
}

/** All that its light falls on, in strips. */
export const litBy = (trap: Trap): Box[] => {
  const { box } = trap
  const mouth = mouthOf(trap)
  const shades = shadesOf(trap)
  const lit: Box[] = []
  for (let left = box.left; left < box.right; left += STRIP) {
    const x = left + STRIP / 2
    if (trap.way > 0 ? x > mouth.x : x < mouth.x) continue
    const dark = shades
      .flatMap((shade) => {
        const span = shadeAt(shade, mouth, x)
        return span ? [span] : []
      })
      .sort(([a], [b]) => a - b)
    let top = box.top
    for (const [from, to] of [...dark, [box.bottom, box.bottom] as const]) {
      const bottom = Math.min(from, box.bottom)
      if (bottom - top > HEM * 2) {
        lit.push({
          left,
          right: left + STRIP,
          top: top + HEM,
          bottom: bottom - HEM,
        })
      }
      top = Math.max(top, to)
    }
  }
  return lit
}

/**
 * An oven that opens its door on whoever is in the kitchen, and bakes all that its
 * light falls on. Whatever stands in the light throws a shade, and there it is cool:
 * one goes from shade to shade, up to the door. A blow shuts that for good.
 * `at` is how far the door is open.
 */
export const hotoven: TrapKind = {
  name: "Hot Oven",
  damage: 13,
  foeDamage: 17,
  windup: WINDUP_STEPS,
  again: 22,
  act(trap, run) {
    const { mood, moodSteps } = trap
    switch (mood) {
      case "idle":
        trap.at = Math.max(0, trap.at - 0.12)
        if (trap.isSpent) break
        trap.count = isInside(run, trap.box) ? trap.count + 1 : 0
        if (trap.count < PATIENCE_STEPS) break
        trap.count = 0
        trap.order = findShades(trap.box, run.rooms[run.at].grid).flatMap(
          ({ left, right, top, bottom }) => [left, right, top, bottom],
        )
        turnTo(trap, run, "windup", 0, mouthOf(trap))
        break
      case "windup":
        // First only a crack, and then all at once.
        trap.at = 0.24 * Math.min(1, moodSteps / WINDUP_STEPS)
        if (moodSteps >= WINDUP_STEPS) {
          turnTo(trap, run, "strike", 0, mouthOf(trap))
        }
        break
      case "strike":
        trap.at = Math.min(1, trap.at + 0.16)
        if (moodSteps >= STRIKE_STEPS) turnTo(trap, run, "rest")
        break
      case "rest":
        trap.at = Math.max(0, trap.at - 1 / REST_STEPS)
        if (moodSteps >= REST_STEPS) turnTo(trap, run, "idle")
        break
    }
  },
  harms: litBy,
  handles(trap) {
    const { x, y } = mouthOf(trap)
    return [around(x, y, DOOR.half, DOOR.high)]
  },
  onBlow(trap, run) {
    if (trap.isSpent) return true
    trap.isSpent = true
    turnTo(trap, run, "idle")
    const { x, y } = mouthOf(trap)
    const before = { x: x - trap.way * CELL, y }
    scatterGold(run, PAY, before.x, before.y)
    tell(trap, run, "solved", before)
    return true
  },
}
