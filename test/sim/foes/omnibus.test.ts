import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const roomOf = (run: Run) => run.rooms[run.at]
const bookOf = (run: Run) => roomOf(run).foes[0]
const mood = (run: Run) => bookOf(run).mood

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..................#
#..................#
#...@.......m......#
####################
`
const fell = (run: Run) => {
  const book = bookOf(run)
  hurtFoe(run, book, book.health, 1)
}

describe("the omnibus", () => {
  it("squats, then leaps up and comes down on the hero", () => {
    const run = runIn(ROOM)
    const floor = bookOf(run).y
    playUntil(run, () => mood(run) === "windup")
    expect(bookOf(run).y).toBe(floor)
    playUntil(run, () => bookOf(run).y < floor - 2 * CELL)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 60)
  })

  it("misses a hero that runs on under it", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "strike")
    playUntil(run, () => mood(run) === "rest", { right: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("falls apart into leaflets, thrown each their own way", () => {
    const run = runIn(ROOM)
    fell(run)
    const { foes } = roomOf(run)
    expect(foes.length).toBeGreaterThan(1)
    expect(new Set(foes.map(({ kind }) => kind))).toEqual(new Set(["leaflet"]))
    expect(new Set(foes.map(({ id }) => id)).size).toBe(foes.length)
    expect(foes.some(({ vx }) => vx < 0)).toBe(true)
    expect(foes.some(({ vx }) => vx > 0)).toBe(true)
  })

  it("doesn't lose its leaflets to the swing that felled it", () => {
    const run = runIn(ROOM)
    const book = bookOf(run)
    run.hero.x = book.x - 2 * CELL
    book.health = 1
    play(run, { attack: true }, 40, () => roomOf(run).foes.length > 1)
    const count = roomOf(run).foes.length
    play(run, {}, 14)
    expect(roomOf(run).foes).toHaveLength(count)
    const { health } = roomOf(run).foes[0]
    for (const leaflet of roomOf(run).foes) expect(leaflet.health).toBe(health)
  })

  it("holds its room until the last leaflet has fallen", () => {
    const run = runIn(ROOM)
    fell(run)
    while (roomOf(run).foes.length > 0) {
      expect(roomOf(run).color).toBeLessThan(1)
      fell(run)
    }
    expect(roomOf(run).color).toBe(1)
  })
})
