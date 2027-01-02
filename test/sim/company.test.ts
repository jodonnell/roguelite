import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { MANY_GONE } from "@/src/sim/almanac"
import { addCompany } from "@/src/sim/company"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { boxOfWay, WAY_ROWS } from "@/src/sim/furniture/plug"
import { CELL, cellAt, isThin } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { seedRandom } from "@/src/sim/random"
import { createRoom } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { boxesOf, foeByMark, kindOf } from "@/src/sim/stepFoes"
import { newRun } from "./play"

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
      // Whoever is on a visit is alone.
      !run.rooms[at].visitor &&
      fits(away, run)
        ? [{ run, at }]
        : [],
    ),
  )
/** A whole swarm is drawn as one of them. */
const countOf = (foes: readonly Foe[]) => {
  const kinds = [...new Set(foes.map(({ kind }) => kind))]
  return kinds.reduce((sum, kind) => {
    const count = foes.filter((foe) => foe.kind === kind).length
    return sum + Math.ceil(count / (kindOf(kind).swarm ?? 1))
  }, 0)
}
const more = ({ run, at }: Place) =>
  countOf(run.rooms[at].foes) - drawnIn(run.castle.rooms[at].template)
const mean = (values: readonly number[]) =>
  values.reduce((a, b) => a + b, 0) / values.length
const bossAway = (run: Run) => run.castle.rooms[run.castle.boss].away

const near = placesWith((away) => away === 1)
const far = placesWith((away, run) => away === bossAway(run) - 1)

describe("the rooms further from the start", () => {
  it("have more foes in them, while the first are as they are drawn", () => {
    expect(near.map(more).every((count) => count === 0)).toBe(true)
    expect(mean(far.map(more))).toBeGreaterThan(1)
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
      // Who comes in by a door in the floor leaps up out of it.
      const doors = readPicture(rooms[template]).doors.map(({ side, box }) =>
        side === "bottom" ? { ...box, top: box.top - 5 * CELL } : box,
      )
      for (const foe of foes.slice(drawnIn(template))) {
        const box = boxOf(foe)
        // The others of a swarm lie on both sides of who has come.
        const aside = kindOf(foe.kind).swarm ? 0 : CELL
        const about = {
          left: box.left - aside,
          right: box.right + aside,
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

  it("have no more of a kind come along than are enough", () => {
    for (const { run, at } of far) {
      const { foes } = run.rooms[at]
      const { template } = run.castle.rooms[at]
      const drawn = foes.slice(0, drawnIn(template))
      for (const kind of ["sloshpot", "crumbailiff"] as const) {
        const of = (some: readonly Foe[]) =>
          some.filter((foe) => foe.kind === kind).length
        const enough = kindOf(kind).enough ?? 0
        expect(of(foes)).toBeLessThanOrEqual(Math.max(enough, of(drawn)))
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

it("no large one comes along that would only wait beside another of its kind", () => {
  const roofs = Array.from({ length: 12 }, (_, seed) =>
    newRun({ seed, gone: MANY_GONE, part: 3 }),
  )
  for (const { rooms: all } of roofs) {
    for (const { foes } of all) {
      const goats = foes.filter(({ kind }) => kind === "buttress")
      goats.forEach((goat, i) => {
        for (const { x, y } of goats.slice(i + 1)) {
          const apart = Math.hypot(x - goat.x, y - goat.y)
          expect(apart).toBeGreaterThan(goat.width * 2)
        }
      })
    }
  }
})

it("who flies and comes along isn't put into the long neck of somebody", () => {
  for (let seed = 0; seed < 24; seed += 1) {
    for (const { foes } of newRun({ seed, gone: MANY_GONE, part: 3 }).rooms) {
      for (const rod of foes.filter(({ kind }) => kind === "rodomontade")) {
        // The little ones hang around somebody, wherever that is.
        const others = foes.filter(
          ({ kind }) => kind !== "dingle" && kindOf(kind).flies,
        )
        for (const other of others) {
          const isIn = boxesOf(rod).some((box) => overlaps(box, boxOf(other)))
          expect(isIn, `seed ${seed}: ${other.kind}`).toBe(false)
        }
      }
    }
  }
})

it("nobody comes along where a doorman is about to fill the way", () => {
  const { guardRoom } = rooms
  const plan = readPicture(guardRoom)
  for (let seed = 0; seed < 40; seed += 1) {
    const room = createRoom(plan, [], 0, guardRoom.furniture)
    room.boldness = 1
    const at = { away: 3, gone: MANY_GONE, isCrowded: false }
    addCompany({ random: seedRandom(seed) }, room, plan, at)
    const [way] = room.pieces.map((piece) => boxOfWay(piece, WAY_ROWS))
    for (const foe of room.foes) expect(overlaps(boxOf(foe), way)).toBe(false)
  }
})
