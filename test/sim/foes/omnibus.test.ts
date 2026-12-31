import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf, sendHome } from "@/src/sim/stepFoes"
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

  it("has its leaflets wait where it was at home, not where it fell", () => {
    const run = runIn(ROOM)
    const book = bookOf(run)
    const home = boxOf(book)
    book.x = 2 * CELL
    fell(run)
    const back = sendHome(roomOf(run).foes)
    expect(new Set(back.map(({ x }) => x)).size).toBe(back.length)
    for (const leaflet of back) {
      const { left, right, bottom } = boxOf(leaflet)
      expect(left).toBeGreaterThanOrEqual(home.left)
      expect(right).toBeLessThanOrEqual(home.right)
      expect(bottom).toBe(home.bottom)
    }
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

describe("an omnibus with a hero right before it", () => {
  const atItsFeet = () => {
    const run = runIn(ROOM)
    const book = bookOf(run)
    Object.assign(run.hero, { x: book.x - 2 * CELL, facing: 1 })
    playUntil(run, () => mood(run) === "windup")
    return { run, book }
  }

  it("snaps at it instead of leaping", () => {
    const { run, book } = atItsFeet()
    const { x, y } = book
    expect(book.attack).toBe("snap")
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 90)
    expect(book.mood).toBe("strike")
    expect([book.x, book.y]).toEqual([x, y])
  })

  it("misses who has stepped behind it, and lies there open", () => {
    const { run, book } = atItsFeet()
    run.hero.x = book.x + 3 * CELL
    playUntil(run, () => mood(run) === "rest", {}, 90)
    expect(run.hero.health).toBe(run.stats.health)
    // Its upper half is still out there, and can be hit.
    expect(boxesOf(book).length).toBeGreaterThan(1)
  })

  it("leaps at one that is further off", () => {
    const run = runIn(ROOM)
    playUntil(run, () => mood(run) === "strike")
    expect(bookOf(run).attack).toBe("")
  })
})
