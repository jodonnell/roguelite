import { describe, expect, it } from "vitest"
import { boardsAt, breakBoards } from "@/src/sim/furniture/boards"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { rooms } from "@/src/sim/rooms"
import { play, runIn } from "../play"

/** The hole in the floor, and what stands on its far side. */
const HOLE = { from: 29, to: 37, floor: 24 }

/** Somebody at the right edge of the hole that the boards have left. */
const atHole = (hero: HeroName) => {
  const { stats } = heroes[hero]
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  const { picture, furniture } = rooms.danceFloor
  const run = runIn(picture, { ringer, stats, furniture })
  const room = run.rooms[run.at]
  room.foes = []
  room.pieces = room.pieces.filter(({ kind }) => kind === "boards")
  const middle = ((HOLE.from + HOLE.to) / 2) * CELL
  breakBoards(run, boardsAt(room, middle, HOLE.floor * CELL)!)
  const [x, y] = [(HOLE.to + 0.4) * CELL, HOLE.floor * CELL]
  Object.assign(run.hero, { x, y, wasX: x, wasY: y, facing: -1 })
  return run
}

describe("the last dance, once its boards are broken", () => {
  it.each(Object.keys(heroes) as HeroName[])(
    "lets the %s over to the left with a jump and a dash",
    (hero) => {
      const isOver = [10, 16, 22, 28].some((dashAt) =>
        [2, 40].some((held) => {
          const run = atHole(hero)
          play(run, { left: true, jump: true }, dashAt)
          play(run, { left: true, jump: true, dash: true }, held)
          play(run, { left: true, jump: true }, 60)
          return run.hero.isGrounded && run.hero.x < HOLE.from * CELL
        }),
      )
      expect(isOver).toBe(true)
    },
  )
})
