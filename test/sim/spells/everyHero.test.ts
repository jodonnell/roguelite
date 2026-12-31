import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type SpellName, spells } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { cast, deedsOf, foeOf, HALL, holding, lostBy } from "./cast"

const NEAR = HALL.replace("......c", "..c....")
const heroNames = Object.keys(heroes) as HeroName[]

const isUp = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0

describe.each(Object.keys(spells) as SpellName[])("%s", (spell) => {
  it.each(heroNames)("works for the hero %s, and leaves it able", (name) => {
    const run = holding(spell, NEAR, heroes[name].stats)
    if (spell === "takeItBack") {
      const foe = foeOf(run)
      const home = foe.x
      foe.x = run.hero.x + 40
      playUntil(run, ({ hero, stats }) => hero.health < stats.health)
      foe.x = home
      playUntil(run, isUp)
    }
    const { health } = run.hero
    const before = lostBy(run)
    expect(deedsOf(cast(run))).toContain("cast")
    // It is a trap: the hero steps back, and somebody comes.
    if (spell === "springCabbage") run.hero.x -= 4 * CELL
    let hasDone = false
    for (let i = 0; i < 240; i += 1) {
      const [thing] = run.conjured
      if (spell === "springCabbage" && thing) foeOf(run).x = thing.x
      // Whoever was hit wakes up, and would strike back.
      Object.assign(foeOf(run), { mood: "rest", moodSteps: -100_000 })
      // Its own shadow waits until it attacks.
      if (spell === "afraidOfItsShadow" && i < 8) foeOf(run).mood = "strike"
      // A stool falls on whoever is under it, and that one harms nobody.
      const isOnStool = spell === "flightOfStools"
      if (isOnStool)
        Object.assign(foeOf(run), { x: run.hero.x, dazedSteps: 90 })
      play(run, { jump: isOnStool && i === 25 }, 1)
      hasDone ||=
        lostBy(run) > before ||
        run.hero.health > health ||
        foeOf(run).heldSteps > 0
    }
    expect(hasDone).toBe(true)
    expect(run.hero.health).toBeGreaterThanOrEqual(health)
    // The foe is on the other side, and would hurt.
    const { x } = run.hero
    play(run, { left: true }, 30)
    expect(run.hero.x).toBeLessThan(x)
  })
})
