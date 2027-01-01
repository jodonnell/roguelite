import { isOfWeapon } from "@/src/sim/gear/arms"
import { describe, expect, it } from "vitest"
import { crown } from "@/src/sim/champions/crown"
import { goDeeper } from "@/src/sim/descent"
import { type PieceName, pieceNames, setNames, setOf } from "@/src/sim/gear"
import { createGear, type GearOptions } from "@/src/sim/gear/bag"
import { drawItem } from "@/src/sim/gear/draws"
import { PIECE_FALLS, placePieces } from "@/src/sim/gear/ground"
import { TIERS } from "@/src/sim/gear/tiers"
import { CELL, cellAt } from "@/src/sim/grid"
import { parts } from "@/src/sim/parts"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { putFoe } from "@/test/sim/finds/field"
import { newRun, play, playUntil } from "@/test/sim/play"
import { inField, lie } from "./dress"

const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1)
const isFree = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0
const partNumbers = parts.map((_, part) => part)

/** A hero in a wide, empty room, in which nothing is due. */
const field = () => {
  const run = inField("latePost", 0)
  run.gear.due = null
  return run
}
/** Fells the one foe before the hero, and waits for what falls. */
const fell = (run: Run) => {
  playUntil(run, isFree)
  play(run, { attack: true }, 1)
  return playUntil(run, isFree)
}

describe("a blueprint in the castle", () => {
  it("is always of the tier of its part", () => {
    expect(parts).toHaveLength(TIERS.length)
    for (const part of partNumbers) {
      for (const seed of SEEDS) {
        const gear = createGear(seed)
        expect(drawItem(gear, part)?.tier).toBe(part)
      }
    }
  })

  /** The castle of a family that has brought home one of this tier. */
  const castleOf = (seed: number, part: number, tier: number) => {
    const run = newRun({ seed, part })
    run.gear = createGear(seed, { known: { [pieceNames[0]]: tier } })
    placePieces(run)
    return run
  }
  const hasOne = ({ gear: { lying, due } }: Run) =>
    lying.length > 0 || due !== null

  it("is there in only some castles, once one as fine has come home", () => {
    for (const part of partNumbers) {
      const all = SEEDS.map((seed) => hasOne(castleOf(seed, part, part)))
      expect(new Set(all)).toEqual(new Set([true, false]))
    }
  })

  it("is there for sure where a finer one is than the family knows", () => {
    for (const part of partNumbers.slice(1)) {
      for (const seed of SEEDS) {
        expect(hasOne(castleOf(seed, part, part - 1))).toBe(true)
      }
    }
  })

  it("is there once in each part until then, mostly in the nearest treasure room", () => {
    for (const part of partNumbers) {
      const isNearest = SEEDS.flatMap((seed) => {
        const run = newRun({ seed, part })
        const { lying, due } = run.gear
        expect(lying.length + (due === null ? 0 : 1)).toBe(1)
        if (due !== null) return []
        const treasures = run.castle.rooms.filter(
          ({ template }) => rooms[template].kind === "treasure",
        )
        const at = run.castle.rooms[lying[0].room]
        expect(treasures).toContain(at)
        return [at.away === Math.min(...treasures.map(({ away }) => away))]
      })
      // Now and then that one has no place for it.
      const nearest = isNearest.filter(Boolean)
      expect(nearest.length).toBeGreaterThan(isNearest.length / 2)
    }
  })

  it("is where one has to dare for it", () => {
    const places = new Set<string>()
    for (const seed of SEEDS) {
      const run = castleOf(seed, 0, 0)
      const { lying, due } = run.gear
      if (!hasOne(run)) continue
      const { siege, foes } = run.rooms[due ?? lying[0].room]
      if (due !== null)
        expect(siege !== null || foes.some(({ reign }) => reign)).toBe(true)
      places.add(due === null ? "treasure" : siege ? "siege" : "champion")
    }
    expect(places).toEqual(new Set(["treasure", "siege", "champion"]))
  })

  it("lies on firm ground in a treasure room", () => {
    for (const seed of SEEDS) {
      const run = newRun({ seed })
      for (const { room, x, y } of run.gear.lying) {
        const { grid } = run.rooms[room]
        expect(cellAt(grid, Math.floor(x / CELL), y / CELL)).not.toBe("empty")
      }
    }
  })

  it("changes nothing else about a run", () => {
    const one = newRun({ seed: 4 })
    const run = newRun({ seed: 4 })
    placePieces(run)
    expect(run.random).toBe(one.random)
  })

  it("is never just what the last foe of a room leaves", () => {
    for (const seed of SEEDS) {
      const run = field()
      run.gear.random = seed
      putFoe(run, 90, { health: 1 })
      fell(run)
      expect(run.gear.lying).toEqual([])
    }
  })

  it("comes from the champion that has it, once nobody is left to fight", () => {
    const run = field()
    run.gear.due = run.at
    const other = putFoe(run, 700)
    crown(putFoe(run, 90)).health = 1
    fell(run)
    expect(run.gear.lying).toEqual([])
    other.health = 0
    run.rooms[run.at].foes = []
    putFoe(run, 90, { health: 1 })
    const events = fell(run)
    expect(events.some(({ type }) => type === "printLeft")).toBe(true)
    expect(run.gear.lying).toHaveLength(1)
    expect(run.gear.due).toBeNull()
  })

  it("comes from the last lord of all for sure", () => {
    for (const seed of SEEDS.slice(0, 8)) {
      const run = field()
      run.gear.random = seed
      putFoe(run, 120, { kind: "eiderdowager", health: 1 })
      play(run, { attack: true }, 1)
      playUntil(run, ({ ending }) => ending === "won")
      // Nobody has to go and get it then.
      playUntil(run, ({ gear }) => gear.prints.length === 1)
    }
  })

  it("isn't there for who isn't ready for it", () => {
    const run = newRun({ gone: 0 })
    expect(run.gear).toMatchObject({ lying: [], due: null })
  })
})

describe("finding one", () => {
  it("takes no more than to walk there", () => {
    const run = field()
    lie(run, "knockerCap", 0, 3 * CELL)
    const events = playUntil(run, ({ gear }) => gear.prints.length > 0, {
      right: true,
    })
    expect(run.gear.prints).toEqual([{ piece: "knockerCap", tier: 0 }])
    // One of a weapon may have come loose from behind it.
    expect(run.gear.lying.filter(({ item }) => !isOfWeapon(item))).toEqual([])
    expect(events.filter(({ type }) => type === "printTaken")).toHaveLength(1)
  })

  it("changes nothing of who finds it", () => {
    const run = field()
    lie(run, "knockerCap")
    const { stats, hero } = run
    const { health } = hero
    play(run, {}, 2)
    expect(run.gear.prints).toHaveLength(1)
    expect(run.gear.worn).toEqual({})
    expect(run.stats).toBe(stats)
    expect(hero.health).toBe(health)
  })

  it("waits until it has come down", () => {
    const run = field()
    lie(run, "knockerCap")
    run.gear.lying[0].age = 0
    play(run, {}, PIECE_FALLS - 2)
    expect(run.gear.prints).toEqual([])
    play(run, {}, 4)
    expect(run.gear.prints).toHaveLength(1)
  })

  it("has the hero carry it into the next part", () => {
    const run = newRun({ seed: 2, last: 1 })
    run.gear.prints = [{ piece: "knockerCap", tier: 0 }]
    const next = goDeeper(run)
    expect(next.gear.prints).toEqual(run.gear.prints)
    expect(next.gear.lying.length + (next.gear.due === null ? 0 : 1)).toBe(1)
  })
})

describe("which one it is", () => {
  const drawn = (part: number, options: GearOptions) =>
    SEEDS.map((seed) => drawItem(createGear(seed, options), part)?.piece)

  it("is one that the family lacks, as long as there is one", () => {
    const [lacks, ...others] = pieceNames
    const known = Object.fromEntries(others.map((name) => [name, 1]))
    expect(new Set(drawn(1, { known }))).toEqual(new Set([lacks]))
    // A finer one of what it has is news as well.
    expect(new Set(drawn(2, { known })).size).toBeGreaterThan(5)
  })

  it("goes with what the family has more often than not", () => {
    for (const set of setNames) {
      const name = pieceNames.find((one) => setOf(one) === set) as PieceName
      const goes = drawn(0, { known: { [name]: 0 } }).filter(
        (piece) => piece && setOf(piece) === set,
      )
      expect(goes.length / SEEDS.length).toBeGreaterThan(1 / setNames.length)
    }
  })

  it("is never the same twice in one run", () => {
    const gear = createGear(1)
    const all = pieceNames.map(() => drawItem(gear, 0)?.piece)
    expect(new Set(all).size).toBe(pieceNames.length)
    expect(drawItem(gear, 0)).toBeNull()
  })
})
