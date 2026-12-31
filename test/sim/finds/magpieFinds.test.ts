import { describe, expect, it } from "vitest"
import { type FindName, findOf } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import { FACE_STEPS, isMasked } from "@/src/sim/finds/borrowedFace"
import { canTurnUp } from "@/src/sim/finds/spellbook"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { atBoss, play, playUntil } from "../play"
import {
  calm,
  collarOf,
  foeOf,
  foesOf,
  give,
  knackOf,
  magpieIn,
  pressKnack,
} from "../trinkets/magpie"

const OWN = ["borrowedFace", "upturnedPocket", "otherEnd"] as const
const isFree = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0
const withFind = (floor: string, ...finds: FindName[]) => {
  const run = magpieIn(floor)
  for (const find of finds) giveFind(run, find)
  // What it brings along would be in the way of a test.
  knackOf(run).collar = []
  return run
}
const steal = (run: Run) => {
  pressKnack(run)
  playUntil(run, (now) => collarOf(now).length > 0 && isFree(now))
}

describe("the finds of the magpie", () => {
  it("are offered to nobody else", () => {
    const run = magpieIn("#...@.............#")
    for (const find of OWN) {
      expect(findOf(find).hero).toBe("magpie")
      for (const hero of Object.keys(heroes) as HeroName[]) {
        Object.assign(run, { heir: { ...run.heir, hero } })
        expect(canTurnUp(run, find)).toBe(hero === "magpie")
      }
    }
  })
})

describe("the borrowed face", () => {
  const FLOOR = "#....@..c....c....c.........#"

  it("has nobody attack after a theft, however near the thief is", () => {
    const harmed = (finds: FindName[]) => {
      const run = withFind(FLOOR, ...finds)
      steal(run)
      const began = new Set<number>()
      const { health } = run.hero
      for (let i = 0; i < FACE_STEPS - 60; i += 1) {
        run.hero.safeSteps = 0
        // In the midst of them all.
        run.hero.x = foesOf(run)[2].x
        play(run, {}, 1)
        for (const { id, mood } of foesOf(run)) {
          if (mood === "strike") began.add(id)
        }
        if (run.hero.health < health) return true
      }
      return began.size > 0
    }
    expect(harmed([])).toBe(true)
    expect(harmed(["borrowedFace"])).toBe(false)
  })

  it("has them all go and stare at where it was done", () => {
    const run = withFind(FLOOR, "borrowedFace")
    const { x } = foeOf(run)
    steal(run)
    run.hero.x = x - 200
    const far = foesOf(run)[2]
    const before = far.x - x
    play(run, {}, 120)
    expect(Math.abs(far.x - x)).toBeLessThan(before)
    expect(run.lure?.x).toBeCloseTo(x, -2)
  })

  it("falls off with a blow, a throw or a wound", () => {
    const deeds: readonly ((run: Run) => unknown)[] = [
      (run) => play(run, { attack: true }, 2),
      (run) => pressKnack(run, { up: true }),
      (run) => {
        run.hero.safeSteps = 0
        hurtHero(run, 1, 0)
        play(run, {}, 1)
      },
    ]
    for (const deed of deeds) {
      const run = withFind(FLOOR, "borrowedFace")
      steal(run)
      expect(isMasked(run)).toBe(true)
      deed(run)
      playUntil(run, () => !isMasked(run), {}, 20)
      play(run, {}, 1)
      expect(run.lure).toBeNull()
    }
  })

  it("lets the thief strike out of the midst of them unhurt", () => {
    const run = withFind(FLOOR, "borrowedFace")
    steal(run)
    const { hero } = run
    const { health } = hero
    hero.safeSteps = 0
    hero.x = foesOf(run)[2].x
    play(run, {}, 2)
    play(run, { attack: true }, 12)
    expect(isMasked(run)).toBe(false)
    expect(hero.health).toBe(health)
    playUntil(run, () => hero.safeSteps === 0)
  })

  it("stays on for the next theft, and so for a whole room", () => {
    const run = withFind(FLOOR, "borrowedFace")
    steal(run)
    for (const foe of foesOf(run).slice(1)) {
      Object.assign(run.hero, { x: foe.x - 130, facing: 1 })
      const { length } = collarOf(run)
      pressKnack(run)
      playUntil(run, (now) => collarOf(now).length > length && isFree(now))
      expect(isMasked(run)).toBe(true)
    }
    expect(collarOf(run)).toHaveLength(3)
  })

  it.each([
    "bellChamber",
    "organLoft",
    "dryingLoft",
    "weighHouse",
    "recordHall",
  ] as const)("doesn't fool the boss of the %s for ever", (hall) => {
    const run = atBoss(hall, {
      heir: { name: "Wren", hero: "magpie", quirk: "storyteller" },
      stats: heroes.magpie.stats,
    })
    giveFind(run, "borrowedFace")
    const { hero } = run
    const isAttacking = () =>
      foesOf(run).some(({ mood }) => mood === "windup" || mood === "strike")
    const keep = () => (hero.safeSteps = 100)
    playUntil(run, () => !!keep() && isAttacking(), {}, 3000)
    for (let i = 0; i < 3000 && !isMasked(run); i += 1) {
      keep()
      const [{ x, y }] = foesOf(run)
      Object.assign(hero, { x: x - 60, y, facing: 1 })
      play(run, { spell: i % 2 === 0 }, 1)
    }
    expect(isMasked(run)).toBe(true)
    playUntil(run, () => !!keep() && !isMasked(run), {}, 400)
    playUntil(run, () => !!keep() && isAttacking(), {}, 3000)
  })

  it("is only worn for a while", () => {
    const run = withFind(FLOOR, "borrowedFace")
    steal(run)
    playUntil(run, () => !isMasked(run), {}, FACE_STEPS + 10)
  })
})

describe("the upturned pocket", () => {
  it("throws all that there is at once, each its own way", () => {
    const run = withFind("#...@.............#", "upturnedPocket")
    give(run, "brass", "bell", "brass")
    pressKnack(run)
    expect(collarOf(run)).toHaveLength(0)
    const { thrown } = knackOf(run)
    expect(thrown).toHaveLength(3)
    expect(new Set(thrown.map(({ vy }) => vy)).size).toBe(3)
    for (const { vx } of thrown) expect(vx).toBeGreaterThan(0)
  })

  it("comes with something in it, so that it is felt at once", () => {
    const run = magpieIn("#...@.............#")
    giveFind(run, "upturnedPocket")
    expect(collarOf(run)).toHaveLength(3)
  })
})

describe("the other end of the string", () => {
  const FLOOR = "#...@..........c.........#"

  it("puts the thief behind whoever its loot hits", () => {
    const run = withFind(FLOOR, "otherEnd")
    const foe = foeOf(run)
    calm(foe)
    give(run, "brass")
    pressKnack(run)
    playUntil(run, ({ hero }) => hero.x > foe.x, {}, 90)
    expect(run.hero.facing).toBe(-1)
    // The knives go deep there.
    expect(knackOf(run).marks).toHaveProperty(String(foe.id))
    expect(run.hero.safeSteps).toBeGreaterThan(0)
  })

  it("stays on this side of a wall", () => {
    const run = withFind("#...@..........c#........#", "otherEnd")
    const foe = foeOf(run)
    calm(foe)
    give(run, "brass")
    pressKnack(run)
    playUntil(run, () => foe.id in knackOf(run).marks, {}, 90)
    playUntil(run, isFree)
    play(run, {}, 5)
    expect(run.hero.x).toBeLessThan(foe.x + foe.width)
    expect(Math.abs(run.hero.x - foe.x)).toBeLessThan(foe.width + 60)
  })
})
