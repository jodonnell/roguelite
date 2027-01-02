import { describe, expect, it } from "vitest"
import { champions } from "@/src/sim/champions"
import { TRICK } from "@/src/sim/champions/champion"
import { dazeLord } from "@/src/sim/champions/daze"
import type { FoeName } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { kindOf } from "@/src/sim/stepFoes"
import { play, playUntil } from "../play"
import { meet } from "./arena"

/** As heavy as a foe can be and still be stopped. */
const STEADY_WEIGHT = 5
/** As fast as anybody can hit. */
const BETWEEN = 14
const MANY = 30

/** The others are out of reach, or guard themselves. */
const light = (Object.keys(champions) as FoeName[]).filter(
  (kind) =>
    kindOf(kind).weight < STEADY_WEIGHT &&
    kind !== "buttress" &&
    kind !== "dandelord" &&
    kind !== "lonesole",
)

describe.each(light)("the great %s", (kind) => {
  it("doesn't let itself be hit forever", () => {
    const { run, hero, foe } = meet(kind, { aside: 2 })
    hero.safeSteps = 1e6
    let struck = false
    for (let i = 0; i < MANY && !struck; i += 1) {
      hurtFoe(run, foe, 0.01, 1)
      play(
        run,
        {},
        BETWEEN,
        () => (struck = foe.mood !== "idle" && foe.attack === TRICK),
      )
    }
    expect(struck).toBe(true)
  })
})

describe("a champion that has had enough", () => {
  it("still rests in peace", () => {
    const { run, hero, foe } = meet("puddlewick", { aside: 2 })
    hero.safeSteps = 1e6
    Object.assign(foe, { mood: "rest", attack: TRICK, moodSteps: 0 })
    for (let i = 0; i < 6; i += 1) {
      hurtFoe(run, foe, 0.01, 1)
      play(run, {}, 5)
      expect(foe.mood).toBe("rest")
    }
  })

  it("tells so once, and does what only it can", () => {
    const { run, hero, foe } = meet("puddlewick", { aside: 2 })
    hero.safeSteps = 1e6
    const told: string[] = []
    for (let i = 0; i < MANY; i += 1) {
      hurtFoe(run, foe, 0.01, 1)
      play(run, {}, BETWEEN, () => {
        for (const event of run.events)
          if (event.type === "feat") told.push(event.what)
        return false
      })
    }
    expect(told).toEqual(["braces"])
    playUntil(run, () => foe.mood === "rest")
    expect(foe.reign?.scorn).toBe(0)
  })
})

describe("the rest of a champion", () => {
  /** How many steps it lies there, if it is hit that often meanwhile. */
  const lies = (blows: number) => {
    const { run, hero, foe } = meet("biter", { aside: 2 })
    hero.safeSteps = 1e6
    if (foe.reign) foe.reign.greeted = 1
    dazeLord(run, foe, 100)
    for (let i = 0; i < blows; i += 1) {
      hurtFoe(run, foe, 0.01, 1)
      // Everything stands still for a moment then, which isn't what is asked here.
      run.freeze = 0
      play(run, {}, BETWEEN)
    }
    playUntil(run, () => foe.dazedSteps === 0)
    return run.step
  }

  it("isn't longer for being hit", () => {
    expect(lies(5)).toBeLessThanOrEqual(lies(0) + 1)
  })
})

describe.each(["slipsmith", "crumbailiff", "tapewyrm", "dandelord"] as const)(
  "the %s, once it has been hit",
  (kind) => {
    it("comes for whoever has gone to the other end of the hall", () => {
      const { run, hero, foe } = meet(kind, { aside: 15 })
      hero.x = 2 * CELL
      hero.safeSteps = 1e6
      hurtFoe(run, foe, 1, 1)
      playUntil(run, () => foe.mood === "strike", {}, 700)
    })
  },
)
