import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { champions } from "@/src/sim/champions"
import { crownSome } from "@/src/sim/champions/court"
import { CELL, cellAt } from "@/src/sim/grid"
import { LAST_PART, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { rooms as templates } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { newRun } from "../play"

const RUNS = Array.from({ length: 300 }, (_, seed) =>
  newRun({ seed, part: seed % parts.length }),
)

/** Every room of many castles but the boss's, and how far it is from the start. */
const roomsOf = (run: Run) =>
  run.rooms.slice(0, run.castle.boss).map((room, i) => ({
    room,
    away: run.castle.rooms[i].away,
    part: run.part,
    plan: readPicture(templates[run.castle.rooms[i].template].picture),
    lords: room.foes.filter(({ reign }) => reign),
  }))
const ALL = RUNS.flatMap(roomsOf)
const HELD = ALL.filter(({ lords }) => lords.length > 0)

/** In how many of the rooms this far away there is a champion. */
const shareAt = (from: number, to: number, of?: number) => {
  const there = ALL.filter(
    ({ away, room, part }) =>
      away >= from &&
      away <= to &&
      room.foes.length > 0 &&
      (of === undefined || part === of),
  )
  return there.filter(({ lords }) => lords.length > 0).length / there.length
}

describe("champions in a castle", () => {
  it("are met in some runs and not in others", () => {
    const met = RUNS.filter((run) =>
      run.rooms.some(({ foes }) => foes.some(({ reign }) => reign)),
    )
    expect(met.length).toBeGreaterThan(RUNS.length / 3)
    expect(met.length).toBeLessThan(RUNS.length)
  })

  it("are not in the first rooms, and more often in the last", () => {
    expect(shareAt(0, 1)).toBe(0)
    expect(shareAt(2, 3)).toBeGreaterThan(0)
    expect(shareAt(4, 9)).toBeGreaterThan(shareAt(2, 3))
    expect(shareAt(2, 9, LAST_PART)).toBeGreaterThan(shareAt(2, 9, 0) * 1.3)
  })

  it("have no equal in their room, nor a crowd", () => {
    for (const { lords, room } of HELD) {
      expect(lords).toHaveLength(1)
      expect(room.foes.length).toBeLessThanOrEqual(7)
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

  it("are the same for the same seed", () => {
    const [a, b] = [newRun({ seed: 9 }), newRun({ seed: 9 })]
    expect(a.rooms).toEqual(b.rooms)
  })

  it("leave a room without foes alone", () => {
    const { room, plan } = ALL.find(({ room: { foes } }) => foes.length === 0)!
    crownSome({ random: seedRandom(1) }, room, plan, 9)
    expect(room.foes).toEqual([])
  })
})
