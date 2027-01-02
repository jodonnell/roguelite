import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { alone, foesOf, knackIn, put } from "./arena"
import { DEEDS, plantAt } from "./deeds"

/* Two foes that do something together, and those that wait for their turn. */

/** They have begun to wind up their charge from both sides. */
const pincers = (run: Run) => {
  const lead = put(run, "candleback", 2.7)
  const mate = put(run, "candleback", -6)
  for (const foe of [lead, mate]) {
    foe.facing = foe.x < run.hero.x ? 1 : -1
    foe.moodSteps = 25
  }
  run.pairRest = 0
  playUntil(run, () => lead.mood === "windup" && !!lead.bond)
  play(run, {}, 3)
  return { lead, mate }
}
/** Both are at ease again, and have to rest before the next time. */
const isOver = (run: Run, ...both: Foe[]) =>
  both.every(({ bond, attack }) => !bond && !attack) && run.pairRest > 60

describe("two foes that charge together", () => {
  it.each(Object.keys(DEEDS))("are broken off by %s", (deed) => {
    const [hero, act] = DEEDS[deed]
    const run = alone(hero)
    const { lead, mate } = pincers(run)
    act(run, lead)
    playUntil(run, () => isOver(run, lead, mate), {}, 45)
    expect(lead.mood).not.toBe("strike")
    expect(mate.mood).not.toBe("strike")
  })

  it("are broken off if a flower catches the one that follows", () => {
    const run = alone("foxglove")
    const { lead, mate } = pincers(run)
    plantAt(run, mate)
    playUntil(run, () => isOver(run, lead, mate), {}, 10)
  })

  it("are broken off if one of them falls to a knack", () => {
    const run = alone("miller")
    const { lead, mate } = pincers(run)
    lead.health = 1
    hurtFoe(run, lead, 10, 1, { kind: "knack" })
    playUntil(run, () => isOver(run, mate), {}, 30)
  })

  it("don't find each other while one of them is without its trick", () => {
    const run = alone("magpie")
    const lead = put(run, "candleback", 5)
    const mate = put(run, "candleback", -5)
    const lasts = 300
    knackIn(run, "magpie").robbed[lead.id] = { steps: 300, lasts, until: 300 }
    run.pairRest = 0
    for (let i = 0; i < 290; i += 1) {
      // They stand right for it all the time.
      for (const foe of [lead, mate]) {
        if (foe.mood === "idle") foe.moodSteps = Math.max(foe.moodSteps, 9)
      }
      play(run, {}, 1)
      expect(lead.bond).toBeNull()
    }
  })
})

describe("a foe that is stopped by a knack", () => {
  it("lets others have their turn, however long it had waited", () => {
    const run = alone("foxglove")
    const held = put(run, "sloshpot", 5)
    const other = put(run, "sloshpot", -5)
    plantAt(run, held)
    playUntil(run, () => held.stunSteps > 0)
    held.waited = 500
    other.moodSteps = 200
    playUntil(run, () => other.mood === "windup", {}, 20)
    expect(held.stunSteps).toBeGreaterThan(0)
  })

  it("gives up its turn at the ring of the bell, though it is heavy", () => {
    const run = alone("bellguard")
    const moon = put(run, "moonbob", 3, 2)
    Object.assign(moon, { mood: "windup", moodSteps: 3 })
    DEEDS["the ring of the bell"][1](run, moon)
    expect(moon.stunSteps).toBeGreaterThan(0)
    expect(moon.mood).toBe("idle")
    expect(foesOf(run)).toContain(moon)
  })
})
