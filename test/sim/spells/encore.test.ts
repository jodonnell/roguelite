import { expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import {
  cast,
  deedsOf,
  EMPTY,
  foeOf,
  HALL,
  holding,
  lostBy,
  thingsOf,
} from "./cast"

const strike = (run: Run) => {
  play(run, { attack: true }, 1)
  playUntil(run, ({ hero }) => hero.move === "free")
}
const beside = (run: Run) => {
  foeOf(run).x = run.hero.x + run.stats.reach / 2
  // Blows don't throw it.
  run.stats.push = 0
}

it("strikes once more where the hero has struck, a while later", () => {
  const run = holding("encore")
  beside(run)
  cast(run)
  strike(run)
  const once = lostBy(run)
  expect(thingsOf(run, "echo")).toHaveLength(1)
  run.hero.x -= 5 * CELL
  playUntil(run, () => lostBy(run) > once)
})

it("hits a foe that comes there only after the blow", () => {
  const run = holding("encore")
  const { x } = run.hero
  cast(run)
  strike(run)
  expect(lostBy(run)).toBe(0)
  run.hero.x -= 5 * CELL
  foeOf(run).x = x + run.stats.reach / 2
  playUntil(run, () => lostBy(run) > 0)
})

it("strikes to where the blow has reached, and no further", () => {
  const run = holding("encore")
  const { x } = run.hero
  cast(run)
  strike(run)
  run.hero.x -= 5 * CELL
  foeOf(run).x = x + run.stats.reach + foeOf(run).width
  playUntil(run, () => thingsOf(run, "echo").length === 0)
  expect(lostBy(run)).toBe(0)
})

it("does so for each blow until it is over", () => {
  const run = holding("encore", EMPTY)
  cast(run)
  for (let i = 1; i < 4; i += 1) {
    const events = play(run, { attack: true }, 1)
    events.push(...playUntil(run, () => thingsOf(run, "echo").length > 0))
    events.push(...playUntil(run, () => thingsOf(run, "echo").length === 0))
    expect(deedsOf(events)).toContain("came")
  }
  playUntil(run, ({ conjured }) => conjured.length === 0)
  strike(run)
  expect(run.conjured).toEqual([])
})

it("strikes again where a plunge has hit", () => {
  const run = holding("encore", HALL, { push: 0 })
  const { x, y } = run.hero
  cast(run)
  foeOf(run).x = x
  run.hero.x = x - 3 * CELL
  playUntil(run, ({ freeze }) => freeze === 0)
  Object.assign(run.hero, { x, y: y - 4 * CELL, isGrounded: false })
  play(run, { down: true, attack: true }, 1)
  playUntil(run, () => lostBy(run) > 0)
  const once = lostBy(run)
  playUntil(run, () => lostBy(run) > once)
})

it("strikes up again after a blow that went up", () => {
  const run = holding("encore", HALL, { goesHigh: true, reach: 5 * CELL })
  cast(run)
  play(run, { up: true, attack: true }, 1)
  playUntil(run, () => thingsOf(run, "thrust").length > 0)
  const [echo] = thingsOf(run, "thrust")
  expect(echo.height).toBeGreaterThan(echo.width)
  expect(echo.y).toBeLessThan(run.hero.y)
})

it("strikes all along the way that a weapon was thrown", () => {
  const run = holding("encore", HALL, { isThrown: true, reach: 7 * CELL })
  cast(run)
  play(run, { attack: true }, 1)
  playUntil(run, () => thingsOf(run, "thrust").length > 0)
  const [echo] = thingsOf(run, "thrust")
  expect(echo.width).toBeGreaterThan(6 * CELL)
  expect(echo.x).toBeGreaterThan(run.hero.x + 3 * CELL)
})
