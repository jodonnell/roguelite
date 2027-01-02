import { describe, expect, it } from "vitest"
import { endsOf } from "@/src/sim/champions/tapewyrm"
import { CELL } from "@/src/sim/grid"
import { play, playUntil } from "../play"
import { isAt, meet, untilTrick } from "./arena"

const begin = (aside = 6) => {
  const met = meet("tapewyrm", { aside })
  untilTrick(met.run, met.foe)
  met.hero.safeSteps = 1e6
  return met
}

describe("Lord Fathom", () => {
  it("has its tape run out to both walls, so that nobody is safe behind it", () => {
    for (const aside of [6, -6]) {
      const { run, hero, foe } = begin(aside)
      // It looks the other way.
      playUntil(run, isAt(foe, "strike"))
      hero.x = foe.x - foe.facing * 5 * CELL
      hero.safeSteps = 0
      playUntil(run, () => foe.mood !== "strike")
      expect(hero.health).toBeLessThan(run.stats.health)
    }
  })

  it("hurts nobody with a tape that only hums", () => {
    const { run, hero, foe } = begin()
    playUntil(run, isAt(foe, "strike"))
    playUntil(run, isAt(foe, "windup"))
    hero.safeSteps = 0
    playUntil(run, isAt(foe, "strike"))
    expect(hero.health).toBe(run.stats.health)
  })

  it("comes along its tape to one wall, and then all the way to the other", () => {
    const { run, foe } = begin()
    const { left, right } = endsOf(foe)
    const been: number[] = []
    playUntil(run, () => {
      been.push(foe.x)
      return foe.mood === "rest"
    })
    expect(Math.min(...been) - left).toBeLessThan(foe.width)
    expect(right - Math.max(...been)).toBeLessThan(foe.width)
  })

  it("lies there once a blow has made its tape snap", () => {
    const { run, hero, foe } = begin()
    playUntil(run, isAt(foe, "strike"))
    playUntil(run, isAt(foe, "windup"))
    // The tape is hit too, far from the worm itself.
    hero.facing = foe.x < hero.x ? -1 : 1
    const { health } = foe
    play(run, { attack: true }, 30)
    expect(foe.health).toBeLessThan(health)
    expect(foe.dazedSteps).toBeGreaterThan(0)
  })
})
