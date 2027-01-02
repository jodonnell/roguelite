import { describe, expect, it } from "vitest"
import { almanacFor, MANY_GONE } from "@/src/sim/almanac"
import { buildCastle, type Castle } from "@/src/sim/castle"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { hasFoe, hasRoom, lordsOf, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { newRun } from "./play"

const SEEDS = Array.from({ length: 40 }, (_, seed) => seed)
const castleOf = (part: number, seed: number, gone = MANY_GONE) =>
  buildCastle({ random: seedRandom(seed) }, almanacFor(gone, part), { part })
const templatesIn = ({ rooms: all }: Castle) =>
  all.map(({ template }) => template)

const numbers = parts.map((_, part) => part)
const roomNames = Object.keys(rooms) as RoomName[]
const bossRooms = roomNames.filter((name) => rooms[name].kind === "boss")

describe("the parts of the castle", () => {
  it("each end in halls of their own lords, and none is left out", () => {
    expect(numbers.flatMap(lordsOf).sort()).toEqual(bossRooms.sort())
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

describe("the gold in a part", () => {
  it("is more in each that lies deeper, so that it tempts to go on", () => {
    /** How rich the halls are, whatever foes are in them. */
    const richesIn = (part: number) => {
      const all = SEEDS.slice(0, 12).flatMap((random) => {
        const { castle, rooms: inside } = newRun({ seed: random, part })
        return inside
          .filter((_, at) => castle.rooms[at]?.away === 2)
          .map(({ riches }) => riches)
      })
      return all.reduce((sum, one) => sum + one, 0) / all.length
    }
    numbers.slice(1).forEach((part) => {
      expect(richesIn(part)).toBeGreaterThan(richesIn(part - 1) * 1.1)
    })
  })
})

/** In how many parts each is at home, of those that a part names. */
const homesOf = <Name extends string>(
  name: Name,
  has: (part: number, name: Name) => boolean,
) => numbers.filter((part) => has(part, name)).length
const ofKind = (kind: string) =>
  roomNames.filter((name) => rooms[name].kind === kind)
const plainFoes = (Object.keys(foes) as FoeName[]).filter((name) => {
  const { isBoss, byCandle, goesWith }: FoeKind = foes[name]
  return !isBoss && !byCandle && goesWith
})

describe("the places of the castle", () => {
  it("share no more than a third of their rooms", () => {
    const own = ["hall", "trap", "treasure"].flatMap(ofKind)
    const shared = own.filter((name) => homesOf(name, hasRoom) > 1)
    expect(shared.length).toBeLessThanOrEqual(own.length / 3)
  })

  it("share no foe that is in all of them", () => {
    for (const name of plainFoes) {
      expect(homesOf(name, hasFoe), name).toBeLessThan(parts.length)
    }
  })

  it.each(numbers)(
    "have halls and foes in part %i that no other has",
    (part) => {
      const own = <Name extends string>(
        names: readonly Name[],
        has: (part: number, name: Name) => boolean,
      ) => names.filter((name) => has(part, name) && homesOf(name, has) === 1)
      expect(own(ofKind("hall"), hasRoom).length).toBeGreaterThanOrEqual(6)
      expect(own(plainFoes, hasFoe).length).toBeGreaterThanOrEqual(2)
    },
  )

  it.each(numbers)(
    "have many kinds of foes in part %i, each in company",
    (part) => {
      const here = plainFoes.filter((name) => hasFoe(part, name))
      expect(here.length).toBeGreaterThanOrEqual(6)
      for (const name of here) {
        const { goesWith = [] }: FoeKind = foes[name]
        expect(
          goesWith.some((other) => here.includes(other)),
          name,
        ).toBe(true)
      }
    },
  )

  it.each(numbers)(
    "have traps and treasures to choose from in part %i",
    (part) => {
      for (const kind of ["trap", "treasure"]) {
        const here = ofKind(kind).filter((name) => hasRoom(part, name))
        expect(here.length, kind).toBeGreaterThan(1)
      }
    },
  )
})

describe.each(numbers)("part %i", (part) => {
  const all = SEEDS.map((seed) => castleOf(part, seed))

  it("always has its own lord at the end", () => {
    for (const castle of all) {
      expect(castle.rooms[castle.boss].template).toBe(parts[part].boss)
    }
  })

  it("has somebody in every hall", () => {
    for (const seed of SEEDS) {
      const { castle, rooms: inside } = newRun({ seed, part, gone: MANY_GONE })
      for (const [room, { template }] of castle.rooms.entries()) {
        if (rooms[template].kind !== "hall") continue
        expect(inside[room].foes.length, template).toBeGreaterThan(0)
      }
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

describe.each(numbers)("the lords at the end of part %i", (part) => {
  const [first] = lordsOf(part)
  const halls = lordsOf(part)
  const lordIn = (seed: number, met: readonly RoomName[], beaten = {}) => {
    const { castle } = newRun({ seed, part, met, beaten })
    return castle.rooms[castle.boss].template
  }

  it("begin with the first, whom a family meets twice", () => {
    for (const seed of SEEDS.slice(0, 6)) {
      expect(lordIn(seed, [])).toBe(first)
      expect(lordIn(seed, [first])).toBe(first)
    }
  })

  it("take turns from the third time on, whoever wins", () => {
    const met = [first, first]
    for (let i = 0; i < 2 * halls.length; i += 1) met.push(lordIn(i, met))
    for (let i = 2; i + halls.length <= met.length; i += 1)
      expect(new Set(met.slice(i, i + halls.length))).toEqual(new Set(halls))
    expect(met.slice(1, 1 + halls.length)).toEqual(halls)
  })

  it("take turns as soon as the first one is beaten", () => {
    const next = halls[1] ?? first
    expect(lordIn(1, [first], { [first]: 1 })).toBe(next)
  })
})
