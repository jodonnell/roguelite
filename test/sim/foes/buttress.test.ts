import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { isFree } from "@/src/sim/champions/court"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { createRoom } from "@/src/sim/room"
import { rooms } from "@/src/sim/rooms"
import { readPicture, type RoomTemplate } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { fitsAt } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const goatOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => goatOf(run).mood

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#......@....g......#
####################
`
/** Puts the hero this near to the goat, on the side that it faces or not. */
const standBy = (run: Run, side: "front" | "back") => {
  const goat = goatOf(run)
  const way = side === "front" ? goat.facing : -goat.facing
  run.hero.x = goat.x + way * 2 * CELL
  run.hero.facing = way > 0 ? -1 : 1
}

describe("the buttress", () => {
  it("has room for all of it wherever it is met", () => {
    const stuck = Object.values<RoomTemplate>(rooms).flatMap((template) => {
      const plan = readPicture(template)
      const room = createRoom(plan, plan.doors, 0, template.furniture)
      const isIn = room.foes.some((foe) => {
        const box = boxOf(foe)
        // It may stand right at a wall.
        const inner = { ...box, left: box.left + 1, right: box.right - 1 }
        return foe.kind === "buttress" && !isFree(room, inner)
      })
      return isIn ? [template.name] : []
    })
    expect(stuck).toEqual([])
  })

  it("is only put where it can rear, and not onto a shelf", () => {
    const { grid } = runIn(`
####################
#..................#
#..................#
#........###########
#..................#
#..................#
#..................#
#..................#
#......----........#
#..................#
#.@................#
####################
`).rooms[0]
    const canBe = (column: number, row: number) =>
      fitsAt("buttress", grid, column * CELL, row * CELL)
    expect(canBe(5, 11)).toBe(true)
    expect(canBe(14, 11)).toBe(false)
    expect(canBe(9, 8)).toBe(false)
  })

  it.each(["front", "back"] as const)("feels a blow on its %s", (side) => {
    const run = runIn(ROOM)
    standBy(run, side)
    run.hero.safeSteps = 100
    const { health } = goatOf(run)
    const events = play(run, { attack: true }, 14)
    expect(events.map(({ type }) => type)).not.toContain("clang")
    expect(goatOf(run).health).toBeLessThan(health)
  })

  it("rears, and crashes down on who stays before it", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 120)
    expect(mood(run)).toBe("strike")
  })

  it("harms nobody who goes through under it as it rears", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    const way = goatOf(run).x > run.hero.x ? "right" : "left"
    playUntil(run, () => mood(run) === "rest", { [way]: true }, 120)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("walks its rounds, and stands still now and then", () => {
    const run = runIn(`
##########################
#...........####.........#
#...........####.........#
#...........####.........#
#...........####.........#
#.@.........####....g....#
##########################
`)
    const goat = goatOf(run)
    const isWalking = () => goat.x !== goat.wasX
    playUntil(run, isWalking)
    playUntil(run, () => !isWalking(), {}, 600)
    const { x, facing } = goat
    play(run, {}, 120)
    expect(goat).toMatchObject({ x, facing, mood: "idle" })
    playUntil(run, isWalking, {}, 600)
  })

  it("isn't stopped by a blow", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    hurtFoe(run, goatOf(run), 1, 1)
    expect(mood(run)).toBe("windup")
  })

  it("is stuck for long with its horns in the roof", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 10_000
    playUntil(run, () => mood(run) === "rest")
    const { x } = goatOf(run)
    play(run, {}, 90)
    expect(mood(run)).toBe("rest")
    expect(goatOf(run).x).toBe(x)
  })

  it("turns to a hero behind it, but not at once", () => {
    const run = runIn(ROOM)
    // It has been looking at the hero for long before.
    goatOf(run).moodSteps = 1000
    standBy(run, "back")
    const { facing } = goatOf(run)
    play(run, {}, 10)
    expect(goatOf(run).facing).toBe(facing)
    playUntil(run, () => goatOf(run).facing !== facing, {}, 90)
  })

  it("doesn't fall off a ledge with its horns first", () => {
    const run = runIn(`
####################
#..................#
#..................#
#..................#
#..................#
#.....@....g.......#
#....--.#######....#
#..................#
####################
`)
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => mood(run) === "rest")
    expect(goatOf(run).y).toBe(6 * CELL)
  })
})
