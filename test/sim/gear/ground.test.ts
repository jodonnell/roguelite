import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { pieceNames, setNames, setOf, SOME, WHOLE } from "@/src/sim/gear"
import { freshSpell } from "@/src/sim/conjure"
import { createGear } from "@/src/sim/gear/bag"
import { drawItem } from "@/src/sim/gear/draws"
import { atHand } from "@/src/sim/atHand"
import { PIECE_FALLS } from "@/src/sim/gear/ground"
import { TIERS } from "@/src/sim/gear/tiers"
import { CELL, cellAt } from "@/src/sim/grid"
import { statsOf } from "@/src/sim/heirs"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { crown } from "@/src/sim/champions/crown"
import { putFoe } from "@/test/sim/finds/field"
import { newRun, play, playUntil } from "@/test/sim/play"
import { inField, lie, putOn, someOf } from "./dress"

const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1)
const mean = (numbers: readonly number[]) =>
  numbers.reduce((sum, one) => sum + one, 0) / numbers.length
const isFree = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0

/** A hero with nothing on in a wide, empty room. */
const bare = () => {
  const run = inField("latePost", 0)
  run.stats = statsOf(run.heir, {})
  // No weapon comes out where a piece could.
  run.unfound = []
  return run
}
const pressUp = (run: Run) => {
  play(run, {}, 1)
  return play(run, { up: true }, 2)
}
/** Wins the room that the hero is in by a blow, and waits for what falls. */
const win = (run: Run, foe: Partial<Foe> = {}) => {
  playUntil(run, isFree)
  Object.assign(putFoe(run, 90, { health: 1 }), foe)
  play(run, { attack: true }, 1)
  const events = playUntil(run, isFree)
  return [...events, ...play(run, {}, PIECE_FALLS + 5)]
}

describe("a piece that lies in a room", () => {
  it("is put on with up, and changes the hero at once", () => {
    const run = bare()
    lie(run, "knockerCap")
    const { health } = run.stats
    const events = pressUp(run)
    expect(run.gear.worn.head?.piece).toBe("knockerCap")
    expect(run.gear.lying).toHaveLength(0)
    expect(run.stats.health).toBeGreaterThan(health)
    expect(run.hero.health).toBe(run.stats.health)
    expect(events.map(({ type }) => type)).toContain("pieceWorn")
  })

  it("takes the place of the old one, which is left there", () => {
    const run = bare()
    lie(run, "knockerCap", 2)
    pressUp(run)
    lie(run, "bellBonnet", 1)
    pressUp(run)
    expect(run.gear.worn.head?.piece).toBe("bellBonnet")
    expect(run.gear.lying.map(({ item }) => item.piece)).toEqual(["knockerCap"])
    pressUp(run)
    expect(run.gear.worn.head).toMatchObject({ piece: "knockerCap", tier: 2 })
  })

  it("leaves up to a lectern that is nearer", () => {
    const run = bare()
    lie(run, "knockerCap")
    const { x, y } = run.hero
    const held = freshSpell("paperDart")
    run.rooms[run.at].lecterns.push({ held, x: x + 50, y })
    run.hero.x += 40
    pressUp(run)
    expect(run.spell?.name).toBe("paperDart")
    expect(run.gear.worn).toEqual({})
    run.hero.x = x
    pressUp(run)
    expect(run.gear.worn.head?.piece).toBe("knockerCap")
  })

  it("doesn't heal who puts it on and off", () => {
    const run = bare()
    run.hero.health = 40
    lie(run, "knockerCap")
    pressUp(run)
    lie(run, "bellBonnet")
    for (let i = 0; i < 6; i += 1) pressUp(run)
    expect(run.gear.worn.head?.piece).toBe("knockerCap")
    putOn(run, {})
    expect(run.hero.health).toBe(40)
  })

  it("stays there while somebody is left to fight, and from afar", () => {
    const run = bare()
    lie(run, "knockerCap")
    const foe = putFoe(run, 600)
    pressUp(run)
    expect(run.gear.worn.head).toBeUndefined()
    run.rooms[run.at].foes = run.rooms[run.at].foes.filter((x) => x !== foe)
    run.hero.x += 4 * CELL
    pressUp(run)
    expect(run.gear.worn.head).toBeUndefined()
  })

  it("leaves a weapon alone that is nearer", () => {
    const run = bare()
    lie(run, "knockerCap", 0, 50)
    const { x, y } = run.hero
    run.rooms[run.at].stands = [{ weapon: "weathercock", x, y }]
    expect(atHand(run).piece).toBeUndefined()
    pressUp(run)
    expect(run.weapon).toBe("weathercock")
    expect(run.gear.worn.head).toBeUndefined()
    run.hero.x += 45
    pressUp(run)
    expect(run.gear.worn.head?.piece).toBe("knockerCap")
    expect(run.stats).toEqual(
      statsOf(run.heir, {}, { weapon: "weathercock", worn: run.gear.worn }),
    )
  })

  it("wakes a set with the second and the fourth of it", () => {
    const run = bare()
    const counts = Object.values(someOf("sundayBell", WHOLE)).map(
      ({ piece }) => {
        lie(run, piece)
        const woken = pressUp(run).find(({ type }) => type === "setWoke")
        return woken?.type === "setWoke" ? woken.count : 0
      },
    )
    expect(counts).toEqual([0, SOME, 0, WHOLE])
  })
})

describe("the pieces of a castle", () => {
  it("wait in the treasure rooms, each on firm ground", () => {
    for (const seed of SEEDS) {
      const run = newRun({ seed })
      const { lying } = run.gear
      expect(lying.length).toBeGreaterThan(0)
      for (const { room, x, y } of lying) {
        expect(rooms[run.castle.rooms[room].template].kind).toBe("treasure")
        const { grid } = run.rooms[room]
        expect(cellAt(grid, Math.floor(x / CELL), y / CELL)).not.toBe("empty")
      }
      const names = lying.map(({ item }) => item.piece)
      expect(new Set(names).size).toBe(names.length)
    }
  })

  it("change nothing else about a run", () => {
    const { random, rooms: built } = newRun({ seed: 4 })
    const { gear, ...other } = newRun({ seed: 4 })
    expect(gear.lying.length).toBeGreaterThan(0)
    expect({ random, built }).toEqual({ random: other.random, built })
  })

  it("come from the last foe of a room, and never from any before it", () => {
    let had = 0
    for (const seed of SEEDS) {
      const run = bare()
      run.gear.random = seed
      const last = putFoe(run, 700, { health: 1 })
      win(run)
      expect(run.gear.lying).toHaveLength(0)
      run.rooms[run.at].foes = run.rooms[run.at].foes.filter((x) => x !== last)
      win(run)
      had += run.gear.lying.length
    }
    expect(had).toBeGreaterThan(0)
  })

  it("never stay away for many rooms in a row", () => {
    for (const seed of SEEDS) {
      const run = bare()
      run.gear.random = seed
      for (let i = 0; i < 3; i += 1) win(run)
      expect(run.gear.lying.length).toBeGreaterThan(0)
      const places = run.gear.lying.map(({ x }) => x)
      expect(new Set(places).size).toBe(places.length)
    }
  })

  it("surely come from a room with a champion in it", () => {
    for (const seed of SEEDS) {
      const run = bare()
      run.gear.random = seed
      run.gear.dry = 0
      const foe = crown(putFoe(run, 90))
      foe.health = 1
      play(run, { attack: true }, 1)
      playUntil(run, ({ gear }) => gear.lying.length > 0)
    }
  })

  it("are better further in, and for a family that has come far", () => {
    const tiers = (away: number, renown: number) =>
      mean(
        SEEDS.map((seed) => {
          const gear = createGear(seed, { renown })
          return drawItem(gear, { away })?.tier ?? 0
        }),
      )
    expect(tiers(9, 0)).toBeGreaterThan(tiers(1, 0))
    expect(tiers(1, 2)).toBeGreaterThan(tiers(1, 0))
    expect(tiers(1, 0)).toBeLessThan(1)
    expect(tiers(90, 9)).toBe(TIERS.length - 1)
  })

  it("go with what is worn more often than not", () => {
    for (const set of setNames) {
      const goes = SEEDS.filter((seed) => {
        const gear = createGear(seed, { worn: someOf(set, 1) })
        const item = drawItem(gear, { away: 1 })
        return item && setOf(item.piece) === set
      })
      expect(goes.length / SEEDS.length).toBeGreaterThan(1 / setNames.length)
    }
  })

  it("come to an end when there are no more", () => {
    const gear = createGear(1)
    let count = 0
    while (drawItem(gear, { away: 1 })) count += 1
    expect(count).toBe(pieceNames.length)
  })
})

describe("what foes are made of", () => {
  const scrapsOf = ({ gear }: Run) => gear.scraps

  it("is gathered as they fall", () => {
    const run = bare()
    for (let i = 0; i < 12; i += 1) win(run)
    expect(scrapsOf(run)).toBeGreaterThan(0)
  })

  it("is nothing if they were only called, however often", () => {
    const run = bare()
    for (let i = 0; i < 12; i += 1) win(run, { isCopy: true })
    expect(scrapsOf(run)).toBe(0)
    expect(run.gear.lying).toEqual([])
  })

  it("is more for a lord, who has a piece for the family as well", () => {
    const run = bare()
    putFoe(run, 120, { kind: "eiderdowager", health: 1 })
    play(run, { attack: true }, 1)
    playUntil(run, ({ ending }) => ending === "won")
    play(run, {}, 30)
    expect(scrapsOf(run)).toBeGreaterThan(1)
    expect(run.gear.spoils).toHaveLength(1)
  })
})
