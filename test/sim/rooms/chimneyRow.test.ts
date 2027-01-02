import { expect, it } from "vitest"
import { runInRoom } from "@/scripts/sheets/runs"
import { CELL, cellAt } from "@/src/sim/grid"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import { play, playUntil } from "../play"

const PART = 3

it("lifts a hero on a chimney pot up to where the jackdaw has built", () => {
  const run = runInRoom("chimneyRow", "bellguard", 3, PART)
  const room = run.rooms[run.at]
  room.foes = []
  const nest = room.pieces.find(({ kind }) => kind === "jackdawNest")
  if (!nest) throw new Error("There is no nest")
  const farTo = ({ homeX }: typeof nest) => Math.abs(homeX - nest.homeX)
  const [under, other] = room.pieces
    .filter(({ kind }) => kind === "chimneyPot")
    .sort((a, b) => farTo(a) - farTo(b))
  const { hero } = run
  Object.assign(hero, { x: under.homeX, y: under.homeY - 3 * CELL, vy: 0 })
  playUntil(run, () => hero.isGrounded)
  const { homeX: x, homeY: y } = other
  strikeFurniture(
    run,
    { left: x - 1, right: x + 1, top: y - CELL, bottom: y },
    [],
  )
  playUntil(run, () => !hero.isGrounded)
  const isRight = nest.homeX > under.homeX
  playUntil(run, () => hero.y < nest.homeY + CELL, {
    right: isRight,
    left: !isRight,
  })
  playUntil(run, () => nest.state === "empty", { attack: true })
  expect(room.loot.length).toBeGreaterThan(0)
})

// In a nearer picture it mustn't give up as it draws back to its side.
it.each([0, 1, 2] as const)(
  "has its moon wake for whoever stands on the roof beside it, in reach of a jump, near %i",
  (near) => {
    const run = runInRoom("chimneyRow", "bellguard", 3, PART)
    run.near = near
    const room = run.rooms[run.at]
    room.foes = room.foes.filter(({ kind }) => kind === "moonbob")
    const [moon] = room.foes
    const { hero } = run
    const isRoof = (column: number, row: number) =>
      cellAt(room.grid, column, row) === "solid"
    const rows = room.grid.map((_, row) => row)
    const under = (column: number) =>
      rows.find((row) => row > 0 && isRoof(column, row)) ?? 0
    const middle = Math.floor(moon.homeX / CELL)
    const beside = [2, 3, 4, 5].map((aside) => middle + aside)
    const edge = beside.reduce((a, b) => (under(b) < under(a) ? b : a))
    Object.assign(hero, { x: (edge + 0.5) * CELL, y: under(edge) * CELL - 1 })
    playUntil(run, () => moon.mood === "rest")
    const had = moon.health
    for (let step = 0; step < 60 && moon.health === had; step += 1) {
      play(run, { left: true, jump: step < 20, attack: step % 8 < 4 }, 1)
    }
    expect(moon.health).toBeLessThan(had)
  },
)
