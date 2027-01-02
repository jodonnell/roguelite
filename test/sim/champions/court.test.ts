import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { champions } from "@/src/sim/champions"
import { crown } from "@/src/sim/champions/crown"
import { crowned, crownSome } from "@/src/sim/champions/court"
import { CELL, cellAt, isStoneAt } from "@/src/sim/grid"
import { parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { rooms as templates } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { drawRun, newRun } from "../play"
import { meet } from "./arena"
import { crowdOf } from "@/test/sim/crowd"

/** The ceiling comes down to the right. */
const ROOF = String.raw`
################
#....\\########
#......\\######
#........\\####
#..............#
#..............#
#...@..........#
################
`

const RUNS = Array.from({ length: 300 }, (_, seed) =>
  newRun({ seed, part: seed % parts.length }),
)

/** Every room of many castles but the boss's, and how far it is from the start. */
const roomsOf = (run: Run) =>
  run.rooms.slice(0, run.castle.boss).map((room, i) => ({
    room,
    away: run.castle.rooms[i].away,
    kind: templates[run.castle.rooms[i].template].kind,
    plan: readPicture(templates[run.castle.rooms[i].template].picture),
    lords: room.foes.filter(({ reign }) => reign),
  }))
const ALL = RUNS.flatMap(roomsOf)
const HELD = ALL.filter(({ lords }) => lords.length > 0)

/** In how many of the halls this far away there is a champion. */
const shareAt = (from: number, to: number) => {
  const there = ALL.filter(
    ({ away, room, kind }) =>
      away >= from && away <= to && room.foes.length > 0 && kind === "hall",
  )
  return there.filter(({ lords }) => lords.length > 0).length / there.length
}

describe("champions in a castle", () => {
  it("are one in a castle that has any, in a hall", () => {
    let without = 0
    for (const run of RUNS) {
      const at = run.rooms.flatMap(({ foes }, room) =>
        foes.filter(({ reign }) => reign).map(() => room),
      )
      // Now and then, no hall of a small part has a place for one.
      if (at.length === 0) {
        without += 1
        continue
      }
      expect(at).toHaveLength(1)
      const { template } = run.castle.rooms[at[0]]
      expect(templates[template].kind).toBe("hall")
    }
    expect(without).toBeLessThan(RUNS.length / 50)
  })

  it("are more at a full house", () => {
    const counts = RUNS.slice(0, 40).map((_, seed) => {
      const run = newRun({ seed, candles: ["fullHouse"] })
      return run.rooms.filter(({ foes }) => foes.some(({ reign }) => reign))
        .length
    })
    // A part with three halls may have no place for more.
    const many = counts.filter((count) => count > 1)
    expect(many.length).toBeGreaterThan(counts.length * 0.8)
  })

  it("are not in the first rooms, and more often in the last", () => {
    expect(shareAt(0, 1)).toBe(0)
    expect(shareAt(2, 3)).toBeGreaterThan(0)
    expect(shareAt(4, 9)).toBeGreaterThan(shareAt(2, 3))
  })

  it("have no equal in their room, nor a crowd", () => {
    for (const { lords, room } of HELD) {
      expect(lords).toHaveLength(1)
      expect(crowdOf(room.foes.map(({ kind }) => kind))).toBeLessThanOrEqual(7)
      expect(room.lostFoes).toBe(room.foes.length)
    }
  })

  it("are of all kinds", () => {
    const kinds = new Set(HELD.map(({ lords: [{ kind }] }) => kind))
    expect([...kinds].sort()).toEqual(Object.keys(champions).sort())
  })

  it("stand free, and away from the doors", () => {
    for (const { room, plan, lords } of HELD) {
      const [lord] = lords
      const box = boxOf(lord)
      for (let x = box.left; x < box.right; x += CELL / 4) {
        for (let y = box.top; y < box.bottom; y += CELL / 4) {
          const cell = [Math.floor(x / CELL), Math.floor(y / CELL)] as const
          expect(cellAt(room.grid, ...cell)).not.toBe("solid")
        }
      }
      for (const { box: door } of plan.doors) {
        const near = { ...box, left: box.left - CELL, right: box.right + CELL }
        expect(overlaps(near, door)).toBe(false)
      }
    }
  })

  it("are nobody who would have the head in a slanting ceiling", () => {
    const { run, foe } = meet("biter", { picture: ROOF, above: 2 })
    const { grid } = run.rooms[run.at]
    const room = run.rooms[run.at]
    const crownedAt = (x: number) =>
      crowned(createFoe("biter", 1, x, foe.y), room, [])
    let heads = 0
    for (let x = 2 * CELL; x < (grid[0].length - 2) * CELL; x += 10) {
      const { left, right, top } = boxOf(crown(createFoe("biter", 1, x, foe.y)))
      const isIn = [left, right - 1].some((side) => isStoneAt(grid, side, top))
      if (isIn) heads += 1
      if ((crownedAt(x) === null) !== isIn)
        console.log("D", x, left, right, top, isIn)
      expect(crownedAt(x) === null).toBe(isIn)
    }
    expect(heads).toBeGreaterThan(0)
  })

  it("are the same for the same seed", () => {
    const [a, b] = [drawRun({ seed: 9 }), drawRun({ seed: 9 })]
    expect(a.rooms).toEqual(b.rooms)
  })

  it("leave a room without foes alone", () => {
    const { castle, rooms } = newRun()
    const empty = rooms.map((room) => ({ ...room, foes: [] }))
    const plans = castle.rooms.map(({ template }) =>
      readPicture(templates[template]),
    )
    crownSome({ random: seedRandom(1) }, castle, empty, plans)
    expect(empty.flatMap(({ foes }) => foes)).toEqual([])
  })
})

/** The ceiling has a point that hangs down. */
const POINT = String.raw`
################
#......\/......#
#..............#
#..............#
#..............#
#..............#
#..............#
#..............#
#...@..........#
################
`

it("gives no crown to who would have the point of a ceiling in its head", () => {
  const { run } = meet("overdue", { picture: POINT })
  const room = run.rooms[run.at]
  const { height } = crown(createFoe("overdue", 1, 0, 0))
  const crownedAt = (column: number) =>
    crowned(
      createFoe("overdue", 1, column * CELL, 1.5 * CELL + height),
      room,
      [],
    )
  expect(crownedAt(4)).not.toBeNull()
  expect(crownedAt(8)).toBeNull()
})
