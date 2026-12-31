import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

describe("a great-aunt", () => {
  it("helps her heir up once, and then no more", () => {
    const run = runWith("greatAunt")
    const foe = calmFoe(run)
    const fall = () => {
      foe.x = run.hero.x
      run.hero.health = 1
      run.hero.safeSteps = 0
      return play(run, {}, 1)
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

  it("waits until no egg is left", () => {
    const run = runWith("greatAunt")
    run.hero.eggs = 1
    const foe = calmFoe(run)
    const fall = () => {
      foe.x = run.hero.x
      run.hero.health = 1
      run.hero.safeSteps = 0
      return play(run, {}, 1).at(-1)?.type
    }
    expect(fall()).toBe("hatch")
    playUntil(run, ({ freeze }) => freeze === 0)
    expect(fall()).toBe("helpedUp")
  })
})
