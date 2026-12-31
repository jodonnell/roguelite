import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { leanOf, TUMBLE } from "@/src/sim/foes/pewter"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..................#
#...@.....p........#
####################
`
const FLOOR = 7 * CELL
const pewOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => pewOf(run).mood
const isHurt = (run: Run) => pewOf(run).health < foes.pewter.health

/** The hero is safe, and stands before it or behind it, near enough for a blow. */
const standBy = (run: Run, side: "front" | "back") => {
  const pew = pewOf(run)
  const way = side === "front" ? pew.facing : -pew.facing
  Object.assign(run.hero, {
    x: pew.x + way * 2.2 * CELL,
    y: FLOOR,
    facing: way > 0 ? -1 : 1,
    safeSteps: 100,
  })
}
const swing = (run: Run) => play(run, { attack: true }, 14)

describe("the pewter", () => {
  it.each(["front", "back"] as const)(
    "takes no harm from a blow at its %s while it stands",
    (side) => {
      const run = runIn(ROOM)
      standBy(run, side)
      expect(swing(run).map(({ type }) => type)).toContain("clang")
      expect(isHurt(run)).toBe(false)
    },
  )

  it("is hurt by a plunge onto its cushion", () => {
    const run = runIn(ROOM)
    Object.assign(run.hero, {
      x: pewOf(run).x,
      y: 3 * CELL,
      isGrounded: false,
    })
    play(run, {}, 1)
    playUntil(run, isHurt, { down: true, attack: true }, 60)
  })

  it("shows its soft underside to who is behind it as it rears up", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "windup" && pewOf(run).moodSteps > 20)
    standBy(run, "back")
    swing(run)
    expect(isHurt(run)).toBe(true)
  })

  it("tumbles end over end, onto who stands there", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "windup")
    const { x, facing } = pewOf(run)
    run.hero.x = x + facing * TUMBLE * 0.8
    const { health } = run.hero
    playUntil(run, () => run.hero.health < health, {}, 90)
    playUntil(run, () => mood(run) === "rest")
    expect(Math.abs(pewOf(run).x - (x + facing * TUMBLE))).toBeLessThan(1)
  })

  it("stands higher than it is long, halfway over", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    const { height } = pewOf(run)
    let highest = 0
    playUntil(run, () => {
      const pew = pewOf(run)
      highest = Math.max(highest, pew.y - leanOf(pew).box.top)
      return mood(run) === "rest"
    })
    expect(highest).toBeGreaterThan(2 * height)
  })

  it("lies on its back then, and can be hit from anywhere", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "rest")
    standBy(run, "front")
    swing(run)
    expect(isHurt(run)).toBe(true)
  })

  it("stays there, however often it is hit", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "rest")
    const healths = [1, 2].map(() => {
      standBy(run, "front")
      swing(run)
      expect(mood(run)).toBe("rest")
      const { health } = pewOf(run)
      // Until the next swing can begin.
      play(run, {}, 20)
      return health
    })
    expect(healths[1]).toBeLessThan(healths[0])
  })

  it("harms nobody while it lies there", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1000
    playUntil(run, () => mood(run) === "rest")
    Object.assign(run.hero, { x: pewOf(run).x, safeSteps: 0 })
    const { health } = run.hero
    play(run, {}, 10)
    expect(run.hero.health).toBe(health)
  })

  it("doesn't tumble off its floor, nor into a wall", () => {
    const run = runIn(`
####################
#..................#
#..................#
#..................#
#........p.........#
#......-----.......#
#..@...............#
####################
`)
    for (let i = 0; i < 400; i += 1) {
      Object.assign(run.hero, { x: 5.5 * CELL, y: 5 * CELL, vy: 0 })
      run.hero.safeSteps = 100
      play(run, {}, 1)
      expect(mood(run)).toBe("idle")
    }
  })

  it("tumbles up and down a slope, and stays on it", () => {
    const run = runIn(String.raw`
################################
#..............................#
#..............................#
#..............................#
#...............p..............#
#..........//########\\........#
#........//############\\......#
#......//################\\....#
#..@.//####################\\..#
################################
`)
    Object.assign(run.hero, { x: 6.5 * CELL, y: 7 * CELL })
    run.hero.safeSteps = 10_000
    const pew = pewOf(run)
    playUntil(run, () => pew.y >= 8 * CELL, {}, 3000)
    expect(pew.isGrounded).toBe(true)
  })
})
