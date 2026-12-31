import { expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { play, playUntil } from "@/test/sim/play"
import { cast, EMPTY, foeOf, HALL, holding, lostBy, thingsOf } from "./cast"

const isOver = ({ conjured }: ReturnType<typeof holding>) =>
  conjured.length === 0

it("flies ahead faster than the hero runs, and in time comes to an end", () => {
  const run = holding("paperDart", EMPTY)
  const { x } = run.hero
  const { step } = run
  cast(run)
  playUntil(run, isOver)
  const flown = run.hero.x - x
  expect(flown).toBeGreaterThan(run.stats.speed * (run.step - step) * 1.2)
})

it("goes where the arrows point, up as well", () => {
  const run = holding("paperDart", EMPTY)
  const { x, y } = run.hero
  cast(run, { up: true })
  play(run, { up: true }, 12)
  expect(y - run.hero.y).toBeGreaterThan(2 * CELL)
  expect(Math.abs(run.hero.x - x)).toBeLessThan(CELL)
})

it("can be steered while it flies, but only in a curve", () => {
  const run = holding("paperDart", EMPTY)
  cast(run, { up: true })
  play(run, { up: true }, 4)
  play(run, { left: true }, 1)
  expect(run.hero.vy).toBeLessThan(0)
  playUntil(run, ({ hero }) => hero.vx < -run.stats.speed, { left: true }, 20)
})

it("is hurt by nothing on the way, and cuts what it flies through", () => {
  const run = holding("paperDart")
  foeOf(run).x = run.hero.x + 4 * CELL
  const { health } = run.hero
  cast(run)
  playUntil(run, isOver)
  expect(run.hero.x).toBeGreaterThan(foeOf(run).x)
  expect(run.hero.health).toBe(health)
  expect(lostBy(run)).toBeGreaterThan(0)
})

it("cuts with its tip, and not with a hero that is folded up", () => {
  const cutAt = (across: number, up: number) => {
    const run = holding("paperDart")
    const { hero } = run
    const foe = foeOf(run)
    foe.x = hero.x + (hero.width + foe.width) / 2 + across
    foe.y = hero.y - up
    // It is held there, so that it doesn't fall.
    foe.heldSteps = 1000
    cast(run)
    // It has not flown further than that yet.
    hero.x = foe.x - (hero.width + foe.width) / 2 - across
    play(run, {}, 1)
    return lostBy(run)
  }
  expect(cutAt(20, 0)).toBeGreaterThan(0)
  expect(cutAt(-60, 110)).toBe(0)
})

it("lets the hero strike out of it, much harder than otherwise", () => {
  const struck = (isFlying: boolean) => {
    const run = holding("paperDart")
    const foe = foeOf(run)
    foe.x = run.hero.x + 7 * CELL
    if (isFlying) cast(run)
    else run.hero.x += 5 * CELL
    playUntil(run, ({ hero }) => foe.x - hero.x < run.stats.reach + CELL / 2)
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "free")
    return lostBy(run)
  }
  expect(struck(true)).toBeGreaterThan(struck(false) * 1.8)
})

it("can be jumped out of", () => {
  const run = holding("paperDart", EMPTY, { airJumps: 1 })
  cast(run, { up: true })
  play(run, { up: true }, 5)
  play(run, { jump: true }, 2)
  expect(thingsOf(run, "dart")).toEqual([])
  expect(run.hero.vy).toBeLessThan(0)
})

it("ends at a wall, with the hero in front of it", () => {
  const run = holding("paperDart", EMPTY)
  run.hero.x = 29 * CELL
  cast(run)
  playUntil(run, isOver, {}, 12)
  expect(run.hero.x).toBeLessThan(31 * CELL)
})

it("keeps the hero safe until the blow out of it has landed", () => {
  const run = holding("paperDart")
  const foe = foeOf(run)
  foe.x = run.hero.x + 5 * CELL
  cast(run)
  playUntil(run, ({ hero }) => hero.x > foe.x - foe.width)
  const cutBy = lostBy(run)
  play(run, { attack: true }, 1)
  playUntil(run, () => lostBy(run) > cutBy)
  play(run, {}, 10)
  expect(run.hero.health).toBe(run.stats.health)
})

it("doesn't keep the hero safe for as long as a blow is held back", () => {
  const run = holding("paperDart", HALL, { chargeSteps: 50, chargeDamage: 3 })
  cast(run)
  play(run, { attack: true }, 80)
  expect(run.hero.move).toBe("swing")
  expect(run.hero.safeSteps).toBe(0)
})
