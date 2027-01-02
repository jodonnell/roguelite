import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { LAST_SIGN, WINDUP_STEPS } from "@/src/sim/foes/dingle"
import { hurtFoe } from "@/src/sim/hurt"
import { boxesOf, harmsOf } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const bellOf = (run: Run) => run.rooms[run.at].foes[0]

const ROOM = `
##############################
#............................#
#............................#
#..........d.................#
#............................#
#............................#
#..@.........................#
##############################
`

describe("the dingle", () => {
  it("hangs itself over the hero, and drops", () => {
    const run = runIn(ROOM)
    playUntil(run, () => bellOf(run).mood === "windup")
    const { hero, stats } = run
    expect(bellOf(run).y).toBeLessThan(hero.y - hero.height)
    playUntil(run, () => hero.health < stats.health, {}, 120)
    expect(bellOf(run).mood).toBe("strike")
  })

  it("misses who steps aside, and lies there for a while", () => {
    const run = runIn(ROOM)
    playUntil(run, () => bellOf(run).mood === "windup")
    run.hero.x = bellOf(run).x + 2 * CELL
    playUntil(run, () => bellOf(run).mood === "rest", {}, 120)
    expect(run.hero.health).toBe(run.stats.health)
    const { x, y } = bellOf(run)
    play(run, {}, 60)
    expect(bellOf(run)).toMatchObject({ mood: "rest", x, y })
    expect(y).toBeGreaterThan(run.hero.y - CELL / 2)
  })

  it("can be struck wherever it spreads, and hurts with its body alone", () => {
    const run = runIn(ROOM)
    for (const mood of ["windup", "strike", "rest"] as const) {
      playUntil(run, () => bellOf(run).mood === mood, {}, 400)
      const [body, ...spread] = boxesOf(bellOf(run))
      expect(Math.min(...spread.map(({ top }) => top))).toBeLessThan(body.top)
      expect(harmsOf(bellOf(run))).toEqual([body])
    }
  })

  it("has settled where it drops before it folds its wings", () => {
    const run = runIn(ROOM)
    const isFolding = () => {
      const { mood, moodSteps } = bellOf(run)
      return mood === "windup" && moodSteps >= WINDUP_STEPS - LAST_SIGN
    }
    playUntil(run, isFolding, {}, 400)
    const { x } = bellOf(run)
    playUntil(run, () => bellOf(run).mood === "strike")
    expect(bellOf(run).x).toBeCloseTo(x, 0)
  })

  it("falls to a single blow", () => {
    const run = runIn(ROOM)
    hurtFoe(run, bellOf(run), run.stats.damage, 1)
    expect(run.rooms[run.at].foes).toHaveLength(0)
  })
})
