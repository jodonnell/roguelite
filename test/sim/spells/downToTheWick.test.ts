import { expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import { play, playUntil } from "@/test/sim/play"
import { cast, deedsOf, EMPTY, foeOf, holding, lostBy, thingsOf } from "./cast"

/** What a foe loses that is so far away, at this part of the hero's health. */
const burned = (part: number, away: number) => {
  const run = holding("downToTheWick")
  run.hero.health = run.stats.health * part
  foeOf(run).x = run.hero.x + away
  cast(run)
  playUntil(run, ({ conjured }) => conjured.length === 0)
  return lostBy(run)
}

it("hits harder the less health is left", () => {
  const near = 2 * CELL
  const [full, half, last] = [1, 0.5, 0.05].map((part) => burned(part, near))
  expect(full).toBeGreaterThan(0)
  expect(half).toBeGreaterThan(full)
  expect(last).toBeGreaterThan(half * 2)
})

it("gets further the less health is left", () => {
  const far = 6 * CELL
  expect(burned(1, far)).toBe(0)
  expect(burned(0.05, far)).toBeGreaterThan(0)
})

it("gathers first, for as long as it takes to be hit out of it", () => {
  const run = holding("downToTheWick")
  foeOf(run).x = run.hero.x + 2 * CELL
  cast(run)
  play(run, {}, 5)
  expect(lostBy(run)).toBe(0)
  expect(thingsOf(run, "wick")).toHaveLength(1)
  run.hero.safeSteps = 0
  hurtHero(run, 1, run.hero.x + 1)
  const events = playUntil(run, ({ conjured }) => conjured.length === 0)
  expect(deedsOf(events)).toContain("ended")
  expect(lostBy(run)).toBe(0)
})

it("burns away all that flies at the hero, near enough", () => {
  const run = holding("downToTheWick", EMPTY)
  const shot = { size: 40, damage: 5, gravity: 0, vx: 0, vy: 0 }
  const { x, y } = run.hero
  launch(run, { look: "wave", x: x + 100, y, ...shot })
  launch(run, { look: "wave", x: x + 1000, y, ...shot })
  cast(run)
  playUntil(run, () => run.shots.length < 2)
  expect(run.shots.map((one) => one.x)).toEqual([x + 1000])
})
