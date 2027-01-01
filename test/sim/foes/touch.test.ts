import { type FoeName, foes } from "@/src/sim/foes"
import type { Foe, Mood } from "@/src/sim/foes/foe"
import { touchFoes } from "@/src/sim/hurt"
import { createFoe, hurtsByTouch, isRed, kindOf } from "@/src/sim/stepFoes"
import { newRun } from "../play"

const common = (Object.keys(foes) as FoeName[]).filter(
  (name) => !kindOf(name).isBoss,
)

/** Those that do all their harm in another way, or none. */
const HARMLESS: readonly FoeName[] = ["glimmer", "lumbago", "tureen"]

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

  it.each(common)("hurts while it attacks: %s", (name) => {
    expect(lossBy(name, "strike") > 0).toBe(!HARMLESS.includes(name))
  })
})

describe("the red of a common foe", () => {
  const isRedAs = (name: FoeName, mood: Mood, change: Partial<Foe> = {}) =>
    isRed(Object.assign(createFoe(name, 1, 0, 0), { mood }, change))

  it.each(common)(
    "is there as long as its touch warns or hurts: %s",
    (name) => {
      const does = !HARMLESS.includes(name)
      expect(isRedAs(name, "windup")).toBe(does)
      expect(isRedAs(name, "strike")).toBe(does)
      expect(isRedAs(name, "idle")).toBe(false)
      expect(isRedAs(name, "rest")).toBe(false)
    },
  )

  it("is gone from one that is kept from doing harm", () => {
    for (const change of [
      { heldSteps: 9 },
      { dazedSteps: 9 },
      { safeSteps: 9 },
      { isAsleep: true },
    ]) {
      const foe = createFoe("biter", 1, 0, 0)
      Object.assign(foe, { mood: "strike" }, change)
      expect(hurtsByTouch(foe)).toBe(false)
      expect(isRed(foe)).toBe(false)
    }
  })
})
