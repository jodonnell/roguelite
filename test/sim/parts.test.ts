import { describe, expect, it } from "vitest"
import { almanacFor, MANY_GONE } from "@/src/sim/almanac"
import { buildCastle, type Castle } from "@/src/sim/castle"
import { type FoeName, foes } from "@/src/sim/foes"
import { hasFoe, hasRoom, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { type RoomName, rooms } from "@/src/sim/rooms"

const SEEDS = Array.from({ length: 40 }, (_, seed) => seed)
const castleOf = (part: number, seed: number, gone = MANY_GONE) =>
  buildCastle({ random: seedRandom(seed) }, almanacFor(gone, part), { part })
const templatesIn = ({ rooms: all }: Castle) =>
  all.map(({ template }) => template)

const numbers = parts.map((_, part) => part)
const roomNames = Object.keys(rooms) as RoomName[]
const bossRooms = roomNames.filter((name) => rooms[name].kind === "boss")

describe("the parts of the castle", () => {
  it("each end in the hall of another lord, and none is left out", () => {
    expect(parts.map(({ boss }) => boss).sort()).toEqual(bossRooms.sort())
  })

  it("have every room and every foe somewhere", () => {
    for (const name of roomNames) {
      expect(
        numbers.some((part) => hasRoom(part, name)),
        name,
      ).toBe(true)
    }
    for (const name of Object.keys(foes) as FoeName[]) {
      expect(
        numbers.some((part) => hasFoe(part, name)),
        name,
      ).toBe(true)
    }
  })
})

describe.each(numbers)("part %i", (part) => {
  const all = SEEDS.map((seed) => castleOf(part, seed))

  it("always has its own lord at the end", () => {
    for (const castle of all) {
      expect(castle.rooms[castle.boss].template).toBe(parts[part].boss)
    }
  })

  it("has only rooms that are at home there", () => {
    for (const castle of all) {
      for (const name of templatesIn(castle)) {
        expect(hasRoom(part, name), name).toBe(true)
      }
    }
  })

  it("is there for a young family too", () => {
    for (const seed of SEEDS.slice(0, 10)) {
      const castle = castleOf(part, seed, 1)
      expect(castle.rooms[castle.boss].template).toBe(parts[part].boss)
    }
  })
})
