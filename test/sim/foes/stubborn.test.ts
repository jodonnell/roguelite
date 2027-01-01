import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { isStubborn } from "@/src/sim/foes/stubborn"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const ROOM = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#.............@..............#
##############################
`
const MANY = 12

const facing = () => {
  const run = runIn(ROOM)
  run.hero.safeSteps = 1e5
  const foe = createFoe("sloshpot", 1, run.hero.x + 170, run.hero.y)
  foe.health = 1e6
  run.rooms[run.at].foes = [foe]
  play(run, {}, 2)
  return { run, foe }
}

/** Hits it as soon as it has come to itself, and tells what happened by that. */
const hit = (run: Run, foe: Foe) => {
  playUntil(run, () => foe.stunSteps === 0, {}, STEPS_PER_SECOND)
  run.events = []
  hurtFoe(run, foe, 1, 1, { isMighty: true })
  return run.events
}

const hitUntilStubborn = (run: Run, foe: Foe) => {
  for (let i = 0; i < MANY; i += 1) {
    const events = hit(run, foe)
    if (isStubborn(foe)) return events
  }
  throw new Error("It reels without end")
}

describe("a foe that has reeled often enough", () => {
  it("says so once, at the blow with which it begins", () => {
    const { run, foe } = facing()
    const events = hitUntilStubborn(run, foe)
    expect(events).toContainEqual(
      expect.objectContaining({ type: "stubborn", foe: foe.id }),
    )
    const more = hit(run, foe).map(({ type }) => type)
    expect(more).not.toContain("stubborn")
  })

  it("is told apart by a blow that no longer stops it", () => {
    const { run, foe } = facing()
    const first = hit(run, foe).find(({ type }) => type === "foeHit")
    expect(first).not.toHaveProperty("isBorne")
    hitUntilStubborn(run, foe)
    const next = hit(run, foe).find(({ type }) => type === "foeHit")
    expect(next).toHaveProperty("isBorne", true)
    expect(foe.stunSteps).toBe(0)
  })

  it("is as it was once it has struck", () => {
    const { run, foe } = facing()
    hitUntilStubborn(run, foe)
    playUntil(run, () => foe.mood === "strike", {}, 5 * STEPS_PER_SECOND)
    expect(foe.mood).toBe("strike")
    expect(isStubborn(foe)).toBe(false)
  })
})
