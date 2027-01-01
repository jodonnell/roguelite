import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Ringer } from "@/src/sim/ringers"
import { hurtHero } from "@/src/sim/hurt"
import { placeFellows } from "@/src/sim/fellows"
import { LANDS, PULL_STEPS } from "@/src/sim/fellows/relief"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, play, playUntil } from "../play"

const ODALYS: Ringer = {
  name: "Odalys Pepperpot",
  hero: "grandmother",
  quirk: "storyteller",
}

const withOdalys = (): Run => {
  const run = newRun({ seed: 3 })
  placeFellows(run, { name: "relief", waiting: [], ready: [ODALYS] })
  run.rooms[run.at].foes = []
  run.rooms[run.at].lecterns = []
  run.hero.isGrounded = true
  return run
}
const isSwapped = (run: Run) => run.ringer.name === ODALYS.name

describe("one who comes down the rope", () => {
  it("takes the place of the hero, unhurt and with the gold", () => {
    const run = withOdalys()
    run.gold = 70
    run.hero.health = 1
    const { name } = run.ringer
    playUntil(run, isSwapped, { up: true })
    expect(run.hero.health).toBe(run.stats.health)
    expect(run.hero.knack?.of).toBe("grandmother")
    expect(run.gold).toBe(70)
    expect(run.fellows?.relieved.map((ringer) => ringer.name)).toEqual([name])
  })

  it("doesn't come for a short press", () => {
    const run = withOdalys()
    play(run, { up: true }, PULL_STEPS / 2)
    play(run, {}, PULL_STEPS + LANDS)
    expect(isSwapped(run)).toBe(false)
  })

  it("has to be called anew after a hit", () => {
    const run = withOdalys()
    play(run, { up: true }, PULL_STEPS - 2)
    hurtHero(run, 1, run.hero.x + 10)
    play(run, { up: true }, 4)
    expect(run.fellows?.coming).toBe(null)
  })

  it("lands on the foes that stand around", () => {
    const run = withOdalys()
    const { x, y } = run.hero
    const foe = createFoe("sloshpot", 900, x + 2 * CELL, y)
    Object.assign(foe, { health: 500, stunSteps: 1000 })
    run.rooms[run.at].foes.push(foe)
    playUntil(run, isSwapped, { up: true })
    expect(foe.health).toBeLessThan(500)
  })

  it("comes only once", () => {
    const run = withOdalys()
    playUntil(run, isSwapped, { up: true })
    play(run, { up: true }, 6 * (PULL_STEPS + LANDS))
    expect(run.fellows?.relieved).toHaveLength(1)
  })
})
