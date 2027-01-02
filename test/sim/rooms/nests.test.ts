import { expect, it } from "vitest"
import { runInRoom } from "@/scripts/sheets/runs"
import { createPiece, setState } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import type { RoomName } from "@/src/sim/rooms"
import { play } from "../play"

const PART = 3
const TRIES = Array.from({ length: 20 }, (_, i) => 4 + i * 2)

/** Whether a hero that leaves at this cell gets to the nest, whenever it strikes. */
const isReached = (
  name: RoomName,
  [column, row]: readonly [number, number],
  by: "jump" | "wind" | "drop" = "jump",
) =>
  TRIES.some((waits) => {
    const run = runInRoom(name, "bellguard", 3, PART)
    const { hero } = run
    const room = run.rooms[run.at]
    room.foes = []
    const nest = room.pieces.find(({ kind }) => kind === "jackdawNest")
    if (!nest) throw new Error(`There is no nest in ${name}`)
    const x = (column + 0.5) * CELL
    Object.assign(hero, { x, y: (row + 1) * CELL - 1, vy: 0 })
    if (by === "wind") {
      const vane = room.pieces.find(({ kind }) => kind === "oldVane")
      setState(vane ?? createPiece("oldVane", 0, 0, 0), "blows")
      if (vane) vane.vx = 1
    }
    for (let step = 0; step < 90 && nest.state === ""; step += 1) {
      const keys = {
        right: nest.homeX > hero.x + CELL / 3,
        left: nest.homeX < hero.x - CELL / 3,
        jump: step > 2 && step < 30,
        down: by === "drop",
        attack: step >= waits && step % 8 < 4,
      }
      play(run, keys, 1)
    }
    return nest.state === "empty"
  })

it("has a nest over the vane's roof that only the wind carries one to", () => {
  expect(isReached("vaneRoof", [20, 3])).toBe(false)
  expect(isReached("vaneRoof", [20, 3], "wind")).toBe(true)
})

it("has nests under the eaves and under the boards", () => {
  expect(isReached("twoStairs", [22, 15])).toBe(true)
  expect(isReached("bellRopes", [16, 6], "drop")).toBe(true)
})
