import { describe, expect, it } from "vitest"
import { type Body, boxOf, createBody, moveBody } from "@/src/sim/body"
import { ceilingAbove, CELL, isStoneAt } from "@/src/sim/grid"
import { readPicture } from "@/src/sim/rooms/template"

/** A vault: steep at its sides, and gentle at its top. */
const VAULT = String.raw`
################
#####//..\\#####
####/......\####
###/........\###
###..........###
###..........###
###..........###
###..........###
################
`
const { grid } = readPicture(VAULT)
const FLOOR = 8 * CELL
const WALL = 3 * CELL
/** How low the vault comes down at a place. */
const vaultAt = (x: number) => {
  const aside = Math.min(x, 16 * CELL - x) - WALL
  const steep = Math.min(aside, 2 * CELL)
  const gentle = Math.max(0, Math.min(aside - steep, 2 * CELL))
  return 4 * CELL - steep - gentle / 2
}
const isUnder = (body: Body) => {
  const { left, right, top } = boxOf(body)
  return Math.max(vaultAt(left), vaultAt(right)) <= top + 0.01
}

/** Whether one of its upper corners is in stone, by more than a hair. */
const isIn = (body: Body, room: typeof grid) => {
  const { left, right, top } = boxOf(body)
  return [left + 0.01, right - 0.01].some((x) => isStoneAt(room, x, top + 0.01))
}

describe("a slanting ceiling", () => {
  it("is stone above its line, and air below it", () => {
    for (let x = WALL + 5; x < 13 * CELL; x += 13) {
      expect(isStoneAt(grid, x, vaultAt(x) - 2), `${x}`).toBe(true)
      expect(isStoneAt(grid, x, vaultAt(x) + 2), `${x}`).toBe(false)
      expect(ceilingAbove(grid, x, FLOOR - 1)).toBeCloseTo(vaultAt(x))
    }
  })

  it.each([0, 9, -9, 23])(
    "stops a head on its way up, just where it is, at a speed of %d aside",
    (vx) => {
      for (const at of [4, 5.2, 7, 8, 10, 12]) {
        const body = createBody(at * CELL, FLOOR, 56, 126)
        body.isGrounded = true
        body.vy = -24
        let highest = Infinity
        for (let step = 0; step < 80; step += 1) {
          body.vx = vx
          body.vy = Math.min(23, body.vy + 1)
          moveBody(body, grid)
          expect(isUnder(body), `from ${at}, at ${body.x}`).toBe(true)
          highest = Math.min(highest, body.y)
        }
        expect(body.y).toBe(FLOOR)
        expect(highest).toBeLessThan(FLOOR - CELL)
        if (vx === 0) expect(body.x).toBe(at * CELL)
      }
    },
  )

  it("lets nobody into it who hangs at a ledge that is right under it", () => {
    const tight = readPicture(String.raw`
################
######//........
####//..........
##//............
#---------------
#..............#
################
`).grid
    for (let from = 5; from < 9; from += 0.05) {
      // It has just let go of the ledge, and rises a little before it plunges.
      const body = createBody(from * CELL, 4 * CELL + 1, 56, 126)
      if (isIn(body, tight)) continue
      for (let step = 0; step < 12; step += 1) {
        Object.assign(body, { vx: -3, vy: -1 })
        moveBody(body, tight)
        expect(isIn(body, tight), `from ${from}, at ${body.x}`).toBe(false)
      }
    }
  })

  it("stops a head also where the feet have just passed a ledge", () => {
    const porch = readPicture(String.raw`
################
######//........
####//..........
################
`).grid.slice(0, 3)
    const ledge = porch[0].map(() => "platform" as const)
    const air = porch[0].map(() => "empty" as const)
    const room = [...porch, air, ledge, air, air]
    for (let from = 4.6; from < 8; from += 0.05) {
      for (let low = 1; low < 30; low += 3) {
        const body = createBody(from * CELL, 4 * CELL + low, 56, 126)
        if (isIn(body, room)) continue
        body.vy = -20
        moveBody(body, room)
        expect(isIn(body, room), `from ${from}, ${low} under`).toBe(false)
      }
    }
  })

  it("lets one walk under it as far as the head goes", () => {
    const low = readPicture(String.raw`
################
#############..#
##########//...#
########//.....#
######//.......#
####//.........#
#..............#
################
`).grid
    const body = createBody(14 * CELL, 7 * CELL, 56, 110)
    body.isGrounded = true
    for (let step = 0; step < 200; step += 1) {
      body.vx = -7
      body.vy += 1.2
      moveBody(body, low)
      expect(body.y).toBe(7 * CELL)
    }
    // Here there is just as much room as it is high, or a step more.
    const { left, top } = boxOf(body)
    const ceiling = ceilingAbove(low, left, 7 * CELL - 1)
    expect(ceiling).toBeLessThanOrEqual(top)
    expect(ceiling).toBeGreaterThan(top - 7)
  })

  it("is hit by what flies", () => {
    const body = createBody(8 * CELL, 5 * CELL, 72, 52)
    for (let step = 0; step < 200; step += 1) {
      Object.assign(body, { vx: 5, vy: -4 })
      moveBody(body, grid, true)
      expect(isUnder(body)).toBe(true)
    }
  })

  it("is a wall from its open end, and pulls nobody down who falls past", () => {
    const { grid: corbel } = readPicture(String.raw`
################
#..............#
#..............#
######.........#
#####/.........#
####/..........#
#..............#
#..............#
#..............#
#..............#
################
`)
    for (const width of [40, 56, 110]) {
      for (const speed of [1.5, 8.5, 23]) {
        const body = createBody(8 * CELL, 3 * CELL, width, 50)
        for (let step = 0; step < 200; step += 1) {
          const { x, y } = body
          body.vx = -speed
          body.vy = Math.min(23, body.vy + 1)
          const { vy } = body
          moveBody(body, corbel)
          const most = vy + Math.abs(body.x - x) + 0.01
          expect(body.y - y, `at ${x}, ${y}`).toBeLessThanOrEqual(most)
        }
        expect(body.y).toBe(10 * CELL)
      }
    }
  })
})
