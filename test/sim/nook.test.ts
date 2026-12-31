import { describe, expect, it } from "vitest"
import { addNook, buildCastle } from "@/src/sim/castle"
import { seedRandom } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { readPicture, wayOf } from "@/src/sim/rooms/template"

const castles = Array.from({ length: 120 }, (_, seed) => {
  const before = buildCastle({ random: seedRandom(seed) })
  const random = seedRandom(seed + 1000)
  return { before, after: addNook({ random }, before, "lostProperty") }
})
const withNook = castles.filter(
  ({ before, after }) => after.rooms.length > before.rooms.length,
)

describe("a nook", () => {
  it("fits into nearly every castle", () => {
    expect(withNook.length).toBeGreaterThan(castles.length * 0.95)
  })

  it("comes last, and leaves all other rooms where they were", () => {
    for (const { before, after } of withNook) {
      expect(after.boss).toBe(before.boss)
      expect(after.rooms.at(-1)?.template).toBe("lostProperty")
      before.rooms.forEach(({ template, column, row, away }, room) => {
        const same = { template, column, row, away }
        expect(after.rooms[room]).toMatchObject(same)
      })
    }
  })

  it("has one door, to a hall or a treasure, but not to the last hall", () => {
    for (const { after } of withNook) {
      const { exits, away } = after.rooms[after.rooms.length - 1]
      expect(exits).toHaveLength(1)
      const [{ door, to, by }] = exits
      expect(["hall", "treasure"]).toContain(
        rooms[after.rooms[to].template].kind,
      )
      expect(away).toBeLessThan(after.rooms[after.boss].away)
      const back = { door: by, to: after.rooms.length - 1, by: door }
      expect(after.rooms[to].exits).toContainEqual(back)
    }
  })

  it("lies beside the door that leads there, on a free place of the map", () => {
    for (const { after } of withNook) {
      const planAt = (room: number) =>
        readPicture(rooms[after.rooms[room].template])
      const nook = after.rooms.length - 1
      const { column, row, exits } = after.rooms[nook]
      const [{ to, by }] = exits
      const { side, screen } = planAt(to).doors[by]
      const [right, down] = wayOf(side)
      const hall = after.rooms[to]
      expect(column).toBe(hall.column + screen.column + right)
      expect(row).toBe(hall.row + screen.row + down)
      const places = after.rooms.flatMap((room, i) =>
        planAt(i).screens.map(
          (one) => `${room.column + one.column},${room.row + one.row}`,
        ),
      )
      expect(new Set(places).size).toBe(places.length)
    }
  })

  it("is never a part of a castle that nobody was asked to", () => {
    for (const { before } of castles) {
      for (const { template } of before.rooms) {
        expect(rooms[template].kind).not.toBe("nook")
      }
    }
  })
})
