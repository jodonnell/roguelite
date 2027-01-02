import { describe, expect, it } from "vitest"
import { type FindName, findNames, findOf } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { dealCards } from "@/src/sim/finds/offers"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import {
  type AnglerKnack,
  CARRY_STEPS,
  MOST_ON_BOAT,
} from "@/src/sim/heroes/knacks/angler"
import { MOAT } from "@/src/sim/heroes/knacks/boat/load"
import type { Run } from "@/src/sim/state"
import { alone, foesOf, knackIn, put } from "../knacks/arena"
import { whatOf } from "../knacks/deeds"
import { play, playUntil } from "../play"

/*
 * What only the angler is offered: each of these has it use its boat in another way.
 */

const OWN = findNames.filter((name) => findOf(name).hero === "angler")

const start = (...finds: FindName[]) => {
  const run = alone("angler")
  for (const find of finds) giveFind(run, find)
  return run
}
const knackOf = (run: Run): AnglerKnack => knackIn(run, "angler")
const boatOf = (run: Run) => knackOf(run).boat.map(({ look }) => look)
const isFree = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0

const still = (run: Run, kind: FoeName, aside: number, above = 0): Foe => {
  const foe = put(run, kind, aside, above)
  Object.assign(foe, { stunSteps: 1e6, mood: "rest", moodSteps: -1e6 })
  foe.y = run.hero.y - above * CELL
  foe.safeSteps = 0
  return foe
}
const fish = (run: Run, count: number) => {
  playUntil(run, () => boatOf(run).length === count, { spell: true }, 600)
  play(run, {}, 2)
}
const tap = (run: Run, key: "spell" | "attack") => {
  const events = play(run, { [key]: true }, 1)
  events.push(...play(run, {}, 1))
  // It leans back before it throws.
  const isHeaving = () => knackOf(run).phase === "heave"
  events.push(...playUntil(run, () => !isHeaving()))
  return events
}

describe("the finds of the angler", () => {
  it("are three, and go in three directions", () => {
    expect(OWN).toHaveLength(3)
    expect(new Set(OWN.map((name) => findOf(name).theme)).size).toBe(3)
  })

  it("are offered to it, and to nobody else", () => {
    const offered = (hero: "angler" | "miller") =>
      Array.from({ length: 60 }, (_, i) => {
        const run = alone(hero)
        run.random = i * 7919 + 1
        return dealCards(run)
      }).flat()
    const mine = offered("angler")
    for (const name of OWN) expect(mine).toContain(name)
    const others = offered("miller")
    for (const name of OWN) expect(others).not.toContain(name)
  })
})

describe("the worm with ambitions", () => {
  it("has the line fetch somebody from far away onto the boat", () => {
    const run = start("wormWithAmbitions")
    still(run, "candleback", 12)
    tap(run, "spell")
    playUntil(run, () => boatOf(run).length > 0, {}, 90)
    expect(boatOf(run)).toEqual(["foe"])
    playUntil(run, isFree, {}, 60)
    play(run, {}, 30)
    const [foe] = foesOf(run)
    expect(Math.abs(foe.x - run.hero.x)).toBeLessThan(CELL)
  })

  it("takes a while to get there, so that it is seen to fly", () => {
    const run = start("wormWithAmbitions")
    still(run, "candleback", 12)
    tap(run, "spell")
    expect(knackOf(run).phase).toBe("hook")
    expect(boatOf(run)).toEqual([])
  })

  it("has a heavy one pull the angler over, who has something to throw then", () => {
    const run = start("wormWithAmbitions")
    const { x } = run.hero
    const foe = still(run, "tollcrab", 12)
    tap(run, "spell")
    playUntil(run, () => boatOf(run).length > 0, {}, 120)
    expect(run.hero.x - x).toBeGreaterThan(5 * CELL)
    expect(run.hero.x).toBeLessThan(foe.x)
    expect(boatOf(run)).not.toContain("foe")
    playUntil(run, isFree, {}, 60)
  })

  it("lets go when one jumps", () => {
    const run = start("wormWithAmbitions")
    const foe = still(run, "tollcrab", 14)
    tap(run, "spell")
    playUntil(run, () => knackOf(run).phase === "reel", {}, 60)
    play(run, { jump: true }, 8)
    expect(knackOf(run).phase).toBe("calm")
    expect(foe.x - run.hero.x).toBeGreaterThan(4 * CELL)
  })

  it("still fishes in the moat where nobody is ahead", () => {
    const run = start("wormWithAmbitions")
    still(run, "tollcrab", -8)
    fish(run, 1)
    expect(boatOf(run)).toHaveLength(1)
  })
})

describe("the homesick string", () => {
  it("has whatever is thrown come back to the boat", () => {
    const run = start("homesickString")
    const foe = still(run, "tollcrab", 8)
    fish(run, 1)
    const had = boatOf(run)
    tap(run, "attack")
    expect(boatOf(run)).toEqual([])
    playUntil(run, () => foe.health < 10_000, {}, 90)
    expect(boatOf(run)).toEqual([])
    playUntil(run, () => boatOf(run).length > 0, {}, 120)
    expect(boatOf(run)).toEqual(had)
  })

  it("has it hit on the way back too, if the angler stands right for it", () => {
    const run = start("homesickString")
    const target = still(run, "tollcrab", 12)
    fish(run, 1)
    tap(run, "attack")
    playUntil(run, () => target.health < 10_000, {}, 90)
    const passed = still(run, "candleback", 5)
    playUntil(run, () => boatOf(run).length > 0, {}, 120)
    expect(passed.health).toBeLessThan(10_000)
  })

  it("brings a foe back as well, that has less and less patience", () => {
    const run = start("homesickString")
    still(run, "candleback", 2)
    tap(run, "spell")
    playUntil(run, isFree)
    tap(run, "attack")
    playUntil(run, () => knackOf(run).tosses.length === 0, {}, 200)
    expect(boatOf(run)).toEqual(["foe"])
    const events = play(run, {}, CARRY_STEPS)
    expect(whatOf(events)).toContain("slip")
  })

  it("leaves no more on the boat than there is room for", () => {
    const run = start("homesickString")
    still(run, "tollcrab", 9)
    fish(run, MOST_ON_BOAT)
    tap(run, "attack")
    fish(run, MOST_ON_BOAT)
    playUntil(run, () => knackOf(run).tosses.length === 0, {}, 200)
    expect(boatOf(run)).toHaveLength(MOST_ON_BOAT)
  })
})

describe("the whistle of a bosun", () => {
  it("has whatever is on the boat snap at who comes near", () => {
    const run = start("bosunsWhistle")
    fish(run, 1)
    const near = still(run, "tollcrab", 2.5)
    const far = still(run, "candleback", 13)
    play(run, {}, 120)
    expect(near.health).toBeLessThan(10_000)
    expect(far.health).toBe(10_000)
    expect(boatOf(run)).toHaveLength(1)
  })

  it("has more of them snap more", () => {
    const taken = (count: number) => {
      const run = start("bosunsWhistle")
      fish(run, count)
      const foe = still(run, "tollcrab", 2.5)
      play(run, {}, 240)
      return 10_000 - foe.health
    }
    expect(taken(3)).toBeGreaterThan(2 * taken(1))
  })

  it("has each of them snap in its own way", () => {
    const bites = (look: (typeof MOAT)[number], aside = 2.5) => {
      const run = start("bosunsWhistle")
      knackOf(run).fished = MOAT.indexOf(look)
      fish(run, 1)
      const foe = still(run, "candleback", aside)
      foe.vx = 0
      const { x } = foe
      play(run, {}, 240)
      return { taken: 10_000 - foe.health, moved: foe.x - x }
    }
    // The pike gets farthest, the helmet hits hardest, and the boot kicks.
    expect(bites("pike", 4.3).taken).toBeGreaterThan(0)
    expect(bites("helmet", 4.3).taken).toBe(0)
    expect(bites("helmet").taken).toBeGreaterThan(bites("pike").taken)
    expect(bites("boot").moved).toBeGreaterThan(0)
    expect(bites("pike").moved).toBe(0)
  })

  it("keeps foes aboard until the others are gone", () => {
    const run = start("bosunsWhistle")
    still(run, "candleback", 2)
    tap(run, "spell")
    playUntil(run, isFree)
    const other = still(run, "candleback", 13)
    play(run, {}, CARRY_STEPS * 2)
    expect(boatOf(run)).toEqual(["foe"])
    foesOf(run).splice(foesOf(run).indexOf(other), 1)
    play(run, {}, CARRY_STEPS + 5)
    expect(boatOf(run)).toEqual([])
  })
})
