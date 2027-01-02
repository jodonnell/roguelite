import type { LastCastle } from "@/src/sim/attractions"
import { describe, expect, it } from "vitest"
import { almanacFor } from "@/src/sim/almanac"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import { atHand } from "@/src/sim/atHand"
import { CELL, cellAt, isStoneAt } from "@/src/sim/grid"
import { bellguard } from "@/src/sim/heroes/bellguard"
import {
  RIDE_STEPS,
  RINGS,
  ringsOf,
  wayHomeIn,
  waysHomeOf,
} from "@/src/sim/homeward"
import { hurtHero } from "@/src/sim/hurt"
import type { Input } from "@/src/sim/input"
import { parts } from "@/src/sim/parts"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { comeInto, newRun, play, pressUp } from "./play"

const SEEDS = Array.from({ length: 12 }, (_, seed) => seed + 1)
const everywhere = parts.flatMap((_, part) =>
  SEEDS.map((seed) => ({ part, seed })),
)

/** All rooms that somebody comes through who goes straight to the lord. */
const straightWay = ({ castle }: Run) => {
  const before = new Map([[castle.start, castle.start]])
  for (const [room] of before) {
    for (const { to } of castle.rooms[room].exits) {
      if (!before.has(to)) before.set(to, room)
    }
  }
  const way = [castle.boss]
  while (way[0] !== castle.start) way.unshift(before.get(way[0]) ?? 0)
  return way
}

describe("the ways home of a castle", () => {
  it("are in halls away from the straight way", () => {
    for (const { part, seed } of everywhere) {
      const run = newRun({ part, seed })
      const { castle } = run
      const ways = waysHomeOf(run)
      const straight = straightWay(run)
      const before = castle.rooms[castle.boss].exits.map(({ to }) => to)
      for (const { room } of ways) {
        expect(rooms[castle.rooms[room].template].kind).toBe("hall")
        expect(straight).not.toContain(room)
        expect(before).not.toContain(room)
        expect(room).not.toBe(castle.lodger)
        expect(run.rooms[room].threshold).toBeNull()
      }
    }
  })

  it("are one or two in each part, and seldom next to where one sets out", () => {
    const counts = new Set<number>()
    let beside = 0
    for (const { part, seed } of everywhere) {
      const run = newRun({ part, seed })
      const { castle } = run
      const ways = waysHomeOf(run)
      counts.add(ways.length)
      const [{ room }] = ways
      const { exits } = castle.rooms[castle.start]
      if (exits.some(({ to }) => to === room)) beside += 1
    }
    // Few castles have two, so it looks for one until it is found.
    for (let seed = 1; seed <= 100 && !counts.has(2); seed += 1) {
      counts.add(waysHomeOf(newRun({ part: parts.length - 1, seed })).length)
    }
    expect([...counts].sort()).toEqual([1, 2])
    expect(beside).toBeLessThan(everywhere.length / 3)
  })

  it("hang where nobody waits right beside them, on the vane roof too", () => {
    const near: number[] = []
    for (const seed of SEEDS) {
      const run = newRun({ gone: 12, part: 3, seed })
      for (const { room, piece } of waysHomeOf(run)) {
        if (run.castle.rooms[room].template !== "vaneRoof") continue
        const { foes, pieces } = run.rooms[room]
        const basket = pieces.find(({ id }) => id === piece)
        if (!basket) throw new Error("It isn't there")
        const far = foes.map(({ homeX, homeY }) =>
          Math.hypot(homeX - basket.x, homeY - basket.y),
        )
        near.push(Math.min(...far))
      }
    }
    expect(near.length).toBeGreaterThan(0)
    // In a full room there may be no such place.
    const quiet = near.filter((far) => far > 4 * CELL)
    expect(quiet.length).toBeGreaterThan(near.length / 2)
    expect(Math.min(...near)).toBeGreaterThan(CELL)
  })

  it("are there for a young family, too, whose castles have few rooms", () => {
    for (const gone of [1, 2, 3, 5]) {
      for (const seed of SEEDS) {
        expect(waysHomeOf(newRun({ gone, seed }))).not.toEqual([])
      }
    }
    expect(almanacFor(1)).toBeDefined()
  })

  it("are found wherever a young family has been before, with its few halls", () => {
    const castle: LastCastle = {
      halls: ["splitPantry", "toothyPassage", "cellarBend", "wickWalk"],
      attractions: [],
      far: 1,
    }
    for (const isNew of [true, false]) {
      for (const seed of SEEDS.slice(0, 6)) {
        const run = newRun({
          gone: 2,
          seed,
          isNew,
          left: { hasWon: false, castle },
          holds: [],
        })
        const [way] = waysHomeOf(run)
        expect(way).toBeDefined()
        expect(run.rooms[way.room].threshold).toBeNull()
        expect(way.room).not.toBe(run.castle.start)
      }
    }
  })

  it("are where nothing else is that is taken with the same key", () => {
    for (const { part, seed } of everywhere) {
      const run = newRun({ part, seed })
      for (const { room, piece } of waysHomeOf(run)) {
        const { pieces, lecterns } = run.rooms[room]
        const { seller } = run.finds
        const folk = [...run.folk.guests, ...(seller ? [seller] : [])].filter(
          (one) => one.room === room,
        )
        const way = pieces.find(({ id }) => id === piece)
        expect(way?.kind).toBe("washBasket")
        for (const other of [...lecterns, ...folk]) {
          const isThere =
            other.y === way?.y && Math.abs(other.x - (way?.x ?? 0)) < 120
          expect(isThere).toBe(false)
        }
      }
    }
  })

  it("are met by the first heir of all on the only way there is", () => {
    for (const seed of SEEDS) {
      const run = newRun({ gone: 0, heir: FIRST_HEIR, seed })
      const [way] = waysHomeOf(run)
      // It stands on the floor there, and not up on a shelf.
      const { pieces, grid } = run.rooms[way.room]
      const basket = pieces.find(({ id }) => id === way.piece)
      const { x = 0, y = 0 } = basket ?? {}
      expect(cellAt(grid, Math.floor(x / CELL), y / CELL)).toBe("solid")
      expect(straightWay(run)).toContain(way.room)
      const { boss } = run.castle
      expect(run.castle.rooms[boss].exits.map(({ to }) => to)).not.toContain(
        way.room,
      )
    }
  })
})

/** The hero stands before a way home, in a room without foes. */
const beforeOne = (seed = 1): Run => {
  const run = newRun({ seed, stats: { ...bellguard.stats } })
  const [{ room }] = waysHomeOf(run)
  comeInto(run, room)
  Object.assign(run.rooms[room], { foes: [], siege: null, traps: [] })
  const way = wayHomeIn(run)
  if (!way) throw new Error("There is no way home here")
  Object.assign(run.hero, { x: way.x + 30, y: way.y, vx: 0, vy: 0 })
  run.hero.isGrounded = true
  play(run, {}, 3)
  return run
}
const isRiding = ({ homeward }: Run) => homeward.ride !== null
const getIn = (run: Run) => pressUp(run)

describe("the way home", () => {
  it("is taken with the key that takes things up, by whoever stays in it", () => {
    const run = beforeOne()
    run.gold = 77
    expect(atHand(run).basket).toBeDefined()
    getIn(run)
    expect(isRiding(run)).toBe(true)
    const events = play(run, {}, RIDE_STEPS - 5)
    expect(run.ending).toBeNull()
    play(run, {}, 10)
    expect(run.ending).toBe("home")
    expect(run.gold).toBe(77)
    // It is heard how far it is.
    const rings = events.filter(
      (event) => event.type === "furniture" && event.what === "rings",
    )
    expect(rings).toHaveLength(RINGS)
  })

  it("tells how many of its rings were heard", () => {
    const run = beforeOne()
    getIn(run)
    let heard = 0
    for (let step = 0; step < RIDE_STEPS - 2; step += 1) {
      const events = play(run, {}, 1)
      heard += events.filter(
        (event) => event.type === "furniture" && event.what === "rings",
      ).length
      expect(ringsOf(run)).toBe(heard)
    }
    expect(heard).toBe(RINGS)
  })

  it("leaves the key to whatever is nearer, and has it back a step further on", () => {
    const run = beforeOne()
    const { x, y } = run.hero
    const beside = (at: number) => ({ room: run.at, x: at, y, age: 1000 })
    run.finds.bundles = [beside(x)]
    getIn(run)
    expect(isRiding(run)).toBe(false)
    expect(run.finds.offer).not.toBeNull()
    const other = beforeOne()
    const way = wayHomeIn(other)
    other.hero.x = way?.x ?? 0
    other.finds.bundles = [beside(x + 20)]
    expect(atHand(other).bundle).toBeUndefined()
    getIn(other)
    expect(isRiding(other)).toBe(true)
  })

  it("isn't taken from afar, nor in the air, nor without the key", () => {
    const run = beforeOne()
    play(run, {}, 60)
    expect(isRiding(run)).toBe(false)
    run.hero.x += 200
    getIn(run)
    expect(isRiding(run)).toBe(false)
    const other = beforeOne()
    play(other, { jump: true }, 6)
    pressUp(other, { jump: true })
    expect(isRiding(other)).toBe(false)
  })

  it("is broken off by any hit, also by one that a moth takes", () => {
    for (const moths of [0, 1]) {
      const run = beforeOne()
      getIn(run)
      play(run, {}, RIDE_STEPS - 20)
      Object.assign(run.hero, { moths, safeSteps: 0 })
      hurtHero(run, 1, run.hero.x + 50)
      expect(isRiding(run)).toBe(false)
      play(run, {}, RIDE_STEPS)
      expect(run.ending).toBeNull()
    }
  })

  it("lets go of whoever is carried off, instead of pulling it back through walls", () => {
    const run = beforeOne()
    getIn(run)
    play(run, {}, 30)
    const away = run.hero.x + 5 * CELL
    run.hero.x = away
    play(run, {}, 1)
    expect(isRiding(run)).toBe(false)
    expect(run.hero.x).toBe(away)
  })

  it("begins anew after it was broken off", () => {
    const run = beforeOne()
    getIn(run)
    play(run, {}, RIDE_STEPS - 20)
    play(run, { left: true }, 1)
    expect(isRiding(run)).toBe(false)
    play(run, {}, 30)
    getIn(run)
    expect(isRiding(run)).toBe(true)
    play(run, {}, 60)
    expect(run.ending).toBeNull()
  })

  it.each(["left", "right", "jump", "attack", "dash"] as const)(
    "is left again with %s",
    (key: keyof Input) => {
      const run = beforeOne()
      getIn(run)
      play(run, {}, 30)
      play(run, { [key]: true }, 2)
      expect(isRiding(run)).toBe(false)
    },
  )

  it("isn't left by a key that was still held on getting in", () => {
    const run = beforeOne()
    play(run, { right: true }, 1)
    pressUp(run, { right: true })
    expect(isRiding(run)).toBe(true)
    play(run, { right: true }, 20)
    expect(isRiding(run)).toBe(true)
  })

  it("lifts the hero out, and nothing hurts it any more", () => {
    const run = beforeOne()
    getIn(run)
    play(run, {}, RIDE_STEPS + 5)
    expect(run.ending).toBe("home")
    const { y, health } = run.hero
    expect(hurtHero(run, 50, 0)).toBe(false)
    play(run, { left: true, jump: true }, 60)
    expect(run.hero.y).toBeLessThan(y)
    expect(run.hero.health).toBe(health)
    // It comes up to the hole in the roof, and not into the stone.
    play(run, {}, 200)
    const { grid } = run.rooms[run.at]
    const { hero } = run
    expect(isStoneAt(grid, hero.x, hero.y - hero.height)).toBe(false)
  })

  it("is another one in the next room", () => {
    const run = beforeOne()
    const [{ room }] = waysHomeOf(run)
    comeInto(run, run.castle.rooms[room].exits[0].to)
    expect(atHand(run).basket).toBeUndefined()
  })
})
