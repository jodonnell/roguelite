import { expect, it } from "vitest"
import { runInRoom } from "@/scripts/sheets/runs"
import { CELL } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { play } from "./play"

it("nobody who rests far away is blown out of an open door", () => {
  const run = runInRoom("vaneRoof", "bellguard", 3, 3)
  const room = run.rooms[run.at]
  const door = room.doors.find(({ side }) => side === "left")
  const vane = room.pieces.find(({ kind }) => kind === "oldVane")
  if (!door || !vane) throw new Error("It isn't as it was")
  const { right, bottom } = door.box
  room.foes = [createFoe("dingle", 1, right + CELL, bottom - CELL / 2)]
  run.hero.x = (room.grid[0].length - 4) * CELL
  run.hero.safeSteps = 1e6
  Object.assign(vane, { state: "blows", steps: 0, vx: -1 })
  play(run, {}, 60)
  expect(room.foes[0].x).toBeGreaterThan(right)
})
