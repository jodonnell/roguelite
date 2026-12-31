import { describe, expect, it } from "vitest"
import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { canTurnUp } from "@/src/sim/finds/spellbook"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { MOST_FLOWERS } from "@/src/sim/heroes/knacks/foxglove"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { alone, foesOf, knackIn, put } from "../knacks/arena"
import { plantAt, whatOf } from "../knacks/deeds"
import { play, playUntil } from "../play"

/* The finds of the foxglove witch. Each changes what a flower is to her. */

const OWN = [
  "bouquetBoots",
  "conductorsBaton",
  "clingingSeed",
] as const satisfies readonly FindName[]

const gardenOf = (run: Run) => knackIn(run, "foxglove")
const flowersOf = (run: Run) => gardenOf(run).flowers
const lost = (foe: Foe) => 10_000 - foe.health

const witchWith = (...finds: FindName[]) => {
  const run = alone("foxglove")
  for (const find of finds) giveFind(run, find)
  return run
}
/** A foe that does nothing at all. */
const calm = (run: Run, aside: number, above = 0) =>
  Object.assign(put(run, "candleback", aside, above), {
    mood: "rest",
    moodSteps: -1e6,
  }) as Foe
/** A shut flower, so many cells from her. */
const flowerAt = (run: Run, aside: number, more = {}) => {
  const { x, y } = run.hero
  plantAt(run, { x: x + aside * CELL, y })
  const flower = flowersOf(run).at(-1)!
  return Object.assign(flower, { isOpen: false, steps: 100, ...more })
}
const tap = (run: Run, keys: Partial<Input> = {}) => {
  const events = play(run, { ...keys, attack: true }, 1)
  events.push(...play(run, keys, run.stats.windup))
  return events
}
const plant = (run: Run) => {
  playUntil(run, () => gardenOf(run).rest === 0)
  play(run, { spell: true }, 2)
  play(run, {}, 1)
  return playUntil(run, () => gardenOf(run).seeds.length === 0)
}
const settle = (run: Run) =>
  playUntil(
    run,
    ({ hero }) => hero.move === "free" && gardenOf(run).bolts.length === 0,
  )

it.each(OWN)("only the witch is offered the %s", (name) => {
  for (const hero of Object.keys(heroes) as HeroName[]) {
    expect(canTurnUp(alone(hero), name)).toBe(hero === "foxglove")
  }
})

describe("boots for a bouquet", () => {
  it("have her flowers walk to a foe, and stop before it", () => {
    const run = witchWith("bouquetBoots")
    const foe = calm(run, 10)
    const flower = flowerAt(run, 2)
    play(run, {}, 400)
    expect(flower.x).toBeLessThan(foe.x)
    expect(flower.x).toBeGreaterThan(foe.x - 3 * CELL)
    const { x } = flower
    play(run, {}, 20)
    expect(flower.x).toBe(x)
  })

  it("have them stand still without a foe, and without the boots", () => {
    for (const run of [witchWith("bouquetBoots"), witchWith()]) {
      const { x } = flowerAt(run, 2)
      if (run.finds.has.length === 0) calm(run, 10)
      play(run, {}, 60)
      expect(flowersOf(run)[0].x).toBe(x)
    }
  })

  it("send each to a foe of its own", () => {
    const run = witchWith("bouquetBoots")
    const foes = [calm(run, -9), calm(run, 9)]
    for (const aside of [1, 2]) flowerAt(run, aside)
    play(run, {}, 500)
    for (const foe of foes) {
      const isMet = flowersOf(run).some(
        ({ x }) => Math.abs(x - foe.x) < 3 * CELL,
      )
      expect(isMet).toBe(true)
    }
  })

  it("take an open one right up to whom it catches", () => {
    const run = witchWith("bouquetBoots")
    const foe = calm(run, 6)
    const flower = flowerAt(run, 1, { isOpen: true })
    playUntil(run, () => flower.foe === foe.id, {}, 400)
  })

  it("don't take them over an edge, but up a slope", () => {
    const edge = alone(
      "foxglove",
      String.raw`
################
#..............#
#..............#
#..@...........#
########.......#
########.......#
################
`,
    )
    giveFind(edge, "bouquetBoots")
    calm(edge, 9, -2)
    const flower = flowerAt(edge, 1)
    play(edge, {}, 400)
    expect(flower.x).toBeLessThanOrEqual(8 * CELL)
    expect(flower.x).toBeGreaterThan(7 * CELL)

    const hill = alone(
      "foxglove",
      String.raw`
################
#..............#
#..............#
#........../####
#..@....../#####
################
`,
    )
    giveFind(hill, "bouquetBoots")
    calm(hill, 10, 2)
    const climber = flowerAt(hill, 1)
    const { y } = climber
    play(hill, {}, 500)
    expect(climber.y).toBeLessThan(y - 1.5 * CELL)
  })
})

describe("a conductor's baton", () => {
  it("has every flower throw light the way that she does", () => {
    const run = witchWith("conductorsBaton")
    for (const aside of [-3, -5]) flowerAt(run, aside)
    const events = tap(run)
    const { bolts } = gardenOf(run)
    expect(bolts).toHaveLength(3)
    for (const { vx } of bolts) expect(vx).toBeGreaterThan(0)
    expect(whatOf(events)).toContain("chorus")
  })

  it("hits who is near a flower, and far from her", () => {
    const run = witchWith("conductorsBaton")
    const foe = calm(run, 14)
    flowerAt(run, 9)
    // Over it, so that it is the flower's own light and not hers.
    run.hero.y -= 4 * CELL
    tap(run)
    settle(run)
    expect(lost(foe)).toBeGreaterThan(0)
  })

  it("never has a light set off another", () => {
    const run = witchWith("conductorsBaton")
    for (const aside of [-3, -4, -5]) flowerAt(run, aside)
    tap(run)
    const { length } = gardenOf(run).bolts
    play(run, {}, 5)
    expect(gardenOf(run).bolts.length).toBeLessThanOrEqual(length)
  })
})

describe("a seed that clings", () => {
  it("takes root in a foe, and rides along", () => {
    const run = witchWith("clingingSeed")
    const foe = calm(run, 3)
    expect(whatOf(plant(run))).toContain("cling")
    const [flower] = flowersOf(run)
    foe.x += 3 * CELL
    play(run, {}, 1)
    expect(Math.abs(flower.x - foe.x)).toBeLessThan(foe.width)
    expect(flower.y).toBeLessThan(foe.y)
  })

  it("splits the light that hits its foe", () => {
    const lostBy = (...finds: FindName[]) => {
      const run = witchWith(...finds)
      const foe = calm(run, 3)
      plant(run)
      // Without the find it grows on the floor behind.
      if (finds.length === 0) gardenOf(run).flowers = []
      foe.health = 10_000
      foe.x = run.hero.x + 5 * CELL
      play(run, {}, 1)
      tap(run)
      settle(run)
      return lost(foe)
    }
    expect(lostBy("clingingSeed")).toBeGreaterThan(lostBy() * 1.5)
  })

  it("grabs its foe once a second seed hits that", () => {
    const run = witchWith("clingingSeed")
    const foe = calm(run, 3)
    plant(run)
    plant(run)
    play(run, {}, 2)
    expect(flowersOf(run)).toHaveLength(1)
    expect(flowersOf(run)[0].foe).toBe(foe.id)
  })

  it("lets her change places with it, beside its foe", () => {
    const run = witchWith("clingingSeed")
    const foe = calm(run, 3)
    plant(run)
    foe.x += 6 * CELL
    playUntil(
      run,
      () => whatOf(run.events).includes("swap"),
      { spell: true },
      40,
    )
    expect(Math.abs(run.hero.x - foe.x)).toBeLessThan(2 * CELL)
  })

  it("falls down and grows there when its foe is gone", () => {
    const run = witchWith("clingingSeed")
    const floor = run.hero.y
    calm(run, 3)
    plant(run)
    run.rooms[run.at].foes = []
    play(run, {}, 60)
    expect(flowersOf(run)).toMatchObject([{ y: floor, upY: -1 }])
  })
})

it("all three together make no more flowers than she may have", () => {
  const run = witchWith(...OWN)
  for (const aside of [3, 6, -4]) calm(run, aside)
  for (let i = 0; i < 1200; i += 1) {
    play(
      run,
      {
        attack: i % 9 < 5,
        spell: i % 23 < 2 || i % 160 > 140,
        left: i % 90 > 60,
        jump: i % 50 < 8,
      },
      1,
    )
    const { flowers, seeds, bolts } = gardenOf(run)
    expect(flowers.length + seeds.length).toBeLessThanOrEqual(MOST_FLOWERS)
    expect(bolts.length).toBeLessThan(40)
  }
  expect(foesOf(run).some((foe) => lost(foe) > 0)).toBe(true)
})
