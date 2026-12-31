import { describe, expect, it } from "vitest"
import type { Input } from "@/src/sim/input"
import { castsOf, freshSpell } from "@/src/sim/conjure"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { heroes, type HeroName } from "@/src/sim/heroes"
import type { SpellName } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { cast, deedsOf, thingsOf } from "../spells/cast"
import { alone, foesOf, knackIn, put } from "./arena"
import { DEEDS, plantAt, sewn, shoot, whatOf } from "./deeds"

/* Found spells are on a key of their own, next to that of the knack. */

const names = Object.keys(heroes) as HeroName[]
const isCalm = (run: Run) => run.hero.move === "free" && run.freeze === 0

const holding = (hero: HeroName, spell: SpellName): Run => {
  const run = alone(hero)
  run.spell = freshSpell(spell)
  return run
}
/** It stands there, and does nothing by itself. */
const still = (foe: Foe) =>
  Object.assign(foe, { mood: "rest", moodSteps: -100_000 })
/** What a foe has lost. */
const lossOf = ({ health }: Foe) => 10_000 - health

describe.each(names)("the %s with a found spell", (hero) => {
  it("casts it with one key, and uses its knack with the other", () => {
    const run = holding(hero, "springCabbage")
    const spelled = cast(run)
    expect(deedsOf(spelled)).toContain("cast")
    expect(whatOf(spelled)).toEqual([])
    playUntil(run, isCalm)
    const used = play(run, { spell: true }, 3)
    used.push(...play(run, {}, 30))
    expect(whatOf(used).length).toBeGreaterThan(0)
    expect(deedsOf(used)).not.toContain("cast")
  })
})

describe("Encore", () => {
  /** One blow at a foe, and all that comes of it. */
  const strikeOnce = (run: Run) => {
    cast(run)
    playUntil(run, isCalm)
    const events = play(run, { attack: true }, 1)
    events.push(...play(run, {}, 60))
    return events
  }

  it("strikes once more where a blow has charged with the bell", () => {
    const run = holding("bellguard", "encore")
    const foe = still(put(run, "sloshpot", 1.5))
    // So that it stays where it is hit.
    foe.heldSteps = 1000
    Object.assign(knackIn(run, "bellguard"), { tolls: 1, tollSteps: 999 })
    Object.assign(run.hero, { chain: 2, chainLeft: 999 })
    const events = strikeOnce(run)
    expect(whatOf(events).filter((what) => what === "mighty 1")).toHaveLength(1)
    expect(events.filter(({ type }) => type === "foeHit")).toHaveLength(2)
  })

  it("strikes once more after the riposte of the grandmother", () => {
    const run = holding("grandmother", "encore")
    const foe = put(run, "sloshpot", 2)
    cast(run)
    playUntil(run, isCalm)
    still(foe)
    play(run, { dash: true }, 1)
    const events = play(run, { attack: true }, 1)
    events.push(...play(run, {}, 20))
    expect(whatOf(events)).toContain("riposte")
    expect(thingsOf(run, "echo")).toHaveLength(1)
  })

  it("doesn't take it for a blow when the bell comes down in one", () => {
    const run = holding("bellguard", "encore")
    cast(run)
    playUntil(run, isCalm)
    play(run, { attack: true }, 1)
    play(run, { spell: true }, 20)
    expect(run.conjured.map(({ look }) => look)).toEqual(["baton"])
  })

  it("doesn't have a foe pay the magpie twice for one blow", () => {
    const run = holding("magpie", "encore")
    const foe = still(put(run, "sloshpot", 1.4))
    foe.heldSteps = 1000
    knackIn(run, "magpie").debts[foe.id] = { blows: 8, rest: 0 }
    const events = strikeOnce(run)
    expect(whatOf(events).filter((what) => what === "fine")).toHaveLength(1)
  })
})

describe("Take It Back", () => {
  it("can be cast out of the bell, right after a hurt", () => {
    const run = holding("bellguard", "takeItBack")
    const foe = still(put(run, "sloshpot", 6))
    const { hero } = run
    hero.safeSteps = 0
    shoot(run)
    play(run, {}, 1)
    const { health } = hero
    // He ducks as soon as he can.
    playUntil(run, isCalm)
    play(run, { spell: true }, 3)
    expect(hero.move).toBe("knack")
    expect(deedsOf(cast(run, { spell: true }))).toContain("worked")
    expect(hero.health).toBeGreaterThan(health)
    expect(knackIn(run, "bellguard").bell).toBe("down")
    playUntil(run, () => lossOf(foe) > 0)
  })

  it("costs nothing in the bell if nothing was lost", () => {
    const run = holding("bellguard", "takeItBack")
    play(run, { spell: true }, 3)
    expect(deedsOf(cast(run, { spell: true }))).toEqual(["failed"])
    expect(castsOf(run)).toBe(1)
  })

  it("has nothing to take back of what the bell has caught", () => {
    const run = holding("bellguard", "takeItBack")
    DEEDS["the ring of the bell"][1](run, put(run, "sloshpot", 6))
    play(run, {}, 2)
    expect(thingsOf(run, "splinters")).toEqual([])
  })
})

describe("a foe in the frame of Still Life", () => {
  /** What the hero's knack does to it is over when the frame lets go. */
  const framed = (hero: HeroName, aside = 2.5) => {
    const run = alone(hero)
    const foe = still(put(run, "sloshpot", aside))
    foe.heldSteps = 150
    return { run, foe, x: foe.x }
  }

  it.each(Object.keys(DEEDS))("isn't moved by %s", (deed) => {
    const [hero, act] = DEEDS[deed]
    const { run, foe, x } = framed(hero)
    act(run, foe)
    playUntil(run, () => {
      if (foe.heldSteps > 0) expect(foe.x).toBe(x)
      return foe.heldSteps === 0
    })
    expect(foesOf(run)).toContain(foe)
  })

  it("isn't drawn along by the moon", () => {
    const { run, foe, x } = framed("magpie", 5)
    const moon = { trinket: "moon" as const, x: foe.x + 200, y: foe.y - 60 }
    knackIn(run, "magpie").lying.push({ ...moon, age: 0 })
    play(run, {}, 40)
    expect(foe.x).toBe(x)
  })

  it("isn't caught by a flower as well, which would be wasted", () => {
    const { run, foe } = framed("foxglove", 5)
    plantAt(run, foe)
    play(run, {}, 5)
    expect(knackIn(run, "foxglove").flowers[0].foe).toBeNull()
    foe.heldSteps = 0
    play(run, {}, 5)
    expect(knackIn(run, "foxglove").flowers[0].foe).toBe(foe.id)
  })

  it("is what the grandmother flies to", () => {
    const { run, foe } = framed("grandmother", 7)
    sewn(run, foe)
    const { x } = run.hero
    play(run, { spell: true }, 1)
    playUntil(run, () => knackIn(run, "grandmother").pull === null)
    expect(run.hero.x - x).toBeGreaterThan(3 * CELL)
  })

  it("strikes nobody, so there is nothing to answer", () => {
    const { run, foe } = framed("grandmother", 2)
    foe.mood = "strike"
    const events = play(run, { attack: true }, 1)
    events.push(...play(run, {}, 12))
    expect(lossOf(foe)).toBeGreaterThan(0)
    expect(whatOf(events)).not.toContain("riposte")
  })
})

describe("the witch", () => {
  it("keeps two casts ready, and neither the garden nor a seed takes one", () => {
    const run = holding("foxglove", "springCabbage")
    if (run.spell) run.spell.effort *= 2
    play(run, { spell: true }, 2)
    play(run, {}, 30)
    expect(knackIn(run, "foxglove").flowers).toHaveLength(1)
    expect(castsOf(run)).toBe(2)
    for (const left of [1, 0]) {
      expect(deedsOf(cast(run))).toContain("cast")
      expect(castsOf(run)).toBe(left)
      playUntil(run, isCalm)
    }
    expect(deedsOf(cast(run))).toEqual(["failed"])
  })

  it("fights for them with her lights, and not with her fireflies", () => {
    const fought = (keys: Partial<Input>) => {
      const run = holding("foxglove", "springCabbage")
      if (run.spell) run.spell.effort = 0
      const foe = still(put(run, "sloshpot", 5))
      play(run, keys, 1)
      // She is there now, and what she has left behind comes after her.
      if (keys.dash) foe.x = run.hero.x + 60
      play(run, {}, 90)
      expect(lossOf(foe)).toBeGreaterThan(0)
      return castsOf(run)
    }
    expect(fought({ attack: true })).toBeGreaterThan(0)
    expect(fought({ dash: true })).toBe(0)
  })
})
