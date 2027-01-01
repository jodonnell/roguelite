import { type FoeName, foes } from "@/src/sim/foes"
import { kindOf } from "@/src/sim/stepFoes"
import { touchFoes } from "@/src/sim/hurt"
import { createFoe } from "@/src/sim/stepFoes"
import type { Mood } from "@/src/sim/foes/foe"
import { newRun } from "../play"

const common = (Object.keys(foes) as FoeName[]).filter(
  (name) => !kindOf(name).isBoss,
)

/** What the hero loses by standing in a foe that is at this. */
const lossBy = (name: FoeName, mood: Mood) => {
  const run = newRun()
  const { hero } = run
  const foe = createFoe(name, 1, hero.x, hero.y)
  Object.assign(foe, { mood, moodSteps: 10 })
  run.rooms[run.at].foes = [foe]
  Object.assign(hero, { safeSteps: 0, moths: 0 })
  const before = hero.health
  touchFoes(run)
  return before - hero.health
}

describe("the touch of a common foe", () => {
  it.each(common)("does no harm unless it attacks: %s", (name) => {
    for (const mood of ["idle", "windup", "rest"] as const)
      expect(lossBy(name, mood), mood).toBe(0)
  })

  it("hurts while it attacks", () => {
    const harmful = common.filter((name) => lossBy(name, "strike") > 0)
    expect(harmful.length).toBeGreaterThan(common.length / 2)
  })
})
