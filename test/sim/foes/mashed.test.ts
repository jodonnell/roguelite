import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { createFoe } from "@/src/sim/stepFoes"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { play, runIn } from "../play"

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
/** Somebody hits this foe without end, and it never falls. */
const mash = (kind: FoeName, hero: HeroName) => {
  const run = runIn(ROOM, { stats: heroes[hero].stats })
  const foe = createFoe(kind, 1, run.hero.x + 110, run.hero.y)
  run.rooms[run.at].foes = [foe]
  let hits = 0
  let most = 0
  let warned = 0
  let least = Infinity
  for (let i = 0; i < 12 * STEPS_PER_SECOND; i += 1) {
    foe.health = 1e6
    run.hero.health = run.stats.health
    run.hero.facing = foe.x < run.hero.x ? -1 : 1
    const before = { mood: foe.mood, strikes: foe.strikes }
    const events = play(run, { attack: i % 4 < 2 }, 1)
    hits += events.filter(({ type }) => type === "foeHit").length
    warned = foe.mood === "windup" ? warned + 1 : warned
    if (foe.strikes > before.strikes) {
      most = Math.max(most, hits)
      least = Math.min(least, warned)
      hits = 0
    }
    if (foe.mood !== "windup") warned = 0
  }
  return { strikes: foe.strikes, most: Math.max(most, hits), least }
}

describe("a foe that is hit without end", () => {
  const KINDS = ["omnibus", "sloshpot", "biter", "puddlewick"] as const
  const HEROES = ["magpie", "grandmother", "angler"] as const

  it.each(KINDS)("gets its own blow out in the end: %s", (kind) => {
    for (const hero of HEROES) {
      const { strikes, least } = mash(kind, hero)
      expect(strikes, hero).toBeGreaterThan(1)
      // It warns as long as ever.
      expect(least, hero).toBeGreaterThan(STEPS_PER_SECOND / 4)
    }
  })

  it("reels from each blow if it is small", () => {
    const run = runIn(ROOM)
    const foe = createFoe("dingle", 1, run.hero.x + 110, run.hero.y)
    run.rooms[run.at].foes = [foe]
    foe.health = 1e6
    let reeled = 0
    for (let i = 0; reeled < 3 && i < 2 * STEPS_PER_SECOND; i += 1) {
      const events = play(run, { attack: i % 4 < 2 }, 1)
      if (!events.some(({ type }) => type === "foeHit")) continue
      expect(foe.stunSteps).toBeGreaterThan(0)
      reeled += 1
    }
    expect(reeled).toBeGreaterThan(1)
  })
})
