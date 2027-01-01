import { describe, expect, it } from "vitest"
import { createCloud, isFoeInFlour } from "@/src/sim/flour"
import type { Foe } from "@/src/sim/foes/foe"
import { foresee } from "@/src/sim/foresee"
import { CELL, SCREEN_COLUMNS } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { BellguardKnack } from "@/src/sim/heroes/knacks/bellguard"
import { tellKnack } from "@/src/sim/knack"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import { MOST_BALLS, sew, type Yarn } from "@/src/sim/heroes/knacks/yarn/yarn"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil } from "@/test/sim/play"
import { mash } from "./mash"

/* The knacks of all heroes against the two of the organ loft, who go together. */

const MIDDLE = (SCREEN_COLUMNS * CELL) / 2
const names = Object.keys(heroes) as HeroName[]

const foesOf = (run: Run) => run.rooms[run.at].foes
const get = (run: Run, kind: Foe["kind"]): Foe => {
  const foe = foesOf(run).find((one) => one.kind === kind)
  if (!foe) throw new Error(`There is no ${kind}`)
  return foe
}
const isReady = (run: Run) =>
  foesOf(run).every(
    ({ attack, safeSteps }) =>
      attack && attack !== "entrance" && safeSteps === 0,
  )

/** The fight once the two have come in. Nothing hurts the hero. */
const facing = (hero: HeroName, seed = 1): Run => {
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  const { stats } = heroes[hero]
  const run = atBoss("organLoft", { ringer, stats, seed })
  playUntil(run, isReady)
  run.hero.safeSteps = 100_000
  return run
}
/** Both stand there and do nothing. */
const still = (run: Run) => {
  for (const foe of foesOf(run)) {
    Object.assign(foe, { mood: "rest", moodSteps: -10_000, attack: "chord" })
  }
}
const begin = (foe: Foe, attack: string) =>
  Object.assign(foe, { mood: "windup", moodSteps: 0, attack })
const healthOf = (run: Run) => foesOf(run).map(({ health }) => health)

describe("flour", () => {
  const knackOf = (run: Run) => run.hero.knack as MillerKnack
  const sow = (run: Run, foe: Foe) => {
    const { x, y, height } = foe
    const cloud = createCloud(foe.id, { x, y: y - height / 2, vx: 0, vy: 0 })
    knackOf(run).clouds.push(cloud)
    return cloud
  }

  it("lets both play on together, only slower", () => {
    const steps = (isSown: boolean) => {
      const run = facing("miller")
      const both = foesOf(run)
      for (const foe of both) {
        Object.assign(foe, { mood: "idle", attack: "to skylark" })
      }
      const from = run.step
      playUntil(
        run,
        () => {
          knackOf(run).clouds = []
          if (isSown) for (const foe of both) sow(run, foe)
          return both.some(({ attack }) => attack === "dive")
        },
        {},
        // In flour, some of these fights take more than a minute.
        6000,
      )
      return run.step - from
    }
    expect(steps(true)).toBeGreaterThan(steps(false))
  })

  it.each([
    ["huffkin", "barge"],
    ["huffkin", "puffs"],
    ["huffkin", "chord"],
    ["treble", "timber"],
    ["treble", "skylark"],
  ] as const)("shows what %s is about to do: %s", (kind, attack) => {
    const run = facing("miller")
    still(run)
    const foe = get(run, kind)
    if (kind === "huffkin") foe.x = MIDDLE
    begin(foe, attack)
    if (attack === "chord" || attack === "skylark") {
      for (const one of foesOf(run)) begin(one, attack)
    }
    // It has made up its mind by then.
    play(run, {}, 38)
    const omens = foresee(run, foe)
    playUntil(run, () => foe.mood === "strike", {}, 60)
    play(run, {}, 5)
    const there = [foe, ...run.shots]
    for (const one of there) {
      const isForeseen = omens.some(
        ({ x, y }) => Math.hypot(x - one.x, y - one.y) < 30,
      )
      expect(isForeseen).toBe(true)
    }
  })

  it("goes up under both at once", () => {
    const run = facing("miller")
    still(run)
    const [one, other] = foesOf(run)
    other.x = one.x + 120
    const cloud = sow(run, one)
    // It takes a moment until it has spread.
    play(run, {}, 20)
    cloud.fuse = 3
    expect(isFoeInFlour(run, one)).toBe(true)
    const before = healthOf(run)
    play(run, {}, 30)
    healthOf(run).forEach((health, i) => expect(health).toBeLessThan(before[i]))
  })

  it("is beside the turning stone, which hits both as well", () => {
    const run = facing("miller")
    still(run)
    playUntil(run, ({ hero }) => hero.move === "knack", { spell: true })
    foesOf(run).forEach((foe, i) => {
      foe.x = run.hero.x + (i ? -120 : 120)
    })
    const before = healthOf(run)
    play(run, { spell: true }, 80)
    healthOf(run).forEach((health, i) => expect(health).toBeLessThan(before[i]))
  })
})

describe("the thread", () => {
  const yarnOf = (run: Run) => run.hero.knack as Yarn
  const sewn = () => {
    const run = facing("grandmother")
    still(run)
    const [one, other] = foesOf(run)
    one.x = MIDDLE
    other.x = MIDDLE + 300
    run.hero.x = MIDDLE - 300
    for (const foe of [one, other]) {
      const at = { x: foe.x, y: foe.y - foe.height / 2 }
      sew(run, yarnOf(run), at, foe.id)
    }
    run.events = []
    return run
  }

  it("shares a blow between the two", () => {
    const run = sewn()
    const [one, other] = foesOf(run)
    const [before, both] = [one.health, other.health]
    hurtFoe(run, one, 50, 1, { kind: "swing" })
    expect(one.health).toBeLessThan(before)
    expect(other.health).toBeLessThan(both)
    expect(both - other.health).toBeLessThan(before - one.health)
  })

  it.each(["huffkin", "treble"] as const)(
    "gives its yarn back when %s falls on it, and holds the other",
    (kind) => {
      const run = sewn()
      const falls = get(run, kind)
      falls.health = 1
      hurtFoe(run, falls, 50, 1, { kind: "swing" })
      const [left] = foesOf(run)
      play(run, {}, 40)
      expect(foesOf(run)).toEqual([left])
      expect(run.ending).toBeNull()
      expect(left.isAlone).toBe(true)
      expect(yarnOf(run).knots.map(({ foe }) => foe)).toEqual([left.id])
      expect(yarnOf(run).balls).toBe(MOST_BALLS - 1)
    },
  )

  it("does not fell both with the one blow that they share", () => {
    const run = sewn()
    for (const foe of foesOf(run)) foe.health = 1
    hurtFoe(run, foesOf(run)[0], 50, 1, { kind: "swing" })
    expect(foesOf(run)).toHaveLength(1)
    expect(run.ending).toBeNull()
  })

  it("lets them crash into each other, and quarrel", () => {
    const run = sewn()
    const he = get(run, "huffkin")
    const she = get(run, "treble")
    he.facing = 1
    begin(he, "barge")
    run.hero.x = she.x + 300
    playUntil(run, () => he.attack === "quarrel", {}, 200)
    expect(she.attack).toBe("quarrel")
    play(run, {}, 20)
    expect(he.mood).toBe("rest")
    expect(yarnOf(run).knots).toHaveLength(2)
  })

  it("flings them at each other with a tug, so that they quarrel", () => {
    const run = sewn()
    const [he, she] = foesOf(run)
    const apart = Math.abs(he.x - she.x)
    play(run, { spell: true }, 1)
    playUntil(run, () => he.attack === "quarrel" && she.attack === "quarrel")
    play(run, {}, 15)
    expect(Math.abs(he.x - she.x)).toBeLessThan(apart)
    expect(yarnOf(run).knots).toHaveLength(0)
  })

  it("throws her needle on to the other, with one of them on the thread", () => {
    const run = facing("grandmother")
    still(run)
    const [near, far] = [...foesOf(run)].sort(
      (a, b) => Math.abs(a.x - run.hero.x) - Math.abs(b.x - run.hero.x),
    )
    const way = Math.sign(near.x - run.hero.x)
    near.x = run.hero.x + way * 200
    far.x = run.hero.x + way * 560
    run.hero.facing = way > 0 ? 1 : -1
    const yarn = yarnOf(run)
    sew(run, yarn, { x: near.x, y: near.y - 60 }, near.id)
    play(run, { spell: true }, 1)
    playUntil(run, () => yarn.knots.length === 2, {}, 40)
    play(run, { spell: true }, 1)
    playUntil(run, () => near.attack === "quarrel", {}, 20)
    expect(far.attack).toBe("quarrel")
  })

  it("doesn't fling them at each other twice in a row", () => {
    const run = sewn()
    const [he] = foesOf(run)
    he.wary = "tug"
    play(run, { spell: true }, 30)
    expect(he.attack).not.toBe("quarrel")
  })
})

it.each(names)(
  "the two go down before the %s who uses its knack, and nothing gets lost",
  (hero) => {
    const run = facing(hero, 3)
    run.hero.dashes = 1
    // Who only mashes seldom gets them out of breath, so it takes a while.
    mash(run, 60 * 600, 7)
    expect(run.ending).toBe("won")
  },
)

it.each([
  ["huffkin", "chord"],
  ["treble", "chord"],
  ["huffkin", "skylark"],
  ["treble", "skylark"],
] as const)(
  "the bell stops %s in the middle of their %s, and both go on after it",
  (kind, attack) => {
    const run = facing("bellguard")
    still(run)
    const [one, other] = foesOf(run)
    for (const foe of [one, other]) begin(foe, attack)
    const stopped = get(run, kind)
    playUntil(run, () => stopped.mood === "strike", {}, 200)
    // It comes down hard in its bell, right there.
    Object.assign(run.hero, { x: stopped.x, y: stopped.y })
    Object.assign(run.hero.knack as BellguardKnack, { bell: "down", fall: 99 })
    tellKnack(run, "landed")
    expect(stopped.stunSteps).toBeGreaterThan(0)
    expect(stopped.mood).toBe("rest")
    Object.assign(run.hero.knack as BellguardKnack, { bell: "worn", fall: 0 })
    const begun = new Set<number>()
    playUntil(
      run,
      () => {
        for (const foe of [one, other]) {
          if (foe.mood === "windup") begun.add(foe.id)
        }
        return begun.size === 2
      },
      {},
      1200,
    )
    expect(begun.size).toBe(2)
  },
)
