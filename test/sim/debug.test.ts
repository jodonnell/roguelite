import { stepRun } from "@/src/sim/run"
import { debugFamily, debugKit, debugPlaces, STRENGTHS } from "@/src/sim/debug"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import { isHuntedHere } from "@/src/sim/hunter/hunter"
import { NO_INPUT } from "@/src/sim/input"
import { lordNames, lords } from "@/src/sim/lords"
import type { Lord } from "@/src/sim/lords/lord"
import { parts } from "@/src/sim/parts"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { kindOf } from "@/src/sim/stepFoes"
import { upgrades } from "@/src/sim/upgrades"
import { beginDebug } from "./debugRuns"

const heroNames = Object.keys(heroes) as HeroName[]
const places = debugPlaces.flat()
const SEEDS = [1, 2, 3, 4]

describe("the places to begin at", () => {
  it("are all parts, and every lord that is at the end of one", () => {
    expect(places.filter(({ beginsAt }) => !beginsAt).length).toBe(parts.length)
    const halls = lordNames
      .map((name): Lord => lords[name])
      .flatMap(({ part, hall }) => (part === undefined ? [] : [hall]))
    const listed = places.flatMap(({ lord }) => lord ?? [])
    for (const hall of halls) expect(listed).toContain(hall)
  })

  it.each(places.filter(({ beginsAt }) => !beginsAt))(
    "has $id begin at its entrance",
    (place) => {
      const run = beginDebug({ place })
      expect(run.at).toBe(run.castle.start)
      expect(run.part).toBe(place.part)
    },
  )

  it.each(places.filter(({ lord }) => lord))(
    "has one before the great door to $id, in peace and in full health",
    (place) => {
      for (const seed of SEEDS) {
        const run = beginDebug({ place, seed })
        expect(run.hero.health).toBe(run.stats.health)
        // Two seconds in which nobody does anything, and then the key that opens.
        for (let i = 0; i < 2 * STEPS_PER_SECOND; i += 1) stepRun(run, NO_INPUT)
        expect(run.hero.health).toBe(run.stats.health)
        for (let i = 0; i < 5 * STEPS_PER_SECOND; i += 1) {
          if (run.at === run.castle.boss) break
          stepRun(run, { ...NO_INPUT, up: i < 5 })
        }
        expect(run.at).toBe(run.castle.boss)
        expect(run.castle.rooms[run.at].template).toBe(place.lord)
        expect(
          run.rooms[run.at].foes.some(({ kind }) => kindOf(kind).isBoss),
        ).toBe(true)
      }
    },
  )

  it("has the hunter come soon, into a room with nobody else in it", () => {
    const place = places.find(({ beginsAt }) => beginsAt === "hunter")
    for (let seed = 1; place && seed < 20; seed += 1) {
      const run = beginDebug({ place, seed, cannotFall: true })
      expect(run.rooms[run.at].foes).toEqual([])
      let steps = 0
      while (!isHuntedHere(run) && steps < 15 * STEPS_PER_SECOND) {
        stepRun(run, NO_INPUT)
        steps += 1
      }
      expect(isHuntedHere(run)).toBe(true)
    }
  })
})

describe("how strong one is", () => {
  const kit = (part: number, strength: (typeof STRENGTHS)[number]) =>
    debugKit({ part, strength, hero: "bellguard" })

  it("grows from part to part, if it is right for each", () => {
    for (let part = 1; part < parts.length; part += 1) {
      const [before, now] = [kit(part - 1, "right"), kit(part, "right")]
      expect(now.upgrades).toBeGreaterThan(before.upgrades)
      expect(now.pieces).toBeGreaterThanOrEqual(before.pieces)
    }
    expect(kit(parts.length - 1, "right").pieces).toBeGreaterThan(0)
  })

  it("is nothing at all, or all that there is", () => {
    expect(kit(2, "none")).toEqual({ upgrades: 0, pieces: 0 })
    expect(kit(2, "all").upgrades).toBeGreaterThan(
      kit(parts.length - 1, "right").upgrades,
    )
    const { levels } = debugFamily(
      { part: 0, strength: "all", hero: "miller" },
      1,
    )
    expect(levels.whetstone).toBe(upgrades.whetstone.levels)
  })

  it.each(heroNames)("is no practice for the %s", (hero) => {
    const run = beginDebug({ place: places[0], hero })
    expect(run.heir.hero).toBe(hero)
    expect(run.isNew).toBe(false)
  })
})

describe("a hero that can't die", () => {
  it("is hurt, and is left with a little", () => {
    const run = beginDebug({ place: places[0], cannotFall: true })
    hurtHero(run, 1e6, 0, "spikes")
    hurtHero(
      Object.assign(run, { hero: { ...run.hero, safeSteps: 0 } }),
      1e6,
      0,
    )
    expect(run.hero.health).toBe(1)
    expect(run.events.filter(({ type }) => type === "heroHurt").length).toBe(2)
    expect(run.ending).toBe(null)
  })

  it("falls as ever without that", () => {
    const run = beginDebug({ place: places[0] })
    hurtHero(run, 1e6, 0)
    expect(run.ending).toBe("fallen")
  })
})
