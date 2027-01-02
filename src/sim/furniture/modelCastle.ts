import type { Box } from "@/src/sim/body"
import { goTo } from "@/src/sim/hidden/goIn"
import { hitProp } from "@/src/sim/hits"
import { spillGold } from "@/src/sim/loot"
import { rooms as templates } from "@/src/sim/rooms"
import type { RoomTemplate } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, KEEPS_QUIET, tell } from "./piece"

/** It is no larger than this, whatever the castle is like, or it would be in the step beside it. */
const MOST = { width: 1130, height: 590 }
const SCREEN = { width: 150, height: 78 }
/** What the children have hidden in each room of it. All of it is worth two chests. */
const FALLS_OUT = 10

type Chamber = Readonly<{ room: number; box: Box; isTop: boolean }>
type At = Readonly<{ x: number; y: number }>

const known = new WeakMap<object, readonly Chamber[]>()

/** Every screen of every room, as it is in the model: the castle on its foot. */
export const chambersOf = ({ x, y }: At, run: Run): readonly Chamber[] => {
  const { castle, rooms } = run
  const before = known.get(castle)
  if (before) return before
  const all = castle.rooms.flatMap(({ column, row }, room) =>
    rooms[room].screens.map((screen) => ({
      room,
      column: column + screen.column,
      row: row + screen.row,
    })),
  )
  const columns = all.map(({ column }) => column)
  const rows = all.map(({ row }) => row)
  const [left, right] = [Math.min(...columns), Math.max(...columns) + 1]
  const [top, bottom] = [Math.min(...rows), Math.max(...rows) + 1]
  const width = Math.min(SCREEN.width, MOST.width / (right - left))
  const height = Math.min(SCREEN.height, MOST.height / (bottom - top))
  const from = x - ((right - left) * width) / 2
  const chambers = all.map(({ room, column, row }) => ({
    room,
    box: {
      left: from + (column - left) * width,
      right: from + (column + 1 - left) * width,
      top: y - (bottom - row) * height,
      bottom: y - (bottom - row - 1) * height,
    },
    isTop: all.every((one) => one.column !== column || one.row !== row - 1),
  }))
  known.set(castle, chambers)
  return chambers
}

/** Rooms that one can't just drop into. */
export const isClosed = ({ castle, rooms }: Run, room: number) => {
  const { kind }: RoomTemplate = templates[castle.rooms[room].template]
  return (
    room === castle.boss ||
    room === castle.lodger ||
    kind === "hidden" ||
    kind === "nook" ||
    rooms[room].siege !== null ||
    castle.rooms[room].exits.length === 0
  )
}

/** Has all jars of another room fall down. What was in them lies there. */
const shake = (run: Run, room: number): boolean => {
  const jars = run.rooms[room].props.filter(({ kind }) => kind === "jar")
  const { at, freeze } = run
  const { length } = run.events
  run.at = room
  for (const jar of jars) {
    jar.hits = 1
    hitProp(run, jar)
  }
  run.at = at
  run.freeze = freeze
  // Nobody is there to see or hear it.
  run.events.length = length
  return jars.length > 0
}

/**
 * The castle once more, as a doll's house, with the light on wherever one has been. Who
 * strikes a room of it shakes the real one, and the first time some gold falls out of the
 * model too. `length` is the last that was struck, and `met` are all of them.
 */
export const modelCastle: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece, run) => chambersOf(piece, run).map(({ box }) => box),
  ledges: (piece, run) =>
    chambersOf(piece, run)
      .filter(({ isTop }) => isTop)
      .map(({ box: { left, right, top } }) => ({ left, right, y: top })),
  struck(piece, run, _, which) {
    const { room, box } = chambersOf(piece, run)[which]
    const at = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 }
    piece.length = room
    piece.steps = 0
    if (run.hidden.isChoosing && !isClosed(run, room)) {
      run.hidden.isChoosing = false
      tell(run, piece, "sends", at)
      goTo(run, room)
      return
    }
    const isNew = !piece.met.includes(room)
    if (isNew) {
      piece.met.push(room)
      spillGold(run, FALLS_OUT, at.x, at.y)
    }
    const isShaken = shake(run, room)
    tell(run, piece, isShaken || isNew ? "shakes" : "rattles", at)
  },
}
