import { describe, expect, it } from "vitest"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { createLegacy, leftOf } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { doneBy, foesOf, wearing } from "@/test/sim/tricks/wearing"

const HEALTH = 10_000
const sturdy = (run: Run) => {
  const foes = [...foesOf(run)]
  for (const foe of foes) foe.health = HEALTH
  return foes
}

describe("no use crying", () => {
  const spill = (level: number, floor = "#......@.......#") => {
    const run = wearing("spiltMilk", { level, floor })
    const full = run.hero.health
    hurtHero(run, 20, run.hero.x + 10)
    play(run, {}, 60)
    return { run, lost: full - run.hero.health }
  }
  const drink = (run: Run) => {
    const before = run.hero.health
    playUntil(
      run,
      ({ events }) => doneBy(events, "spiltMilk").includes("drunk"),
      { right: true },
    )
    return run.hero.health - before
  }

  it("gives back a part of what a hit took to whoever fetches it", () => {
    const { run, lost } = spill(1)
    const back = drink(run)
    expect(back).toBeGreaterThan(0)
    expect(back).toBeLessThan(lost)
    expect(drink(spill(2).run)).toBeGreaterThan(back)
  })

  it("dries up", () => {
    const { run } = spill(1)
    const { health } = run.hero
    play(run, {}, 240)
    play(run, { right: true }, 60)
    expect(run.hero.health).toBe(health)
  })

  it("makes foes slip at last", () => {
    const isDown = (level: number) => {
      const { run } = spill(level, "#......@.c.....#")
      return foesOf(run)[0].dazedSteps > 0
    }
    expect(isDown(2)).toBe(false)
    expect(isDown(3)).toBe(true)
  })
})

describe("boiling over", () => {
  const boil = (level: number) => {
    const run = wearing("boilingOver", { level, floor: "#.@.c..........#" })
    const [foe] = sturdy(run)
    run.hero.health = 5
    play(run, {}, 1)
    const events = doneBy(run.events, "boilingOver")
    return { run, foe, events }
  }
  const strike = (run: Run, foe = foesOf(run)[0]) => {
    const { health } = foe
    hurtFoe(run, foe, 10, 1, { kind: "swing" })
    return health - foe.health
  }

  it("has the hero hit harder, once in a room", () => {
    const { run, events } = boil(1)
    expect(events).toEqual(["boils"])
    expect(strike(run)).toBeGreaterThan(10)
    run.hero.safeSteps = 1000
    play(run, {}, 600)
    expect(strike(run)).toBe(10)
  })

  it("doesn't as long as the hero is well", () => {
    const run = wearing("boilingOver", { floor: "#.@.c..........#" })
    sturdy(run)
    play(run, {}, 5)
    expect(strike(run)).toBe(10)
  })

  it("steams, and at last blows all away", () => {
    const steamed = (level: number) => {
      const { run, foe } = boil(level)
      play(run, {}, 40)
      return HEALTH - foe.health
    }
    expect(steamed(1)).toBe(0)
    expect(steamed(2)).toBeGreaterThan(0)
    expect(boil(3).foe.vx).toBeGreaterThan(boil(2).foe.vx)
  })
})

describe("old grudges", () => {
  const strike = (level: number, grudges: Run["grudges"]) => {
    const run = wearing("oldGrudges", { level, floor: "#.@.c..........#" })
    const [foe] = sturdy(run)
    run.grudges = grudges
    hurtFoe(run, foe, 10, 1, { kind: "swing" })
    return HEALTH - foe.health
  }
  const { kind } = foesOf(
    wearing("oldGrudges", { floor: "#.@.c..........#" }),
  )[0]
  const others = ["omnibus", "treble", "dingle"] as const

  it("strikes harder at the kind that felled the last one", () => {
    expect(strike(1, [])).toBe(10)
    expect(strike(1, [kind])).toBeGreaterThan(10)
  })

  it("remembers more of them at each level", () => {
    const older = [others[0], kind]
    expect(strike(1, older)).toBe(10)
    expect(strike(2, older)).toBeGreaterThan(10)
    expect(strike(2, [...others, kind])).toBe(10)
    expect(strike(3, [...others, kind])).toBeGreaterThan(10)
  })

  it("knows from the family who did it, the last one first and each only once", () => {
    const legacy = createLegacy(5)
    const felled = (by: (typeof others)[number]) => ({
      gold: 0,
      hasWon: false,
      felledBy: { type: "foe" as const, kind: by, look: null },
    })
    legacy.family = [
      felled("omnibus"),
      felled("treble"),
      felled("omnibus"),
    ] as unknown as typeof legacy.family
    expect(leftOf(legacy)?.grudges).toEqual(["omnibus", "treble"])
  })
})

describe("the whole family", () => {
  const hurt = (level: number) => {
    const run = wearing("wholeFamily", { level, floor: "#.@.c.....c....#" })
    const foes = sturdy(run)
    hurtHero(run, 5, 0)
    const events = play(run, {}, 120)
    return { run, foes, events }
  }
  const strikes = (level: number) =>
    doneBy(hurt(level).events, "wholeFamily").filter((x) => x === "strikes")

  it("strikes back at those who are there when the hero is hurt", () => {
    const { foes } = hurt(1)
    for (const foe of foes) expect(foe.health).toBeLessThan(HEALTH)
  })

  it("comes in greater numbers at each level", () => {
    expect(strikes(2).length).toBeGreaterThan(strikes(1).length)
    expect(strikes(3).length).toBeGreaterThan(strikes(2).length)
  })

  it("comes only once in a room", () => {
    const { run } = hurt(1)
    run.hero.safeSteps = 0
    hurtHero(run, 5, 0)
    expect(doneBy(play(run, {}, 60), "wholeFamily")).toEqual([])
  })
})
