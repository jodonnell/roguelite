import { type FoeName, foes } from "@/src/sim/foes"
import type { Foe, Mood } from "@/src/sim/foes/foe"
import { touchFoes } from "@/src/sim/hurt"
import { createFoe, hurtsByTouch, isRed, kindOf } from "@/src/sim/stepFoes"
import { newRun, play } from "../play"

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

describe("a common foe that has struck", () => {
  /** It is as slow as somebody who walks. */
  const WALKS = 4
  /** What it has to come to a halt in. */
  const HALTS_IN = 5

  it.each(common)("runs through nobody afterwards: %s", (name) => {
    const run = newRun()
    const { hero } = run
    const foe = createFoe(name, 1, hero.x + 150, hero.y)
    const room = run.rooms[run.at]
    room.foes = [foe]
    let wasStriking = false
    for (let step = 0; step < 900 && room.foes.includes(foe); step += 1) {
      Object.assign(hero, { safeSteps: 9, health: 50 })
      play(run, {}, 1)
      if (foe.mood === "strike") wasStriking = true
      // It may walk off to fetch what it has thrown.
      const isSkidding =
        wasStriking && foe.mood === "rest" && foe.attack !== "fetch"
      if (!isSkidding || foe.moodSteps !== HALTS_IN) continue
      // A wall may throw it back, but it doesn't run on.
      expect((foe.x - foe.wasX) * foe.facing).toBeLessThan(WALKS)
    }
  })
})

describe("a common foe that loses its patience", () => {
  const AWAY = 200
  /** In how many steps it warns of its next attack. */
  const warnsAfter = (
    name: FoeName,
    { away = AWAY, ...change }: Partial<Foe> & { away?: number } = {},
  ) => {
    const run = newRun()
    const { hero } = run
    const foe = createFoe(name, 1, hero.x + away, hero.y)
    Object.assign(foe, { strikes: 1 }, change)
    run.rooms[run.at].foes = [foe]
    const began = run.step
    play(run, {}, 300, () => foe.mood === "windup")
    return run.step - began
  }

  it.each(["sloshpot", "omnibus", "pewter"] as const)(
    "comes back sooner once it was hit: %s",
    (name) => {
      const usual = warnsAfter(name)
      expect(warnsAfter(name, { isNicked: true })).toBeLessThan(0.75 * usual)
    },
  )

  it.each(["sloshpot", "omnibus", "pewter"] as const)(
    "attacks sooner if somebody runs into it: %s",
    (name) => {
      expect(warnsAfter(name, { away: 10 })).toBeLessThan(
        0.75 * warnsAfter(name),
      )
    },
  )
})
