import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { MANY_GONE } from "@/src/sim/almanac"
import { addCompany } from "@/src/sim/company"
import type { FoeName } from "@/src/sim/foes"
import { CELL, cellAt, isThin } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { seedRandom } from "@/src/sim/random"
import { createRoom } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { foeByMark, kindOf } from "@/src/sim/stepFoes"
import { newRun, runIn } from "./play"

const runs = Array.from({ length: 60 }, (_, seed) => newRun({ seed }))

/** How many foes the picture of a room has in it. */
const drawnIn = (name: RoomName) =>
  readPicture(rooms[name]).marks.filter(({ mark }) => foeByMark(mark)).length

type Place = Readonly<{ run: Run; at: number }>
const placesWith = (fits: (away: number, run: Run) => boolean): Place[] =>
  runs.flatMap((run) =>
    run.castle.rooms.flatMap(({ away, template }, at) =>
      at !== run.castle.boss &&
      rooms[template].kind !== "trap" &&
      drawnIn(template) > 0 &&
      fits(away, run)
        ? [{ run, at }]
        : [],
    ),
  )
const more = ({ run, at }: Place) =>
  run.rooms[at].foes.length - drawnIn(run.castle.rooms[at].template)
const mean = (values: readonly number[]) =>
  values.reduce((a, b) => a + b, 0) / values.length
const bossAway = (run: Run) => run.castle.rooms[run.castle.boss].away

const near = placesWith((away) => away === 1)
const far = placesWith((away, run) => away === bossAway(run) - 1)

describe("the rooms further from the start", () => {
  it("have more foes in them, while the first are as they are drawn", () => {
    // None of the first part is drawn too full for a beginner.
    expect(near.map(more).every((count) => count <= 0)).toBe(true)
    expect(mean(far.map(more))).toBeGreaterThan(mean(near.map(more)))
  })

  it("leave trap rooms as they are drawn, but richer", () => {
    for (const run of runs) {
      run.castle.rooms.forEach(({ template, away }, at) => {
        if (rooms[template].kind !== "trap") return
        // A champion has less company, and sends some of it away.
        const isLed = run.rooms[at].foes.some(({ reign }) => reign)
        if (isLed) expect(more({ run, at })).toBeLessThanOrEqual(0)
        else expect(more({ run, at })).toBe(0)
        const { riches } = run.rooms[at]
        if (away > 1) expect(riches).toBeGreaterThan(run.rooms[0].riches)
      })
    }
  })

  it("leave the boss alone, and rooms without foes empty", () => {
    for (const run of runs) {
      const { castle, rooms: built } = run
      expect(more({ run, at: castle.boss })).toBe(0)
      castle.rooms.forEach(({ template }, at) => {
        if (drawnIn(template) === 0) expect(built[at].foes).toEqual([])
      })
    }
  })

  it("give each that has come along somewhere to be, clear of the doors", () => {
    for (const { run, at } of placesWith(() => true)) {
      const { foes, grid } = run.rooms[at]
      const { template } = run.castle.rooms[at]
      const doors = readPicture(rooms[template]).doors.map(({ box }) => box)
      for (const foe of foes.slice(drawnIn(template))) {
        const box = boxOf(foe)
        const about = {
          left: box.left - CELL,
          right: box.right + CELL,
          top: box.top - CELL,
          bottom: box.bottom + CELL,
        }
        for (const door of doors) expect(overlaps(about, door)).toBe(false)
        const row = Math.floor((foe.y - 1) / CELL)
        const column = Math.floor(foe.x / CELL)
        expect(cellAt(grid, column, row)).toBe("empty")
        const under = cellAt(grid, column, row + 1)
        const isHeld = under === "solid" || (isThin(under) && under !== "leaf")
        expect(isHeld || !!kindOf(foe.kind).flies).toBe(true)
      }
    }
  })

  it("give all in a room a number of their own", () => {
    for (const { run, at } of far) {
      const { foes, props, lostFoes, siege } = run.rooms[at]
      const ids = [...foes, ...props].map(({ id }) => id)
      expect(new Set(ids).size).toBe(ids.length)
      const later = siege?.waves.flat().length ?? 0
      expect(lostFoes).toBe(foes.length + later)
    }
  })

  it("pay better for the same foe", () => {
    const paidFor = (kind: FoeName, { run, at }: Place) => {
      const played = structuredClone(run)
      played.at = at
      const room = played.rooms[at]
      const foe = room.foes.find((one) => one.kind === kind)
      if (!foe) return null
      hurtFoe(played, foe, foe.health, 1)
      return room.loot.reduce((sum, { value }) => sum + value, 0)
    }
    const kind = "candleback"
    const paid = (places: readonly Place[]) =>
      places.flatMap((place) => paidFor(kind, place) ?? [])
    const meanOf = (all: readonly number[]) =>
      all.reduce((sum, one) => sum + one, 0) / all.length
    expect(meanOf(paid(far))).toBeGreaterThan(meanOf(paid(near)))
  })

  it("pay more for a foe in the first part, as there are few", () => {
    const paidIn = (part: number) => {
      const run = runIn("#.....@....c...#\n################")
      run.part = part
      const room = run.rooms[run.at]
      hurtFoe(run, room.foes[0], 1e6, 1)
      return room.loot.reduce((sum, { value }) => sum + value, 0)
    }
    expect(paidIn(0)).toBeGreaterThan(paidIn(1))
  })

  it("bring those together that are at their best as two", () => {
    const pairsIn = ({ run, at }: Place) => {
      const kinds = new Set(run.rooms[at].foes.map(({ kind }) => kind))
      return [...kinds].some((kind) =>
        kindOf(kind).bestWith?.some((name) => kinds.has(name)),
      )
    }
    const count = far.filter(pairsIn).length
    expect(count / far.length).toBeGreaterThan(0.6)
  })
})

describe("whoever spits from afar", () => {
  const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.........-----..------........#
#..............................#
#...............c..............#
################################
################################
################################
################################
`
  /** The heights that come along with a charger in the middle of a hall. */
  const comersIn = (picture: string) =>
    Array.from({ length: 40 }, (_, seed) => {
      const plan = readPicture({ picture })
      const room = createRoom(plan, [], 0)
      room.boldness = 1
      const at = { away: 3, gone: MANY_GONE, isCrowded: false }
      addCompany({ random: seedRandom(seed) }, room, plan, at)
      return { home: room.foes[0], others: room.foes.slice(1) }
    }).flatMap(({ home, others }) =>
      others
        .filter(({ kind }) => kind === "sloshpot")
        .map(({ y }) => home.y - y),
    )

  it("stands over the others, where one jump gets to it", () => {
    const heights = comersIn(HALL)
    expect(heights.length).toBeGreaterThan(10)
    const over = heights.filter((high) => high > 0)
    expect(over.length).toBeGreaterThan(heights.length / 2)
    expect(Math.max(...heights)).toBeLessThanOrEqual(3 * CELL)
  })

  it("stands beside them if there is no ledge", () => {
    const heights = comersIn(HALL.replaceAll("-", "."))
    expect(heights.length).toBeGreaterThan(10)
    expect(new Set(heights)).toEqual(new Set([0]))
  })
})

it("nobody comes along to where there is no room for the hero", () => {
  const LOW = `
################################
##################.............#
##################.............#
##################.............#
##################.............#
##################.............#
##################.............#
##################.............#
##################.............#
##################.............#
##################.............#
##################.............#
##################.............#
#..............................#
#..................c...........#
################################
################################
################################
`
  const plan = readPicture({ picture: LOW })
  for (let seed = 0; seed < 40; seed += 1) {
    const room = createRoom(plan, [], 0)
    room.boldness = 1
    const at = { away: 3, gone: MANY_GONE, isCrowded: false }
    addCompany({ random: seedRandom(seed) }, room, plan, at)
    expect(room.foes.length).toBeGreaterThan(1)
    for (const { x, kind } of room.foes) {
      if (!kindOf(kind).flies) expect(x).toBeGreaterThan(18 * CELL)
    }
  }
})
