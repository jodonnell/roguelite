import { describe, expect, it } from "vitest"
import { CELL, cellAt, type Grid, isSlope, isThin } from "@/src/sim/grid"
import {
  BAT_HALF,
  farthestFrom,
  isWayFree,
  type Spot,
  wayThrough,
} from "@/src/sim/hunter/flight"
import { canTurn } from "@/src/sim/foes/vespergilt"
import { createFoe } from "@/src/sim/stepFoes"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { gridWith, readPicture } from "@/src/sim/rooms/template"

/** All rooms that it can come into. */
const grounds = (Object.keys(rooms) as RoomName[]).filter(
  (name) =>
    !["start", "trial", "first", "boss", "hidden"].includes(rooms[name].kind),
)

/** Where the middle of a hero is that stands somewhere here. */
const standsIn = (grid: Grid): Spot[] => {
  const spots: Spot[] = []
  for (let row = 2; row < grid.length; row += 1) {
    for (let column = 1; column < grid[0].length - 1; column += 1) {
      const under = cellAt(grid, column, row)
      const holds = under === "solid" || isThin(under) || isSlope(under)
      const isFree = [1, 2].every(
        (up) => cellAt(grid, column, row - up) === "empty",
      )
      if (holds && isFree)
        spots.push({ x: (column + 0.5) * CELL, y: row * CELL - 63 })
    }
  }
  return spots
}

const doorsOf = (name: RoomName) => {
  const plan = readPicture(rooms[name])
  return {
    grid: gridWith(plan, plan.doors),
    doors: plan.doors.map(({ box }) => ({
      x: (box.left + box.right) / 2,
      y: (box.top + box.bottom) / 2,
    })),
  }
}

/** Flies all of a way, and tells how many steps it took. */
const fly = (grid: Grid, from: Spot, to: Spot, speed = 5) => {
  let at = from
  for (let step = 0; step < 6000; step += 1) {
    const { next } = wayThrough(grid, at, to)
    const far = Math.hypot(next.x - at.x, next.y - at.y)
    if (Math.hypot(to.x - at.x, to.y - at.y) < CELL) return step
    if (far === 0) return Infinity
    const part = Math.min(1, speed / far)
    const then = {
      x: at.x + (next.x - at.x) * part,
      y: at.y + (next.y - at.y) * part,
    }
    // It never goes through a wall.
    expect(isWayFree(grid, then, then, 1)).toBe(true)
    at = then
  }
  return Infinity
}

describe("the way of the bat", () => {
  it.each(grounds)("leads everywhere in %s", (name) => {
    const { grid, doors } = doorsOf(name)
    const [first] = doors
    for (const spot of [...doors, ...standsIn(grid)]) {
      expect(wayThrough(grid, spot, first).far).toBeLessThan(Infinity)
    }
  })

  it("takes it there from door to door, in every room", () => {
    for (const name of grounds) {
      const { grid, doors } = doorsOf(name)
      const [first, ...others] = doors
      const last = others.at(-1)
      if (!last) continue
      expect(fly(grid, first, last, 20), name).toBeLessThan(Infinity)
    }
  })

  it.each(grounds)("ends where it can take its own shape, in %s", (name) => {
    const { grid, doors } = doorsOf(name)
    const bat = createFoe("vespergilt", 1, 0, 0)
    // As it comes nearer, some place on its way has to do.
    const turnsBefore = (spot: Spot) => {
      let at = spot
      for (let i = 0; i < 5; i += 1) {
        const isNear = isWayFree(grid, at, spot, 10)
        Object.assign(bat, { x: at.x, y: at.y + BAT_HALF })
        if (isNear && canTurn(bat, grid)) return true
        at = wayThrough(grid, at, doors[0]).next
      }
      return false
    }
    expect(standsIn(grid).filter((spot) => !turnsBefore(spot))).toEqual([])
  })

  it("is straight where nothing is in between", () => {
    const { grid } = doorsOf("dryDock")
    const [from] = standsIn(grid)
    const { next } = wayThrough(grid, from, { x: from.x + 100, y: from.y })
    expect(next.y).toBeCloseTo(from.y, -2)
    expect(next.x).toBeGreaterThan(from.x)
  })

  it("has a place to wait that is far from any door", () => {
    for (const name of grounds) {
      const { grid, doors } = doorsOf(name)
      const place = farthestFrom(grid, doors[0])
      const far = Math.hypot(place.x - doors[0].x, place.y - doors[0].y)
      expect(far, name).toBeGreaterThan(6 * CELL)
      expect(isWayFree(grid, place, place, BAT_HALF)).toBe(true)
    }
  })
})
