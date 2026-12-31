import { describe, expect, it } from "vitest"
import { deedNames } from "@/src/sim/deeds"
import { putOn } from "@/src/sim/gear/ground"
import { statsOf } from "@/src/sim/heirs"
import { CELL, cellAt } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import { enterRoom } from "@/src/sim/doors"
import type { Run } from "@/src/sim/state"
import { offerWeapon } from "@/src/sim/stands"
import { newRun, play, playUntil } from "@/test/sim/play"
import { EMPTY, HALL, wield } from "./wield"

const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1)
const standsOf = (run: Run) => run.rooms.flatMap(({ stands }) => stands)
const kindOf = (run: Run, room: number) =>
  rooms[run.castle.rooms[room].template].kind

/** A hero with the weathercock, who stands where a sword does. */
const beside = () => {
  const run = wield("weathercock", EMPTY)
  run.weapon = null
  run.stats = statsOf(run.heir, {})
  const { x, y } = run.hero
  run.rooms[run.at].stands = [{ weapon: "weathercock", x, y }]
  return run
}

describe("a weapon that stands in a room", () => {
  it("is taken with up, and the old one is left there", () => {
    const run = beside()
    const events = play(run, { up: true }, 2)
    expect(run.weapon).toBe("weathercock")
    expect(run.stats).toEqual(statsOf(run.heir, {}, { weapon: "weathercock" }))
    expect(standsOf(run).map(({ weapon }) => weapon)).toContain(null)
    expect(events.filter(({ type }) => type === "take")).toHaveLength(1)
  })

  it("can be given back", () => {
    const run = beside()
    const before = { ...run.stats }
    play(run, { up: true }, 5)
    play(run, {}, 1)
    play(run, { up: true }, 1)
    expect(run.weapon).toBe(null)
    expect(run.stats).toEqual(before)
  })

  it("keeps what the hero's upgrades do", () => {
    const run = beside()
    run.levels = { whetstone: 2 }
    play(run, { up: true }, 1)
    expect(run.stats).toEqual(
      statsOf(run.heir, { whetstone: 2 }, { weapon: "weathercock" }),
    )
  })

  it("keeps what the deeds of the family do, also when the hero dresses", () => {
    const run = beside()
    const { boons } = Object.assign(run.deeds, { boons: deedNames })
    play(run, { up: true }, 1)
    const { heir, weapon } = run
    expect(run.stats).toEqual(statsOf(heir, {}, { weapon, deeds: boons }))
    expect(run.stats).not.toEqual(statsOf(heir, {}, { weapon }))
    putOn(run, {})
    expect(run.stats).toEqual(statsOf(heir, {}, { weapon, deeds: boons }))
  })

  it("leaves nothing of the old one in the hand", () => {
    const run = beside()
    Object.assign(run.hero, { charge: 9, streak: 3, streakLeft: 9, soup: 2 })
    play(run, { up: true }, 1)
    expect(run.hero).toMatchObject({ charge: 0, streak: 0, soup: 0 })
  })

  it("isn't taken while the old one is still in the air", () => {
    const run = beside()
    run.weapon = "pretzel"
    run.stats = statsOf(run.heir, {}, { weapon: "pretzel" })
    play(run, { attack: true }, 1)
    playUntil(run, ({ hero }) => hero.move === "free")
    play(run, { up: true }, 1)
    expect(run.weapon).toBe("pretzel")
    playUntil(run, ({ hero }) => hero.thrown === null)
    play(run, {}, 1)
    play(run, { up: true }, 1)
    expect(run.weapon).toBe("weathercock")
  })

  it("isn't taken from afar, nor in the middle of a blow", () => {
    const run = beside()
    play(run, { attack: true }, 1)
    play(run, { up: true }, 1)
    expect(run.weapon).toBe(null)
    playUntil(run, ({ hero }) => hero.move === "free")
    run.hero.x += 3 * CELL
    play(run, { up: true }, 1)
    expect(run.weapon).toBe(null)
  })
})

describe("the weapons in a castle", () => {
  it("has one in a treasure room, and one in the room before the boss", () => {
    for (const seed of SEEDS) {
      const run = newRun({ seed })
      const { castle } = run
      const has = (room: number) => run.rooms[room].stands.length > 0
      const all = castle.rooms.map((_, room) => room)
      const treasures = all.filter((room) => kindOf(run, room) === "treasure")
      expect(treasures.some(has)).toBe(true)
      const [before] = castle.rooms[castle.boss].exits
      expect(has(before.to)).toBe(true)
      expect(has(castle.boss)).toBe(false)
    }
  })

  it("never has the same one twice", () => {
    for (const seed of SEEDS) {
      const run = newRun({ seed })
      const found = standsOf(run).map(({ weapon }) => weapon)
      expect(new Set(found).size).toBe(found.length)
    }
  })

  it("puts them on firm ground, with room for a hero", () => {
    for (const seed of SEEDS) {
      const run = newRun({ seed })
      for (const { grid, stands, props } of run.rooms) {
        for (const { x, y } of stands) {
          const [column, row] = [Math.floor(x / CELL), y / CELL]
          expect(["solid", "platform"]).toContain(cellAt(grid, column, row))
          for (const up of [1, 2, 3]) {
            expect(cellAt(grid, column, row - up)).toBe("empty")
          }
          const inTheWay = props.filter(
            (prop) => prop.y === y && Math.abs(prop.x - x) < CELL,
          )
          expect(inTheWay).toEqual([])
        }
      }
    }
  })

  it("now and then has one after a room is won, but never where it isn't", () => {
    let found = 0
    for (const seed of SEEDS) {
      const run = wield("weathercock", HALL)
      run.random = seed
      play(run, {}, 5)
      expect(standsOf(run).filter((one) => one.x === run.hero.x)).toEqual([])
      const room = run.rooms[run.at]
      room.foes[0].health = 1
      room.foes[0].x = run.hero.x + run.stats.reach
      const events = play(run, { attack: true }, 40)
      expect(room.foes).toEqual([])
      found += room.stands.length
      expect(events.filter(({ type }) => type === "found")).toHaveLength(
        room.stands.length,
      )
    }
    expect(found).toBeGreaterThan(0)
    expect(found).toBeLessThan(SEEDS.length / 2)
  })

  it("has no more to offer once all have been found", () => {
    const run = newRun()
    const { x, y } = run.hero
    run.unfound = []
    const before = standsOf(run).length
    offerWeapon(run, run.at, { x, y })
    expect(standsOf(run)).toHaveLength(before)
  })

  it("still has what was left in a room when the hero comes back", () => {
    const run = beside()
    play(run, { up: true }, 1)
    const { at } = run
    const [{ to, by }] = run.castle.rooms[at].exits
    const stands = [...run.rooms[at].stands]
    enterRoom(run, to, by)
    expect(run.rooms[at].stands).toEqual(stands)
    expect(run.weapon).toBe("weathercock")
  })
})
