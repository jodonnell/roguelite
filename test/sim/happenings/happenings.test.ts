import { describe, expect, it } from "vitest"
import { type HappeningName, happenings } from "@/src/sim/happenings"
import { createLore, handOnLore } from "@/src/sim/happenings/lore"
import { planHappenings } from "@/src/sim/happenings/plan"
import { floorFor } from "@/src/sim/happenings/floor"
import { enterRoom } from "@/src/sim/doors"
import { seedRandom } from "@/src/sim/random"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, play, playUntil } from "../play"
import { hall, witness } from "./stage"

const names = Object.keys(happenings) as HappeningName[]
const SEEDS = Array.from({ length: 60 }, (_, seed) => seed)
const MANY = 50
const planFor = (seed: number, lore = createLore()) =>
  planHappenings({ random: seedRandom(seed) }, lore, MANY)

describe("what happens in a castle", () => {
  it("is one or two things, and never one twice", () => {
    for (const seed of SEEDS) {
      const plan = planFor(seed).map(({ name }) => name)
      expect(plan.length).toBeGreaterThan(0)
      expect(plan.length).toBeLessThan(3)
      expect(new Set(plan).size).toBe(plan.length)
    }
  })

  it("is never what happened in the last castle", () => {
    const last = names.slice(0, 2)
    for (const seed of SEEDS) {
      const plan = planFor(seed, { ...createLore(), last })
      for (const { name } of plan) expect(last).not.toContain(name)
    }
  })

  it("can be any of them, and first what nobody has seen", () => {
    const met = new Set(
      SEEDS.flatMap((seed) => planFor(seed).map((one) => one.name)),
    )
    const byChance = names.filter((name) => !happenings[name].isCalled)
    expect([...met].sort()).toEqual(byChance.toSorted())
    const [rare, ...others] = byChance
    const seen = Object.fromEntries(others.map((name) => [name, 3]))
    for (const seed of SEEDS) {
      const plan = planFor(seed, { ...createLore(), seen })
      expect(plan.map(({ name }) => name)).toContain(rare)
    }
  })

  it("is nothing for the first heir, nor for a family that nobody knows", () => {
    const lore = createLore()
    expect(planHappenings({ random: 1 }, lore, 0)).toEqual([])
    expect(newRun().happenings.planned).toEqual([])
  })

  it("leaves all else in the castle as it would be", () => {
    const { happenings: _, ...plain } = newRun({ seed: 4 })
    const { happenings: __, ...eventful } = newRun({
      seed: 4,
      lore: createLore(),
    })
    expect(eventful).toEqual(plain)
  })

  it("waits for peace, and then begins by itself", () => {
    const run = hall()
    const { hero, happenings: now } = run
    now.planned = [{ name: "boo", after: 0 }]
    const foe = createFoe("candleback", 90, hero.x + 900, hero.y)
    run.rooms[run.at].foes = [foe]
    hero.safeSteps = Infinity
    play(run, {}, 300)
    expect(now.scene).toBe(null)
    run.rooms[run.at].foes = []
    playUntil(run, () => now.scene !== null)
    expect(now.planned).toEqual([])
  })

  it("is over as soon as the hero has left, and doesn't come back", () => {
    const run = newRun({ seed: 3, lore: createLore() })
    const { castle, happenings: now } = run
    now.planned = []
    witnessHere(run)
    const [exit] = castle.rooms[run.at].exits
    enterRoom(run, exit.to, exit.by)
    play(run, {}, 2)
    expect(now.scene).toBe(null)
    expect(now.lore.came.boo?.what).toBe("left")
  })

  it.each(names)(
    "ends by itself if nobody cares, and does no harm: %s",
    (name) => {
      const { run, scene } = witness(name, { gold: 40, lore: { debt: 30 } })
      const { health } = run.hero
      playUntil(run, () => !scene.isOpen, {}, 60 * 60)
      play(run, {}, 120)
      expect(run.hero.health).toBe(health)
      expect(run.gold).toBeGreaterThanOrEqual(40)
      const ownRoom = run.happenings.scene
      if (ownRoom) expect(ownRoom.isOpen).toBe(false)
    },
  )

  it.each(names)("never holds the hero up: %s", (name) => {
    const { run } = witness(name)
    const { hero } = run
    const from = hero.x
    const steps = 60
    play(run, { right: true }, steps)
    const free = hall()
    play(free, { right: true }, steps)
    expect(hero.x - from).toBe(free.hero.x - from)
  })

  it("keeps in mind what came of it, for the next heir", () => {
    const { run } = witness("boo")
    play(run, {}, 5)
    const lore = handOnLore(run)
    expect(lore.last).toEqual(["boo"])
    expect(lore.seen.boo).toBe(1)
  })
})

/** Something begins where the hero is, whatever room that is. */
const witnessHere = (run: ReturnType<typeof newRun>) => {
  const { happenings: now } = run
  now.planned = [{ name: "boo", after: 0 }]
  run.rooms[run.at].foes = []
  playUntil(run, () => now.scene !== null, { right: false }, 600)
}

describe("the floor for it", () => {
  it("is even, free, and near the hero", () => {
    const run = hall()
    const floor = floorFor(run, 10)
    expect(floor?.y).toBe(run.hero.y)
    if (!floor) return
    expect(floor.right - floor.left).toBeGreaterThanOrEqual(10 * 60)
    expect(floor.x).toBeGreaterThan(floor.left)
    expect(floor.x).toBeLessThan(floor.right)
  })

  it("isn't there where the hall is too small", () => {
    expect(floorFor(hall(), 40)).toBe(null)
  })
})
