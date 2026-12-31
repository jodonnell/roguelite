import { expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { cast, deedsOf, EMPTY, foeOf, holding, lostBy, thingsOf } from "./cast"

const landed = (picture?: string) => {
  const run = holding("somebodysBathtub", picture)
  cast(run)
  playUntil(run, () => thingsOf(run, "standing").length > 0)
  return { run, tub: run.conjured[0] }
}
const shove = (run: Run) => {
  play(run, { attack: true }, 1)
  return playUntil(run, ({ hero }) => hero.move === "free")
}

it("comes down before the hero, on whoever is there", () => {
  const run = holding("somebodysBathtub")
  foeOf(run).x = run.hero.x + 3 * CELL
  cast(run)
  const [tub] = run.conjured
  expect(tub.x).toBeGreaterThan(run.hero.x + CELL)
  expect(tub.y).toBeLessThan(run.hero.y - CELL)
  const events = playUntil(run, () => thingsOf(run, "standing").length > 0)
  expect(lostBy(run)).toBeGreaterThan(0)
  expect(deedsOf(events)).toContain("came")
  expect(tub.y).toBe(run.hero.y)
})

it("comes down where there is room for it, beside a wall as well", () => {
  const run = holding("somebodysBathtub", EMPTY)
  run.hero.x = 31 * CELL - 30
  cast(run)
  playUntil(run, () => thingsOf(run, "standing").length > 0)
  const [tub] = run.conjured
  expect(tub.x + tub.width / 2).toBeLessThanOrEqual(31 * CELL)
  expect(tub.y).toBe(run.hero.y)
})

it("falls past platforms over the hero", () => {
  const run = holding(
    "somebodysBathtub",
    EMPTY.replace(/(\n#\.+#){2}(\n#\.+@)/, (rest) =>
      rest.replace(/\.{20}/, "--------------------"),
    ),
  )
  cast(run)
  playUntil(run, () => thingsOf(run, "standing").length > 0)
  expect(run.conjured[0].y).toBe(run.hero.y)
})

it("slides off when it is struck, and bowls over a foe far away", () => {
  const { run, tub } = landed()
  foeOf(run).x = tub.x + 7 * CELL
  const { x } = tub
  shove(run)
  playUntil(run, () => lostBy(run) > 0)
  expect(tub.x - x).toBeGreaterThan(4 * CELL)
})

it("stands still until then, and hurts nobody", () => {
  const { run, tub } = landed()
  const { x } = tub
  foeOf(run).x = tub.x
  play(run, {}, 60)
  expect(lostBy(run)).toBe(0)
  expect(tub.x).toBe(x)
})

it("comes back from walls, and breaks at the third", () => {
  const { run, tub } = landed(EMPTY)
  run.hero.x = 28 * CELL
  tub.x = 29 * CELL
  const events = shove(run)
  for (let i = 0; i < 2; i += 1) {
    playUntil(run, () => tub.vx === 0)
    run.hero.x = tub.x - 2 * CELL
    events.push(...shove(run))
  }
  events.push(...playUntil(run, ({ conjured }) => conjured.length === 0))
  expect(deedsOf(events)).toContain("ended")
})

it("is gone once it has slid out at a door", () => {
  const { run, tub } = landed(EMPTY)
  const { grid } = run.rooms[run.at]
  for (const cells of grid.slice(-4, -1)) cells[cells.length - 1] = "empty"
  shove(run)
  playUntil(run, ({ conjured }) => conjured.length === 0)
  expect(tub.x - tub.width).toBeLessThan(grid[0].length * CELL)
})

it.each(["standing", "falling"])(
  "is gone once it has fallen out at a door in the floor, %s",
  (look) => {
    const { run, tub } = landed(EMPTY)
    const { grid } = run.rooms[run.at]
    grid[grid.length - 1].fill("empty")
    tub.look = look
    // The hero stays where it is.
    playUntil(run, ({ conjured, hero }) => {
      Object.assign(hero, { y: 3 * CELL, vy: 0 })
      return conjured.length === 0
    })
    expect(tub.y - tub.height * 2).toBeLessThan(grid.length * CELL)
  },
)

it("throws a hero up that plunges onto it", () => {
  const { run, tub } = landed(EMPTY)
  Object.assign(run.hero, { x: tub.x, y: tub.y - 5 * CELL })
  run.hero.isGrounded = false
  playUntil(run, ({ freeze }) => freeze === 0)
  play(run, { down: true, attack: true }, 1)
  playUntil(run, ({ hero }) => hero.vy < -10)
})

it("is sent off by a weapon that is thrown at it, once that gets there", () => {
  const { run, tub } = landed(EMPTY)
  run.stats.isThrown = true
  run.stats.reach = 8 * CELL
  run.hero.x = tub.x - 5 * CELL
  play(run, { attack: true }, 1)
  playUntil(run, ({ hero }) => hero.thrown !== null)
  expect(tub.vx).toBe(0)
  playUntil(run, () => tub.vx > 0)
})
