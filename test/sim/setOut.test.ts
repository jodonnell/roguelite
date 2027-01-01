import { describe, expect, it } from "vitest"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { readPicture, screenAt } from "@/src/sim/rooms/template"
import { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { bellguard } from "@/src/sim/heroes/bellguard"
import type { Left } from "@/src/sim/leftBehind"

const setOut = (seed: number, gone: number, left?: Left, part = 0): Run =>
  startRun({
    random: seedRandom(seed),
    ringer: { name: "Wren", hero: "bellguard", quirk: "storyteller" },
    stats: bellguard.stats,
    color: 0,
    gone,
    left,
    part,
  })
const seeds = Array.from({ length: 60 }, (_, seed) => seed)
const wayOut = ({ castle }: Run) => {
  const { template, exits } = castle.rooms[castle.start]
  const door = readPicture(rooms[template]).doors[exits[0].door]
  return { door, to: exits[0].to }
}

describe("where a ringer sets out", () => {
  it("is on firm ground, on the screen of the way on and across from it", () => {
    for (const part of parts.keys()) {
      for (const seed of seeds.slice(0, 20)) {
        const run = setOut(seed, 3, undefined, part)
        const { hero, rooms: all, at } = run
        const { box, screen } = wayOut(run).door
        const hint = `part ${part}, seed ${seed}`
        expect(screenAt(hero.x, hero.y - 1), hint).toEqual(screen)
        const away = Math.abs(hero.x - (box.left + box.right) / 2)
        expect(away, hint).toBeGreaterThan(SCREEN_WIDTH / 2)
        const { grid } = all[at]
        const under = grid[hero.y / CELL][Math.floor(hero.x / CELL)]
        expect(["solid", "platform"], hint).toContain(under)
      }
    }
  })

  it("has a fight no further than one room on", () => {
    for (const seed of seeds) {
      const run = setOut(seed, 3)
      const { foes, siege } = run.rooms[wayOut(run).to]
      expect(foes.length > 0 || siege, `seed ${seed}`).toBeTruthy()
    }
  })
})

describe("what the last ringer left there", () => {
  const startOf = (run: Run) => run.rooms[run.castle.start]

  it("is a chest, if it had beaten the boss", () => {
    const { props } = startOf(setOut(1, 4, { hasWon: true }))
    expect(props.some(({ kind }) => kind === "chest")).toBe(true)
  })

  it("is a few jars otherwise, not in the same number each time", () => {
    const counts = seeds.map((seed) => {
      const left = { hasWon: false }
      const more = startOf(setOut(seed, 4, left)).props.length
      return more - startOf(setOut(seed, 4)).props.length
    })
    expect(Math.min(...counts)).toBeGreaterThan(0)
    expect(new Set(counts).size).toBeGreaterThan(1)
  })

  it("lies on the way on, where one comes past it", () => {
    for (const part of parts.keys()) {
      for (const hasWon of [true, false]) {
        const run = setOut(7, 12, { hasWon }, part)
        const before = setOut(7, 12, undefined, part).rooms[run.at].props.length
        const left = startOf(run).props.slice(before)
        const { box } = wayOut(run).door
        expect(left.length, `part ${part}`).toBeGreaterThan(0)
        for (const { x, y } of left) {
          expect((x - run.hero.x) * (box.left - x)).toBeGreaterThan(0)
          expect(Math.abs(y - run.hero.y)).toBeLessThan(4 * CELL)
        }
      }
    }
  })
})
