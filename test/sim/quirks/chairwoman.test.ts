import { describe, expect, it } from "vitest"
import { WARNS_FOR } from "@/src/sim/candles/shortWick"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { playUntil, struckBy } from "../play"
import { calmFoe, runWith } from "./odd"

describe("a chairwoman", () => {
  it("helps her ringer up once, and then no more", () => {
    const run = runWith("chairwoman")
    const foe = calmFoe(run)
    const fall = () => {
      run.hero.health = 1
      return struckBy(run, foe)
    }
    const events = fall()
    expect(events.at(-1)?.type).toBe("helpedUp")
    expect(run.ending).toBeNull()
    expect(run.hero.health).toBeGreaterThan(1)
    foe.x = run.hero.x + 900
    const { x } = run.hero
    playUntil(run, ({ hero }) => hero.x > x + 60, { right: true }, 200)
    fall()
    expect(run.ending).toBe("fallen")
  })

  it("helps against the bite of the dark as well, which comes last of all", () => {
    const run = runWith("chairwoman")
    run.candles.lit = ["shortWick"]
    calmFoe(run)
    stepRun(run, NO_INPUT)
    run.candles.wick.bite = WARNS_FOR - 1
    Object.assign(run.hero, { health: 1, safeSteps: 0 })
    stepRun(run, NO_INPUT)
    const types = run.events.map(({ type }) => type)
    expect(types).toContain("heroHurt")
    expect(types).toContain("helpedUp")
    expect(run.ending).toBeNull()
  })

  it("waits until no egg is left", () => {
    const run = runWith("chairwoman")
    run.hero.eggs = 1
    const foe = calmFoe(run)
    const fall = () => {
      run.hero.health = 1
      return struckBy(run, foe).at(-1)?.type
    }
    expect(fall()).toBe("hatch")
    playUntil(run, ({ freeze }) => freeze === 0)
    expect(fall()).toBe("helpedUp")
  })
})
