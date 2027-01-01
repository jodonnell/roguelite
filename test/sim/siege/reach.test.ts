import { expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { CELL, cellAt } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { newRun, playUntil } from "../play"

/** The ledge over the stools, to which nobody gets with a plain jump. */
const LEDGE = { column: 26, row: 8 }

/** A siege among the toadstools, in which something flies over that ledge. */
const besieged = (seed: number) => {
  for (let castle = seed * 100; ; castle += 1) {
    const run = newRun({ seed: castle })
    const at = run.rooms.findIndex(
      ({ siege }, i) =>
        siege?.gates.length &&
        run.castle.rooms[i].template === "toadstools" &&
        siege.waves.length > 0,
    )
    if (at < 0) continue
    const room = run.rooms[at]
    const [x, y] = [(LEDGE.column + 0.5) * CELL, (LEDGE.row - 1) * CELL]
    expect(cellAt(room.grid, LEDGE.column, LEDGE.row)).toBe("platform")
    enterRoom(run, at, run.castle.rooms[at].exits[0].door)
    const { siege } = room
    if (!siege) continue
    const [home] = siege.homes
    Object.assign(run.hero, { x: home.homeX, y: home.homeY, safeSteps: 1e6 })
    siege.homes = [...siege.homes, createFoe("biter", 500, x, y)]
    playUntil(run, () => siege.state === "shut")
    return { run, room, siege }
  }
}

it("no wave comes to a ledge to which nobody gets, not even under what flies", () => {
  for (let seed = 0; seed < 4; seed += 1) {
    const { run, room, siege } = besieged(seed)
    siege.waves.splice(
      0,
      9,
      Array.from({ length: 30 }, () => "candleback"),
    )
    room.foes = []
    playUntil(run, () => siege.coming.length > 0)
    const onLedge = siege.coming.filter(
      ({ x, y }) =>
        y === LEDGE.row * CELL && Math.abs(x / CELL - LEDGE.column) < 6,
    )
    expect(onLedge).toEqual([])
  }
})
