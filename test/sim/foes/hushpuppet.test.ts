import { describe, expect, it } from "vitest"
import { FALLS_FOR } from "@/src/sim/foes/hushpuppet"
import { CELL } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.....@......n.................#
################################
`
const gloveOf = (run: Run) => run.rooms[run.at].foes[0]
const mood = (run: Run) => gloveOf(run).mood
const warning = () => {
  const run = runIn(ROOM)
  playUntil(run, () => mood(run) === "windup")
  return run
}

describe("the hushpuppet", () => {
  it("is higher than a door", () => {
    expect(kindOf("hushpuppet").height).toBeGreaterThan(3 * CELL)
  })

  it("brings its finger down on who stays before it", () => {
    const run = warning()
    const { health } = run.hero
    playUntil(run, () => mood(run) === "rest")
    expect(run.hero.health).toBeLessThan(health)
  })

  it("leaves even the slowest hero time to walk past it, and doesn't turn", () => {
    const run = warning()
    const slowest = Math.min(
      ...Object.values(heroes).map(({ stats }) => stats.speed),
    )
    const { facing, x } = gloveOf(run)
    const { health } = run.hero
    playUntil(run, () => {
      if (mood(run) === "windup" && run.hero.x < x + 2.5 * CELL)
        run.hero.x += slowest
      return mood(run) === "rest"
    })
    expect(gloveOf(run).facing).toBe(facing)
    expect(run.hero.x).toBeGreaterThan(x)
    expect(run.hero.health).toBe(health)
  })

  it("hurts nobody before its finger is down", () => {
    const run = warning()
    const hurting = () => kindOf("hushpuppet").parts?.(gloveOf(run)) ?? []
    playUntil(run, () => mood(run) === "strike")
    expect(hurting().some(({ hurts }) => hurts)).toBe(false)
    playUntil(run, () => gloveOf(run).moodSteps >= FALLS_FOR)
    expect(hurting().some(({ hurts }) => hurts)).toBe(true)
  })

  it("can be hit at its finger for as long as that lies there", () => {
    const run = warning()
    run.hero.safeSteps = 1e6
    playUntil(run, () => mood(run) === "rest")
    expect(boxesOf(gloveOf(run))).toHaveLength(2)
    const { health } = run.hero
    run.hero.safeSteps = 0
    play(run, {}, 5)
    expect(run.hero.health).toBe(health)
    run.hero.safeSteps = 1e6
    playUntil(run, () => mood(run) === "idle")
    expect(boxesOf(gloveOf(run))).toHaveLength(1)
  })
})
