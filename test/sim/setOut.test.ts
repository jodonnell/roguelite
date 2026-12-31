import { describe, expect, it } from "vitest"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import { seedRandom } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { readPicture, screenAt } from "@/src/sim/rooms/template"
import { startRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { bellguard } from "@/src/sim/heroes/bellguard"
import type { Left } from "@/src/sim/leftBehind"

const setOut = (seed: number, gone: number, left?: Left): Run =>
  startRun({
    random: seedRandom(seed),
    heir: { name: "Wren", hero: "bellguard", quirk: "storyteller" },
    stats: bellguard.stats,
    color: 0,
    gone,
    left,
  })
const seeds = Array.from({ length: 60 }, (_, seed) => seed)
const wayOut = ({ castle }: Run) => {
  const { template, exits } = castle.rooms[castle.start]
  const door = readPicture(rooms[template]).doors[exits[0].door]
  return { door, to: exits[0].to }
}

describe("where an heir sets out", () => {
  it("is on firm ground, on the screen of the way out and near to it", () => {
    for (const seed of seeds) {
      const run = setOut(seed, 3)
      const { hero, rooms: all, at } = run
      const { box, screen } = wayOut(run).door
      expect(screenAt(hero.x, hero.y - 1), `seed ${seed}`).toEqual(screen)
      const away = Math.abs(hero.x - (box.left + box.right) / 2)
      expect(away, `seed ${seed}`).toBeLessThan(SCREEN_WIDTH / 2)
      const { grid } = all[at]
      const under = grid[hero.y / 60][Math.floor(hero.x / 60)]
      expect(["solid", "platform"], `seed ${seed}`).toContain(under)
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

describe("what the last heir left there", () => {
  const startOf = (run: Run) => run.rooms[run.castle.start]

  it("is nothing for the first of the family", () => {
    expect(startOf(setOut(1, 0)).stands).toEqual([])
  })

  it("is a chest, if it had beaten the boss", () => {
    const { props } = startOf(setOut(1, 4, { weapon: null, hasWon: true }))
    expect(props.some(({ kind }) => kind === "chest")).toBe(true)
  })

  it("is a few jars otherwise, not in the same number each time", () => {
    const counts = seeds.map((seed) => {
      const left = { weapon: null, hasWon: false }
      const more = startOf(setOut(seed, 4, left)).props.length
      return more - startOf(setOut(seed, 4)).props.length
    })
    expect(Math.min(...counts)).toBeGreaterThan(0)
    expect(new Set(counts).size).toBeGreaterThan(1)
  })

  it("lies near to where one sets out", () => {
    for (const seed of seeds) {
      const run = setOut(seed, 12, { weapon: null, hasWon: true })
      const chests = startOf(run).props.filter(({ kind }) => kind === "chest")
      const aways = chests.map(({ x, y }) =>
        Math.hypot(x - run.hero.x, y - run.hero.y),
      )
      expect(Math.min(...aways), `seed ${seed}`).toBeLessThan(SCREEN_WIDTH / 2)
    }
  })
})

describe("the weapon that the last heir fell with", () => {
  const fallen = (far: number): Left => ({
    name: "Wren Oddbody",
    weapon: "ladle",
    hasWon: false,
    castle: { halls: [], attractions: ["weapons", "siege", "folk"], far },
  })
  const ladlesIn = (run: Run) =>
    run.rooms.flatMap(({ stands }, room) =>
      stands
        .filter(({ weapon }) => weapon === "ladle")
        .map((stand) => ({ stand, room })),
    )
  const runs = (far: number) =>
    seeds
      .map((seed) => setOut(seed, 20, fallen(far)))
      .filter(({ holds }) => holds.includes("weapons"))

  it("is there again in some castles, and isn't found a second time", () => {
    const there = runs(0.5)
    expect(there.length).toBeGreaterThan(seeds.length / 5)
    expect(there.length).toBeLessThan(seeds.length)
    for (const run of there) {
      expect(ladlesIn(run)).toHaveLength(1)
      expect(ladlesIn(run)[0].stand.of).toBe("Wren Oddbody")
      expect(run.unfound).not.toContain("ladle")
    }
  })

  it("is never where one sets out, but in a hall about as far as it got", () => {
    const awayAt = (far: number) => {
      const parts = runs(far).map((run) => {
        const { rooms: all, boss, start } = run.castle
        const [{ room }] = ladlesIn(run)
        expect(room).not.toBe(start)
        expect(rooms[all[room].template].kind).toBe("hall")
        return all[room].away / all[boss].away
      })
      return parts.reduce((sum, part) => sum + part, 0) / parts.length
    }
    expect(awayAt(0.1)).toBeLessThan(awayAt(0.5))
    expect(awayAt(0.5)).toBeLessThan(awayAt(1))
  })
})
