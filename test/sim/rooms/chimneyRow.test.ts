import { expect, it } from "vitest"
import { runInRoom } from "@/scripts/sheets/runs"
import { CELL } from "@/src/sim/grid"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import { playUntil } from "../play"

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
