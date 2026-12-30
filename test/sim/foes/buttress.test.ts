import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const goatOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => goatOf(run).mood
const isHurt = (run: Run) => goatOf(run).health < foes.buttress.health

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#......@..g........#
####################
`
/** Puts the hero this near to the goat, on the side that it faces or not. */
const standBy = (run: Run, side: "front" | "back") => {
  const goat = goatOf(run)
  const way = side === "front" ? goat.facing : -goat.facing
  run.hero.x = goat.x + way * 2 * CELL
  run.hero.facing = way > 0 ? -1 : 1
}
const swing = (run: Run) => {
  run.hero.safeSteps = 100
  return play(run, { attack: true }, 14)
}

describe("the buttress", () => {
  it("takes no harm from a blow on its brow, which clangs", () => {
    const run = runIn(ROOM)
    standBy(run, "front")
    const events = swing(run)
    expect(events.map(({ type }) => type)).toContain("clang")
    expect(isHurt(run)).toBe(false)
  })

  it("is hurt from behind", () => {
    const run = runIn(ROOM)
    standBy(run, "back")
    swing(run)
    expect(isHurt(run)).toBe(true)
  })

  it("is hurt by a plunge from above", () => {
    const run = runIn(ROOM)
    const { hero } = run
    Object.assign(hero, { x: goatOf(run).x, y: 3 * CELL, isGrounded: false })
    play(run, {}, 1)
    playUntil(run, isHurt, { down: true, attack: true }, 60)
  })

  it.each([
    ["front", "back", false],
    ["front", "front", false],
    ["back", "back", true],
    ["back", "front", true],
  ] as const)(
    "takes a slam on its %s by that side, with the hero's %s to it",
    (side, turned, hurts) => {
      const run = runIn(ROOM, { stats: { slamReach: 3 * CELL } })
      standBy(run, side)
      const { hero } = run
      hero.safeSteps = 1000
      const isFacingIt = turned === "front"
      const way = hero.x < goatOf(run).x === isFacingIt ? 1 : -1
      Object.assign(hero, { y: 4 * CELL, isGrounded: false, facing: way })
      const keys = { down: true, attack: true }
      const events = playUntil(run, () => hero.hasSlammed, keys, 60)
      expect(events.some(({ type }) => type === "clang")).toBe(!hurts)
      expect(isHurt(run)).toBe(hurts)
    },
  )

  it("is open in front while it is dazed by its own ram", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => mood(run) === "rest")
    standBy(run, "front")
    swing(run)
    expect(isHurt(run)).toBe(true)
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

  it("rams the way it looked when it lowered its head", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    const { x, facing } = goatOf(run)
    // The hero jumps over it in time.
    run.hero.x = x - facing * 3 * CELL
    playUntil(run, () => mood(run) === "rest")
    expect((goatOf(run).x - x) * facing).toBeGreaterThan(CELL)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("is thrown back from a wall, so that there is a way round it", () => {
    const run = runIn(ROOM)
    const goat = goatOf(run)
    Object.assign(goat, {
      x: 3 * CELL,
      mood: "windup",
      facing: -1,
    })
    run.hero.safeSteps = 10_000
    playUntil(run, () => mood(run) === "rest")
    playUntil(run, () => mood(run) === "idle")
    const { left } = boxOf(goat)
    expect(left - CELL).toBeGreaterThan(run.hero.width)
  })

  it("doesn't ram itself off a ledge", () => {
    const run = runIn(`
####################
#..................#
#..................#
#..@....g..........#
#.--...#####.......#
#..................#
####################
`)
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => mood(run) === "rest")
    expect(goatOf(run).y).toBe(4 * CELL)
  })
})
