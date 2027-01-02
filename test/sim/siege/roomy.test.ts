import { expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { enterRoom } from "@/src/sim/doors"
import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import type { RoomName } from "@/src/sim/rooms"
import { newRun, playUntil } from "../play"

/** How wide the floor is on which this stands, in cells. */
const widthAt = (grid: Grid, x: number, y: number) => {
  const [column, under] = [Math.floor(x / CELL), Math.round(y / CELL)]
  const isFloor = (at: number) =>
    ["solid", "platform"].includes(cellAt(grid, at, under)) &&
    cellAt(grid, at, under - 1) !== "solid"
  let [left, right] = [column, column]
  while (left > 0 && isFloor(left - 1)) left -= 1
  while (right < grid[0].length - 1 && isFloor(right + 1)) right += 1
  return right - left + 1
}

/** A hall of this name whose gates are shut, with a hero in its middle that is unhurt. */
const besieged = (name: RoomName, part: number, from: number) => {
  for (let seed = from * 100; ; seed += 1) {
    const run = newRun({ seed, part })
    const at = run.rooms.findIndex(
      ({ siege }, i) =>
        siege?.gates.length &&
        run.castle.rooms[i].template === name &&
        siege.waves.length > 0,
    )
    if (at < 0) continue
    enterRoom(run, at, run.castle.rooms[at].exits[0].door)
    const room = run.rooms[at]
    const { siege } = room
    if (!siege) continue
    const [home] = siege.homes
    Object.assign(run.hero, { x: home.homeX, y: home.homeY, safeSteps: 1e6 })
    playUntil(run, () => siege.state === "shut")
    return { run, room, siege }
  }
}

/** So much a beetle runs at once, in cells. */
const ROOM_TO_RUN = 6

it("who walks comes where it has room to walk, not on a small ledge", () => {
  for (let from = 0; from < 6; from += 1) {
    const { run, room, siege } = besieged("ribbonShelves", 2, from)
    siege.waves.splice(0, 9, ["candleback", "candleback"])
    room.foes = []
    playUntil(run, () => siege.coming.length > 0)
    for (const { x, y } of siege.coming) {
      expect(widthAt(room.grid, x, y)).toBeGreaterThan(ROOM_TO_RUN)
    }
  }
})

it("large ones come beside each other, not in each other", () => {
  for (let from = 0; from < 4; from += 1) {
    const { run, room, siege } = besieged("bookStairs", 1, from)
    siege.waves.splice(0, 9, ["overdue", "lumbago", "overdue"])
    room.foes = []
    playUntil(run, () => siege.coming.length > 0)
    for (const one of siege.coming) {
      const others = siege.coming.filter((other) => other !== one)
      const isIn = others.some((other) => overlaps(boxOf(one), boxOf(other)))
      expect(isIn).toBe(false)
    }
  }
})
