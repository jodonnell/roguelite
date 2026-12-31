import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { boardCells } from "@/src/sim/furniture/boards"
import {
  type Cell,
  type Grid,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
} from "@/src/sim/grid"
import {
  gridWith,
  isSameScreen,
  type Picture,
  type Plan,
  readPicture,
  type Screen,
  screenAt,
} from "@/src/sim/rooms/template"
import { rooms } from "@/src/sim/rooms"
import type { Room, Run } from "@/src/sim/state"
import { scatter } from "./noise"
import type { RoomPlan } from "./room"
import { isSlant } from "./slants"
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
const lasting = (grid: Grid, { pieces }: Room): Grid => {
  const floors = pieces
    .filter(({ kind }) => kind === "boards")
    .map((piece) => boardCells(piece))
  return grid.map((cells, row) =>
    cells.map((cell, column) => {
      const isBoard = floors.some(
        (one) => one.row === row && column >= one.from && column < one.to,
      )
      return isPainted(cell) && !isBoard ? cell : "empty"
    }),
  )
}

/** Pictures are read once, as this is asked in every step. */
const plans = new Map<Picture, Plan>()
const planned = (room: Picture): Plan => {
  const plan = plans.get(room) ?? readPicture(room)
  plans.set(room, plan)
  return plan
}

/** The map has places below 0, and this many aren't enough to get there. */
const FAR_OFF = 6000

/** One screen of one of the castle's rooms. */
export type Piece = Readonly<{ room: number; screen: Screen }>

/** What a screen is painted from. Those near each other have other windows. */
export const planOf = (
  run: Run,
  seed: number,
  { room, screen }: Piece,
): RoomPlan => {
  const names = (Object.keys(windows) as WindowName[])
    .filter((name) => !Object.values(BOSS_WINDOWS).includes(name))
    .sort(
      (a, b) =>
        scatter(seed, a.charCodeAt(0) + a.length) -
        scatter(seed, b.charCodeAt(0) + b.length),
    )
  // What has come open since then is drawn over it, so it needn't be painted anew.
  const { grid, doors } = run.rooms[room].painted ?? run.rooms[room]
  const place = run.castle.rooms[room]
  const { template } = place
  // By its place on the map, no two that touch have the same.
  const at =
    FAR_OFF + place.column + screen.column + 2 * (place.row + screen.row)
  // The doors of the last room are shut as soon as the hero is in it.
  const isShut = isBossRoom(run, room)
  const { ledges, greats, slopes } = planned(rooms[template])
  const willShut = room !== run.at && isShut
  const [across, down] = [
    screen.column * SCREEN_WIDTH,
    screen.row * SCREEN_HEIGHT,
  ]
  return {
    grid: lasting(
      willShut ? gridWith(planned(rooms[template]), []) : grid,
      run.rooms[room],
    ),
    screen,
    doors: (isShut ? [] : doors)
      .filter((door) => isSameScreen(door.screen, screen))
      .map(({ box: { left, right, top, bottom } }) => ({
        left: left - across,
        right: right - across,
        top: top - down,
        bottom: bottom - down,
      })),
    seed: seed + room * 17,
    name: template,
    window: BOSS_WINDOWS[template] ?? names[at % names.length],
    looks: { ledges, greats, slopes },
  }
}

/**
 * The screens that are up to `far` screens away from the one that the hero is in,
 * the nearest first: in the same room, or through its doors.
 */
export const piecesAround = (run: Run, far: number): Piece[] => {
  const { hero } = run
  const keyFor = ({ room, screen }: Piece) =>
    `${room} ${screen.column} ${screen.row}`
  const { screens } = run.rooms[run.at]
  const here = screenAt(hero.x, hero.y - hero.height / 2)
  const first: Piece = {
    room: run.at,
    screen: screens.find((screen) => isSameScreen(screen, here)) ?? screens[0],
  }
  const found = new Map([[keyFor(first), { piece: first, away: 0 }]])
  for (const { piece, away } of found.values()) {
    if (away === far) continue
    const { screens: own, doors } = run.rooms[piece.room]
    const { column, row } = piece.screen
    const beside = own
      .filter(
        (one) => Math.abs(one.column - column) + Math.abs(one.row - row) === 1,
      )
      .map((screen) => ({ room: piece.room, screen }))
    const behind = run.castle.rooms[piece.room].exits.flatMap(
      ({ to, by }, i) => {
        if (!isSameScreen(doors[i].screen, piece.screen)) return []
        const { doors: theirs } = planned(rooms[run.castle.rooms[to].template])
        return [{ room: to, screen: theirs[by].screen }]
      },
    )
    for (const next of [...beside, ...behind]) {
      const key = keyFor(next)
      if (!found.has(key)) found.set(key, { piece: next, away: away + 1 })
    }
  }
  const pieces = [...found.values()].map(({ piece }) => piece)
  return [...pieces, ...hiddenFrom(run)]
}

/** What is behind a wall of this room that may give way at any moment. */
const hiddenFrom = ({ secrets, at, castle }: Run): Piece[] =>
  secrets.laid.flatMap(({ room, way, isSolved }) => {
    if (room !== at || !way || isSolved) return []
    const { doors } = planned(rooms[castle.rooms[way.to].template])
    return [{ room: way.to, screen: doors[way.by].screen }]
  })
