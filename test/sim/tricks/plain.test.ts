import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { blowStats } from "@/src/sim/hero"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { spillCake, spillGold } from "@/src/sim/loot"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { upgrades } from "@/src/sim/upgrades"
import { play, playUntil } from "@/test/sim/play"
import { apart, HALL, wield } from "@/test/sim/weapons/wield"
import { doneBy, foesOf, isFree, typesOf, wearing } from "./wearing"

/*
 * The upgrades that make a hero stronger by numbers have a trick as well.
 */

const hurt = (run: Run, damage: number) => {
  run.hero.safeSteps = 0
  const { health } = run.hero
  hurtHero(run, damage, 0)
  return health - run.hero.health
}
const swing = (run: Run) => [
  ...play(run, { attack: true }, 1),
  ...playUntil(run, isFree),
]

describe("the thick porridge", () => {
  it("takes the edge off a hit on whoever is full, and only then", () => {
    const run = wearing("porridge")
    expect(hurt(run, 20)).toBe(10)
    expect(doneBy(run.events, "porridge")).toEqual(["skin"])
    expect(hurt(run, 20)).toBe(20)
    expect(hurt(wearing("porridge", { level: 0 }), 20)).toBe(20)
    run.hero.health = run.stats.health
    expect(hurt(run, 20)).toBe(10)
  })

  it("scalds who stands near as the skin breaks, from the fourth level", () => {
    const lostAt = (level: number) => {
      const run = wearing("porridge", { level, floor: "#......@.c.....#" })
      const [foe] = foesOf(run)
      const { health } = foe
      hurt(run, 20)
      playUntil(run, isFree)
      return health - foe.health
    }
    expect(lostAt(3)).toBe(0)
    expect(lostAt(4)).toBeGreaterThan(0)
  })

  it("keeps the hero on its feet at the last level, once in a room", () => {
    const run = wearing("porridge", { level: upgrades.porridge.levels })
    hurt(run, 10_000)
    expect(run.ending).toBe(null)
    expect(run.hero.health).toBe(1)
    expect(doneBy(run.events, "porridge")).toContain("stand")
    // What nearly felled it can't do so again at once.
    expect(hurtHero(run, 10_000, 0)).toBe(false)
    hurt(run, 10_000)
    expect(run.ending).toBe("fallen")

    const before = wearing("porridge", { level: 5 })
    hurt(before, 10_000)
    expect(before.ending).toBe("fallen")
  })
})

describe("the river whetstone", () => {
  const lostBySwing = (run: Run) => {
    const [foe] = foesOf(run)
    foe.x = run.hero.x + 2 * CELL
    const { health } = foe
    const events = swing(run)
    return { lost: health - foe.health, events }
  }
  const FLOOR = "#......@.c....c#"

  it("makes the first blow to a foe that is unhurt a keen one", () => {
    const run = wearing("whetstone", { floor: FLOOR })
    const [foe] = foesOf(run)
    foe.health = 1000
    const first = lostBySwing(run)
    const next = lostBySwing(run)
    expect(first.lost).toBeGreaterThan(next.lost)
    expect(doneBy(first.events, "whetstone")).toEqual(["keen"])
    expect(doneBy(next.events, "whetstone")).toEqual([])
  })

  it("strikes sparks off a keen blow, that fly to others, from the third", () => {
    const other = (level: number) => {
      const run = wearing("whetstone", { level, floor: FLOOR })
      foesOf(run)[0].health = 1000
      const [, far] = foesOf(run)
      const { health } = far
      lostBySwing(run)
      playUntil(run, ({ shots }) => shots.length === 0)
      return health - far.health
    }
    expect(other(2)).toBe(0)
    expect(other(3)).toBeGreaterThan(0)
  })

  it("has sparks fly on from every foe that falls, at the last level", () => {
    const fellAll = (level: number) => {
      const run = wearing("whetstone", { level, floor: "#..@.c..c..c...#" })
      const [first, ...others] = foesOf(run)
      for (const foe of others) foe.health = 1
      hurtFoe(run, first, 10_000, 1)
      play(run, {}, 200)
      return foesOf(run).length
    }
    expect(fellAll(5)).toBe(2)
    expect(fellAll(6)).toBe(0)
  })

  it("doesn't stop the fight for a spark", () => {
    const run = wearing("whetstone", { level: 3, floor: FLOOR })
    const [, far] = foesOf(run)
    const shot = { damage: 1, gravity: 0, x: far.x, y: far.y, vx: 1, vy: 0 }
    launch(run, {
      ...shot,
      look: "spark",
      size: 20,
      isFriendly: true,
      isLight: true,
    })
    play(run, {}, 1)
    expect(typesOf(run.events)).toContain("foeHit")
    expect(run.freeze).toBe(0)
  })
})

describe("the deep purse", () => {
  /** How much gold comes by itself from this far away. */
  const comes = (level: number, cells: number) => {
    const run = wearing("deepPurse", { level, floor: "#.@............#" })
    spillGold(run, 3, run.hero.x + cells * CELL, run.hero.y - CELL)
    for (const coin of run.rooms[run.at].loot) coin.vx = 0
    play(run, {}, 120)
    return run.gold
  }

  it("calls coins from farther away", () => {
    expect(comes(0, 5)).toBe(0)
    expect(comes(1, 5)).toBeGreaterThan(0)
    expect(comes(1, 9)).toBe(0)
    expect(comes(4, 9)).toBeGreaterThan(0)
  })

  it("has them bite the foes that are in their way, from the third", () => {
    const lost = (level: number) => {
      const run = wearing("deepPurse", { level, floor: "#.@..c.........#" })
      const [foe] = foesOf(run)
      const { health } = foe
      spillGold(run, 3, run.hero.x + 5 * CELL, run.hero.y - CELL)
      for (const coin of run.rooms[run.at].loot) coin.vx = 0
      const events = play(run, {}, 120)
      expect(typesOf(events)).not.toContain("foeHit")
      return health - foe.health
    }
    expect(lost(2)).toBe(0)
    expect(lost(3)).toBeGreaterThan(0)
  })

  it("is paid by each room that is won, at the last level", () => {
    const paid = (level: number) => {
      const run = wearing("deepPurse", { level, floor: "#..@...c....c..#" })
      const [first, last] = foesOf(run)
      const events: string[] = []
      for (const foe of [first, last]) {
        foe.health = 1
        run.hero.x = foe.x - 2 * CELL
        events.push(`${doneBy(swing(run), "deepPurse")}`)
      }
      return events
    }
    expect(paid(4)).toEqual(["", ""])
    expect(paid(5)).toEqual(["", "pays"])
  })
})

describe("the nimble wrists", () => {
  /** How long it takes from the end of a dash until a swing cuts. */
  const cutsAfterDash = (level: number) => {
    const run = wearing("nimbleWrists", { level, hero: "miller" })
    play(run, { dash: true }, 1)
    playUntil(run, isFree)
    const { step } = run
    play(run, { attack: true }, 1)
    const windup = () => blowStats(run.hero, run.stats).windup
    playUntil(
      run,
      ({ hero }) => hero.move === "swing" && hero.moveSteps >= windup(),
    )
    return { waited: run.step - step, windup: windup() }
  }

  it("cut at once out of a dash", () => {
    const with1 = cutsAfterDash(1)
    expect(with1.waited).toBeLessThan(4)
    const without = cutsAfterDash(0)
    expect(without.waited).toBeGreaterThanOrEqual(without.windup)
  })

  it("wind up as ever at any other time", () => {
    const run = wearing("nimbleWrists", { hero: "miller" })
    play(run, { attack: true }, 1)
    expect(run.hero.moveSteps).toBeLessThan(run.stats.windup - 1)
  })

  it("send back the shots that they cut, from the second", () => {
    const cut = (level: number) => {
      const run = wearing("nimbleWrists", { level, floor: "#..@.......c...#" })
      const [foe] = foesOf(run)
      const { health } = foe
      launch(run, {
        look: "blot",
        size: 30,
        damage: 10,
        gravity: 0.2,
        x: run.hero.x + 1.5 * CELL,
        y: run.hero.y - 30,
        vx: -3,
        vy: 0,
      })
      const events = swing(run)
      events.push(...playUntil(run, ({ shots }) => shots.length === 0))
      return { lost: health - foe.health, types: typesOf(events) }
    }
    expect(cut(1).lost).toBe(0)
    expect(cut(2).lost).toBeGreaterThan(0)
    expect(cut(2).types).toContain("sentBack")
  })

  it("swing all the way round, at the last level", () => {
    const behind = (level: number) => {
      const run = wearing("nimbleWrists", { level, floor: "#.....c.@......#" })
      const [foe] = foesOf(run)
      const { health } = foe
      swing(run)
      return { lost: health - foe.health, vx: foe.x - foe.homeX }
    }
    expect(behind(2).lost).toBe(0)
    expect(behind(3).lost).toBeGreaterThan(0)
    // It is thrown away from the hero, and not over to the other side.
    expect(behind(3).vx).toBeLessThan(0)
  })
})

describe("the honey thimble", () => {
  const FLOOR = "#..@.c..c.....c#"
  const fell = (level: number) => {
    const run = wearing("honeyThimble", { level, floor: FLOOR })
    const [first, near, far] = foesOf(run)
    hurtFoe(run, first, 10_000, 1)
    return { run, near, far }
  }

  it("holds the foe that is nearest to one that falls", () => {
    const { run, near, far } = fell(1)
    expect(near.heldSteps).toBeGreaterThan(0)
    expect(near.isSticky).toBe(true)
    expect(far.heldSteps).toBe(0)
    expect(doneBy(run.events, "honeyThimble")).toEqual(["stick"])
    playUntil(run, () => near.heldSteps === 0)
    play(run, {}, 1)
    expect(near.isSticky).toBe(false)
    expect(fell(0).near.heldSteps).toBe(0)
  })

  it("doesn't hold one that is about to strike, only to let it go then", () => {
    const run = wearing("honeyThimble", { floor: FLOOR })
    const [first, near] = foesOf(run)
    near.mood = "windup"
    hurtFoe(run, first, 10_000, 1)
    expect(near.mood).toBe("idle")
  })

  it("keeps what is too much, from the second, and that is lost first", () => {
    const { run } = fell(2)
    expect(run.hero.health).toBe(run.stats.health)
    expect(run.hero.honey).toBeGreaterThan(0)
    const { honey } = run.hero
    expect(hurt(run, honey + 5)).toBe(5)
    expect(run.hero.honey).toBe(0)
    expect(fell(1).run.hero.honey).toBe(0)
  })

  it("keeps the honey of a cake too, and never more than fits", () => {
    const run = wearing("honeyThimble", { level: 2 })
    for (let i = 0; i < 6; i += 1) spillCake(run, run.hero.x, run.hero.y - 60)
    play(run, {}, 90)
    expect(run.hero.honey).toBe(run.stats.honeyKept)
  })

  it("sticks to all who are near when the last of it goes, at the end", () => {
    const { run, near, far } = fell(3)
    near.heldSteps = 0
    far.x = near.x + 60
    hurt(run, 40)
    playUntil(run, isFree)
    expect(near.heldSteps).toBeGreaterThan(0)
    expect(far.heldSteps).toBeGreaterThan(0)
  })
})

describe("the plain upgrades, in a hand that holds something else", () => {
  it("are as keen with a pretzel that is thrown", () => {
    const run = wield("pretzel", HALL, { levels: { whetstone: 1 } })
    apart(run, 2 * CELL).isNicked = false
    const events = play(run, { attack: true }, 1)
    events.push(...playUntil(run, ({ hero }) => hero.thrown !== null))
    events.push(...playUntil(run, ({ hero }) => hero.thrown === null))
    expect(doneBy(events, "whetstone")).toEqual(["keen"])
  })
})
