import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { weaponNames, weaponOf } from "@/src/sim/weapons/rack"
import { isFree } from "./look"
import { play, playUntil, runIn } from "./play"
import { standIn } from "./standIn"
import { wield } from "./weapons/wield"

const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.......@......................#
################################
`
/** The next ledge is at most so far up. */
const LEDGE = 3 * CELL

const heroNames = Object.keys(heroes) as HeroName[]

const standing = (hero: HeroName = "bellguard", stats = {}) => {
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = runIn(HALL, { heir, stats: { ...heroes[hero].stats, ...stats } })
  run.hero.safeSteps = 1e6
  return run
}

/** Puts a foe so far over the feet of the hero and ahead of it, which does nothing. */
const over = (
  run: Run,
  up = LEDGE,
  ahead = 0,
  kind: Foe["kind"] = "candleback",
) => {
  const { x, y, facing } = run.hero
  const made = createFoe(kind, 1, x + ahead * facing, y - up)
  const foe = kind === "candleback" ? standIn(made) : made
  Object.assign(foe, { health: 10_000, mood: "rest", moodSteps: -10_000 })
  run.rooms[run.at].foes = [foe]
  return foe
}

/** Plays on with a foe kept where it is, as if there were a ledge. */
const playUnder = (run: Run, keys: Partial<Input>, steps: number) => {
  const [foe] = run.rooms[run.at].foes
  const { x, y } = foe
  for (let i = 0; i < steps; i += 1) {
    if (run.rooms[run.at].foes.includes(foe)) {
      Object.assign(foe, { x, y, vx: 0, vy: 0 })
    }
    play(run, keys, 1)
  }
}

/** Whether a blow with these keys gets to that foe. */
const gets = (run: Run, keys: Partial<Input>) => {
  const foe = over(run)
  playUnder(run, { ...keys, attack: true }, 1)
  playUnder(run, keys, 90)
  return foe.health < 10_000
}

describe("holding up and attacking", () => {
  it.each(heroNames)("gets the %s whoever is on the next ledge", (hero) => {
    expect(gets(standing(hero), { up: true })).toBe(true)
  })

  it.each(weaponNames.map((name) => [name, weaponOf(name).hero] as const))(
    "does so with the %s of the %s",
    (weapon) => {
      expect(gets(wield(weapon, HALL), { up: true })).toBe(true)
    },
  )

  it("is what gets there, and not the usual blow", () => {
    expect(gets(standing(), {})).toBe(false)
  })

  it.each(heroNames)("works for the %s in the air as well", (hero) => {
    const run = standing(hero)
    play(run, { jump: true }, 6)
    expect(run.hero.isGrounded).toBe(false)
    expect(gets(run, { up: true })).toBe(true)
  })

  // The bees sting whoever is pointed at, wherever that is.
  const swinging = heroNames.filter((hero) => hero !== "beekeeper")
  it.each(swinging)("takes what the weapon of the %s takes", (hero) => {
    const lost = (keys: Partial<Input>, up: number, ahead: number) => {
      const run = standing(hero)
      const foe = over(run, up, ahead)
      playUnder(run, { ...keys, attack: true }, 1)
      playUnder(run, keys, 60)
      return Math.round(10_000 - foe.health)
    }
    const usual = [1, 2, 3, 4].map((cells) => lost({}, 0, cells * CELL))
    expect(lost({ up: true }, LEDGE, 0)).toBeGreaterThanOrEqual(
      // His heels kick harder than he strikes.
      hero === "warhorse" ? heroes[hero].stats.damage : Math.max(...usual),
    )
  })

  it("gets who is over and a little before the hero, but not far ahead", () => {
    const lost = (ahead: number) => {
      const run = standing()
      const foe = over(run, 2 * CELL, ahead)
      playUnder(run, { up: true, attack: true }, 1)
      playUnder(run, {}, 20)
      return 10_000 - foe.health
    }
    expect(lost(1.3 * CELL)).toBeGreaterThan(0)
    expect(lost(-1.6 * CELL)).toBe(0)
    expect(lost(2.6 * CELL)).toBe(0)
  })
})

describe("the keys of a blow upwards", () => {
  /** Whether what begins with these keys, step after step, has gone up. */
  const goesUp = (run: Run, ...keys: Partial<Input>[]) => {
    for (const held of keys) play(run, held, 1)
    playUntil(run, ({ hero }) => hero.swings > 0)
    playUntil(run, isFree)
    return run.hero.isHigh
  }

  it("may come one a little after the other", () => {
    const both = { up: true, attack: true }
    expect(goesUp(standing(), { up: true }, both)).toBe(true)
    expect(goesUp(standing(), { attack: true }, both)).toBe(true)
  })

  it("may come before the blow can begin, and be let go by then", () => {
    const run = standing()
    play(run, { attack: true }, 1)
    const { swings } = run.hero
    playUntil(run, ({ hero, stats }) => {
      const { windup, active, recovery } = stats
      return hero.moveSteps >= windup + active + recovery - 4
    })
    play(run, { up: true, attack: true }, 1)
    playUntil(run, ({ hero }) => hero.swings > swings)
    expect(run.hero.isHigh).toBe(true)
  })

  it("leave the next blow as it is", () => {
    const run = standing()
    expect(goesUp(run, { up: true, attack: true })).toBe(true)
    play(run, { attack: true }, 1)
    expect(run.hero.isHigh).toBe(false)
  })

  it("still are a plunge with down held in the air", () => {
    const run = standing()
    play(run, { jump: true }, 10)
    play(run, { down: true, attack: true }, 1)
    expect(run.hero.move).toBe("plunge")
  })

  it("go up with what springs in the air as well", () => {
    const run = wield("steeple", HALL)
    play(run, { jump: true }, 10)
    play(run, { up: true, attack: true }, 1)
    expect(run.hero.move).toBe("swing")
  })
})

describe("how a blow upwards feels", () => {
  /** How high a hero is in each step of a jump in which it does this. */
  const flight = (keys: Partial<Input>, hero: HeroName, isMet = false) => {
    const run = standing(hero)
    play(run, { jump: true }, 12)
    const heights: number[] = []
    for (let i = 0; i < 24; i += 1) {
      if (isMet) over(run, run.hero.height + 20)
      play(run, i % 2 ? {} : keys, 1)
      heights.push(run.hero.y)
    }
    return heights
  }
  const up = { up: true, attack: true }

  // She hangs in the air with each light, whichever way that goes.
  it.each(heroNames.filter((hero) => hero !== "foxglove"))(
    "neither holds the %s up in the air nor pulls it down",
    (hero) => {
      expect(flight(up, hero)).toEqual(flight({}, hero))
      const met = flight(up, hero, true)
      // What stops for a hit is behind, and never ahead.
      expect(met.at(-1)).toBeLessThanOrEqual(flight({}, hero).at(-1) ?? 0)
    },
  )

  it("carries nobody ahead", () => {
    for (const hero of heroNames) {
      const run = standing(hero)
      const { x } = run.hero
      play(run, up, 1)
      play(run, {}, 40)
      expect(run.hero.x).toBe(x)
    }
  })

  it("throws up who stands there, but not who is in the air already", () => {
    const run = standing()
    const foe = over(run, 0, 1.1 * CELL)
    foe.isGrounded = true
    play(run, up, 1)
    playUntil(run, () => foe.health < 10_000)
    expect(foe.vy).toBeLessThan(0)
    let top = 0
    for (let i = 0; i < 400; i += 1) {
      foe.x = run.hero.x + CELL
      play(run, i % 2 ? up : {}, 1)
      top = Math.max(top, run.hero.y - foe.y)
      if (foe.isGrounded) return
    }
    throw new Error("It never came down")
  })

  it("moves no lord otherwise than any blow does", () => {
    const lords = (Object.keys(foes) as FoeName[]).filter(
      (kind) => foes[kind].isBoss,
    )
    expect(lords.length).toBeGreaterThan(5)
    for (const kind of lords) {
      const [usual, high] = [false, true].map((isHigh) => {
        const run = standing()
        const foe = over(run, 0, 1.1 * CELL, kind)
        foe.isGrounded = true
        hurtFoe(run, foe, 1, 1, { kind: "swing", isHigh })
        return foe.vy
      })
      expect([kind, high]).toEqual([kind, usual])
    }
  })
})
