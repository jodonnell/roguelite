import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { LAST_PART, parts } from "@/src/sim/parts"
import { rooms } from "@/src/sim/rooms"
import type { Room, Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { newRun } from "./play"

/** Castles of each part behind the first. */
const CASTLES = Array.from({ length: LAST_PART }, (_, before) =>
  Array.from({ length: 15 }, (_, seed) =>
    newRun({ gone: 12, seed, part: before + 1 }),
  ),
)
const ALL = CASTLES.flat()

/** Who hangs from a place of its own is there whoever else is. */
const kindsOf = (kinds: readonly FoeName[]) =>
  new Set(kinds.filter((kind) => kind !== "moonbob"))
const castOf = ({ foes }: Room) => kindsOf(foes.map(({ kind }) => kind))

/** All fights on the way, but for those among traps, from the first one on. */
const fightsIn = ({ castle, rooms: built }: Run): Room[] =>
  castle.rooms
    .map(({ away, template }, i) => ({ away, template, room: built[i], i }))
    .filter(
      ({ template, room, i }) =>
        i !== castle.boss &&
        rooms[template].kind !== "trap" &&
        room.foes.length > 0,
    )
    .toSorted((a, b) => a.away - b.away)
    .map(({ room }) => room)

describe("behind the first part", () => {
  it("no room has more than three kinds of foes in it at first", () => {
    for (const room of ALL.flatMap(fightsIn))
      expect(castOf(room).size).toBeLessThan(4)
  })

  it("nobody shoots while others dive in numbers", () => {
    const groups = ALL.flatMap(fightsIn).flatMap(({ foes, siege }) => [
      foes.map(({ kind }) => kind),
      ...(siege?.waves ?? []),
    ])
    const isOneOf = (names: FoeName[]) => (name: FoeName) =>
      names.includes(name)
    const shoots = isOneOf(["mortarboard", "blunderbust"])
    const dives = isOneOf(["biter", "overdue", "highstrung", "dustpanic"])
    for (const group of groups.filter((kinds) => kinds.some(shoots)))
      expect(group.filter(dives).length, `${group}`).toBeLessThan(2)
  })

  it("the second fight is mostly with others than the first", () => {
    const isOther = ([first, second]: Room[]) => {
      const known = castOf(first)
      return [...castOf(second)].filter((kind) => known.has(kind)).length < 2
    }
    const others = ALL.filter((run) => isOther(fightsIn(run)))
    expect(others.length).toBeGreaterThan(ALL.length * 0.8)
  })

  it("nearly all who live in a part are still met in each castle", () => {
    CASTLES.forEach((castles, before) => {
      const home = kindsOf(parts[before + 1].foes ?? [])
      const all = castles.map(
        (run) =>
          kindsOf(
            fightsIn(run).flatMap(({ foes, siege }) => [
              ...foes.map(({ kind }) => kind),
              ...(siege?.waves.flat() ?? []),
            ]),
          ).size,
      )
      const mean = all.reduce((sum, one) => sum + one, 0) / all.length
      expect(mean).toBeGreaterThan(home.size - 1)
    })
  })

  it("no wave has more than two kinds in it", () => {
    for (const { siege } of ALL.flatMap(fightsIn))
      for (const wave of siege?.waves ?? [])
        expect(kindsOf(wave).size).toBeLessThan(3)
  })

  it("someone in nearly every hall stands on a floor, where the others can come to", () => {
    const halls = ALL.flatMap(({ castle, rooms: built }) =>
      built.filter(({ foes, visitor }, i) => {
        const { kind } = rooms[castle.rooms[i].template]
        // Who is on a visit is alone there.
        return kind === "hall" && foes.length > 0 && !visitor
      }),
    )
    const stood = halls.filter(({ foes }) =>
      foes.some(({ kind }) => !kindOf(kind).flies),
    )
    // At the great door of a lord, the only one who stood there may have had to go.
    expect(stood.length).toBeGreaterThan(halls.length * 0.9)
  })
})
