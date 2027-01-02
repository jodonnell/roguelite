import { describe, expect, it } from "vitest"
import { type Body, boxOf, createBody, moveBody } from "@/src/sim/body"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { draw, type Keeper, seedRandom } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"

/*
 * Lets bodies walk, jump and fall all over each room, whether or not it has
 * slopes or slanting ceilings. A body may go up and down as far as it goes aside, and by its own
 * speed. All else would be seen as a jolt. Only a head slips past a corner on its way up.
 */

const SIZES = [
  [56, 126],
  [96, 46],
  [150, 110],
  [230, 190],
] as const
const TRIES = 20
const STEPS = 150
const SPEEDS = [1.5, 8.5, 23]
const JUMP = -24
const GRAVITY = 1.35
const FASTEST = 27
const TINY = 0.01

const all = Object.entries(rooms).map(
  ([name, room]) => [name, readPicture(room).grid] as const,
)

const isFree = (body: Body, grid: Grid) => {
  const { left, right, top, bottom } = boxOf(body)
  for (let y = top - 1; y <= bottom + 5; y += 6) {
    for (let x = left - 1; x <= right + 5; x += 6) {
      if (isStoneAt(grid, x, y)) return false
    }
  }
  return true
}

/** Its lower corners may reach into a slope, but nothing else into any stone. */
const isHeadFree = (body: Body, grid: Grid) => {
  const { left, right, top, bottom } = boxOf(body)
  const isLow = body.height < body.width / 2 + 4
  const heads = isLow ? [body.x] : [left + 2, body.x, right - 2]
  return (
    heads.every((x) => !isStoneAt(grid, x, top + 2)) &&
    !isStoneAt(grid, body.x, bottom - 2)
  )
}

const placeIn = (
  keeper: Keeper,
  grid: Grid,
  [width, height]: readonly number[],
) => {
  for (let tries = 0; tries < 20_000; tries += 1) {
    const x = draw(keeper, grid[0].length * CELL)
    const y = draw(keeper, grid.length * CELL)
    const body = createBody(x, y, width, height)
    if (isFree(body, grid)) return body
  }
  throw new Error("There is no room for it")
}

describe("every room", () => {
  it.each(all)(
    "%s never jolts who moves in it, nor lets anybody into its stone",
    (_, grid) => {
      const keeper = { random: seedRandom(1) }
      for (const size of SIZES) {
        for (let i = 0; i < TRIES; i += 1) {
          const body = placeIn(keeper, grid, size)
          const speed = SPEEDS[i % SPEEDS.length]
          let way = 1
          for (let step = 0; step < STEPS; step += 1) {
            if (draw(keeper, 40) === 0) way = draw(keeper, 3) - 1
            const { x, y } = body
            body.vx = way * speed
            body.vy = Math.min(FASTEST, body.vy + GRAVITY)
            if (body.isGrounded && draw(keeper, 30) === 0) body.vy = JUMP
            const { vy } = body
            moveBody(body, grid)
            const aside = Math.abs(body.x - x) + TINY
            const [down, up] = [Math.max(0, vy), Math.min(0, vy)]
            const risen = body.y - y
            // Only what is wrong is told: to ask `expect` each time took most of this.
            const isFine =
              (vy < 0 || aside <= speed + 2 * TINY) &&
              isHeadFree(body, grid) &&
              risen <= aside + down &&
              risen >= up - aside
            if (isFine) continue
            const where = `${size[0]} wide, at ${x / CELL}, ${y / CELL}`
            const { x: toX, y: toY } = body
            expect({ vy, speed, toX: toX / CELL, toY: toY / CELL }, where).toBe(
              "smooth, and with its head out of stone",
            )
          }
        }
      }
    },
  )
})
