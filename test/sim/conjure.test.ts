import { describe, expect, it } from "vitest"
import { castsOf } from "@/src/sim/conjure"
import { enterRoom } from "@/src/sim/doors"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { type SpellName, spells } from "@/src/sim/spells"
import type { Spell } from "@/src/sim/spells/spell"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn, struckBy } from "./play"
import { cast, deedsOf, EMPTY, foeOf, HALL, holding } from "./spells/cast"
import { isFree } from "./look"

const names = Object.keys(spells) as SpellName[]

/** Puts the foe right before the hero, and strikes it once. */
const strikeOnce = (run: Run) => {
  foeOf(run).x = run.hero.x + run.stats.reach / 2
  // It doesn't go anywhere meanwhile.
  Object.assign(foeOf(run), { stunSteps: 0, mood: "rest", moodSteps: -1000 })
  const events = play(run, { attack: true }, 1)
  return [...events, ...playUntil(run, isFree)]
}

describe("a spell that was found", () => {
  it("is cast with a key of its own, and not with that of the hero's own magic", () => {
    const run = holding("springCabbage", EMPTY)
    play(run, { spell: true }, 2)
    expect(run.conjured).toEqual([])
    // He is in his bell by now.
    playUntil(run, isFree)
    expect(deedsOf(cast(run))).toContain("cast")
    expect(run.conjured).not.toEqual([])
  })

  it("does nothing for a hero that has found none", () => {
    const run = runIn(EMPTY)
    expect(deedsOf(cast(run))).toEqual([])
  })

  it("has to be fought for again, however long one waits", () => {
    const run = holding("springCabbage", EMPTY)
    cast(run)
    play(run, {}, 2000)
    expect(deedsOf(cast(run))).toEqual(["failed"])
  })

  it("comes nearer with each blow that hits, until it is ready", () => {
    const run = holding("springCabbage", HALL)
    cast(run)
    // Away from what was conjured.
    run.conjured = []
    let last = castsOf(run)
    let events = strikeOnce(run)
    while (!deedsOf(events).includes("ready")) {
      expect(castsOf(run)).toBeGreaterThan(last)
      last = castsOf(run)
      events = strikeOnce(run)
    }
    expect(castsOf(run)).toBe(1)
    expect(deedsOf(cast(run))).toContain("cast")
  })

  it("isn't brought nearer by blows that miss", () => {
    const run = holding("springCabbage", EMPTY)
    cast(run)
    play(run, { attack: true }, 1)
    playUntil(run, isFree)
    expect(castsOf(run)).toBe(0)
  })

  it("asks as much fighting of quick heroes as of slow ones", () => {
    const stepsToFill = (name: HeroName) => {
      const run = holding("springCabbage", HALL, heroes[name].stats)
      run.stats = { ...run.stats, casts: 1 }
      run.hero.safeSteps = 1e6
      cast(run)
      run.conjured = []
      const from = run.step
      while (castsOf(run) < 1) strikeOnce(run)
      return run.step - from
    }
    const slow = stepsToFill("miller")
    const quick = stepsToFill("magpie")
    expect(Math.abs(slow - quick)).toBeLessThan(Math.max(slow, quick) / 2)
  })

  it("asks no less of the grandmother, whose lunge is over soon if it hits", () => {
    const { windup, active, recovery } = heroes.grandmother.stats
    const run = holding("springCabbage", HALL, heroes.grandmother.stats)
    run.hero.safeSteps = 1e6
    cast(run)
    run.conjured = []
    // Right at her tip.
    foeOf(run).x = run.hero.x + run.stats.reach + foeOf(run).width / 2
    foeOf(run).stunSteps = 1000
    play(run, { attack: true }, 1)
    playUntil(run, isFree)
    const { cost } = spells.springCabbage
    expect(castsOf(run)).toBeGreaterThan(0)
    expect(castsOf(run) * cost).toBeLessThanOrEqual(windup + active + recovery)
  })

  it("is about as strong with each who fights with a blade, a tip or a staff", () => {
    const mightWith = (name: HeroName) => {
      const run = holding("springCabbage", HALL, heroes[name].stats)
      cast(run)
      return run.conjured[0].might
    }
    const plain = mightWith("bellguard")
    for (const name of ["grandmother", "foxglove"] as const) {
      expect(mightWith(name)).toBeGreaterThan(plain * 0.85)
      expect(mightWith(name)).toBeLessThan(plain * 1.2)
    }
  })

  it("counts the time for which a blow was held back", () => {
    const broughtBy = (heldFor: number) => {
      const clapper = { chargeSteps: 50, chargeDamage: 3 }
      const run = holding("springCabbage", HALL, clapper)
      cast(run)
      run.conjured = []
      foeOf(run).x = run.hero.x + run.stats.reach / 2
      foeOf(run).stunSteps = 1000
      play(run, { attack: true }, heldFor)
      playUntil(run, () => castsOf(run) > 0)
      return castsOf(run)
    }
    expect(broughtBy(50)).toBeGreaterThan(2 * broughtBy(1))
  })

  it("can be kept ready twice by the witch, and once by the others", () => {
    for (const name of Object.keys(heroes) as HeroName[]) {
      const run = holding("springCabbage", HALL, heroes[name].stats)
      for (let i = 0; i < 40; i += 1) {
        // The frail ones would fall to it before they are done.
        run.hero.health = run.stats.health
        strikeOnce(run)
      }
      expect(castsOf(run)).toBe(name === "foxglove" ? 2 : 1)
    }
  })

  it("isn't cast while the hero reels, if it isn't meant for that", () => {
    const run = holding("downToTheWick")
    struckBy(run, foeOf(run))
    playUntil(run, ({ hero, freeze }) => hero.move === "hurt" && freeze === 0)
    expect(deedsOf(cast(run))).toEqual([])
  })

  it("isn't cast in the middle of a blow, but right after it", () => {
    const run = holding("springCabbage", EMPTY)
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero, stats }) => hero.moveSteps >= stats.windup + 6)
    expect(deedsOf(play(run, { conjure: true }, 1))).toEqual([])
    const events = playUntil(run, ({ conjured }) => conjured.length > 0)
    expect(deedsOf(events)).toContain("cast")
  })

  it("leaves what it has conjured behind with the room", () => {
    const run = holding("springCabbage", EMPTY)
    cast(run)
    const [{ to, by }] = run.castle.rooms[run.at].exits
    enterRoom(run, to, by)
    expect(run.conjured).toEqual([])
    expect(run.spell).not.toBe(null)
  })
})

describe("each spell", () => {
  it.each(names)("%s says what it does, and costs a few good blows", (name) => {
    const { blurb, cost, isReflex }: Spell = spells[name]
    expect(blurb.length).toBeLessThan(90)
    const { windup, active, recovery } = heroes.bellguard.stats
    const blows = cost / (windup + active + recovery)
    expect(blows).toBeGreaterThan(2)
    // One that turns back a hurt whenever it is ready wins fights by itself.
    expect(blows).toBeLessThan(isReflex ? 20 : 12)
  })

  it.each(names)("%s never lasts for ever, nor hurts its own hero", (name) => {
    const run = holding(name)
    foeOf(run).x = run.hero.x + 700
    const { health } = run.hero
    cast(run)
    playUntil(run, ({ conjured }) => conjured.length === 0, {}, 3000)
    expect(run.hero.health).toBe(health)
  })
})
