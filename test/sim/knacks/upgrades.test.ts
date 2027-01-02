import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { type Heir } from "@/src/sim/heirs"
import { statsOf } from "@/test/sim/grown"
import type { HeroName } from "@/src/sim/heroes"
import type { FoxgloveKnack } from "@/src/sim/heroes/knacks/foxglove"
import type { MagpieKnack } from "@/src/sim/heroes/knacks/magpie"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import { sew, type Yarn } from "@/src/sim/heroes/knacks/yarn/yarn"
import { createCloud } from "@/src/sim/flour"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { heftOf } from "@/src/sim/stone"
import { CALM_STEPS } from "@/src/sim/tricks"
import type { UpgradeName } from "@/src/sim/upgrades"
import { play, playUntil, runIn } from "../play"
import { foesOf, isReady } from "../look"

/*
 * What an upgrade that only one hero can have does together with its knack.
 */

/** A run with such an upgrade, among foes that do nothing. */
const wearing = (
  name: UpgradeName,
  hero: HeroName,
  level: number,
  floor: string,
): Run => {
  const heir: Heir = { name: "Wren", hero, quirk: "storyteller" }
  const wall = "#".repeat(floor.length)
  const air = `#${".".repeat(floor.length - 2)}#`
  const picture = [wall, ...Array<string>(8).fill(air), floor, wall].join("\n")
  const run = runIn(picture, { heir, stats: statsOf(heir, { [name]: level }) })
  for (const foe of foesOf(run)) {
    foe.mood = "rest"
    foe.moodSteps = -10_000
  }
  return run
}
const healthOf = (run: Run) => foesOf(run).map(({ health }) => health)

describe("the helm that answers", () => {
  /** What the bell takes from a foe next to it as it catches a blow. */
  const caught = (level: number, waits = 2) => {
    const run = wearing("politeHelm", "bellguard", level, "#.....@..c......#")
    const [before] = healthOf(run)
    play(run, { spell: true }, waits)
    launch(run, {
      look: "blot",
      size: 40,
      damage: 10,
      gravity: 0,
      x: run.hero.x,
      y: run.hero.y - 40,
      vx: 1,
      vy: 0,
    })
    const events = play(run, { spell: true }, 3)
    const isHeard = events.some(({ type }) => type === "helm")
    return { lost: before - foesOf(run)[0].health, isHeard, run }
  }

  it("answers when the bell rings in time, and louder than when he is hurt", () => {
    const { lost, isHeard, run } = caught(1)
    expect(run.hero.health).toBe(run.stats.health)
    expect(isHeard).toBe(true)
    expect(lost).toBeGreaterThan(0)
    expect(caught(2).lost).toBeGreaterThan(lost)
    expect(caught(0)).toMatchObject({ lost: 0, isHeard: false })

    const hurt = wearing("politeHelm", "bellguard", 1, "#.....@..c......#")
    const [before] = healthOf(hurt)
    hurtHero(hurt, 1, 0)
    playUntil(hurt, () => healthOf(hurt)[0] < before)
    expect(before - healthOf(hurt)[0]).toBeLessThan(lost)
  })

  it("says nothing when he ducked too early", () => {
    expect(caught(1, 20)).toMatchObject({ lost: 0, isHeard: false })
  })

  it("leaves the tolls to his own next blow", () => {
    const { run } = caught(1)
    expect(run.hero.knack).toMatchObject({ tolls: 1 })
  })
})

describe("second helpings", () => {
  /** Which foes the fireflies sting, with a flower that none of them is near. */
  const stung = (level: number, floor = "#.@......c..c..c....#") => {
    const run = wearing("secondHelpings", "foxglove", level, floor)
    // At a swing with her own staff they stay in.
    Object.assign(run.stats, { way: "fiddle", ownAttack: null })
    const knack = run.hero.knack as FoxgloveKnack
    play(run, { spell: true }, 1)
    playUntil(run, () => knack.flowers.length > 0)
    const events = play(run, { attack: true }, 1)
    events.push(...playUntil(run, () => knack.swarm !== null))
    events.push(...playUntil(run, () => knack.swarm === null))
    const [first, ...others] = events.flatMap((event) =>
      event.type === "foeHit" ? [event.foe] : [],
    )
    return first === undefined ? [] : [first, ...others]
  }

  it("take the swarm on from its last flower to so many foes", () => {
    const fed = (level: number) => new Set(stung(level)).size
    expect(fed(0)).toBeLessThan(fed(2))
    expect(fed(1)).toBeLessThan(fed(3))
    expect(fed(3)).toBe(3)
  })

  it("let it sting a foe that is alone only once more", () => {
    const alone = "#.@.........c.......#"
    expect(stung(3, alone).length).toBeLessThanOrEqual(
      stung(0, alone).length + 2,
    )
    expect(stung(3, alone).length).toBeGreaterThan(stung(0, alone).length)
  })
})

describe("grandmother's long look", () => {
  /** What a thrust at one foe takes from another that is on the same thread. */
  const shared = (stillFor: number) => {
    const run = wearing("longLook", "grandmother", 1, "#..@..c.....c...#")
    for (const { x, y, height, id } of foesOf(run)) {
      sew(run, run.hero.knack as Yarn, { x, y: y - height / 2 }, id)
    }
    const other = foesOf(run)[1]
    const { health } = other
    play(run, {}, stillFor)
    play(run, { attack: true }, 1)
    playUntil(run, isReady)
    return health - other.health
  }

  it("goes along the thread, to all that is sewn on it", () => {
    expect(shared(1)).toBeGreaterThan(0)
    expect(shared(CALM_STEPS + 1)).toBeGreaterThan(2 * shared(1))
  })
})

describe("somebody else's pocket", () => {
  const thrownBack = (level: number, isHot = true) => {
    const run = wearing("backPocket", "magpie", level, "#..@.......c....#")
    const [foe] = foesOf(run)
    Object.assign(foe, { health: 10_000, mood: "rest", moodSteps: -10_000 })
    const knack = run.hero.knack as MagpieKnack
    knack.collar = [{ trinket: "ink", thrown: 0, isHot }]
    play(run, { spell: true }, 1)
    const { length } = knack.thrown
    // Nothing else happens while all stands still for a hit.
    const told = new Set<unknown>()
    playUntil(run, () => {
      for (const one of run.events) {
        if (one.type === "knack" && one.what === "paid back") told.add(one)
      }
      return knack.thrown.length === 0
    })
    return { length, told: told.size, lost: 10_000 - foe.health }
  }

  it("has one more fly along with a stolen attack for each step of it", () => {
    for (const level of [0, 1, 2, 3]) {
      expect(thrownBack(level).length).toBe(1 + level)
    }
    expect(thrownBack(1).lost).toBeGreaterThan(thrownBack(0).lost)
    expect(thrownBack(3).lost).toBeGreaterThan(thrownBack(1).lost)
  })

  it("is one blow all the same, and told once", () => {
    expect(thrownBack(3).told).toBe(1)
  })

  it("does nothing for loot of other kinds", () => {
    expect(thrownBack(3, false).length).toBe(1)
  })
})

describe("the leaky sack", () => {
  const turning = (level: number) => {
    const run = wearing("leakySack", "miller", level, "#.......@.......#")
    const knack = run.hero.knack as MillerKnack
    playUntil(run, () => knack.turning !== null, { spell: true })
    play(run, { spell: true }, 20)
    return { run, knack }
  }
  const hurt = (level: number) => {
    const { run, knack } = turning(level)
    if (!knack.turning) throw new Error("It doesn't turn")
    const heft = heftOf(knack.turning)
    // More than he shrugs off by himself.
    hurtHero(run, run.stats.poise * 2, 0)
    const { hero } = run
    return {
      lost: run.stats.health - hero.health,
      isTurning: hero.move === "knack" && knack.turning !== null,
      isAsHeavy: !!knack.turning && heftOf(knack.turning) === heft,
      vx: hero.vx,
    }
  }

  it("keeps the stone turning as well, however light it still is", () => {
    expect(hurt(0).isTurning).toBe(false)
    expect(hurt(1)).toMatchObject({ isTurning: true, isAsHeavy: true })
  })

  it("lets a hit cost less there, too", () => {
    expect(hurt(1).lost).toBeLessThan(hurt(0).lost)
    expect(hurt(2).lost).toBeLessThan(hurt(1).lost)
  })
})

it("the careless match sets off flour", () => {
  const run = wearing("carelessMatch", "miller", 1, "#.......@.......#")
  const knack = run.hero.knack as MillerKnack
  run.hero.y -= 3 * CELL
  run.hero.isGrounded = false
  play(run, {}, 8)
  play(run, { down: true, attack: true }, 1)
  playUntil(run, ({ shots }) => shots.length > 0)
  const [flame] = run.shots
  const at = { x: flame.x, y: flame.y - 30, vx: 0, vy: 0 }
  knack.clouds.push(createCloud(1, at))
  expect(knack.clouds[0].fuse).toBeNull()
  playUntil(run, () => knack.clouds.length === 0, {}, 60)
})
