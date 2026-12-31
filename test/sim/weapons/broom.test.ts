import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "@/test/sim/play"
import { HALL, wield } from "./wield"

const isFree = ({ hero }: Run) => hero.move === "free"
const foesOf = (run: Run) => run.rooms[run.at].foes
/** The hall with foes so far ahead of the hero, or of the wall at its end. */
const hall = (...places: readonly number[]) => {
  const run = wield(
    "broom",
    HALL.replace("@c......", `@${"c".repeat(places.length).padEnd(7, ".")}`),
  )
  places.forEach((place, i) => {
    const foe = foesOf(run)[i]
    foe.health = 10_000
    foe.x = place < 0 ? 29 * CELL + place : run.hero.x + place
  })
  return run
}
const sweep = (run: Run) => [
  ...play(run, { attack: true }, 1),
  ...playUntil(run, isFree),
  ...play(run, {}, 30),
]
const lostBy = (run: Run, i = 0) => 10_000 - foesOf(run)[i].health
const bumps = (events: ReturnType<typeof sweep>) =>
  events.filter((event) => event.type === "craft" && event.what === "bump")

describe("the scullery broom", () => {
  it("hardly hurts by itself, but sweeps a foe far away", () => {
    const run = hall(100)
    const { x } = foesOf(run)[0]
    const events = sweep(run)
    expect(foesOf(run)[0].x).toBeGreaterThan(x + 2 * CELL)
    expect(lostBy(run)).toBeLessThan(run.stats.damage * 1.5)
    expect(bumps(events)).toEqual([])
  })

  it("hurts whoever it sweeps into a wall", () => {
    const [open, walled] = [hall(100), hall(-60)]
    walled.hero.x = foesOf(walled)[0].x - 100
    sweep(open)
    const events = sweep(walled)
    expect(lostBy(walled)).toBeGreaterThan(3 * lostBy(open))
    expect(bumps(events)).toHaveLength(1)
  })

  it("hurts both of those that it sweeps into each other", () => {
    const run = hall(100, 100 + 4 * CELL)
    const events = sweep(run)
    expect(bumps(events)).toHaveLength(1)
    expect(lostBy(run, 0)).toBeGreaterThan(2 * run.stats.damage)
    expect(lostBy(run, 1)).toBeGreaterThan(2 * run.stats.damage)
  })

  it("doesn't bump those together who stood together before", () => {
    const run = hall(100, 110)
    expect(bumps(sweep(run))).toEqual([])
  })

  it("gives all of it to who can't be swept away", () => {
    const run = wield("broom", HALL.replace("c", "k"))
    const [foe] = foesOf(run)
    foe.x = run.hero.x + 100
    foe.y = run.hero.y
    foe.health = 10_000
    sweep(run)
    expect(lostBy(run)).toBeGreaterThan(3 * run.stats.damage)
  })
})
