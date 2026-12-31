import { describe, expect, it } from "vitest"
import { hurtHero } from "@/src/sim/hurt"
import { play, playUntil } from "../play"
import { calmFoe, goldAround, runWith } from "./odd"

describe("an heir who thinks that all is a play", () => {
  const fight = () => {
    const run = runWith("onStage")
    const foe = calmFoe(run)
    foe.x = run.hero.x + 90
    play(run, { attack: true }, 1)
    playUntil(run, () => foe.health < 20)
    return { run, foe }
  }

  it("hears more applause for each blow, and less with time", () => {
    const { run } = fight()
    const { applause = 0 } = run.odd
    expect(applause).toBeGreaterThan(0)
    play(run, {}, 60)
    expect(run.odd.applause).toBeLessThan(applause)
  })

  it("is thrown more gold for a foe, the louder it is", () => {
    const goldFor = (applause: number) => {
      const run = runWith("onStage")
      const foe = calmFoe(run)
      Object.assign(foe, { x: run.hero.x + 90, health: 1 })
      run.odd.applause = applause
      play(run, { attack: true }, 1)
      playUntil(run, () => run.rooms[run.at].foes.length === 0)
      return goldAround(run)
    }
    expect(goldFor(90)).toBeGreaterThan(goldFor(0))
  })

  it("is booed for a hit, and all applause is gone", () => {
    const { run } = fight()
    run.hero.safeSteps = 0
    const foe = calmFoe(run)
    foe.x = run.hero.x
    const events = playUntil(run, ({ hero }) => hero.move === "hurt")
    expect(events.some(({ type }) => type === "boo")).toBe(true)
    expect(run.odd.applause).toBe(0)
    expect(hurtHero(run, 1, 0)).toBe(false)
  })
})
