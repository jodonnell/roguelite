import { describe, expect, it } from "vitest"
import { buildCastle, type Castle, LEAST_HALLS } from "@/src/sim/castle"
import { parts, lordsOf } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture, wayOf } from "@/src/sim/rooms/template"
import { once } from "@/test/once"

const castleOf = (seed: number, part = 0) =>
  buildCastle({ random: seedRandom(seed) }, undefined, { part })
/** Some for each part of the castle, in turn. */
const castles = Array.from({ length: 200 }, (_, seed) =>
  castleOf(seed, seed % parts.length),
)

const names = Object.keys(rooms) as RoomName[]
const plans = new Map(names.map((name) => [name, readPicture(rooms[name])]))
const planAt = (castle: Castle, room: number) =>
  plans.get(castle.rooms[room].template)!

/** Where the screens of a room are on the map. */
const screensOf = (castle: Castle, room: number) =>
  planAt(castle, room).screens.map(
    ({ column, row }) =>
      `${castle.rooms[room].column + column},${castle.rooms[room].row + row}`,
  )

/** All rooms that can be got to from the start. */
const reachable = (castle: Castle) => {
  const found = new Set([castle.start])
  for (const room of found) {
    for (const { to } of castle.rooms[room].exits) found.add(to)
  }
  return found
}
const kindOf = (castle: Castle, room: number) =>
  rooms[castle.rooms[room].template].kind

describe("a castle with a lodger", () => {
  const all = Array.from({ length: 60 }, (_, seed) =>
    buildCastle({ random: seedRandom(seed) }, undefined, { hasLodger: true }),
  )

  it("has a second lord, whom one has to pass to get to the last", () => {
    for (const castle of all) {
      const { lodger } = castle
      if (lodger === null) throw new Error("Nobody lodges here")
      expect(kindOf(castle, lodger)).toBe("boss")
      expect(kindOf(castle, castle.boss)).toBe("boss")
      const found = new Set([castle.start])
      for (const room of found) {
        if (room === lodger) continue
        for (const { to } of castle.rooms[room].exits) found.add(to)
      }
      expect(found.has(lodger)).toBe(true)
      expect(found.has(castle.boss)).toBe(false)
      expect(reachable(castle).size).toBe(castle.rooms.length)
    }
  })

  it("is larger than one without", () => {
    const size = (some: readonly Castle[]) =>
      some.reduce((sum, castle) => sum + castle.rooms.length, 0) / some.length
    expect(size(all)).toBeGreaterThan(size(castles) + 1)
  })
})

describe("a castle", () => {
  it("is the same for the same seed, and another for another", () => {
    expect(castleOf(5)).toEqual(castleOf(5))
    expect(castleOf(5)).not.toEqual(castleOf(6))
  })

  it("can be walked through to every room", () => {
    for (const castle of castles) {
      expect(reachable(castle).size).toBe(castle.rooms.length)
    }
  })

  it("has the boss farthest from the start", () => {
    for (const castle of castles) {
      const toBoss = castle.rooms[castle.boss].away
      expect(kindOf(castle, castle.boss)).toBe("boss")
      castle.rooms.forEach(({ away }, room) => {
        if (room !== castle.boss) expect(away).toBeLessThan(toBoss)
      })
    }
  })

  it("counts the screens on the way to each room", () => {
    for (const castle of castles) {
      expect(castle.rooms[castle.start].away).toBe(0)
      castle.rooms.forEach(({ away, exits }, room) => {
        if (room === castle.start) return
        // One comes in from a room that is nearer, or through all of it.
        const before = exits.map(({ to }) => {
          const { length } = planAt(castle, to).screens
          return { least: castle.rooms[to].away + 1, length }
        })
        expect(away).toBeGreaterThanOrEqual(
          Math.min(...before.map(({ least }) => least)),
        )
        expect(away).toBeLessThanOrEqual(
          Math.min(...before.map(({ least, length }) => least + length - 1)),
        )
      })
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

  it("has no treasure room twice", () => {
    for (const [seed, castle] of castles.entries()) {
      const treasures = castle.rooms
        .map(({ template }) => template)
        .filter((name) => rooms[name].kind === "treasure")
      expect(new Set(treasures).size, `seed ${seed}`).toBe(treasures.length)
    }
  })

  it("has the boss of its part of the castle", () => {
    const all = Object.entries(rooms).filter(([, { kind }]) => kind === "boss")
    expect(parts.flatMap((_, part) => lordsOf(part)).sort()).toEqual(
      all.map(([name]) => name).sort(),
    )
    castles.forEach((castle, i) => {
      const { boss } = parts[i % parts.length]
      expect(castle.rooms[castle.boss].template).toBe(boss)
    })
  })

  const trapsIn = (castle: Castle) =>
    castle.rooms.flatMap(({ template }) =>
      rooms[template].kind === "trap" ? [template] : [],
    )
  // In fewer castles, a room that is rather seldom there is rare by chance.
  const MORE = 40
  const SHARES = [...parts.keys()].flatMap((part) => [
    { part, share: 0 },
    { part, share: 1 },
  ])
  const moreTraps = once((part: number, share: number) =>
    Array.from({ length: MORE }, (_, i) => {
      const seed = castles.length + (share * MORE + i) * parts.length + part
      return trapsIn(castleOf(seed, part))
    }),
  )

  it.each(SHARES)(
    "has a trap room or two, each another, in part $part, $share",
    ({ part, share }) => {
      for (const traps of moreTraps(part, share)) {
        expect(new Set(traps).size).toBe(traps.length)
        expect([1, 2]).toContain(traps.length)
      }
    },
  )

  it("has each trap room now and then, and sometimes two", () => {
    const all = [
      ...castles.map(trapsIn),
      ...SHARES.flatMap(({ part, share }) => moreTraps(part, share)),
    ]
    const counts = new Set(all.map(({ length }) => length))
    expect([...counts].sort()).toEqual([1, 2])
    const names = Object.entries(rooms).flatMap(([name, { kind }]) =>
      kind === "trap" ? [name] : [],
    )
    const found = all.flat()
    // Two of them are in only one castle of 40, and that is often enough.
    for (const name of names) {
      const times = found.filter((one) => one === name).length
      expect(times, name).toBeGreaterThan(found.length / names.length / 8)
    }
  })

  it("never has a trap room in the only way to the boss", () => {
    for (const castle of castles) {
      const found = new Set([castle.start])
      for (const room of found) {
        if (kindOf(castle, room) === "trap") continue
        for (const { to } of castle.rooms[room].exits) found.add(to)
      }
      expect(found).toContain(castle.boss)
    }
  })

  it("leads on from some of its trap rooms", () => {
    const ways = castles.flatMap((castle) =>
      castle.rooms.flatMap(({ exits }, room) =>
        kindOf(castle, room) === "trap" ? [exits.length] : [],
      ),
    )
    const leadOn = ways.filter((exits) => exits > 1).length
    expect(leadOn).toBeGreaterThan(ways.length / 3)
  })

  it("has doors that lead back the way they came", () => {
    for (const castle of castles) {
      castle.rooms.forEach(({ exits }, room) => {
        for (const { door, to, by } of exits) {
          expect(castle.rooms[to].exits).toContainEqual({
            door: by,
            to: room,
            by: door,
          })
        }
      })
    }
  })

  it("has each door lead to the screen that is beside it on the map", () => {
    for (const castle of castles) {
      const placeOf = (room: number, door: number) => {
        const { side, screen } = planAt(castle, room).doors[door]
        const { column, row } = castle.rooms[room]
        const at = [column + screen.column, row + screen.row]
        return { at, way: wayOf(side) }
      }
      castle.rooms.forEach(({ exits }, room) => {
        for (const { door, to, by } of exits) {
          const { at, way } = placeOf(room, door)
          expect(placeOf(to, by).at).toEqual([at[0] + way[0], at[1] + way[1]])
        }
      })
    }
  })

  it("uses no door twice", () => {
    for (const castle of castles) {
      for (const { exits } of castle.rooms) {
        expect(new Set(exits.map(({ door }) => door)).size).toBe(exits.length)
      }
    }
  })

  it("puts no two rooms in one place on the map", () => {
    for (const castle of castles) {
      const places = castle.rooms.flatMap((_, room) => screensOf(castle, room))
      expect(new Set(places).size).toBe(places.length)
    }
  })

  it("has some halls to fight in, and one of them is large", () => {
    for (const castle of castles) {
      const halls = castle.rooms.flatMap((_, room) =>
        kindOf(castle, room) === "hall"
          ? [planAt(castle, room).screens.length]
          : [],
      )
      expect(halls.length).toBeGreaterThanOrEqual(LEAST_HALLS)
      expect(Math.max(...halls)).toBeGreaterThan(1)
    }
  })

  it("is about as large, however large its rooms are", () => {
    const sizes = castles.map(
      (castle) =>
        castle.rooms.flatMap((_, room) => screensOf(castle, room)).length,
    )
    expect(Math.max(...sizes)).toBeLessThan(2 * Math.min(...sizes))
  })
})

describe("the halls of many castles", () => {
  const isHall = (name: RoomName) => rooms[name].kind === "hall"
  const all = (Object.keys(rooms) as RoomName[]).filter(isHall)
  const hallsOf = (castle: Castle) => [
    ...new Set(castle.rooms.map(({ template }) => template).filter(isHall)),
  ]
  const countIn = (some: readonly Castle[], name: RoomName) =>
    some.filter((castle) => hallsOf(castle).includes(name)).length

  /** All runs of one family, from the first part to the last, each part a castle. */
  const family: Castle[][] = []
  for (let heir = 0; heir < 160; heir += 1) {
    const keeper = { random: seedRandom(heir * 31) }
    const lately = family.at(-1)?.flatMap(hallsOf)
    const run: Castle[] = []
    for (const part of parts.keys()) {
      const halls = { seen: run.flatMap(hallsOf), lately }
      run.push(buildCastle(keeper, undefined, { part, halls }))
    }
    family.push(run)
  }

  it("are none of them in more than two of five", () => {
    for (const some of [castles, family.flat()]) {
      for (const name of all) {
        expect(countIn(some, name), name).toBeLessThan(some.length * 0.4)
      }
    }
  })

  it("are none of them rare, however large or odd they are", () => {
    // All together, as chance has too much of a say in fewer.
    const some = [...castles, ...family.flat()]
    const usual =
      all.reduce((sum, name) => sum + countIn(some, name), 0) / all.length
    for (const name of all) {
      expect(countIn(some, name), name).toBeGreaterThan(usual / 3)
    }
  })

  it("hardly ever come twice in a run", () => {
    // Where no other fits at all, one does: that is about one run in 400.
    const twice = family.filter((run) => {
      const halls = run.flatMap(hallsOf)
      return new Set(halls).size < halls.length
    })
    expect(twice.length).toBeLessThan(family.length / 50)
  })

  it("are seldom those that the last heir has met there", () => {
    let again = 0
    family.forEach((run, heir) => {
      if (heir === 0) return
      const before = family[heir - 1].flatMap(hallsOf)
      const same = run.flatMap(hallsOf).filter((name) => before.includes(name))
      again += same.length
    })
    expect(again).toBeLessThan(family.flat().flatMap(hallsOf).length / 3)
  })

  it("are there once each in a castle, as long as there are others", () => {
    for (const castle of family.flat()) {
      const halls = castle.rooms.map(({ template }) => template).filter(isHall)
      expect(new Set(halls).size).toBe(halls.length)
    }
  })
})

it("builds the same castle again, whatever was done to the last one", () => {
  const build = () => {
    const keeper = { random: 77 }
    return { castle: buildCastle(keeper), keeper }
  }
  const first = build()
  const before = structuredClone(first)
  const [room] = first.castle.rooms
  room.exits.push({ door: 9, to: 9, by: 9 })
  expect(build()).toEqual(before)
})
