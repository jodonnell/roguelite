import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { ANEW, ROUND, shadowOf } from "@/src/sim/wild/again"
import { createWild } from "@/src/sim/wild/wild"
import { play, runIn } from "../play"

const HALL = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#.............@..............#
##############################
`
const STRIKE: Partial<Input> = { attack: true }

/** The shadow knows one blow, and has shown it. */
const taught = (more: Partial<Input> = {}) => {
  const run = runIn(HALL)
  run.wild = createWild("again")
  play(run, {}, 5)
  play(run, { ...STRIKE, ...more }, 2)
  play(run, more, 20)
  play(run, {}, ROUND * 2 + 30)
  return run
}
const putFoe = (run: Run, away: number) => {
  const { x, y } = run.hero
  const foe = createFoe("sloshpot", 900, x + away * CELL, y)
  Object.assign(foe, { health: 999, heldSteps: 9999 })
  run.rooms[run.at].foes.push(foe)
  return foe
}
const again = (run: Run) => run.wild?.again

describe("the shadow that does it again", () => {
  it("learns from the first blow on, for its four seconds", () => {
    const run = runIn(HALL)
    run.wild = createWild("again")
    play(run, { right: true }, 60)
    expect(again(run)?.mood).toBe("waits")
    play(run, STRIKE, 2)
    expect(again(run)?.mood).toBe("learns")
    play(run, {}, ROUND)
    expect(again(run)?.mood).toBe("knows")
  })

  it("rests when there is nobody to fight", () => {
    const run = taught()
    expect(shadowOf(run)).toBeNull()
  })

  it("strikes again and again while the hero does nothing", () => {
    const run = taught()
    const foe = putFoe(run, 1.5)
    play(run, {}, ROUND - 5)
    const once = 999 - foe.health
    expect(once).toBeGreaterThan(0)
    foe.x = run.hero.x + 1.5 * CELL
    play(run, {}, ROUND)
    expect(999 - foe.health).toBeGreaterThan(once)
  })

  it("does it the other way round if the hero looks there", () => {
    const run = taught({ right: true })
    const foe = putFoe(run, -2)
    play(run, { left: true }, 1)
    play(run, {}, 1)
    const from = run.hero.x
    let least = from
    for (let i = 0; i < ROUND; i += 1) {
      play(run, {}, 1)
      const shadow = shadowOf(run)
      if (shadow) least = Math.min(least, shadow.x)
    }
    expect(least).toBeLessThan(from - CELL)
    expect(foe.health).toBeLessThan(999)
  })

  it("counts for more if both hit at once", () => {
    const alone = taught()
    const one = putFoe(alone, 1.5)
    play(alone, {}, 60)
    const both = taught()
    const other = putFoe(both, 1.5)
    play(both, STRIKE, 2)
    const events = play(both, {}, 58)
    const isTogether = events.some(
      (event) => event.type === "wild" && event.what === "together",
    )
    expect(isTogether).toBe(true)
    expect(999 - other.health).toBeGreaterThan(2 * (999 - one.health))
  })

  it("learns something new if down is held in peace", () => {
    const run = taught()
    play(run, { down: true }, ANEW + 1)
    expect(again(run)?.mood).toBe("waits")
  })
})
