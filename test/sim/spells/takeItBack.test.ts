import { expect, it } from "vitest"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { cast, deedsOf, foeOf, holding, lostBy, thingsOf } from "./cast"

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

it("gives back what the hero has just lost, and hurts who is nearest", () => {
  const run = touched()
  const lost = run.stats.health - run.hero.health
  playUntil(run, isUp)
  expect(deedsOf(cast(run))).toContain("cast")
  expect(run.hero.health).toBe(run.stats.health)
  playUntil(run, () => lostBy(run) > 0)
  expect(lostBy(run)).toBeGreaterThan(lost)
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

it("gives the health back even if whoever did it has fallen since", () => {
  const run = touched()
  playUntil(run, isUp)
  run.rooms[run.at].foes = []
  cast(run)
  expect(run.hero.health).toBe(run.stats.health)
  playUntil(run, ({ conjured }) => conjured.length === 0)
})

it("can be cast right after the hurt, while the hero still reels", () => {
  const run = touched()
  playUntil(run, ({ freeze }) => freeze === 0)
  expect(run.hero.move).toBe("hurt")
  expect(deedsOf(cast(run))).toContain("cast")
  expect(run.hero.health).toBe(run.stats.health)
})
