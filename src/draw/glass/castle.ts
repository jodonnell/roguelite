import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { allFurniture } from "@/src/sim/furniture"
import type { FurnitureKind } from "@/src/sim/furniture/piece"
import type { Cell, Grid } from "@/src/sim/grid"
import {
  gridWith,
  type Picture,
  type Plan,
  readPicture,
} from "@/src/sim/rooms/template"
import { rooms } from "@/src/sim/rooms"
import type { Room, Run } from "@/src/sim/state"
import { findLeaves } from "@/src/sim/leaves"
import { type MoodName, moods } from "@/src/draw/moods"
import { isSlant } from "./cells"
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

const PAINTED: readonly string[] = ["solid", "platform"]
const isPainted = (cell: Cell) => PAINTED.includes(cell) || isSlant(cell)

/** Cells that come and go are drawn elsewhere, and are empty here. */
const lasting = (grid: Grid, { pieces, siege }: Room): Grid => {
  const stones = pieces.flatMap((piece) => {
    const kind: FurnitureKind = allFurniture()[piece.kind]
    return kind.stones?.(piece) ?? []
  })
  const painted = grid.map((cells, row) =>
    cells.map((cell, column) => {
      const isTaken = stones.some(
        (one) => one.row === row && column >= one.from && column < one.to,
      )
      return isPainted(cell) && !isTaken ? cell : "empty"
    }),
  )
  for (const { column, row, was } of siege?.bars ?? []) {
    painted[row][column] = isPainted(was) ? was : "empty"
  }
  return painted
}

/** Pictures are read once, as this is asked in every step. */
const plans = new Map<Picture, Plan>()
const planned = (room: Picture): Plan => {
  const plan = plans.get(room) ?? readPicture(room)
  plans.set(room, plan)
  return plan
}

/** How many doors each room is away from one of them. */
export const doorsFrom = ({ castle }: Run, from: number) => {
  const doors = new Map([[from, 0]])
  for (const [room, far] of doors) {
    for (const next of castle.rooms[room].exits.map(({ to }) => to)) {
      if (!doors.has(next)) doors.set(next, far + 1)
    }
  }
  return doors
}

const BOSS_MOOD: MoodName = "tempest"
/** A part of the castle has about so many rooms, and there are at least so many. */
const PART_ROOMS = 3
const LEAST_PARTS = 3

/** Which part of the castle a room is in, counted on the way from the start. */
const partOf = (run: Run, room: number) => {
  const { start, boss } = run.castle
  const way = [...doorsFrom(run, start).keys()].filter((one) => one !== boss)
  const parts = Math.max(LEAST_PARTS, Math.round(way.length / PART_ROOMS))
  return Math.floor((Math.max(0, way.indexOf(room)) * parts) / way.length)
}

/**
 * Rooms that are as far into the castle share a mood, and behind them begins another.
 * Which comes first differs from castle to castle.
 */
export const moodOf = (run: Run, seed: number, room: number): MoodName => {
  if (room === run.castle.boss) return BOSS_MOOD
  const names = (Object.keys(moods) as MoodName[])
    .filter((name) => name !== BOSS_MOOD)
    .sort(
      (a, b) =>
        scatter(seed, a.charCodeAt(0) * 7 + a.length) -
        scatter(seed, b.charCodeAt(0) * 7 + b.length),
    )
  return names[partOf(run, room) % names.length]
}

/** The map has places below 0, and this many aren't enough to get there. */
const FAR_OFF = 6000

/**
 * Which of so many windows a room has: by its place on the map, or the next one if a
 * room behind its doors that comes before it has that already.
 */
const windowAt = ({ castle }: Run, room: number, count: number): number => {
  const chosen: number[] = []
  for (const { column, row, exits } of castle.rooms.slice(0, room + 1)) {
    const taken = new Set(exits.map(({ to }) => chosen[to]))
    let at = (FAR_OFF + column + 2 * row) % count
    for (let i = 1; i < count && taken.has(at); i += 1) at = (at + 1) % count
    chosen.push(at)
  }
  return chosen[room]
}

/** What a room is painted from. Rooms with a door between them have other windows. */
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
  const isShut = isBossRoom(run, room)
  const willShut = room !== run.at && isShut
  const plan = planned(rooms[template])
  const { ledges, greats, slopes } = plan
  return {
    grid: lasting(
      willShut ? gridWith(plan, []) : run.rooms[room].grid,
      run.rooms[room],
    ),
    leaves: findLeaves(plan.grid).map(({ column, row, length }) => ({
      column,
      row,
      length,
    })),
    ways: run.rooms[room].doors.map(({ side, box }, i) => ({
      side,
      box,
      to: moodOf(run, seed, run.castle.rooms[room].exits[i].to),
      isShut,
    })),
    looks: { ledges, greats, slopes },
    mood: moodOf(run, seed, room),
    seed: seed + room * 17,
    name: template,
    window: BOSS_WINDOWS[template] ?? names[windowAt(run, room, names.length)],
  }
}

/** The room itself, then those behind its doors, and so on, up to `far` doors. */
export const roomsAround = (run: Run, far: number): number[] => {
  const found = new Map([[run.at, 0]])
  for (const [room, doors] of found) {
    if (doors === far) continue
    for (const next of run.castle.rooms[room].exits.map(({ to }) => to)) {
      if (!found.has(next)) found.set(next, doors + 1)
    }
  }
  return [...found.keys()]
}
