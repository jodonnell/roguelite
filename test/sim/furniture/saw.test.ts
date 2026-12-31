import { describe, expect, it } from "vitest"
import { sawnCells, SAW_LENGTH, STROKES } from "@/src/sim/furniture/saw"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

/** The saw goes through a wall that hangs from the ceiling. */
const pantry = (rows = {}) =>
  roomWith(
    "saw",
    {
      1: "####",
      2: "####",
      3: "####",
      4: "####",
      5: ".11.",
      6: "####",
      7: "####",
      8: "####",
      ...rows,
    },
    16,
  )
const isAtRest = (run: Run) => pieceOf(run).vx === 0
const pull = (run: Run, facing: 1 | -1) => {
  run.hero.facing = facing
  const hasStruck = strikeAt(run)
  playUntil(run, isAtRest)
  return hasStruck
}
const awayFrom = (run: Run) => {
  Object.assign(run.hero, { x: 100, y: 15 * CELL, isGrounded: true })
  return run
}

describe("the saw for two", () => {
  it("goes the way it is struck, and no further the second time", () => {
    const run = awayFrom(pantry())
    const { x } = pieceOf(run)
    pull(run, 1)
    const there = pieceOf(run).x
    expect(there).toBeGreaterThan(x + CELL)
    pull(run, 1)
    expect(pieceOf(run).x).toBe(there)
    pull(run, -1)
    expect(pieceOf(run).x).toBeLessThan(x - CELL)
  })

  it("holds the hero on its back, and takes it along", () => {
    const run = pantry()
    const { left } = ledgeOf(run)
    setOn(run)
    Object.assign(run.hero, { x: left + CELL })
    play(run, {}, 2)
    expect(run.hero.y).toBe(ledgeOf(run).y)
    const from = run.hero.x
    pull(run, 1)
    expect(run.hero.x).toBeGreaterThan(from + CELL)
  })

  it("doesn't take the hero into the wall", () => {
    const run = pantry()
    setOn(run)
    const wall = pieceOf(run).homeX - 2 * CELL
    Object.assign(run.hero, { x: wall - run.hero.width / 2 })
    play(run, {}, 2)
    pull(run, 1)
    expect(run.hero.x).toBeLessThanOrEqual(wall - run.hero.width / 2)
  })

  it("hurts a foe under its teeth while it goes, and not while it rests", () => {
    const run = awayFrom(pantry({ 10: "b" }))
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    const hold = () => {
      Object.assign(foe, { x: 20 * CELL, y: 6.2 * CELL, vx: 0, vy: 0 })
      play(run, {}, 1)
    }
    for (let i = 0; i < 30; i += 1) hold()
    expect(foe.health).toBe(health)
    run.hero.facing = 1
    strikeAt(run)
    for (let i = 0; i < 6; i += 1) hold()
    expect(foe.health).toBeLessThan(health)
  })

  it("is through after some strokes: what is under it falls, with gold", () => {
    const run = awayFrom(pantry())
    const { grid } = run.rooms[run.at]
    const cells = () =>
      sawnCells(pieceOf(run)).flatMap(({ row, from, to }) =>
        grid[row].slice(from, to),
      )
    for (let i = 0; i < STROKES; i += 1) {
      expect(cells().every((cell) => cell === "solid")).toBe(true)
      expect(run.rooms[run.at].loot).toHaveLength(0)
      pull(run, i % 2 ? -1 : 1)
    }
    expect(pieceOf(run).state).toBe("cracks")
    playUntil(run, () => pieceOf(run).state === "lies")
    expect(cells().every((cell) => cell === "empty")).toBe(true)
    expect(run.rooms[run.at].loot.length).toBeGreaterThan(3)
  })

  it("lets it fall on whoever is under it, a foe much harder", () => {
    const run = awayFrom(pantry({ 14: "c" }))
    const [foe] = run.rooms[run.at].foes
    foe.health = 500
    for (let i = 0; i < STROKES; i += 1) pull(run, i % 2 ? -1 : 1)
    playUntil(run, () => {
      const { homeX } = pieceOf(run)
      Object.assign(foe, { x: homeX, vx: 0 })
      Object.assign(run.hero, { x: homeX })
      return pieceOf(run).state === "lies"
    })
    const lost = run.stats.health - run.hero.health
    expect(lost).toBeGreaterThan(0)
    expect(500 - foe.health).toBeGreaterThan(lost)
  })

  it("is long enough to reach out on both sides of the wall", () => {
    const { left, right } = ledgeOf(pantry())
    expect(right - left).toBe(SAW_LENGTH)
  })
})
