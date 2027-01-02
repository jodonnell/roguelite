import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import type { FoeName } from "@/src/sim/foes"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { landsApart, mayBegin, turnsIn } from "@/src/sim/turns"
import { play, runIn } from "./play"
import { foesOf } from "./look"

const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............@...............#
################################
`

/** A room with these foes around the hero, which nothing hurts. */
const fight = (names: readonly FoeName[]) => {
  const run = runIn(HALL)
  const { hero } = run
  hero.safeSteps = 1e6
  run.rooms[run.at].foes = names.map((name, i) => {
    const way = i % 2 ? 1 : -1
    const foe = createFoe(name, i, hero.x + way * (4 + i) * CELL, hero.y)
    foe.facing = way > 0 ? -1 : 1
    return foe
  })
  return run
}

type Begun = Readonly<{ foe: Foe; step: number }>

/** Two that do something together have one turn between them. */
const isLed = ({ bond }: Foe) => !!bond && !bond.isLead

/** Notes when each foe begins its wind-ups and its strikes. */
const watch = (run: Run, steps: number) => {
  const windups: Begun[] = []
  const strikes: Begun[] = []
  let most = 0
  for (let step = 0; step < steps; step += 1) {
    const before = foesOf(run).map(({ mood }) => mood)
    play(run, {}, 1)
    foesOf(run).forEach((foe, i) => {
      if (foe.mood === before[i] || isLed(foe)) return
      if (foe.mood === "windup") windups.push({ foe, step })
      if (foe.mood === "strike") strikes.push({ foe, step })
    })
    most = Math.max(
      most,
      foesOf(run).filter((foe) => foe.mood === "windup" && !isLed(foe)).length,
    )
  }
  return { windups, strikes, most }
}

const longestGap = (begun: readonly Begun[]) =>
  Math.max(...begun.slice(1).map(({ step }, i) => step - begun[i].step))

const CROWDS: readonly (readonly FoeName[])[] = [
  ["candleback", "candleback", "biter"],
  ["sloshpot", "sloshpot", "sloshpot", "sloshpot"],
  ["biter", "candleback", "sloshpot", "biter", "candleback", "sloshpot"],
  ["leaflet", "leaflet", "leaflet", "leaflet", "leaflet", "leaflet"],
  ["overdue", "omnibus", "biter", "puddlewick"],
]

describe("two large ones of a kind", () => {
  it.each<FoeName>(["buttress", "rodomontade"])(
    "never ask for the same answer at two places at once: %s",
    (name) => {
      const run = fight([name, name, name, name])
      const { hero } = run
      let strikes = 0
      for (let step = 0; step < 1500; step += 1) {
        hero.safeSteps = 1e6
        play(run, {}, 1)
        const isAtIt = ({ mood }: Foe) => mood === "windup" || mood === "strike"
        const busy = foesOf(run).filter(isAtIt)
        if (busy.some(({ mood }) => mood === "strike")) strikes += 1
        expect(busy.length).toBeLessThan(2)
      }
      expect(strikes).toBeGreaterThan(0)
    },
  )
})

describe.each(CROWDS.map((names) => [names.join(", "), names] as const))(
  "the foes %s",
  (_, names) => {
    it("don't all wind up at once", () => {
      const { most } = watch(fight(names), 1500)
      expect(most).toBeGreaterThan(0)
      expect(most).toBeLessThanOrEqual(turnsIn(names.length))
      expect(turnsIn(names.length)).toBeLessThan(names.length)
    })

    it("never begin to strike at the same moment", () => {
      const { strikes } = watch(fight(names), 1500)
      expect(strikes.length).toBeGreaterThan(3)
      strikes.slice(1).forEach(({ step }, i) => {
        expect(step - strikes[i].step).toBeGreaterThanOrEqual(landsApart())
      })
    })

    it("each get their turn", () => {
      const run = fight(names)
      const { strikes } = watch(run, 2400)
      const struck = new Set(strikes.map(({ foe }) => foe.id))
      expect(struck.size).toBe(names.length)
    })

    it("don't leave the hero alone for long", () => {
      const run = fight(names)
      watch(run, 200)
      const { windups } = watch(run, 1500)
      expect(longestGap(windups)).toBeLessThan(3 * STEPS_PER_SECOND)
    })
  },
)

describe("two foes that stand in each other", () => {
  const nearEachOther = () => {
    const run = fight(["candleback", "puddlewick", "sloshpot", "sloshpot"])
    const [one, other] = foesOf(run)
    Object.assign(other, { x: one.x, facing: one.facing })
    return { run, one, other }
  }

  it("don't wind up at the same time", () => {
    const { run, one, other } = nearEachOther()
    Object.assign(one, { mood: "windup", moodSteps: 20 })
    expect(mayBegin(other, run)).toBe(false)
    other.x += one.width
    expect(mayBegin(other, run)).toBe(true)
  })

  it("don't keep the others waiting meanwhile", () => {
    const { run, one, other } = nearEachOther()
    Object.assign(one, { mood: "windup", moodSteps: 20 })
    other.waited = 100
    expect(mayBegin(foesOf(run)[3], run)).toBe(true)
  })
})

describe("a foe that waits for its turn", () => {
  const lone = (name: FoeName) => {
    const run = fight([name])
    return { run, foe: foesOf(run)[0] }
  }

  it("goes at once if there is no other", () => {
    const { run, foe } = lone("sloshpot")
    const { windups } = watch(run, 300)
    expect(windups.length).toBeGreaterThan(1)
    expect(foe.waited).toBe(0)
  })

  it("tells that it waits, and goes before those that came later", () => {
    const run = fight(["sloshpot", "sloshpot", "sloshpot"])
    const [busy, late, early] = foesOf(run)
    busy.mood = "windup"
    // They are in nobody's way.
    busy.x = run.hero.x + 10 * CELL
    early.moodSteps = 1000
    play(run, {}, 5)
    late.moodSteps = 1000
    play(run, {}, 5)
    expect(early.waited).toBeGreaterThan(late.waited)
    expect(late.waited).toBeGreaterThan(0)
    const { windups } = watch(run, 200)
    expect(windups[0].foe).toBe(early)
    expect(early.waited).toBe(0)
  })

  it("doesn't begin inside of one that attacks", () => {
    const run = fight(["sloshpot", "sloshpot", "sloshpot", "sloshpot"])
    const [busy, beside, inside] = foesOf(run)
    setMood(busy, "windup")
    busy.moodSteps = 30
    inside.x = busy.x
    expect(mayBegin(inside, run)).toBe(false)
    expect(mayBegin(beside, run)).toBe(true)
  })

  it("waits for an old lamp too, whose dark does harm", () => {
    const run = fight(["sloshpot", "lumbago"])
    const [pot, lamp] = foesOf(run)
    setMood(lamp, "windup")
    lamp.moodSteps = 30
    expect(mayBegin(pot, run)).toBe(false)
  })
})

it("one of a swarm doesn't begin before somebody large, where it would be lost", () => {
  const run = fight(["sockdolager", "dingle"])
  const [sock, bell] = foesOf(run)
  bell.x = sock.x
  let begun = 0
  for (let step = 0; step < 900; step += 1) {
    const was = bell.mood
    play(run, {}, 1)
    if (was !== "idle" || bell.mood !== "windup") continue
    begun += 1
    const [large, small] = [boxOf(sock), boxOf(bell)]
    const isAmid =
      bell.x > large.left &&
      bell.x < large.right &&
      (small.top + small.bottom) / 2 > large.top &&
      (small.top + small.bottom) / 2 < large.bottom
    expect(isAmid).toBe(false)
  }
  expect(begun).toBeGreaterThan(0)
})
