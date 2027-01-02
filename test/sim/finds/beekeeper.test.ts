import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { type FindName, findNames, findOf } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { dealCards } from "@/src/sim/finds/offers"
import { canTurnUp } from "@/src/sim/finds/spellbook"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { BeekeeperKnack } from "@/src/sim/heroes/knacks/bees/bee"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, play, playUntil, runIn } from "../play"

const FIELD = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#......@.....................#
##############################
`
const heirOf = (hero: HeroName) =>
  ({ name: "Wren", hero, quirk: "storyteller" }) as const

const withFind = (...finds: FindName[]) => {
  const run = runIn(FIELD, {
    heir: heirOf("beekeeper"),
    stats: heroes.beekeeper.stats,
  })
  run.hero.safeSteps = 10_000
  run.finds.seller = null
  for (const find of finds) giveFind(run, find)
  play(run, {}, 1)
  return run
}
const put = (run: Run, away: number, kind: FoeName = "candleback") => {
  const { foes } = run.rooms[run.at]
  const foe = createFoe(kind, 70 + foes.length, run.hero.x + away, run.hero.y)
  Object.assign(foe, { health: 1000, mood: "rest", moodSteps: -10_000 })
  foes.push(foe)
  return foe
}
const beesOf = ({ hero }: Run) => (hero.knack as BeekeeperKnack).bees
const count = (run: Run, task: string) =>
  beesOf(run).filter((bee) => bee.task === task).length
const poolsIn = (run: Run) =>
  run.finds.things.filter(({ find }) => find === "spilledBreakfast")

/** Has bees on it, and then has them lift it. */
const lift = (run: Run) => {
  play(run, { attack: true }, 1)
  playUntil(run, () => count(run, "sting") > 0)
  play(run, { spell: true }, 40)
}

const OWN: readonly FindName[] = [
  "barelyUsedChandelier",
  "spilledBreakfast",
  "teacupStorm",
]

describe("finds of one hero", () => {
  it.each(OWN)("%s turns up for her, and for nobody else", (name) => {
    expect(findOf(name).hero).toBe("beekeeper")
    const canFor = (hero: HeroName) =>
      canTurnUp(newRun({ heir: heirOf(hero) }), name)
    expect(canFor("beekeeper")).toBe(true)
    expect(canFor("bellguard")).toBe(false)
  })

  it("are often among her cards, but only one at a time", () => {
    const own = Array.from({ length: 30 }, (_, seed) => {
      const run = newRun({ heir: heirOf("beekeeper"), seed: seed + 1 })
      return dealCards(run).filter((name) => findOf(name).hero).length
    })
    expect(own.filter((one) => one > 0).length).toBeGreaterThan(10)
    expect(own.filter((one) => one === 0).length).toBeGreaterThan(3)
    expect(Math.max(...own)).toBe(1)
  })

  it("are never among the cards of others", () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const run = newRun({ seed })
      const cards = dealCards(run)
      expect(cards.every((name) => findNames.includes(name))).toBe(true)
      const owners = cards.map((name) => findOf(name).hero ?? "bellguard")
      expect(new Set(owners)).toEqual(new Set(["bellguard"]))
    }
  })
})

describe("the barely used chandelier", () => {
  const hung = (run: Run) => {
    const foe = put(run, 90)
    lift(run)
    play(run, {}, 10)
    return foe
  }

  it("leaves whoever is let go of hanging, and has the bees back", () => {
    const run = withFind("barelyUsedChandelier")
    const foe = hung(run)
    const { y, health } = foe
    expect(y).toBeLessThan(run.hero.y - run.hero.height / 2)
    play(run, { left: true }, 60)
    expect(Math.abs(foe.y - y)).toBeLessThan(CELL / 2)
    expect(foe.health).toBe(health)
    expect(count(run, "home")).toBe(beesOf(run).length)
  })

  it("comes down on whoever stands below, with another press", () => {
    const run = withFind("barelyUsedChandelier")
    const foe = hung(run)
    const below = put(run, foe.x - run.hero.x)
    const [was, wasBelow] = [foe.health, below.health]
    play(run, { spell: true }, 1)
    const events = play(run, {}, 40)
    expect(events.some((e) => e.type === "knack" && e.what === "crash")).toBe(
      true,
    )
    expect(foe.health).toBeLessThan(was)
    expect(below.health).toBeLessThan(wasBelow)
  })

  it("stops what flies into it", () => {
    const run = withFind("barelyUsedChandelier")
    const foe = hung(run)
    const at = { x: foe.x, y: foe.y - 20, vx: -1, vy: 0 }
    launch(run, { look: "blot", size: 40, damage: 9, gravity: 0, ...at })
    play(run, {}, 3)
    expect(run.shots).toHaveLength(0)
  })

  it("comes down by itself in the end", () => {
    const run = withFind("barelyUsedChandelier")
    const foe = hung(run)
    playUntil(run, () => foe.isGrounded, {}, 600)
  })

  it("isn't left hanging in a room that she has left", () => {
    const run = withFind("barelyUsedChandelier")
    hung(run)
    run.rooms[run.at].foes = []
    play(run, {}, 3)
    expect((run.hero.knack as BeekeeperKnack).hung).toBeNull()
  })
})

describe("the spilled breakfast", () => {
  it("leaves honey where a foe was flung", () => {
    const run = withFind("spilledBreakfast")
    const foe = put(run, 90)
    lift(run)
    play(run, {}, 50)
    expect(poolsIn(run)).toHaveLength(1)
    const [pool] = poolsIn(run)
    expect(Math.abs(pool.x - foe.x)).toBeLessThan(3 * CELL)
    expect(pool.y).toBe(run.hero.y)
  })

  it("does so too under a boss that the bees are called from", () => {
    const run = withFind("spilledBreakfast")
    const boss = put(run, 160, "tollcrab")
    playUntil(run, () => count(run, "sting") > 0, { attack: true })
    play(run, { spell: true }, 1)
    playUntil(run, () => poolsIn(run).length > 0)
    expect(poolsIn(run)).toHaveLength(1)
    expect(Math.abs(poolsIn(run)[0].x - boss.x)).toBeLessThan(boss.width)
  })

  it("holds whoever walks through it, with honey on for the bees", () => {
    const wayOf = (hasPool: boolean) => {
      const run = withFind("spilledBreakfast")
      const foe = put(run, 90)
      lift(run)
      play(run, {}, 50)
      if (!hasPool) run.finds.things = []
      const [pool] = poolsIn(run)
      foe.x = pool?.x ?? foe.x
      Object.assign(foe, { dazedSteps: 0, stunSteps: 0, mood: "idle" })
      Object.assign(foe, { moodSteps: 0 })
      Object.assign(run.hero.knack as BeekeeperKnack, { honey: {} })
      const { x } = foe
      run.hero.x = x - 12 * CELL
      play(run, {}, 90)
      const { honey } = run.hero.knack as BeekeeperKnack
      return { way: Math.abs(foe.x - x), isSticky: foe.id in honey }
    }
    const [held, free] = [wayOf(true), wayOf(false)]
    expect(held.isSticky).toBe(true)
    expect(free.isSticky).toBe(false)
    expect(held.way).toBeLessThan(free.way / 2)
  })

  it("is licked up after a while", () => {
    const run = withFind("spilledBreakfast")
    put(run, 90)
    lift(run)
    play(run, {}, 50)
    playUntil(run, () => poolsIn(run).length === 0, {}, 900)
  })
})

describe("the storm in a teacup", () => {
  it("has the bees at home storm around her, and sting who is near", () => {
    const run = withFind("teacupStorm")
    const near = put(run, 130)
    const far = put(run, 700)
    play(run, { spell: true }, 1)
    play(run, {}, 60)
    expect(near.health).toBeLessThan(1000)
    expect(far.health).toBe(1000)
    const away = beesOf(run).map((bee) => Math.abs(bee.x - run.hero.x))
    expect(Math.max(...away)).toBeGreaterThan(80)
  })

  it("puts out what flies at her", () => {
    const run = withFind("teacupStorm")
    play(run, { spell: true }, 1)
    play(run, {}, 20)
    const { x, y } = run.hero
    const at = { x: x + 300, y: y - 40, vx: -9, vy: 0 }
    launch(run, { look: "blot", size: 40, damage: 9, gravity: 0, ...at })
    play(run, {}, 40)
    expect(run.shots).toHaveLength(0)
  })

  it("leaves them dizzy on the floor all around her", () => {
    const run = withFind("teacupStorm")
    play(run, { spell: true }, 1)
    playUntil(run, () => count(run, "down") === beesOf(run).length)
    const away = () => beesOf(run).map((bee) => bee.x - run.hero.x)
    play(run, {}, 30)
    expect(Math.min(...away())).toBeLessThan(-40)
    expect(Math.max(...away())).toBeGreaterThan(40)
    // There is none left to storm.
    play(run, { spell: true }, 1)
    play(run, {}, 20)
    expect(count(run, "home")).toBeLessThan(beesOf(run).length)
  })
})

describe("all three together", () => {
  it("make a chandelier that comes down in a pool of honey", () => {
    const run = withFind(...OWN)
    put(run, 90)
    lift(run)
    play(run, {}, 30)
    play(run, { spell: true }, 1)
    play(run, {}, 40)
    expect(poolsIn(run)).toHaveLength(1)
  })
})
