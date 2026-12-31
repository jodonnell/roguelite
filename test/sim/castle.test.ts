import { describe, expect, it } from "vitest"
import { buildCastle, type Castle, OPPOSITE } from "@/src/sim/castle"
import { seedRandom } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { readPicture, type Side } from "@/src/sim/rooms/template"

const castleOf = (seed: number) => buildCastle({ random: seedRandom(seed) })
const castles = Array.from({ length: 200 }, (_, seed) => castleOf(seed))

const exitsOf = (castle: Castle, room: number) =>
  Object.entries(castle.rooms[room].exits) as [Side, number][]

/** How many doors away from the start each room is. */
const distances = (castle: Castle) => {
  const found = new Map([[castle.start, 0]])
  for (const [room, distance] of found) {
    for (const [, next] of exitsOf(castle, room)) {
      if (!found.has(next)) found.set(next, distance + 1)
    }
  }
  return found
}
const kindOf = (castle: Castle, room: number) =>
  rooms[castle.rooms[room].template].kind

describe("a castle", () => {
  it("is the same for the same seed, and another for another", () => {
    expect(castleOf(5)).toEqual(castleOf(5))
    expect(castleOf(5)).not.toEqual(castleOf(6))
  })

  it("can be walked through to every room", () => {
    for (const castle of castles) {
      expect(distances(castle).size).toBe(castle.rooms.length)
    }
  })

  it("has the boss farthest from the start", () => {
    for (const castle of castles) {
      const away = distances(castle)
      const toBoss = away.get(castle.boss) ?? 0
      expect(kindOf(castle, castle.boss)).toBe("boss")
      for (const [room, distance] of away) {
        if (room !== castle.boss) expect(distance).toBeLessThan(toBoss)
      }
    }
  })

  it("knows how many doors away from the start each room is", () => {
    for (const castle of castles) {
      const away = distances(castle)
      castle.rooms.forEach((room, i) => expect(room.away).toBe(away.get(i)))
    }
  })

  it("has one start, one boss and some treasure", () => {
    for (const castle of castles) {
      const kinds = castle.rooms.map((_, room) => kindOf(castle, room))
      const count = (kind: string) => kinds.filter((is) => is === kind).length
      expect(count("start")).toBe(1)
      expect(count("boss")).toBe(1)
      expect(count("treasure")).toBeGreaterThan(0)
      expect(kindOf(castle, castle.start)).toBe("start")
    }
  })

  it("has one of the bosses, by its seed", () => {
    const waiting = castles.map(({ rooms, boss }) => rooms[boss].template)
    const all = Object.entries(rooms).filter(([, { kind }]) => kind === "boss")
    expect(all.length).toBeGreaterThan(1)
    expect(new Set(waiting)).toEqual(new Set(all.map(([name]) => name)))
  })

  it("has doors that lead back the way they came", () => {
    for (const castle of castles) {
      castle.rooms.forEach((_, room) => {
        for (const [side, next] of exitsOf(castle, room)) {
          expect(castle.rooms[next].exits[OPPOSITE[side]]).toBe(room)
        }
      })
    }
  })

  it("has a door in the room for every way out", () => {
    for (const castle of castles) {
      castle.rooms.forEach(({ template }, room) => {
        const { doors } = readPicture(rooms[template].picture)
        for (const [side] of exitsOf(castle, room)) {
          expect(doors[side]).toBeDefined()
        }
      })
    }
  })

  it("puts no two rooms in one place on the map", () => {
    for (const { rooms: placed } of castles) {
      const places = placed.map(({ column, row }) => `${column},${row}`)
      expect(new Set(places).size).toBe(placed.length)
    }
  })
})
