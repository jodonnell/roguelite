import { describe, expect, it } from "vitest"
import { buildCastle, type Castle } from "@/src/sim/castle"
import { seedRandom } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"

const castles = Array.from({ length: 200 }, (_, seed) =>
  buildCastle({ random: seedRandom(seed) }),
)

const templateOf = (castle: Castle, room: number) =>
  rooms[castle.rooms[room].template]
const exitsOf = (castle: Castle, room: number) => {
  const { doors } = readPicture(templateOf(castle, room))
  return castle.rooms[room].exits.map(({ door, to }) => ({
    to,
    isAtSide: doors[door].side === "left" || doors[door].side === "right",
  }))
}
/** All rooms behind a door, for somebody who doesn't come back through it. */
const behind = (castle: Castle, from: number, to: number) => {
  const found = new Set([to])
  for (const room of found) {
    for (const { to: next } of castle.rooms[room].exits) {
      if (next !== from) found.add(next)
    }
  }
  return found
}
/** The parts that lead nowhere, each with all the rooms that are in it. */
const endsOf = (castle: Castle) =>
  castle.rooms.flatMap((_, from) =>
    from === castle.boss
      ? []
      : exitsOf(castle, from)
          .map(({ to }) => behind(castle, from, to))
          .filter((part) => !part.has(castle.start) && !part.has(castle.boss)),
  )

describe("the ways on in a castle", () => {
  it("go through every door at the sides of the first room, and there is one", () => {
    for (const castle of castles) {
      const { start, boss } = castle
      const sides = exitsOf(castle, start).filter(({ isAtSide }) => isAtSide)
      expect(sides.length).toBeGreaterThan(0)
      for (const { to } of sides) {
        expect(behind(castle, start, to).has(boss)).toBe(true)
      }
    }
  })

  it("don't end right behind the first room", () => {
    for (const castle of castles) {
      for (const { to } of castle.rooms[castle.start].exits) {
        expect(castle.rooms[to].exits.length).toBeGreaterThan(1)
      }
    }
  })

  it("end soon where they end, and where there is something to be had", () => {
    for (const castle of castles) {
      for (const part of endsOf(castle)) {
        expect(part.size).toBeLessThanOrEqual(3)
        const last = [...part].filter(
          (room) => castle.rooms[room].exits.length === 1,
        )
        for (const room of last) {
          const { kind, picture } = templateOf(castle, room)
          // Those with traps pay as well.
          expect(kind !== "hall" || picture.includes("$")).toBe(true)
        }
      }
    }
  })

  it("go up and down as well, also from the first room", () => {
    const upright = (castle: Castle, room: number) =>
      exitsOf(castle, room).filter(({ isAtSide }) => !isAtSide).length
    const fromFirst = castles.filter((castle) => upright(castle, castle.start))
    expect(fromFirst.length).toBeGreaterThan(castles.length / 4)
    const inAll = castles.map((castle) =>
      castle.rooms.reduce((sum, _, room) => sum + upright(castle, room), 0),
    )
    // Each of them is counted from above and from below.
    const mean = inAll.reduce((sum, one) => sum + one, 0) / 2 / castles.length
    expect(mean).toBeGreaterThan(2)
  })
})
