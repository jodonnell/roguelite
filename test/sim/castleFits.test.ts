import { describe, expect, it } from "vitest"
import type { Almanac } from "@/src/sim/almanac"
import { buildCastle, type Castle, LEAST_HALLS } from "@/src/sim/castle"
import { lordsOf, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { planOf } from "@/src/sim/rooms/plans"

/*
 * Rooms are rebuilt all the time, and one day what there is may not fit together any
 * more as a castle wants it. Then it has to do with less, instead of looking forever.
 */

const without = (isOut: (name: RoomName) => boolean): Almanac => ({
  has: (sort, name) => sort !== "room" || !isOut(name as RoomName),
  isNew: () => false,
})
const isKind = (kind: string) => (name: RoomName) => rooms[name].kind === kind

const expectPlayable = (castle: Castle, lord: RoomName) => {
  const { rooms: all, start, boss } = castle
  const found = new Set([start])
  for (const room of found) for (const { to } of all[room].exits) found.add(to)
  expect(found.size).toBe(all.length)
  const places = all.flatMap(({ template, column, row }) =>
    planOf(template).screens.map(
      (screen) => `${column + screen.column},${row + screen.row}`,
    ),
  )
  expect(new Set(places).size).toBe(places.length)
  expect(all[boss].template).toBe(lord)
  const halls = all.filter(({ template }) => isKind("hall")(template))
  expect(halls.length).toBeGreaterThanOrEqual(LEAST_HALLS)
}

const ends = parts.flatMap((_, part) =>
  lordsOf(part).map((lord) => ({ part, lord })),
)

describe.each(ends)("a castle of part $part before $lord", (wishes) => {
  const build = (almanac: Almanac, more = {}) =>
    buildCastle({ random: seedRandom(3) }, almanac, { ...wishes, ...more })

  it("does without treasures, if none has a place", () => {
    expectPlayable(build(without(isKind("treasure"))), wishes.lord)
  })

  it("takes other halls, if its own don't fit together", () => {
    expectPlayable(build(without(isKind("hall"))), wishes.lord)
  })

  it("has the same with a lodger, and where a new hero tries itself out", () => {
    const few = without(isKind("hall"))
    const { lodger } = build(few, { hasLodger: true })
    expect(lodger).not.toBeNull()
    const { rooms: all, start } = build(few, { isTrial: true })
    expect(all[start].template).toBe("frontHall")
    expect(all[0].template).toBe("fittingRoom")
  })
})
