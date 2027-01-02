import { describe, expect, it } from "vitest"
import type { Hidden } from "@/src/sim/hidden/hidden"
import { HIDDEN_NAMES, NEXT_DOOR } from "@/src/sim/hidden/names"
import { createLore } from "@/src/sim/hidden/lore"
import { hiddenRooms } from "@/src/sim/hidden/ways"
import { CELL } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import { mapOf } from "@/src/sim/secrets/ways"
import { LARGE } from "@/src/sim/secrets/lay"
import { partsOf } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { askedOf } from "@/src/sim/stepFurniture"
import { newRun } from "../play"
import { wayPiece } from "./find"

/** All but the one that is behind the wall of the first room. */
const ownWays = ({ ways }: Hidden) =>
  ways.filter(({ kind }) => kind !== NEXT_DOOR)

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)
const castles = SEEDS.map((seed) =>
  newRun({ seed, gone: 12, known: {}, lore: createLore() }),
)

describe("hidden rooms", () => {
  it("are two in a part at most, with the kitchen among them", () => {
    for (const { castle } of castles) {
      const hidden = castle.rooms.filter(
        ({ template }) =>
          rooms[template].kind === "hidden" && template !== NEXT_DOOR,
      )
      expect(hidden.length).toBeLessThanOrEqual(2)
    }
    const found = castles.filter(({ hidden }) => ownWays(hidden).length > 0)
    // A part is small, and a run leads through several.
    expect(found.length).toBeGreaterThan(castles.length / 2)
  })

  it("aren't in the castle of the first heir, or where nobody learns of them", () => {
    expect(newRun({ gone: 0, lore: createLore() }).hidden.ways).toEqual([])
    expect(newRun({}).hidden.ways).toEqual([])
  })

  it("leave all else in the castle as it is", () => {
    for (const seed of SEEDS.slice(0, 12)) {
      const without = newRun({ seed })
      const run = newRun({ seed, lore: createLore() })
      expect(run.random).toBe(without.random)
      without.rooms.forEach(({ foes, props, grid, doors }, room) => {
        // The kitchen is a hidden room as well.
        const { template } = without.castle.rooms[room]
        if (rooms[template].kind === "hidden") return
        expect(run.rooms[room].foes).toEqual(foes)
        expect(run.rooms[room].props).toEqual(props)
        expect(run.rooms[room].grid).toEqual(grid)
        expect(run.rooms[room].doors).toEqual(doors)
      })
    }
  })

  it("are entered from rooms where nobody lives, fights for the castle or keeps a large secret", () => {
    for (const run of castles) {
      const { castle, folk, secrets, hidden } = run
      for (const { room } of ownWays(hidden)) {
        expect(room).not.toBe(castle.boss)
        expect(room).not.toBe(castle.start)
        expect(run.rooms[room].siege).toBeNull()
        expect(folk.guests.map((guest) => guest.room)).not.toContain(room)
        const great = secrets.laid.filter(({ kind }) =>
          LARGE.some((one) => one === kind),
        )
        const taken = great.flatMap((laid) => [
          laid.room,
          laid.sign?.room,
          laid.way?.to,
        ])
        expect(taken).not.toContain(room)
        for (const laid of secrets.laid) {
          expect(partsOf(run, laid).length).toBeGreaterThan(0)
        }
      }
      const hosts = hidden.ways.map(({ room }) => room)
      expect(new Set(hosts).size).toBe(hosts.length)
    }
  })

  it("leave space for the small secret that is in the same room", () => {
    for (const run of castles) {
      for (const way of ownWays(run.hidden)) {
        const { room } = way
        const { x, y } = wayPiece(run, way)
        const small = run.secrets.laid.filter((laid) => laid.room === room)
        for (const other of small.flatMap((laid) => partsOf(run, laid))) {
          expect(Math.hypot(other.x - x, other.y - y)).toBeGreaterThan(CELL)
        }
      }
    }
  })

  it("have a place of their own on the map, right beside the way in", () => {
    for (const run of castles) {
      const { castle, rooms: all } = run
      const screens = all.flatMap((room) => room.screens).length
      expect(mapOf(run).size).toBe(screens)
      for (const { to } of run.hidden.ways) {
        // Nothing leads there that anybody could see.
        expect(castle.rooms[to].exits).toEqual([])
        expect(all[to].doors).toEqual([])
        expect(
          castle.rooms.flatMap(({ exits }) => exits.map((exit) => exit.to)),
        ).not.toContain(to)
      }
    }
  })

  it("never glint, but have a sign that can be learned", () => {
    for (const run of castles) {
      for (const way of run.hidden.ways) {
        run.at = way.room
        expect(askedOf(wayPiece(run, way), run)).toEqual([])
      }
    }
    for (const name of HIDDEN_NAMES) {
      expect(hiddenRooms[name].sign.length).toBeGreaterThan(20)
      expect(hiddenRooms[name].answer.length).toBeGreaterThan(20)
    }
  })

  const all = [...castles]
  // Part by part, as it takes long to draw so many castles.
  it.each([1, 2, 3, 4])("are at most two in part %i as well", (part) => {
    const further = SEEDS.slice(0, 40).map((seed) =>
      newRun({ seed, part, gone: 12, known: {}, lore: createLore() }),
    )
    for (const { hidden } of further) {
      expect(ownWays(hidden).length).toBeLessThanOrEqual(2)
    }
    all.push(...further)
  })

  it("are there about as often as each other, in every part of the castle", () => {
    const kinds = all.flatMap(({ hidden }) =>
      ownWays(hidden).map(({ kind }) => kind),
    )
    expect(kinds.length).toBeGreaterThan(all.length)
    const names = HIDDEN_NAMES.filter((name) => name !== NEXT_DOOR)
    const fair = kinds.length / names.length
    for (const name of names) {
      const count = kinds.filter((kind) => kind === name).length
      expect(count, name).toBeGreaterThan(fair / 3)
      expect(count, name).toBeLessThan(fair * 2)
    }
  })

  it("leave as many small secrets as there would be without them", () => {
    const count = (one: Run) =>
      one.secrets.laid.filter(({ way }) => !way).length
    const sum = (all: readonly Run[]) =>
      all.reduce((before, one) => before + count(one), 0)
    const without = SEEDS.map((seed) => newRun({ seed, gone: 12, known: {} }))
    expect(sum(castles)).toBeGreaterThan(sum(without) * 0.95)
  })

  it("come first if the family hasn't seen them", () => {
    const [last, ...seen] = HIDDEN_NAMES
    const first = SEEDS.map(
      (seed) =>
        newRun({ seed, gone: 12, lore: { ...createLore(), seen } }).hidden
          .ways[0]?.kind,
    )
    const count = first.filter((kind) => kind === last).length
    // More often than by chance: it needs a room that has space for it.
    expect(count).toBeGreaterThan(SEEDS.length / HIDDEN_NAMES.length)
  })
})
