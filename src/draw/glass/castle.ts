import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import type { Cell, Grid } from "@/src/sim/grid"
import {
  gridWith,
  type Picture,
  type Plan,
  readPicture,
} from "@/src/sim/rooms/template"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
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

const PAINTED: readonly string[] = ["solid", "platform", "spikes"]
const isPainted = (cell: Cell) => PAINTED.includes(cell) || isSlant(cell)

/** Cells that come and go are drawn elsewhere, and are empty here. */
const lasting = (grid: Grid): Grid =>
  grid.map((cells) => cells.map((cell) => (isPainted(cell) ? cell : "empty")))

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
/** A part of the castle has so many rooms. A lone one goes with its neighbor. */
const PART_ROOMS = 3
const LEAST_ROOMS = 2

/** All parts of the castle but the room of the boss, from the start on. */
const partsOf = (run: Run) => {
  const { rooms, start, boss } = run.castle
  const beside = (room: number) =>
    rooms[room].exits.map(({ to }) => to).filter((to) => to !== boss)
  const parts: number[][] = []
  const partAt = new Map<number, number[]>()
  const put = (room: number, part: number[]) => {
    part.push(room)
    partAt.set(room, part)
  }
  for (const first of doorsFrom(run, start).keys()) {
    if (first === boss || partAt.has(first)) continue
    const part: number[] = []
    put(first, part)
    for (const room of part) {
      for (const next of beside(room)) {
        if (part.length < PART_ROOMS && !partAt.has(next)) put(next, part)
      }
    }
    const near = beside(first).find((room) => partAt.get(room) !== part)
    const other = near === undefined ? undefined : partAt.get(near)
    if (part.length < LEAST_ROOMS && other) put(first, other)
    else parts.push(part)
  }
  return parts
}

/**
 * Rooms next to each other share a mood, and behind them begins another. Which
 * comes first differs from castle to castle.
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
  const part = partsOf(run).findIndex((rooms) => rooms.includes(room))
  return names[Math.max(0, part) % names.length]
}

/** The map has places below 0, and this many aren't enough to get there. */
const FAR_OFF = 6000

/** What a room is painted from. Rooms near each other have other windows. */
export const planOf = (run: Run, seed: number, room: number): RoomPlan => {
  const names = (Object.keys(windows) as WindowName[])
    .filter((name) => !Object.values(BOSS_WINDOWS).includes(name))
    .sort(
      (a, b) =>
        scatter(seed, a.charCodeAt(0) + a.length) -
        scatter(seed, b.charCodeAt(0) + b.length),
    )
  const { template, column, row } = run.castle.rooms[room]
  // By its place on the map, no two that touch have the same.
  const at = FAR_OFF + column + 2 * row
  // The doors of the last room are shut as soon as the hero is in it.
  const isShut = isBossRoom(run, room)
  const willShut = room !== run.at && isShut
  const plan = planned(rooms[template])
  const { ledges, greats, slopes } = plan
  return {
    grid: lasting(willShut ? gridWith(plan, []) : run.rooms[room].grid),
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
    window: BOSS_WINDOWS[template] ?? names[at % names.length],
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
