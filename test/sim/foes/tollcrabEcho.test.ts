import { describe, expect, it } from "vitest"
import { tollcrab } from "@/src/sim/foes/tollcrab"
import { echoIn } from "@/src/sim/foes/tollcrabIdeas"
import { allFurniture } from "@/src/sim/furniture"
import type { FurnitureKind } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { askedOf, strikeFurniture } from "@/src/sim/stepFurniture"
import { dodges } from "../dodger"
import { play, playUntil } from "../play"
import { afterItsLine, beginIn, crabIn } from "./tollcrabMeets"

const names = Object.keys(heroes) as HeroName[]

const echoOf = (run: Run) => {
  const echo = echoIn(run)
  if (!echo) throw new Error("It hangs nowhere")
  return echo
}
const strikeIt = (run: Run) => {
  const { boxes }: FurnitureKind = allFurniture().echoBell
  const [box] = boxes?.(echoOf(run), run) ?? []
  strikeFurniture(run, box, [])
}
/** It begins this, and the hero stands so far to the left of it. */
const begun = (attack: string, cracks = 0, hero: HeroName = "bellguard") => {
  const run = afterItsLine("echo", hero)
  const crab = beginIn(run, attack, cracks)
  Object.assign(run.hero, { x: crab.x - 7 * CELL, safeSteps: 10_000 })
  return { run, crab }
}
/** Its own are smaller than those of the great bell. */
const answersIn = ({ shots }: Run) => {
  const sizes = shots.map(({ width }) => width)
  return shots.filter(({ width }) => width < Math.max(62, ...sizes))
}

describe("a tollcrab that has brought an echo", () => {
  it("tolls first of all, with a little bell far from where the hero came in", () => {
    const run = afterItsLine("echo")
    expect(crabIn(run).attack).toBe("toll")
    expect(Math.abs(echoOf(run).x - run.hero.x)).toBeGreaterThan(15 * CELL)
  })

  it.each(["toll", "drop"])("has a wave each way answer its %s", (attack) => {
    const { run } = begun(attack, attack === "drop" ? 1 : 0)
    const echo = echoOf(run)
    playUntil(run, () => echo.state === "warns")
    // It is seen and heard before it hurts.
    const { step } = run
    playUntil(run, () => answersIn(run).length > 0)
    expect(run.step - step).toBeGreaterThanOrEqual(24)
    const ways = answersIn(run).map(({ vx }) => Math.sign(vx))
    expect(ways.sort()).toEqual([-1, 1])
    expect(echo.state).toBe("hangs")
  })

  it.each(["toll", "hang", "drop"])(
    "has the great bell fall on its head, if the little one is hit in a %s",
    (attack) => {
      const { run, crab } = begun(attack, attack === "toll" ? 0 : 1)
      play(run, {}, 10)
      expect(askedOf(echoOf(run), run)).toHaveLength(1)
      strikeIt(run)
      expect(crab.mood).toBe("rest")
      expect(crab.health).toBeLessThan(tollcrab.health)
      // Nor does anything answer then.
      playUntil(run, () => crab.mood === "idle")
      expect(run.shots).toEqual([])
      expect(askedOf(echoOf(run), run)).toEqual([])
    },
  )

  it("says nothing if it is hit as it is about to", () => {
    const { run } = begun("toll")
    const echo = echoOf(run)
    playUntil(run, () => echo.state === "warns")
    expect(askedOf(echo, run)).toHaveLength(1)
    strikeIt(run)
    play(run, {}, 40)
    expect(answersIn(run)).toEqual([])
  })

  it("says nothing if the crab has come to grief by itself", () => {
    const { run, crab } = begun("toll")
    for (let i = 0; i < 3; i += 1) {
      play(run, {}, 5)
      hurtFoe(run, crab, 1, 1)
      play(run, {}, 10)
    }
    expect(crab.mood).toBe("rest")
    playUntil(run, () => crab.mood === "idle")
    expect(echoOf(run).state).toBe("hangs")
  })

  it("only swings if it is hit at any other time", () => {
    const { run, crab } = begun("scuttle")
    play(run, {}, 5)
    const { health } = crab
    expect(askedOf(echoOf(run), run)).toEqual([])
    strikeIt(run)
    play(run, {}, 1)
    expect(crab.mood).toBe("windup")
    expect(crab.health).toBe(health)
  })

  it("flees up its rope once the crab is bare", () => {
    const { run, crab } = begun("toll", 1)
    crab.health = tollcrab.health * 0.3
    playUntil(run, () => crab.cracks === 2)
    playUntil(run, () => !echoIn(run))
  })

  describe.each(names)("against the %s", (hero) => {
    it.each([
      ["toll", 0],
      ["toll", 1],
      ["drop", 1],
    ])(
      "a %s after crack %i can be got away from by legs alone",
      (attack, cracks) => {
        for (const cells of [4, -9]) {
          const { run, crab } = begun(attack, cracks, hero)
          run.hero.x = crab.x - cells * CELL
          run.hero.safeSteps = 0
          const { hero: one, stats } = run
          one.health = stats.health
          let last = 0
          // Until the last wave of both is gone.
          const isThrough = () => {
            if (crab.mood !== "idle") last = run.step
            // It begins nothing else.
            else crab.moodSteps = Math.min(crab.moodSteps, 2)
            return run.step - last > 45 && run.shots.length === 0
          }
          expect(dodges(run, isThrough), `from ${cells} cells`).toBe(true)
        }
      },
    )
  })
})
