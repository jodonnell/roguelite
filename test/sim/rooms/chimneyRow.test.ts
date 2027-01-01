import { expect, it } from "vitest"
import { runInRoom } from "@/scripts/sheets/runs"
import { CELL } from "@/src/sim/grid"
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

it("has its moon wake for whoever stands on a roof, and hang within reach of a jump", () => {
  const run = runInRoom("chimneyRow", "bellguard", 3, PART)
  const room = run.rooms[run.at]
  room.foes = room.foes.filter(({ kind }) => kind === "moonbob")
  const [moon] = room.foes
  const { hero } = run
  const column = Math.floor(moon.homeX / CELL) - 2
  const roof = room.grid.findIndex(
    (cells, row) => row > moon.homeY / CELL && cells[column] === "solid",
  )
  const x = (column + 0.5) * CELL
  Object.assign(hero, { x, y: roof * CELL - 1, vy: 0 })
  playUntil(run, () => moon.mood === "rest")
  const had = moon.health
  hero.health = run.stats.health
  for (let step = 0; step < 90 && moon.health === had; step += 1) {
    const isNear = hero.y - hero.height < moon.y
    play(
      run,
      { jump: step < 20, attack: isNear && step % 8 < 4, right: isNear },
      1,
    )
  }
  expect(moon.health).toBeLessThan(had)
})
