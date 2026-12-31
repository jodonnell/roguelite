import { describe, expect, it } from "vitest"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil, withIdea } from "../play"
import { crabIn, meetAgain } from "./tollcrabMeets"

describe("a tollcrab that remembers the family", () => {
  it("fights as ever without an idea", () => {
    const fight = (run: Run) => {
      run.hero.safeSteps = 10_000
      play(run, {}, 900)
      const { mind: _, ...crab } = crabIn(run)
      return { crab, shots: run.shots, random: run.random }
    }
    const known = atBoss("bellChamber", { beaten: { bellChamber: 2 } })
    expect(fight(withIdea(known, null))).toEqual(fight(atBoss("bellChamber")))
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
})
