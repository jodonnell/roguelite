import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import { cast, EMPTY, holding, LONG_HEALTH, quietFoe } from "./cast"

const withFoes = (kind: FoeName, ...ahead: number[]) => {
  const run = holding("secondBestTeeth", EMPTY)
  const { x, y } = run.hero
  quietFoe(
    run,
    ...ahead.map((cells, i) => createFoe(kind, 5 + i, x + cells * CELL, y)),
  )
  return run
}
const isGone = (run: Run) => run.conjured.length === 0
const lostOf = (run: Run) =>
  run.rooms[run.at].foes.map(({ health }) => LONG_HEALTH - health)

describe("The Second-Best Teeth", () => {
  it("bite everybody there, one after another", () => {
    const run = withFoes("candleback", 4, 8, 12)
    cast(run)
    playUntil(run, isGone)
    for (const lost of lostOf(run)) expect(lost).toBeGreaterThan(0)
  })

  it("leave nobody out, however far off, before they come back to one", () => {
    const run = withFoes("candleback", 3, 9, 10)
    cast(run)
    playUntil(run, ({ conjured }) => conjured[0].count === 3)
    for (const lost of lostOf(run)) expect(lost).toBeGreaterThan(0)
  })

  it("grow with every bite, and the last is the worst", () => {
    const run = withFoes("candleback", 4, 8)
    cast(run)
    const sizes: number[] = []
    const bites: number[] = []
    let all = 0
    playUntil(run, () => {
      const [teeth] = run.conjured
      if (teeth && sizes.at(-1) !== teeth.reach) sizes.push(teeth.reach)
      const now = lostOf(run).reduce((sum, lost) => sum + lost, 0)
      if (now > all) bites.push(now - all)
      all = now
      return isGone(run)
    })
    expect(sizes.length).toBeGreaterThan(3)
    expect(sizes).toEqual(sizes.toSorted((a, b) => a - b))
    expect(bites.at(-1)).toBe(Math.max(...bites))
    expect(bites.at(-1)).toBeGreaterThan(bites[0])
  })

  it("make whoever they bite jump, but no boss", () => {
    const rises = (kind: FoeName) => {
      const run = withFoes(kind, 5)
      const [foe] = run.rooms[run.at].foes
      const { y } = foe
      let top = y
      cast(run)
      playUntil(run, () => {
        top = Math.min(top, foe.y)
        return isGone(run)
      })
      return y - top
    }
    expect(rises("candleback")).toBeGreaterThan(CELL / 2)
    expect(rises("tollcrab")).toBeCloseTo(0)
  })

  it("wait for somebody to come, and go to sleep if nobody does", () => {
    const run = withFoes("candleback")
    cast(run)
    play(run, {}, 90)
    expect(isGone(run)).toBe(false)
    quietFoe(run, createFoe("candleback", 5, run.hero.x + 5 * CELL, run.hero.y))
    playUntil(run, () => lostOf(run)[0] > 0)
    run.rooms[run.at].foes = []
    playUntil(run, isGone)
  })
})
