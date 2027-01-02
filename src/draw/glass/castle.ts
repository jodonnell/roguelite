import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { allFurniture } from "@/src/sim/furniture"
import type { FurnitureKind } from "@/src/sim/furniture/piece"
import type { Box } from "@/src/sim/body"
import { CELL, type Cell, cellAt, type Grid } from "@/src/sim/grid"
import {
  gridWith,
  type Picture,
  type Plan,
  readPicture,
  type RoomTemplate,
} from "@/src/sim/rooms/template"
import { wayTo } from "@/src/sim/hidden/hidden"
import { rooms } from "@/src/sim/rooms"
import type { Room, Run } from "@/src/sim/state"
import { findLeaves } from "@/src/sim/leaves"
import type { MoodName } from "@/src/draw/moods"
import { looksOf } from "@/src/draw/parts"
import { isSlant } from "./cells"
import { homeOf, isOpenAir } from "./homes"
import { scatter } from "./noise"
import { placeOf } from "./places"
import type { RoomPlan } from "./room"
import { type WindowName, windows } from "./windows"

/** The window behind each boss, by its room. No other room has it. */
const BOSS_WINDOWS: Readonly<Record<string, WindowName>> = {
  bellChamber: "crackedBell",
  longTable: "liftedCloche",
  dryingLoft: "gooseFields",
  organLoft: "windOrgan",
  weighHouse: "moonLine",
  recordHall: "openRecord",
  lastWill: "sealedWeb",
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

const templateOf = ({ castle }: Run, room: number): RoomTemplate =>
  rooms[castle.rooms[room].template]

/** The room that a room behind a room is behind, if it is one. */
const roomBefore = (run: Run, room: number) => {
  const { secrets } = run
  if (templateOf(run, room).kind !== "hidden") return null
  const behind = secrets.laid.find(({ way }) => way?.to === room)
  return behind?.room ?? wayTo(run, room)?.room ?? null
}

const BOSS_MOOD: MoodName = "tempest"
/** Out of doors it is night, whatever the part of the castle under it is like. */
const OPEN_SKY: MoodName = "night"
/** A stretch of one mood has about so many rooms, and there are at least so many. */
const STRETCH_ROOMS = 4
const LEAST_STRETCHES = 2

/**
 * All rooms, the nearest to the start first. Ways that were walled up don't count, or
 * the castle would change its colors when one is opened. What is only behind such
 * a way belongs to the room that it is behind.
 */
const roomsByDoors = ({ castle, secrets }: Run) => {
  const isWalled = (room: number, door: number) =>
    secrets.laid.some(
      ({ room: here, way }) =>
        way &&
        ((room === here && door === way.door) ||
          (room === way.to && door === way.by)),
    )
  const found = new Set([castle.start])
  for (const room of found) {
    for (const { door, to } of castle.rooms[room].exits) {
      if (!isWalled(room, door)) found.add(to)
    }
  }
  return [...found]
}

/** In which stretch of the way a room is, counted from the start. */
const stretchOf = (run: Run, room: number) => {
  const { boss } = run.castle
  const way = roomsByDoors(run).filter((one) => one !== boss)
  const all = Math.max(LEAST_STRETCHES, Math.round(way.length / STRETCH_ROOMS))
  return Math.floor((Math.max(0, way.indexOf(room)) * all) / way.length)
}

/**
 * Rooms that are as far into the castle share a mood, and behind them begins another.
 * Each part of the castle has moods of its own, and those further in begin with the
 * one that is nowhere else. In the first part it differs from castle to castle.
 */
export const moodOf = (run: Run, seed: number, room: number): MoodName => {
  if (room === run.castle.boss && !isOpenAir(run.part)) return BOSS_MOOD
  if (templateOf(run, room).isOutside) return OPEN_SKY
  const before = roomBefore(run, room)
  if (before !== null) return moodOf(run, seed, before)
  const { moods } = looksOf(run.part)
  const names =
    run.part > 0
      ? moods
      : moods.toSorted(
          (a, b) =>
            scatter(seed, a.charCodeAt(0) * 7 + a.length) -
            scatter(seed, b.charCodeAt(0) * 7 + b.length),
        )
  return names[stretchOf(run, room) % names.length]
}

/** Where the ways of a room lead that are walled up, or were before one opened them. */
const walledTo = ({ secrets }: Run, room: number): number[] =>
  secrets.laid.flatMap(({ room: from, way }) => {
    if (!way) return []
    if (from === room) return [way.to]
    return way.to === room ? [from] : []
  })

/** The map has places below 0, and this many aren't enough to get there. */
const FAR_OFF = 6000

/**
 * Which of so many windows a room has: by its place on the map, or the next one if a
 * room behind its doors that comes before it has that already. Ways that are walled up
 * count from the start, or a window would change when one is opened.
 */
const windowAt = (run: Run, room: number, count: number): number => {
  const chosen: number[] = []
  const before = run.castle.rooms.slice(0, room + 1)
  for (const [here, { column, row, exits }] of before.entries()) {
    const next = [...exits.map(({ to }) => to), ...walledTo(run, here)]
    const taken = new Set(next.map((to) => chosen[to]))
    let at = (FAR_OFF + column + 2 * row) % count
    for (let i = 1; i < count && taken.has(at); i += 1) at = (at + 1) % count
    chosen.push(at)
  }
  return chosen[room]
}

/** How high the great door at this way out is, if there is one. */
const greatOf = ({ lordDoors }: Run, room: number, { left, bottom }: Box) => {
  const door = lordDoors.find(
    (one) =>
      one.room === room && one.box.left === left && one.box.bottom === bottom,
  )
  return door && { greatHeight: door.rows * CELL }
}

/**
 * Whether a room leans to the colors of its part, and has its windows. The lords have a
 * storm of their own, but below stairs they live in the kitchens, and over the roofs under
 * the same sky. What nobody knows of is under a floor, in a clock or behind the pictures:
 * no window can be there, and it is as colorful as it is by itself.
 */
const isOfThePart = (run: Run, room: number) =>
  (room !== run.castle.boss || run.part === 0 || isOpenAir(run.part)) &&
  templateOf(run, room).kind !== "hidden"

/** Between two roofs there is no ground, so none is painted under what one falls through. */
const withoutFoot = (grid: Grid): Grid =>
  grid.map((cells, row) =>
    cells.map((cell, column) => {
      const over = [row - 1, row].map((at) => cellAt(grid, column, at))
      return over.includes("spikes") ? "empty" : cell
    }),
  )

/** What a room is painted from. Rooms with a door between them have other windows. */
export const planOf = (run: Run, seed: number, room: number): RoomPlan => {
  const names = (Object.keys(windows) as WindowName[])
    .filter((name) => !Object.values(BOSS_WINDOWS).includes(name))
    .sort(
      (a, b) =>
        scatter(seed, a.charCodeAt(0) + a.length) -
        scatter(seed, b.charCodeAt(0) + b.length),
    )
  // What has come open since then is drawn over it, so it needn't be painted anew.
  const { isHigh } = run.rooms[room]
  const { grid: all, doors } = run.rooms[room].painted ?? run.rooms[room]
  const grid = isHigh ? withoutFoot(all) : all
  const { template, exits } = run.castle.rooms[room]
  // The doors of the last room are shut as soon as the hero is in it.
  const isShut = isBossRoom(run, room)
  const willShut = room !== run.at && isShut
  const plan = planned(rooms[template])
  const { ledges, greats, slopes } = plan
  const home = isOfThePart(run, room) ? run.part : undefined
  return {
    grid: lasting(willShut ? gridWith(plan, []) : grid, run.rooms[room]),
    leaves: findLeaves(plan.grid).map(({ column, row, length }) => ({
      column,
      row,
      length,
    })),
    ways: doors.map(({ side, box }, i) => ({
      side,
      box,
      to: moodOf(run, seed, exits[i]?.to ?? room),
      isShut,
      ...greatOf(run, room, box),
    })),
    looks: { ledges, greats, slopes },
    mood: moodOf(run, seed, room),
    ...(home !== undefined && {
      home,
      // In the weighhouse the moon has sunk into its window.
      outside: template === "weighHouse" ? "moonless" : homeOf(home).outside,
    }),
    isPaper: !!placeOf(home, template)?.isPaper,
    seed: seed + room * 17,
    name: template,
    window: BOSS_WINDOWS[template] ?? names[windowAt(run, room, names.length)],
  }
}

/** What is behind a wall of this room that may give way at any moment, or up its flue. */
const hiddenFrom = ({ secrets, hidden, at }: Run): number[] => [
  ...secrets.laid.flatMap(({ room, way, isSolved }) =>
    room === at && way && !isSolved ? [way.to] : [],
  ),
  ...hidden.ways.flatMap(({ room, to }) => (room === at ? [to] : [])),
]

/** The room itself, then those behind its doors, and so on, up to `far` doors. */
export const roomsAround = (run: Run, far: number): number[] => {
  const found = new Map([[run.at, 0]])
  for (const [room, doors] of found) {
    if (doors === far) continue
    const next = run.castle.rooms[room].exits.map(({ to }) => to)
    if (room === run.at) next.push(...hiddenFrom(run))
    for (const one of next) if (!found.has(one)) found.set(one, doors + 1)
  }
  return [...found.keys()]
}
