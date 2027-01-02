import { describe, expect, it } from "vitest"
import { playUntil } from "../play"
import { foesOf, give, knackOf, magpieIn, pressKnack } from "./magpie"

describe("the clapper", () => {
  const ringIn = (floor: string) => {
    const run = magpieIn(floor)
    for (const foe of foesOf(run)) {
      foe.mood = "windup"
      foe.moodSteps = 0
      foe.isWarded = true
      // They would run off, and into it.
      foe.vx = 0
    }
    give(run, "bell")
    pressKnack(run)
    playUntil(run, () => knackOf(run).thrown.length === 0)
    return foesOf(run)
  }

  it("dazes all that are near when it rings, and breaks their wards", () => {
    const foes = ringIn("#...@.....c..c....#")
    expect(foes).toHaveLength(2)
    for (const foe of foes) {
      expect(foe).toMatchObject({ mood: "idle", isWarded: false })
      expect(foe.stunSteps).toBeGreaterThan(0)
    }
  })

  it("isn't heard far away", () => {
    const [near, far] = ringIn("#...@.....c................c#")
    expect(near.stunSteps).toBeGreaterThan(0)
    expect(far.stunSteps).toBe(0)
  })

  it("throws the boss out of an attack that it was about to do", () => {
    const run = magpieIn("#...@..........X..........#")
    const [boss] = foesOf(run)
    Object.assign(boss, { mood: "windup", attack: "toll", moodSteps: 0 })
    give(run, "bell")
    pressKnack(run)
    playUntil(run, () => boss.mood !== "windup")
    // It is no longer about to, and has not done it either.
    expect(boss.mood).toBe("idle")
  })
})
