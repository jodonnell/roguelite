import { describe, expect, it } from "vitest"
import { ideaFor } from "@/src/sim/foes/tollcrabIdeas"
import { tollcrab } from "@/src/sim/foes/tollcrab"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil } from "../play"
import { crabIn, meetAgain } from "./tollcrabMeets"

/** What it thinks of in many fights with a family that has beaten it so often. */
const thoughts = (beaten: number) => {
  const run = atBoss("bellChamber")
  run.left = { hasWon: false, beaten: [beaten] }
  return Array.from({ length: 200 }, (_, i) => ideaFor({ ...run, random: i }))
}

describe("a tollcrab that remembers the family", () => {
  it("has no idea until it was beaten twice", () => {
    for (const beaten of [0, 1]) {
      expect(new Set(thoughts(beaten))).toEqual(new Set([null]))
    }
    expect(ideaFor(atBoss("bellChamber"))).toBeNull()
  })

  it("has one about every second time from then on", () => {
    const all = thoughts(2)
    const without = all.filter((idea) => idea === null).length
    expect(without).toBeGreaterThan(all.length / 3)
    expect(without).toBeLessThan((2 * all.length) / 3)
    expect(new Set(all)).toEqual(new Set([null, "guest", "echo"]))
  })

  it("only thinks in its own hall", () => {
    const run = meetAgain("guest")
    expect(ideaFor({ ...run, at: run.castle.start })).toBeNull()
  })

  it("fights as ever without one", () => {
    const fight = (run: Run) => {
      run.hero.safeSteps = 10_000
      play(run, {}, 900)
      const { mind: _, ...crab } = crabIn(run)
      return { crab, shots: run.shots, random: run.random }
    }
    const again = meetAgain(null)
    const first = meetAgain(null)
    first.left = undefined
    expect(fight(again)).toEqual(fight(first))
  })

  it.each(["guest", "echo"] as const)(
    "says so as it lands, before it does anything: %s",
    (idea) => {
      const run = meetAgain(idea)
      const events = playUntil(run, () => crabIn(run).mood === "windup")
      const said = events.filter(({ type }) => type === "antic")
      expect(said).toEqual([expect.objectContaining({ what: idea })])
    },
  )

  it.each(["guest", "echo"] as const)("pays a little more for: %s", (idea) => {
    const paid = (run: Run) => {
      const crab = crabIn(run)
      playUntil(run, () => crab.mood === "windup")
      Object.assign(crab, { mood: "rest", safeSteps: 0 })
      hurtFoe(run, crab, crab.health, 1)
      return run.rooms[run.at].loot.reduce((sum, { value }) => sum + value, 0)
    }
    const [usual, more] = [paid(meetAgain(null)), paid(meetAgain(idea))]
    expect(more).toBeGreaterThan(usual)
    expect(more - usual).toBeLessThan(tollcrab.gold / 2)
  })
})
