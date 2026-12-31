import { expect, it } from "vitest"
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

/** With a hero who has just walked into a foe, which is gone from there again. */
const touched = () => {
  const run = holding("takeItBack")
  const foe = foeOf(run)
  const home = foe.x
  foe.x = run.hero.x + 40
  playUntil(run, ({ hero }) => hero.health < run.stats.health)
  foe.x = home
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
