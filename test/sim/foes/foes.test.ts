import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { heroes } from "@/src/sim/heroes"
import { PROPS } from "@/src/sim/props"
import { rooms } from "@/src/sim/rooms"
import {
  GUEST_MARK,
  readPicture,
  type RoomTemplate,
} from "@/src/sim/rooms/template"
import { createFoe, stepFoes } from "@/src/sim/stepFoes"
import { play, runIn } from "../play"
import { awayFor, provoke } from "./provoked"

const names = Object.keys(foes) as FoeName[]
const frailest = Math.min(
  ...Object.values(heroes).map(({ stats }) => stats.health),
)

const ROOM = `
####################
#..................#
#..................#
#..................#
#..................#
#..@...............#
####################
`

describe.each(names)("the foe %s", (name) => {
  it("gives warning before every strike", () => {
    const run = runIn(ROOM)
    const foe = createFoe(name, 0, run.hero.x + awayFor(name), run.hero.y)
    run.rooms[run.at].foes = [foe]
    let warned = 0
    let strikes = 0
    for (let i = 0; i < 2000; i += 1) {
      run.hero.safeSteps = 100
      // The frailest would fall to the blows that wake them.
      foe.health = 10 * foes[name].health
      const before = foe.mood
      play(run, provoke(foe, i), 1)
      if (foe.mood === "windup") warned += 1
      if (foe.mood === "strike" && before !== "strike") {
        expect(warned).toBeGreaterThan(STEPS_PER_SECOND / 3)
        strikes += 1
      }
      if (foe.mood === "rest") warned = 0
    }
    expect(strikes).toBeGreaterThan(1)
  })

  it("leaves even the frailest hero time for two mistakes", () => {
    const { touch, isBoss }: FoeKind = foes[name]
    // The hunter is to be deadlier than a lord. Its own test tells how many hits it takes.
    if (isBoss || name === "vespergilt") return
    const run = runIn(ROOM, { stats: { health: frailest } })
    const foe = createFoe(name, 0, run.hero.x + 400, run.hero.y)
    run.rooms[run.at].foes = [foe]
    const harms = [touch]
    for (let i = 0; i < 2000; i += 1) {
      Object.assign(run.hero, { safeSteps: 100, health: frailest })
      play(run, {}, 1)
      harms.push(...run.shots.map(({ damage }) => damage))
    }
    expect(Math.max(...harms) / frailest).toBeLessThan(0.5)
  })
})

describe("a room with open doors", () => {
  const OPEN = `
##TTTT##############
#..................#
#..................#
#..................#
#..................#
#..................#
L..................#
L..................#
L..@...............#
####################
`
  it.each(names)("isn't left by a %s", (name) => {
    const run = runIn(OPEN)
    const { hero } = run
    const width = 20 * CELL
    for (const [x, y] of [
      [-3 * CELL, 9 * CELL],
      [4 * CELL, -2 * CELL],
    ]) {
      const foe = createFoe(name, 0, 5 * CELL, 5 * CELL)
      run.rooms[run.at].foes = [foe]
      for (let i = 0; i < 1500; i += 1) {
        // It is drawn to a hero that stands beyond the door.
        Object.assign(hero, { x, y, vx: 0, vy: 0, safeSteps: 100 })
        stepFoes(run)
        const { left, right, top } = boxOf(foe)
        expect(left).toBeGreaterThanOrEqual(CELL)
        expect(right).toBeLessThanOrEqual(width - CELL)
        expect(top).toBeGreaterThanOrEqual(CELL)
      }
    }
  })
})

describe("the marks in the rooms", () => {
  const known = [
    "@",
    GUEST_MARK,
    ...names.map((name) => foes[name].mark),
    ...Object.values(PROPS).map(({ mark }) => mark),
  ]

  it("each stand for one thing", () => {
    expect(new Set(known).size).toBe(known.length)
  })

  it.each(Object.entries(rooms))("are all known in %s", (_, room) => {
    const { furniture = {} }: RoomTemplate = room
    for (const { mark } of readPicture(room).marks) {
      expect([...known, ...Object.keys(furniture)]).toContain(mark)
    }
  })
})
