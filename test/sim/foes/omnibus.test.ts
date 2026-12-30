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

  it("falls apart into leaflets, thrown apart and away from the blow", () => {
    const run = runIn(ROOM)
    fell(run)
    const { foes } = roomOf(run)
    expect(foes.length).toBeGreaterThan(1)
    expect(new Set(foes.map(({ kind }) => kind))).toEqual(new Set(["leaflet"]))
    expect(new Set(foes.map(({ id }) => id)).size).toBe(foes.length)
    expect(new Set(foes.map(({ vx }) => vx)).size).toBe(foes.length)
    for (const { vx } of foes) expect(vx).toBeGreaterThan(0)
  })

  it.each([1, 2])(
    "spares its leaflets the rest of a swing of %i cuts",
    (cuts) => {
      const run = runIn(ROOM, { stats: { cuts } })
      const book = bookOf(run)
      run.hero.x = book.x - 2 * CELL
      book.health = 1
      play(run, { attack: true }, 40, () => roomOf(run).foes.length > 1)
      const count = roomOf(run).foes.length
      play(run, {}, 14)
      expect(roomOf(run).foes).toHaveLength(count)
      const { health } = roomOf(run).foes[0]
      for (const leaflet of roomOf(run).foes)
        expect(leaflet.health).toBe(health)
    },
  )

  it("doesn't hurt the hero with leaflets that have not landed yet", () => {
    const run = runIn(ROOM)
    const book = bookOf(run)
    Object.assign(run.hero, { x: book.x - 100, y: book.y })
    fell(run)
    play(run, {}, 14)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("holds its room until the last leaflet has fallen", () => {
    const run = runIn(ROOM)
    fell(run)
    run.hero.safeSteps = 10_000
    const { length } = roomOf(run).foes
    for (let i = 0; i < length; i += 1) {
      expect(roomOf(run).color).toBeLessThan(1)
      play(run, {}, 60)
      fell(run)
    }
    expect(roomOf(run).color).toBe(1)
  })
})
