import { describe, expect, it } from "vitest"
import { freshSpell } from "@/src/sim/conjure"
import { boxOf } from "@/src/sim/body"
import { createPiece } from "@/src/sim/furniture/piece"
import { CELL, cellAt } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import type { Siege } from "@/src/sim/siege"
import type { Run } from "@/src/sim/state"
import { createTraps } from "@/src/sim/stepTraps"
import type { TrapPlan } from "@/src/sim/traps/trap"
import { newRun, play, playUntil, runIn } from "@/test/sim/play"
import { deedsOf, EMPTY, HALL } from "./spells/cast"

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)
const castles = SEEDS.map((seed) => newRun({ seed }))
const lecternsIn = (run: Run) => run.rooms.flatMap(({ lecterns }) => lecterns)
const namesIn = (run: Run) => lecternsIn(run).map(({ held }) => held?.name)

describe("in a castle", () => {
  it("there is one in each treasure room, if there are any, and nowhere else", () => {
    const treasures = castles.flatMap(({ rooms: all, castle }) =>
      all.filter((room, i) => {
        const isTreasure = rooms[castle.rooms[i].template].kind === "treasure"
        if (!isTreasure) expect(room.lecterns).toEqual([])
        return isTreasure
      }),
    )
    const has = treasures.filter(({ lecterns }) => lecterns.length > 0)
    expect(has.length).toBeGreaterThan(treasures.length / 2)
    const without = newRun({ holds: ["siege"] })
    expect(lecternsIn(without)).toEqual([])
  })

  it("each has another spell on it, that can be tried at once", () => {
    for (const run of castles) {
      const names = namesIn(run)
      expect(new Set(names).size).toBe(names.length)
      for (const { held } of lecternsIn(run)) {
        expect(held).toEqual(held && freshSpell(held.name))
      }
    }
    expect(new Set(castles.flatMap(namesIn)).size).toBeGreaterThan(4)
  })

  it("they stand on firm ground, free, and beside nothing else", () => {
    for (const { rooms: all } of castles) {
      for (const { grid, lecterns, props } of all) {
        for (const { x, y } of lecterns) {
          const column = Math.floor(x / CELL)
          expect(cellAt(grid, column, y / CELL)).not.toBe("empty")
          expect(cellAt(grid, column, y / CELL - 1)).toBe("empty")
          const beside = props.filter(
            (prop) => prop.y === y && Math.abs(prop.x - x) < CELL,
          )
          expect(beside).toEqual([])
        }
      }
    }
  })
})

describe("beside a weapon", () => {
  it("they stand so far away that nobody reads both at once", () => {
    for (const { rooms: all } of castles) {
      for (const { lecterns, stands } of all) {
        for (const { x, y } of lecterns) {
          for (const stand of stands) {
            const isFar = Math.abs(stand.x - x) >= 9 * CELL
            expect(isFar || Math.abs(stand.y - y) >= 5 * CELL).toBe(true)
          }
        }
      }
    }
  })
})

/** A hero before a lectern. */
const before = (name: "springCabbage" | "downToTheWick" = "springCabbage") => {
  const run = runIn(EMPTY)
  const { x, y } = run.hero
  run.rooms[run.at].lecterns = [{ held: freshSpell(name), x: x + 20, y }]
  return run
}

describe("a hero before one", () => {
  it("takes the spell with Up, and can cast it", () => {
    const run = before()
    const events = play(run, { up: true }, 1)
    expect(deedsOf(events)).toEqual(["taken"])
    expect(run.spell?.name).toBe("springCabbage")
    expect(deedsOf(play(run, { conjure: true }, 1))).toContain("cast")
  })

  it("puts the one that it had into the pocket", () => {
    const run = before()
    run.spell = { name: "paperDart", effort: 3 }
    play(run, { up: true }, 1)
    expect(run.spell?.name).toBe("springCabbage")
    expect(run.pocket).toEqual({ name: "paperDart", effort: 3 })
    expect(run.rooms[run.at].lecterns[0].held).toBeNull()
  })

  it("leaves the one in its hand if it has two, with what it has fought for it", () => {
    const run = before()
    run.spell = { name: "paperDart", effort: 3 }
    run.pocket = { name: "stillLife", effort: 5 }
    play(run, { up: true }, 1)
    const [{ held }] = run.rooms[run.at].lecterns
    expect(held).toEqual({ name: "paperDart", effort: 3 })
    play(run, {}, 1)
    play(run, { up: true }, 1)
    expect(run.spell).toEqual({ name: "paperDart", effort: 3 })
    expect(run.pocket).toEqual({ name: "stillLife", effort: 5 })
  })

  it("leaves it empty, if it had none, and gets nothing from that", () => {
    const run = before()
    play(run, { up: true }, 1)
    play(run, {}, 1)
    expect(play(run, { up: true }, 1)).toEqual([])
    expect(run.spell?.name).toBe("springCabbage")
  })

  it("takes nothing by chance: not from afar, in the air or while it strikes", () => {
    const far = before()
    far.hero.x += 4 * CELL
    play(far, { up: true }, 20)
    expect(far.spell).toBeNull()

    const leaping = before()
    play(leaping, { jump: true }, 3)
    play(leaping, { jump: true, up: true }, 1)
    playUntil(leaping, ({ hero }) => hero.isGrounded, { up: true })
    expect(leaping.spell).toBeNull()

    const busy = before()
    play(busy, { attack: true }, 1)
    play(busy, { up: true }, 1)
    expect(busy.spell).toBeNull()
  })
})

describe("a room that is won", () => {
  const won = (seed: number, change: (run: Run) => void = () => {}) => {
    const run = runIn(HALL, { seed })
    const [foe] = run.rooms[run.at].foes
    change(run)
    Object.assign(foe, { x: run.hero.x + 100, health: 1 })
    const { x } = foe
    play(run, { attack: true }, 60)
    return { foe, x, found: run.rooms[run.at].lecterns }
  }

  it("now and then leaves one, where the last foe fell", () => {
    const all = SEEDS.map((seed) => won(seed))
    const having = all.filter(({ found }) => found.length > 0)
    expect(having.length).toBeGreaterThan(0)
    expect(having.length).toBeLessThan(all.length / 2)
    for (const { foe, x, found } of having) {
      expect(Math.abs(found[0].x - x)).toBeLessThan(3 * CELL)
      expect(found[0].y).toBe(boxOf(foe).bottom)
    }
  })

  it("leaves it clear of the furniture, which may move", () => {
    const all = SEEDS.flatMap((seed) => {
      let clock = 0
      const { found } = won(seed, (run) => {
        clock = run.hero.x + 100
        const piece = createPiece("towerClock", 900, clock, run.hero.y)
        run.rooms[run.at].pieces = [piece]
      })
      return found.map(({ x }) => Math.abs(x - clock))
    })
    expect(all.length).toBeGreaterThan(0)
    for (const away of all) expect(away).toBeGreaterThan(2 * CELL)
  })

  it("leaves it out of the reach of traps, or leaves none", () => {
    const all = SEEDS.flatMap((seed) => {
      const traps: Run["rooms"][number]["traps"] = []
      const { found } = won(seed, (run) => {
        const column = Math.floor(run.hero.x / CELL)
        const row = run.hero.y / CELL - 4
        const plan = { kind: "snapfolio", column, row, columns: 4, rows: 4 }
        traps.push(...createTraps([plan as TrapPlan], []))
        run.rooms[run.at].traps = traps
      })
      return found.map((place) => ({ place, box: traps[0].box }))
    })
    expect(all.length).toBeGreaterThan(0)
    for (const { place, box } of all) {
      expect(place.x > box.left && place.x < box.right).toBe(false)
    }
  })

  /** Gates that are shut, with nobody left to come. */
  const siegeIn = (run: Run, more: Partial<Siege> = {}): Siege => ({
    state: "shut",
    gates: [],
    doors: [],
    count: 2,
    waves: [],
    hasLord: false,
    homes: run.rooms[run.at].foes.map((foe) => ({ ...foe })),
    coming: [],
    steps: 0,
    bars: [],
    ...more,
  })

  it("leaves none as long as more foes are to come", () => {
    for (const seed of SEEDS) {
      const { found } = won(seed, (run) => {
        const waves: Siege["waves"] = [["candleback"]]
        run.rooms[run.at].siege = siegeIn(run, { waves })
      })
      expect(found).toEqual([])
    }
  })

  it("leaves none on a gate in the floor, which opens again", () => {
    const all = SEEDS.flatMap((seed) => {
      let from = 0
      const { found } = won(seed, (run) => {
        from = Math.floor((run.hero.x + 100) / CELL) - 1
        const row = run.hero.y / CELL
        const bars = [0, 1, 2, 3].map(
          (i) => ({ column: from + i, row, was: "empty" }) as const,
        )
        run.rooms[run.at].siege = siegeIn(run, { bars })
      })
      return found.map(({ x }) => Math.floor(x / CELL) - from)
    })
    expect(all.length).toBeGreaterThan(0)
    for (const column of all) expect(column < 0 || column > 3).toBe(true)
  })

  it("keeps the hoard clear of it", () => {
    const run = runIn(EMPTY)
    const { x, y } = run.hero
    const room = run.rooms[run.at]
    // Right where the hoard would be otherwise.
    const lecterns = [-3, 3].map((cells) => ({
      held: freshSpell("springCabbage"),
      x: x + cells * CELL,
      y,
    }))
    room.lecterns = lecterns
    const [home] = runIn(HALL).rooms[run.at].foes
    // Only a room with a gate has a hoard. This one is out of the way.
    const gates = [{ left: 0, right: CELL, top: 0, bottom: CELL }]
    room.siege = siegeIn(run, { homes: [home], gates })
    playUntil(run, () => room.siege?.state === "won")
    const hoard = room.props.find(({ kind }) => kind === "hoard")
    expect(hoard).toBeDefined()
    for (const lectern of lecterns) {
      expect(Math.abs((hoard?.x ?? 0) - lectern.x)).toBeGreaterThan(2 * CELL)
    }
  })

  it("leaves none when all spells have been found", () => {
    for (const seed of SEEDS) {
      const { found } = won(seed, (run) => {
        run.unread = []
      })
      expect(found).toEqual([])
    }
  })
})
