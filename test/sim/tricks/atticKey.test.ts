import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { statsOf } from "@/src/sim/heirs"
import { rooms } from "@/src/sim/rooms"
import { newRun } from "@/test/sim/play"

const heir = { name: "Wren", hero: "bellguard", quirk: "storyteller" } as const

describe("the attic key", () => {
  const seeds = Array.from({ length: 24 }, (_, i) => i + 1)
  const startWith = (level: number, seed: number) => {
    const levels = { atticKey: level }
    const run = newRun({ seed, heir, stats: statsOf(heir, levels) })
    return run.rooms[run.at]
  }

  it("puts weapons to choose from where the run begins", () => {
    const seen = new Set<string>()
    for (const seed of seeds) {
      expect(startWith(0, seed).stands).toHaveLength(0)
      expect(startWith(1, seed).stands).toHaveLength(1)
      const { stands } = startWith(2, seed)
      expect(stands).toHaveLength(2)
      expect(new Set(stands.map(({ weapon }) => weapon)).size).toBe(2)
      for (const { weapon } of stands) seen.add(`${weapon}`)
    }
    expect(seen.size).toBeGreaterThan(3)
  })

  it("has a spell beside them at the last level, in every first room", () => {
    const starts = Object.entries(rooms).flatMap(([name, { kind }]) =>
      kind === "start" ? [name] : [],
    )
    const met = new Set<string>()
    for (const seed of seeds) {
      const stats = statsOf(heir, { atticKey: 3 })
      // Who takes a shortcut sets out from a first room further in.
      const { rooms, at, castle } = newRun({
        seed,
        heir,
        stats,
        part: seed % 2,
      })
      const { stands, lecterns } = rooms[at]
      expect(stands).toHaveLength(2)
      expect(lecterns).toHaveLength(1)
      met.add(castle.rooms[at].template)
    }
    expect([...met].sort()).toEqual(starts.sort())
    expect(startWith(2, 1).lecterns).toHaveLength(0)
  })

  it("has no wall between the hero and what is on its floor", () => {
    let beside = 0
    for (const seed of seeds) {
      const stats = statsOf(heir, { atticKey: 3 })
      const run = newRun({ seed, heir, stats })
      const { grid, stands, lecterns } = run.rooms[run.at]
      const { x, y } = run.hero
      for (const thing of [...stands, ...lecterns]) {
        if (thing.y !== y) continue
        const [from, to] = [x, thing.x]
          .sort((a, b) => a - b)
          .map((one) => Math.floor(one / CELL))
        const way = grid[y / CELL - 1].slice(from, to + 1)
        expect(way).not.toContain("solid")
        beside += 1
      }
    }
    // That is where it is nearly always.
    expect(beside).toBeGreaterThan(2 * seeds.length)
  })

  it("has room between two weapons for the names over them", () => {
    for (const seed of seeds) {
      const stats = statsOf(heir, { atticKey: 2 })
      const run = newRun({ seed, heir, stats })
      const [one, other] = run.rooms[run.at].stands
      const away = Math.hypot(one.x - other.x, one.y - other.y)
      expect(away).toBeGreaterThan(3 * CELL)
    }
  })

  it("has the spell where nobody has to climb to it, in most castles", () => {
    const isLow = seeds.filter((seed) => {
      const stats = statsOf(heir, { atticKey: 3 })
      const run = newRun({ seed, heir, stats })
      const [{ y }] = run.rooms[run.at].lecterns
      return y === run.hero.y
    })
    expect(isLow.length).toBeGreaterThan(seeds.length / 2)
  })

  it("leaves the castle behind it as it is", () => {
    const [with3, without] = [3, 0].map((level) => {
      const stats = statsOf(heir, { atticKey: level })
      return newRun({ seed: 7, heir, stats })
    })
    expect(with3.castle).toEqual(without.castle)
    expect(with3.rooms.map(({ foes }) => foes)).toEqual(
      without.rooms.map(({ foes }) => foes),
    )
  })
})
