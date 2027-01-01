import type { Castle } from "./castle"
import { rooms } from "./rooms"
import { readPicture, type RoomTemplate } from "./rooms/template"

/*
 * Whether somebody who doesn't know a castle finds the way on in it. A door in a
 * floor or a ceiling is easily overlooked, so none of the first room's is the only way
 * to the boss, and its doors at the sides lead nowhere else. What ends is short, and
 * there is something at its end.
 */

/** So many rooms are behind a door that leads to an end, at most. */
const LONGEST_END = 3

const templateOf = (castle: Castle, room: number): RoomTemplate =>
  rooms[castle.rooms[room].template]

/** The sides that the doors of each room are at. A castle is made too often to read them anew. */
const sidesOf = new Map(
  Object.entries(rooms).map(([name, room]) => [
    name,
    readPicture(room).doors.map(({ side }) => side),
  ]),
)

const isEnd = ({ rooms: all }: Castle, room: number) =>
  all[room].exits.length === 1

/** All rooms that one gets to by going from a room to the next, and not back. */
const partBehind = (castle: Castle, from: number, to: number) => {
  const part = new Set([to])
  for (const room of part) {
    for (const { to: next } of castle.rooms[room].exits) {
      if (next !== from) part.add(next)
    }
  }
  return part
}

/** A treasure, a trap that guards something, or a hall with a chest. */
const isWorthTheWay = (castle: Castle, room: number) => {
  const { kind, picture } = templateOf(castle, room)
  return kind !== "hall" || picture.includes("$")
}

const hasClearStart = (castle: Castle) => {
  const { start, boss } = castle
  const { template, exits } = castle.rooms[start]
  const sides = sidesOf.get(template) ?? []
  const atSides = exits.filter(({ door }) =>
    ["left", "right"].includes(sides[door]),
  )
  return (
    atSides.length > 0 &&
    atSides.every(({ to }) => partBehind(castle, start, to).has(boss)) &&
    !exits.some(({ to }) => isEnd(castle, to))
  )
}

const hasGoodEnds = (castle: Castle) => {
  const { start, boss, rooms: all } = castle
  return all.every(({ exits }, from) => {
    if (from === boss) return true
    return exits.every(({ to }) => {
      const part = partBehind(castle, from, to)
      if (part.has(start) || part.has(boss)) return true
      const ends = [...part].filter((room) => isEnd(castle, room))
      return (
        part.size <= LONGEST_END &&
        ends.every((room) => isWorthTheWay(castle, room))
      )
    })
  })
}

export const showsWayOn = (castle: Castle) =>
  hasClearStart(castle) && hasGoodEnds(castle)

/** How many doors each room is away from this one. */
export const doorsFrom = ({ rooms: all }: Castle, from: number) => {
  const found = new Map([[from, 0]])
  for (const [room, far] of found) {
    for (const { to } of all[room].exits) {
      if (!found.has(to)) found.set(to, far + 1)
    }
  }
  return found
}

const hasPlace = (castle: Castle, room: number): boolean => {
  const { kind, hasNoWayHome } = templateOf(castle, room)
  return kind === "hall" && !hasNoWayHome
}

/** Whether a way home can be in this hall, and it isn't right before a lord. */
const isForWayHome = (castle: Castle, room: number): boolean => {
  const { boss, lodger, rooms: all } = castle
  return (
    hasPlace(castle, room) &&
    room !== lodger &&
    all[room].exits.every(({ to }) => to !== boss && to !== lodger)
  )
}

/** All of those, for a castle that has none off the straight way. */
export const hallsForWayHome = (castle: Castle): number[] =>
  castle.rooms.flatMap((_, room) => (isForWayHome(castle, room) ? [room] : []))

/**
 * The rooms that nobody comes through who goes straight to this one. It has to be there
 * without the first room, too: the hunter can't pass through that, and so nobody would
 * have to fear it.
 */
const asideOf = (castle: Castle, last: number): number[] => {
  const { start, rooms: all } = castle
  const fromStart = doorsFrom(castle, start)
  const toLast = doorsFrom(castle, last)
  const beyond = new Set([last])
  for (const room of beyond) {
    for (const { to } of all[room].exits) if (to !== start) beyond.add(to)
  }
  const farOf = (room: number) =>
    (fromStart.get(room) ?? Infinity) + (toLast.get(room) ?? Infinity)
  return [...beyond].filter((room) => farOf(room) > farOf(last))
}

/** Whether there would be a hall for a way home if the lord came behind this one. */
export const hasSideHallIf = (castle: Castle, last: number): boolean =>
  asideOf(castle, last).some((room) => hasPlace(castle, room))

/**
 * The halls off the straight way to the lord, and not right before his. Those that
 * aren't beside the start come first.
 */
export const sideHalls = (castle: Castle): number[] => {
  const fromStart = doorsFrom(castle, castle.start)
  const isBeside = (room: number) => Number(fromStart.get(room) === 1)
  return asideOf(castle, castle.boss)
    .filter((room) => isForWayHome(castle, room))
    .sort((a, b) => isBeside(a) - isBeside(b) || a - b)
}
