import { describe, expect, it } from "vitest"
import { tollcrab } from "@/src/sim/foes/tollcrab"
import { thrownIn } from "@/src/sim/foes/tollcrabIdeas"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { dodges } from "../dodger"
import { play, playUntil } from "../play"
import { afterItsLine, beginIn, crabIn } from "./tollcrabMeets"

const names = Object.keys(heroes) as HeroName[]
const isHurt = ({ hero, stats }: Run) => hero.health < stats.health
const isOut = (run: Run) => !!crabIn(run).mind?.isOut
const lies = (run: Run) => thrownIn(run)?.state === "lies"

/** It is about to throw its bell at a hero who stands so far to the left. */
const aimed = (hero: HeroName = "bellguard", cells = 8, cracks = 0) => {
  const run = afterItsLine("guest", hero)
  const crab = beginIn(run, "guest", cracks)
  Object.assign(run.hero, { x: crab.x - cells * CELL, facing: 1 })
  return { run, crab }
}

describe("a tollcrab that throws its bell", () => {
  it("does so first of all, and tolls no more", () => {
    const run = afterItsLine("guest")
    expect(crabIn(run).attack).toBe("guest")
    const seen = new Set<string>()
    for (let i = 0; i < 4000; i += 1) {
      run.hero.safeSteps = 100
      play(run, {}, 1)
      crabIn(run).health = tollcrab.health
      seen.add(crabIn(run).attack)
    }
    expect(seen).toContain("fetch")
    expect(seen).not.toContain("toll")
  })

  it("shows where it will come down before it throws", () => {
    const { run, crab } = aimed()
    play(run, {}, 5)
    expect(thrownIn(run)?.state).toBe("aims")
    expect(Math.abs((thrownIn(run)?.x ?? 0) - run.hero.x)).toBeLessThan(CELL)
    expect(crab.mind?.isOut).toBeFalsy()
  })

  it("catches whoever stays, and nobody who walks away", () => {
    const stays = aimed().run
    playUntil(stays, lies)
    expect(isHurt(stays)).toBe(true)
    const { run } = aimed()
    playUntil(run, isOut)
    playUntil(run, lies, { left: true })
    expect(isHurt(run)).toBe(false)
  })

  it("sends a wave each way from where the bell comes down", () => {
    const { run } = aimed()
    playUntil(run, isOut)
    const { hero } = run
    const { x } = hero
    playUntil(run, ({ shots }) => shots.length > 0, { left: true })
    const waves = run.shots.map((shot) => Math.sign(shot.vx))
    expect(waves.sort()).toEqual([-1, 1])
    for (const shot of run.shots) {
      expect(Math.abs(shot.x - x)).toBeLessThan(4 * CELL)
    }
  })

  it("leaves the crab bare until it has run home into it", () => {
    const { run, crab } = aimed()
    run.hero.safeSteps = 10_000
    const loses = () => {
      const { health } = crab
      hurtFoe(run, crab, 1, 1)
      return crab.health < health
    }
    playUntil(run, isOut)
    expect(loses()).toBe(true)
    playUntil(run, () => crab.attack === "fetch" && crab.mood === "strike")
    const bell = thrownIn(run)
    playUntil(run, () => !isOut(run))
    expect(Math.abs(crab.x - (bell?.x ?? 0))).toBeLessThan(CELL)
    expect(thrownIn(run)).toBeUndefined()
    playUntil(run, () => crab.mood === "idle")
    expect(loses()).toBe(false)
  })

  it("lies on its back if it is hit often enough before it is home", () => {
    const { run, crab } = aimed()
    run.hero.safeSteps = 10_000
    playUntil(run, isOut)
    for (let i = 0; i < 5; i += 1) {
      hurtFoe(run, crab, 1, 1)
      play(run, {}, 10)
    }
    expect(crab.mood).toBe("rest")
    // Then it goes home after all, and isn't laid down again on the way.
    playUntil(run, () => crab.attack === "fetch")
    for (let i = 0; i < 5; i += 1) {
      hurtFoe(run, crab, 1, 1)
      play(run, {}, 2)
      expect(crab.attack).toBe("fetch")
    }
    playUntil(run, () => !isOut(run))
  })

  it("drops the bell on its own head if it is hit under it in time", () => {
    const { run, crab } = aimed()
    for (let i = 0; i < 3; i += 1) {
      play(run, {}, 5)
      hurtFoe(run, crab, 1, 1)
      play(run, {}, 10)
    }
    expect(crab.mood).toBe("rest")
    expect(thrownIn(run)).toBeUndefined()
    expect(isOut(run)).toBe(false)
  })

  it.each([1, 2])("has its bell again, or none, after crack %i", (cracks) => {
    const { run, crab } = aimed("bellguard", 8, cracks - 1)
    run.hero.safeSteps = 10_000
    playUntil(run, isOut)
    crab.health = tollcrab.health * [1, 0.6, 0.3][cracks]
    playUntil(run, () => crab.cracks === cracks)
    if (cracks === 1) playUntil(run, () => !isOut(run))
    else {
      play(run, {}, 1)
      expect(isOut(run)).toBe(false)
      const { pieces } = run.rooms[run.at]
      expect(pieces.map(({ kind }) => kind)).toEqual(["ownHouse"])
    }
    expect(thrownIn(run)).toBeUndefined()
  })

  describe.each(names)("against the %s", (hero) => {
    it.each([0, 1])(
      "can be got away from by legs alone, crack %i",
      (cracks) => {
        for (const cells of [3, 13]) {
          const { run, crab } = aimed(hero, cells, cracks)
          const isThrough = () => crab.mood === "idle" && !isOut(run)
          expect(dodges(run, isThrough), `from ${cells} cells`).toBe(true)
        }
      },
    )
  })
})
