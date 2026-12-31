import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { boardCells } from "@/src/sim/furniture/boards"
import type { Grid } from "@/src/sim/grid"
import { gridWith, readPicture } from "@/src/sim/rooms/template"
import { rooms } from "@/src/sim/rooms"
import type { Room, Run } from "@/src/sim/state"
import { scatter } from "./noise"
import type { RoomPlan } from "./room"
import { type WindowName, windows } from "./windows"

const BOSS_WINDOW: WindowName = "crackedBell"

/** A number of its own for each castle, from how it is laid out. */
export const castleSeed = ({ castle }: Run): number =>
  castle.rooms.reduce(
    (seed, { template, column, row }) =>
      [...template].reduce(
        (sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 1000003,
        seed * 7 + column * 13 + row * 5 + 1000,
      ),
    1,
  )

const isBossRoom = (run: Run, room: number) => {
  const isBoss = ({ isBoss: is }: FoeKind) => !!is
  return run.rooms[room].foes.some(({ kind }) => isBoss(foes[kind]))
}

const PAINTED: readonly string[] = ["solid", "platform", "spikes"]

/** Cells that come and go are drawn elsewhere, and are empty here. */
const lasting = (grid: Grid, { pieces }: Room): Grid => {
  const floors = pieces
    .filter(({ kind }) => kind === "boards")
    .map((piece) => boardCells(piece))
  return grid.map((cells, row) =>
    cells.map((cell, column) => {
      const isBoard = floors.some(
        (one) => one.row === row && column >= one.from && column < one.to,
      )
      return PAINTED.includes(cell) && !isBoard ? cell : "empty"
    }),
  )
}

/** What a room is painted from. Rooms near each other have other windows. */
export const planOf = (run: Run, seed: number, room: number): RoomPlan => {
  const names = (Object.keys(windows) as WindowName[])
    .filter((name) => name !== BOSS_WINDOW)
    .sort(
      (a, b) =>
        scatter(seed, a.charCodeAt(0) + a.length) -
        scatter(seed, b.charCodeAt(0) + b.length),
    )
  const isLast = room === run.castle.boss
  // The doors of the last room are shut as soon as the hero is in it.
  const { picture } = rooms[run.castle.rooms[room].template]
  const willShut = room !== run.at && isBossRoom(run, room)
  return {
    grid: lasting(
      willShut ? gridWith(readPicture(picture), []) : run.rooms[room].grid,
      run.rooms[room],
    ),
    seed: seed + room * 17,
    name: run.castle.rooms[room].template,
    window: isLast ? BOSS_WINDOW : names[room % names.length],
  }
}

/** The room itself, then those behind its doors, and so on, up to `far` doors. */
export const roomsAround = (run: Run, far: number): number[] => {
  const found = new Map([[run.at, 0]])
  for (const [room, doors] of found) {
    if (doors === far) continue
    for (const next of Object.values(run.castle.rooms[room].exits)) {
      if (!found.has(next)) found.set(next, doors + 1)
    }
  }
  return [...found.keys()]
}
