import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { foes } from "@/src/sim/foes"
import { WINDUP_STEPS } from "@/src/sim/foes/omnibus"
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

/** A hero has come near it, and it is about to bite. */
const atItsFeet = () => {
  const run = runIn(ROOM)
  const book = bookOf(run)
  Object.assign(run.hero, { x: book.x - 3 * CELL, facing: 1, safeSteps: 0 })
  playUntil(run, () => mood(run) === "windup")
  return { run, book }
}

describe("the omnibus", () => {
  it("bites who stands before it, without leaving its place", () => {
    const { run, book } = atItsFeet()
    const { x, y } = book
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 90)
    expect(book.mood).toBe("strike")
    expect([book.x, book.y]).toEqual([x, y])
  })

  it("misses who is behind it, and lies there open", () => {
    const { run, book } = atItsFeet()
    run.hero.x = book.x + 3 * CELL
    playUntil(run, () => mood(run) === "rest", {}, 120)
    expect(run.hero.health).toBe(run.stats.health)
    // Its upper half is still out there, and can be hit.
    expect(boxesOf(book).length).toBeGreaterThan(1)
  })

  it("harms nobody with the pages that it raises", () => {
    const { run, book } = atItsFeet()
    playUntil(run, () => boxesOf(book).length > 1, {}, 60)
    run.hero.x = book.x + book.width / 2
    playUntil(run, () => book.moodSteps === WINDUP_STEPS - 1)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("draws itself together again before it does anything else", () => {
    const { run, book } = atItsFeet()
    run.hero.x = book.x + 3 * CELL
    playUntil(run, () => mood(run) === "rest", {}, 120)
    playUntil(run, () => mood(run) === "idle", {}, 240)
    expect(boxesOf(book)).toHaveLength(1)
  })

  it("takes its time to turn round", () => {
    const { run, book } = atItsFeet()
    playUntil(run, () => mood(run) === "idle", {}, 240)
    run.hero.x = book.x + 4 * CELL
    play(run, {}, 20)
    expect(book.facing).toBe(-1)
    playUntil(run, () => book.facing === 1, {}, 60)
  })

  it("fills a doorway", () => {
    expect(foes.omnibus.height).toBeGreaterThan(3 * CELL)
  })

  it("falls apart into letters, thrown apart and away from the blow", () => {
    const run = runIn(ROOM)
    fell(run)
    const letters = roomOf(run).foes
    expect(letters.length).toBeGreaterThan(1)
    expect(new Set(letters.map(({ kind }) => kind))).toEqual(
      new Set(["alphabite"]),
    )
    expect(new Set(letters.map(({ id }) => id)).size).toBe(letters.length)
    expect(new Set(letters.map(({ vx }) => vx)).size).toBe(letters.length)
    for (const { vx } of letters) expect(vx).toBeGreaterThan(0)
  })

  it.each([1, 2])(
    "spares its letters the rest of a swing of %i cuts",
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
      for (const letter of roomOf(run).foes) expect(letter.health).toBe(health)
    },
  )

  it("doesn't hurt the hero with letters that have not landed yet", () => {
    const run = runIn(ROOM)
    const book = bookOf(run)
    Object.assign(run.hero, { x: book.x - 160, y: book.y })
    fell(run)
    play(run, {}, 14)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("has its letters wait where it was at home, not where it fell", () => {
    const run = runIn(ROOM)
    const book = bookOf(run)
    const home = boxOf(book)
    book.x = 2 * CELL
    fell(run)
    const back = sendHome(roomOf(run).foes)
    expect(new Set(back.map(({ x }) => x)).size).toBe(back.length)
    for (const letter of back) {
      const { left, right, bottom } = boxOf(letter)
      expect(left).toBeGreaterThanOrEqual(home.left)
      expect(right).toBeLessThanOrEqual(home.right)
      expect(bottom).toBe(home.bottom)
    }
  })

  it("holds its room until the last letter has fallen", () => {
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
