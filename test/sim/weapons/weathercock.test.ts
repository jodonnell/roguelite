import { describe, expect, it } from "vitest"
import { heroes } from "@/src/sim/heroes"
import { weathercock } from "@/src/sim/weapons/weathercock"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, lostBy, wield } from "./wield"

const { reach } = weathercock.stats

const thrustAt = (gap: number) => {
  const run = wield("weathercock", HALL)
  apart(run, gap)
  play(run, { attack: true }, 1)
  playUntil(run, ({ hero }) => hero.move === "free")
  return lostBy(run)
}

describe("the weathercock", () => {
  it("gets farther than any hero does with its own weapon", () => {
    for (const { stats } of Object.values(heroes)) {
      expect(reach).toBeGreaterThan(stats.reach)
    }
    expect(thrustAt(reach - 5)).toBeGreaterThan(0)
    expect(thrustAt(reach + 5)).toBe(0)
  })

  it("pecks with its beak, and only prods with its pole", () => {
    expect(thrustAt(reach - 20)).toBeGreaterThan(2 * thrustAt(20))
    expect(thrustAt(20)).toBeGreaterThan(0)
  })

  it("goes straight ahead, below what is over the head", () => {
    const over = (weapon: "weathercock" | null) => {
      const run = wield("weathercock", HALL)
      if (!weapon) run.stats = { ...heroes.bellguard.stats }
      const foe = apart(run, 60)
      foe.y = run.hero.y - run.hero.height - 10
      const { y } = foe
      play(run, { attack: true }, 1)
      while (run.hero.move !== "free") {
        foe.y = y
        foe.vy = 0
        play(run, {}, 1)
      }
      return lostBy(run)
    }
    expect(over(null)).toBeGreaterThan(0)
    expect(over("weathercock")).toBe(0)
  })

  it("is ready again at once when the beak has hit, but not the pole", () => {
    const stepsOf = (gap: number) => {
      const run = wield("weathercock", HALL)
      apart(run, gap)
      const { step } = run
      play(run, { attack: true }, 1)
      playUntil(run, ({ hero }) => hero.move === "free")
      return run.step - step
    }
    const missed = stepsOf(reach + 100)
    expect(stepsOf(reach - 20)).toBeLessThan(missed)
    expect(stepsOf(20)).toBe(missed)
  })

  it("shoves away with its pole what is too near for its beak", () => {
    const thrownAt = (gap: number) => {
      const run = wield("weathercock", HALL)
      const foe = apart(run, gap)
      play(run, { attack: true }, 1)
      playUntil(run, () => lostBy(run) > 0)
      return foe.vx
    }
    expect(thrownAt(20)).toBeGreaterThan(1.5 * thrownAt(reach - 20))
  })

  it("pecks at what is over the hero while up is held", () => {
    const peck = (keys: { up?: boolean }) => {
      const run = wield("weathercock", HALL)
      const foe = apart(run, 0)
      foe.x = run.hero.x
      foe.y = run.hero.y - run.hero.height - 120
      const { y } = foe
      play(run, { attack: true, ...keys }, 1)
      while (run.hero.move !== "free") {
        foe.y = y
        foe.vy = 0
        play(run, {}, 1)
      }
      return lostBy(run)
    }
    expect(peck({ up: true })).toBeGreaterThan(0)
    expect(peck({})).toBe(0)
  })
})
