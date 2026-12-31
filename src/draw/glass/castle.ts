import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import type { Grid } from "@/src/sim/grid"
import { gridWith, readPicture } from "@/src/sim/rooms/template"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { scatter } from "./noise"
import type { RoomPlan } from "./room"
import { type WindowName, windows } from "./windows"

/** The window behind each boss, by its room. No other room has it. */
const BOSS_WINDOWS: Readonly<Record<string, WindowName>> = {
  bellChamber: "crackedBell",
  dryingLoft: "gooseFields",
  organLoft: "windOrgan",
}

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
const lasting = (grid: Grid): Grid =>
  grid.map((cells) =>
    cells.map((cell) => (PAINTED.includes(cell) ? cell : "empty")),
  )

/** What a room is painted from. Rooms near each other have other windows. */
export const planOf = (run: Run, seed: number, room: number): RoomPlan => {
  const names = (Object.keys(windows) as WindowName[])
    .filter((name) => !Object.values(BOSS_WINDOWS).includes(name))
    .sort(
      (a, b) =>
        scatter(seed, a.charCodeAt(0) + a.length) -
        scatter(seed, b.charCodeAt(0) + b.length),
    )
  const { template } = run.castle.rooms[room]
  // The doors of the last room are shut as soon as the hero is in it.
  const { picture } = rooms[template]
  const willShut = room !== run.at && isBossRoom(run, room)
  return {
    grid: lasting(
      willShut ? gridWith(readPicture(picture), []) : run.rooms[room].grid,
    ),
    seed: seed + room * 17,
    window: BOSS_WINDOWS[template] ?? names[room % names.length],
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
