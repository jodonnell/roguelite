import { expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import {
  cast,
  deedsOf,
  foeOf,
  holding,
  LONG_HEALTH,
  lostBy,
  thingsOf,
} from "./cast"

/** A foe walks into the hero, and is gone from there again. */
const touch = (run: Run) => {
  const foe = foeOf(run)
  const home = foe.x
  foe.x = run.hero.x + 40
  playUntil(run, ({ hero }) => hero.health < run.stats.health)
  foe.x = home
}
/** With a hero who has just been hurt so. */
const touched = () => {
  const run = holding("takeItBack")
  touch(run)
  return run
}
const isUp = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0

it("gives back half of a hurt at once, and the rest once it hits a foe", () => {
  const run = touched()
  const { stats, hero } = run
  const lost = stats.health - hero.health
  playUntil(run, isUp)
  expect(deedsOf(cast(run))).toContain("cast")
  expect(stats.health - hero.health).toBeCloseTo(lost / 2)
  const events = playUntil(run, () => lostBy(run) > 0)
  expect(lostBy(run)).toBeGreaterThan(lost)
  expect(stats.health - hero.health).toBeCloseTo(lost / 2)
  events.push(...playUntil(run, ({ conjured }) => conjured.length === 0))
  expect(deedsOf(events)).toContain("worked")
  expect(hero.health).toBeCloseTo(stats.health)
})

it("brings nothing to a hero who has fallen meanwhile", () => {
  const run = touched()
  playUntil(run, isUp)
  cast(run)
  playUntil(run, () => lostBy(run) > 0)
  run.hero.safeSteps = 0
  hurtHero(run, LONG_HEALTH, run.hero.x, "spikes")
  expect(run.ending).toBe("fallen")
  play(run, {}, 60)
  expect(run.hero.health).toBeLessThanOrEqual(0)
})

it("gives back less the longer one waits, and nothing in the end", () => {
  const backAfter = (steps: number) => {
    const run = touched()
    playUntil(run, isUp)
    play(run, {}, steps)
    const { health } = run.hero
    cast(run)
    return run.hero.health - health
  }
  const [soon, later, late] = [0, 45, 300].map(backAfter)
  expect(soon).toBeGreaterThan(later)
  expect(later).toBeGreaterThan(0)
  expect(late).toBe(0)
})

/** The part of a hurt that is back at once, if one can cast it by now. */
const partBack = (run: Run) => {
  const { hero, stats } = run
  Object.assign(hero, { safeSteps: 0, health: stats.health })
  if (run.spell) run.spell.effort = LONG_HEALTH
  touch(run)
  const lost = stats.health - hero.health
  playUntil(run, isUp)
  cast(run)
  const part = 1 - (stats.health - hero.health) / lost
  playUntil(run, ({ conjured }) => conjured.length === 0)
  return part
}

it("cracks with every cast, and gives back half as much the next time", () => {
  const run = holding("takeItBack")
  const [first, second, third] = [0, 1, 2].map(() => partBack(run))
  expect(first).toBeGreaterThan(0)
  expect(second).toBeCloseTo(first / 2)
  expect(third).toBeCloseTo(first / 4)
})

it("is whole again in another room", () => {
  const run = holding("takeItBack")
  const first = partBack(run)
  const { at } = run
  const { x, y } = run.hero
  const [{ to, by, door }] = run.castle.rooms[at].exits
  const { foes } = run.rooms[at]
  enterRoom(run, to, by)
  enterRoom(run, at, door)
  run.rooms[at].foes = foes
  Object.assign(run.hero, { x, y })
  expect(partBack(run)).toBeCloseTo(first)
})

it("costs nothing if there is nothing to take back", () => {
  const run = holding("takeItBack")
  expect(deedsOf(cast(run))).toEqual(["failed"])
  expect(run.spell?.effort).toBeGreaterThan(0)
})

it("shows the splinters only if the hero could cast it", () => {
  const run = touched()
  play(run, {}, 1)
  expect(thingsOf(run, "splinters")).toHaveLength(1)
  const other = holding("takeItBack")
  if (other.spell) other.spell.effort = 0
  foeOf(other).x = other.hero.x + 40
  playUntil(other, ({ hero }) => hero.health < other.stats.health)
  play(other, {}, 1)
  expect(other.conjured).toEqual([])
})

it("gives only half back if there is nobody left to hit", () => {
  const run = touched()
  const lost = run.stats.health - run.hero.health
  playUntil(run, isUp)
  run.rooms[run.at].foes = []
  cast(run)
  playUntil(run, ({ conjured }) => conjured.length === 0)
  expect(run.stats.health - run.hero.health).toBeCloseTo(lost / 2)
})

it("can be cast right after the hurt, while the hero still reels", () => {
  const run = touched()
  playUntil(run, ({ freeze }) => freeze === 0)
  expect(run.hero.move).toBe("hurt")
  const { health } = run.hero
  expect(deedsOf(cast(run))).toContain("cast")
  expect(run.hero.health).toBeGreaterThan(health)
})
