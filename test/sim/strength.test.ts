import { describe, expect, it } from "vitest"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { foes } from "@/src/sim/foes"
import { foeMettleIn } from "@/src/sim/mettle"
import { createFoe } from "@/src/sim/stepFoes"
import { type Levels, type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { NUMBERS, sayNumber } from "@/src/sim/upgrades/numbers"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import { play } from "@/test/sim/play"
import { doneBy, foesOf, wearing } from "@/test/sim/tricks/wearing"

const heroNames = Object.keys(heroes) as HeroName[]
const statsWith = (hero: HeroName, levels: Levels) =>
  statsOf({ name: "Wren", hero, quirk: "storyteller" }, levels)

/** What the plain feathers next to the hen come to, once all are lit. */
const NEAR: Levels = { whetstone: 3, porridge: 5, quiltedVest: 3 }
/** The plain ones farther out as well. */
const ALL: Levels = {
  ...NEAR,
  heavyHandle: 3,
  secondBreakfast: 6,
  ironPetticoat: 3,
}

/** What a stomp takes, and most others of the first foes take no more. */
const ORDINARY = 16

describe("the strength of a family", () => {
  it("is much less than that of its heroes, to begin with", () => {
    for (const hero of heroNames) {
      const born = statsWith(hero, {})
      const { stats } = heroes[hero]
      expect(born.health, hero).toBeLessThan(stats.health * 0.85)
      expect(born.damage, hero).toBeLessThan(stats.damage * 0.75)
      expect(born.harm, hero).toBeGreaterThan(stats.harm * 1.2)
    }
  })

  it("still lets each of its heroes stand up after two ordinary hits", () => {
    for (const hero of heroNames) {
      const { health, harm } = statsWith(hero, {})
      const run = wearing("whetstone", { level: 0, floor: "#.@............#" })
      run.stats.harm = harm
      run.hero.health = health
      for (let hit = 0; hit < 2; hit += 1) {
        run.hero.safeSteps = 0
        hurtHero(run, ORDINARY, run.hero.x + 1)
      }
      expect(run.hero.health, hero).toBeGreaterThan(0)
    }
  })

  it("is about that of its heroes, once the plain feathers near the hen are lit", () => {
    for (const hero of heroNames) {
      const near = statsWith(hero, NEAR)
      const { stats } = heroes[hero]
      expect(near.damage / stats.damage, hero).toBeCloseTo(1, 1)
      expect(near.harm / stats.harm, hero).toBeCloseTo(1, 1)
      expect(near.health / stats.health, hero).toBeGreaterThan(0.7)
      expect(near.health / stats.health, hero).toBeLessThan(1.7)
    }
  })

  it("is twice as much and more, with all the plain ones", () => {
    for (const hero of heroNames) {
      const all = statsWith(hero, ALL)
      const { stats } = heroes[hero]
      expect(all.damage, hero).toBeGreaterThan(stats.damage * 1.8)
      expect(all.health, hero).toBeGreaterThan(stats.health * 1.3)
      expect(all.harm, hero).toBeLessThan(stats.harm)
    }
  })
})

describe("plain strength", () => {
  /** What is left of a hit, or of the blows that a foe takes, at each level. */
  const felt = (name: UpgradeName, before: Levels) => {
    const levels = Math.min(upgrades[name].levels, 3)
    return Array.from({ length: levels }, (_, i) => {
      const at = (level: number) =>
        statsWith("bellguard", { ...before, [name]: level })
      const [was, now] = [at(i), at(i + 1)]
      return Math.max(
        1 - now.harm / was.harm,
        now.health / was.health - 1,
        now.damage / was.damage - 1,
      )
    })
  }

  it("is felt at each step of the petticoat, more than at the last of the vest", () => {
    for (const part of felt("ironPetticoat", { quiltedVest: 3 }))
      expect(part).toBeGreaterThan(0.095)
  })

  it("is worth its price at each step that has no end", () => {
    for (const name of ["oneMoreStroke", "oneMoreSpoonful"] as const)
      for (const part of felt(name, ALL)) expect(part).toBeGreaterThan(0.04)
  })

  it("doubles one blow in eight with the first penny", () => {
    expect(statsWith("bellguard", { luckyPenny: 1 }).luck).toBeGreaterThan(0.12)
  })
})

describe("the first feather of each kind", () => {
  /** What a hero that only taps the key does to a foe that keeps still, hit by hit. */
  const hitsOf = (hero: HeroName, levels: Levels) => {
    const run = wearing("whetstone", {
      hero,
      level: 0,
      floor: "#.@............#",
    })
    run.stats = statsWith(hero, levels)
    const away = { foxglove: 200, grandmother: 240 }[hero as string] ?? 90
    const foe = createFoe("candleback", 1, run.hero.x + away, run.hero.y)
    foe.health = 1e6
    run.rooms[run.at].foes = [foe]
    const hits: number[] = []
    for (let step = 0; step < 400; step += 1) {
      Object.assign(foe, { x: run.hero.x + away, y: run.hero.y, vx: 0, vy: 0 })
      Object.assign(foe, { mood: "rest", moodSteps: -1e4 })
      Object.assign(run.hero, { facing: 1, safeSteps: 100 })
      for (const event of play(run, { attack: step % 2 === 0 }, 1)) {
        if (event.type === "foeHit") hits.push(event.damage)
      }
    }
    return hits
  }
  const countFor = (health: number, hits: readonly number[]) => {
    let left = health
    return hits.findIndex((hit) => (left -= hit) <= 0) + 1
  }
  const COMMON = ["candleback", "biter", "sloshpot", "puddlewick"] as const

  /** How many blows the common foes of a part take, and how many of theirs it stands. */
  const linesOf = (hero: HeroName, levels: Levels, part: number) => {
    const { health, harm, tender } = statsWith(hero, levels)
    const { toughness, harm: harder } = foeMettleIn(part)
    const hits = hitsOf(hero, levels)
    return {
      blows: COMMON.map((name) =>
        countFor(foes[name].health * toughness, hits),
      ),
      stands: COMMON.map((name) =>
        Math.ceil(
          health / Math.ceil(foes[name].touch * harm * tender * harder),
        ),
      ),
    }
  }

  /** What a family has about when it buys these, and the part that it gets to then. */
  const WHEN: readonly (readonly [UpgradeName, Levels, number])[] = [
    ["whetstone", {}, 0],
    ["porridge", {}, 0],
    ["quiltedVest", { porridge: 3 }, 0],
    ["ironPetticoat", NEAR, 1],
    ["secondBreakfast", NEAR, 1],
    ["heavyHandle", NEAR, 1],
  ]
  it.each(WHEN)(
    "saves most heroes a blow or a hit with every step of %s",
    (name, before, part) => {
      const at = (level: number) =>
        heroNames.map((hero) =>
          linesOf(hero, { ...before, [name]: level }, part),
        )
      for (let level = 1; level <= upgrades[name].levels; level += 1) {
        const [was, now] = [at(level - 1), at(level)]
        const felt = heroNames.filter((_, i) =>
          COMMON.some(
            (_foe, j) =>
              now[i].blows[j] < was[i].blows[j] ||
              now[i].stands[j] > was[i].stands[j],
          ),
        )
        expect(felt.length, `step ${level}: ${felt}`).toBeGreaterThanOrEqual(6)
      }
    },
  )

  it("adds a tenth or more to each blow with every whetstone", () => {
    const mights = Array.from(
      { length: upgrades.whetstone.levels + 1 },
      (_, level) => statsWith("bellguard", { whetstone: level }).might,
    )
    mights.slice(1).forEach((might, i) => {
      expect(might / mights[i]).toBeGreaterThan(1.1)
    })
  })

  it("saves every hero a blow on a common foe, if it is the whetstone", () => {
    for (const hero of heroNames) {
      const before = hitsOf(hero, {})
      const after = hitsOf(hero, { whetstone: 1 })
      const saved = COMMON.map(
        (name) =>
          countFor(foes[name].health, before) -
          countFor(foes[name].health, after),
      )
      expect(Math.max(...saved), hero).toBeGreaterThan(0)
      // Those come first that the bellguard meets first.
      if (hero === "bellguard") expect(saved[0]).toBeGreaterThan(0)
    }
  })

  it("brings at least as much as any that comes after it", () => {
    for (const name of [
      "whetstone",
      "porridge",
      "quiltedVest",
      "ironPetticoat",
      "luckyPenny",
      "honeyThimble",
      "warmPie",
    ] as const) {
      const { shows, levels } = upgrades[name] as Upgrade
      if (!shows) throw new Error(`${name} shows no number`)
      const at = Array.from({ length: levels + 1 }, (_, level) =>
        NUMBERS[shows].of(statsWith("bellguard", { [name]: level })),
      )
      const gains = at.slice(1).map((value, i) => Math.abs(value - at[i]))
      // The whetstone is the one that has to be felt by itself. If all of them brought
      // so much more at first, a family with one of each would have it too easy.
      const most = name === "whetstone" ? gains[0] * 0.7 : gains[0]
      expect(Math.max(...gains.slice(1)), name).toBeLessThan(most + 1e-9)
    }
  })

  it("tells the vest in what a foe takes", () => {
    const run = wearing("whetstone", { level: 0, floor: "#.@............#" })
    for (const level of [0, 1]) {
      run.stats = statsWith("bellguard", { quiltedVest: level })
      run.hero.safeSteps = 0
      const { health } = run.hero
      const foe = createFoe("candleback", 1, 0, 0)
      hurtHero(run, foes.candleback.touch, 0, { foe })
      const said = Number(sayNumber("harm", run.stats))
      expect(health - run.hero.health).toBe(Math.ceil(said))
    }
  })

  it("shows what softens a hit, with each hit", () => {
    for (const name of ["quiltedVest", "ironPetticoat"] as const) {
      const { levels } = upgrades[name]
      for (let level = 0; level <= levels; level += 1) {
        const run = wearing(name, { level, floor: "#.@............#" })
        run.events = []
        hurtHero(run, ORDINARY, 0)
        const shown = run.events.flatMap((event) =>
          event.type === "upgrade" && event.upgrade === name
            ? [event.reach]
            : [],
        )
        expect(shown).toEqual(level > 0 ? [level] : [])
      }
    }
  })

  it("tells how much honey there was, as much as it heals", () => {
    const run = wearing("honeyThimble", { level: 2, floor: "#..@.c.........#" })
    run.hero.health = 1
    run.events = []
    const [foe] = foesOf(run)
    hurtFoe(run, foe, foe.health, 1)
    const told = run.events.find(({ type }) => type === "upgrade")
    expect(told).toMatchObject({ reach: run.hero.health - 1 })
  })

  it("shows the drop of honey, if there is something to heal", () => {
    const run = wearing("honeyThimble", { floor: "#..@.cc........#" })
    const [first, second] = foesOf(run)
    const fell = (foe: typeof first) => {
      run.events = []
      hurtFoe(run, foe, foe.health, 1)
      return doneBy(run.events, "honeyThimble")
    }
    expect(fell(first)).toEqual([])
    run.hero.health -= 10
    expect(fell(second)).toEqual(["feeds"])
  })
})

describe("a lucky blow", () => {
  /** What each of many blows takes. */
  const blows = (level: number) => {
    const run = wearing("luckyPenny", { level, floor: "#..@.c.........#" })
    const [foe] = foesOf(run)
    return Array.from({ length: 200 }, () => {
      foe.health = 1000
      run.events = []
      hurtFoe(run, foe, 10, 1, { kind: "swing" })
      return {
        lost: 1000 - foe.health,
        isLucky: doneBy(run.events, "luckyPenny").includes("lucky"),
      }
    })
  }

  it("never comes to who hasn't got the penny", () => {
    expect(blows(0).some(({ isLucky }) => isLucky)).toBe(false)
  })

  it("takes twice as much, and is told of", () => {
    const [plain] = blows(0)
    for (const { lost, isLucky } of blows(3)) {
      expect(lost).toBeCloseTo(plain.lost * (isLucky ? 2 : 1))
    }
  })

  it("comes to every hero who hits often enough, whatever it hits with", () => {
    for (const hero of heroNames) {
      const run = wearing("luckyPenny", {
        hero,
        level: upgrades.luckyPenny.levels,
        floor: "#.@............#",
      })
      const away = { foxglove: 200, grandmother: 240 }[hero as string] ?? 90
      const foe = createFoe("candleback", 1, run.hero.x + away, run.hero.y)
      foe.health = 1e6
      run.rooms[run.at].foes = [foe]
      const lucky: string[] = []
      for (let step = 0; step < 1200; step += 1) {
        Object.assign(foe, { x: run.hero.x + away, y: run.hero.y })
        Object.assign(foe, { vx: 0, vy: 0, mood: "rest", moodSteps: -1e4 })
        Object.assign(run.hero, { facing: 1, safeSteps: 100 })
        const events = play(run, { attack: step % 2 === 0 }, 1)
        lucky.push(...doneBy(events, "luckyPenny"))
      }
      expect(lucky.length, hero).toBeGreaterThan(0)
    }
  })

  it("comes more often at each level", () => {
    const often = [1, 2, 3].map(
      (level) => blows(level).filter(({ isLucky }) => isLucky).length,
    )
    expect(often[0]).toBeGreaterThan(0)
    expect(often[1]).toBeGreaterThan(often[0])
    expect(often[2]).toBeGreaterThan(often[1])
  })
})
