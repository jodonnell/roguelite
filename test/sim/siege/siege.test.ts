import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { OPPOSITE } from "@/src/sim/castle"
import { enterRoom } from "@/src/sim/doors"
import { CELL, cellAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { boxOfProp, PROPS } from "@/src/sim/props"
import { isWon } from "@/src/sim/room"
import { rooms } from "@/src/sim/rooms"
import { SIDES } from "@/src/sim/rooms/template"
import type { Siege } from "@/src/sim/siege"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "../play"

const RUNS = Array.from({ length: 80 }, (_, seed) => newRun({ seed }))
const siegesIn = (run: Run) =>
  run.rooms.flatMap(({ siege }, room) => (siege ? { siege, room } : []))
const HELD = RUNS.flatMap((run, seed) =>
  siegesIn(run).map(({ siege, room }) => ({ run, seed, siege, room })),
)

/** A run whose hero has just come into a room with waves. */
const enter = (of: (typeof HELD)[number]) => {
  const run = newRun({ seed: of.seed })
  const { exits } = run.castle.rooms[of.room]
  const side = SIDES.find((side) => exits[side] !== undefined) ?? "left"
  enterRoom(run, of.room, side)
  const room = run.rooms[run.at]
  const siege = room.siege as Siege
  return { run, room, siege, side }
}
/** Now the hero stands where the first foe on a floor does. */
const goIn = (run: Run) => {
  run.hero.safeSteps = 1e6
  const { siege } = run.rooms[run.at]
  const home = siege?.homes.find(({ isGrounded, vy, kind }) => {
    return !isGrounded && vy === 0 && kind !== "biter" && kind !== "dingle"
  })
  Object.assign(run.hero, { x: home?.x, y: home?.y, vx: 0, vy: 0 })
}
const fellAll = (run: Run) => {
  const events = []
  for (let guard = 0; run.rooms[run.at].foes.length > 0; guard += 1) {
    if (guard > 400) throw new Error("They don't fall")
    for (const foe of run.rooms[run.at].foes) {
      foe.safeSteps = 0
      foe.isWarded = false
      // At rest, nothing guards any of them.
      foe.mood = "rest"
      hurtFoe(run, foe, 1000, foe.facing)
    }
    events.push(...play(run, {}, 1))
  }
  return events
}
const besieged = (of: (typeof HELD)[number]) => {
  const entered = enter(of)
  goIn(entered.run)
  playUntil(entered.run, () => entered.siege.state === "shut")
  return entered
}
const untilNext = (run: Run, siege: Siege) =>
  playUntil(
    run,
    () => run.rooms[run.at].foes.length > 0 || siege.state === "won",
  )
const isOpen = (run: Run) => {
  const { grid, siege } = run.rooms[run.at]
  return siege?.gates.every(
    ({ left, top }) => cellAt(grid, left / CELL, top / CELL) === "empty",
  )
}

describe("rooms with waves", () => {
  it("are in most castles, and never two in one", () => {
    const counts = RUNS.map((run) => siegesIn(run).length)
    expect(Math.max(...counts)).toBe(1)
    const share = HELD.length / RUNS.length
    expect(share).toBeGreaterThan(0.5)
    expect(share).toBeLessThan(0.95)
  })

  it("are halls that aren't next to the start", () => {
    for (const { run, room } of HELD) {
      const { template, away } = run.castle.rooms[room]
      expect(rooms[template].kind).toBe("hall")
      expect(away).toBeGreaterThan(1)
    }
  })

  it("have two or three waves, more of them far away", () => {
    const counts = new Set(HELD.map(({ siege }) => siege.count))
    expect([...counts].sort()).toEqual([2, 3])
    const awayOf = (count: number) =>
      HELD.filter(({ siege }) => siege.count === count).map(
        ({ run, room }) => run.castle.rooms[room].away,
      )
    expect(Math.min(...awayOf(3))).toBeGreaterThan(Math.max(...awayOf(2)))
  })
})

describe("the gates", () => {
  it("wait until the hero is clear of the door", () => {
    const { run, siege } = enter(HELD[0])
    run.hero.safeSteps = 1e6
    play(run, {}, 10)
    expect(siege.state).toBe("open")
    expect(isOpen(run)).toBe(true)
  })

  it("let it go out again before that, and then all is as it was", () => {
    const { run, room, siege, side } = enter(HELD[0])
    const next = run.castle.rooms[run.at].exits[side] ?? 0
    const count = room.foes.length
    enterRoom(run, next, OPPOSITE[side])
    expect(siege.state).toBe("open")
    expect(room.foes).toHaveLength(count)
  })

  it("come down when it goes on into the room, and never on it", () => {
    for (const held of HELD) {
      const { run, siege } = besieged(held)
      expect(isOpen(run)).toBe(false)
      const hero = boxOf(run.hero)
      expect(siege.gates.some((gate) => overlaps(gate, hero))).toBe(false)
    }
  })
})

describe("the waves", () => {
  it("come one after the other, and then the gates open", () => {
    for (const held of HELD) {
      const { run, room, siege } = besieged(held)
      let waves = 1
      while (siege.state === "shut") {
        fellAll(run)
        untilNext(run, siege)
        if (room.foes.length > 0) waves += 1
      }
      expect(waves).toBe(siege.count)
      expect(isOpen(run)).toBe(true)
      expect(room.color).toBe(1)
    }
  })

  it("leave the room lost until the last of them has fallen", () => {
    const { run, room } = besieged(HELD[0])
    fellAll(run)
    expect(room.color).toBeLessThan(1)
  })

  it("show where they will be, and are there then", () => {
    for (const held of HELD) {
      const { run, room, siege } = besieged(held)
      fellAll(run)
      playUntil(run, () => siege.coming.length > 0)
      const places = siege.coming.map(({ x, y }) => ({ x, y }))
      play(run, {}, 30)
      expect(room.foes).toEqual([])
      playUntil(run, () => room.foes.length > 0)
      expect(room.foes.map(({ homeX: x, homeY: y }) => ({ x, y }))).toEqual(
        places,
      )
    }
  })

  it("arrive in the open, away from the hero, and wait a moment", () => {
    for (const held of HELD) {
      const { run, room, siege } = besieged(held)
      fellAll(run)
      untilNext(run, siege)
      for (const foe of room.foes) {
        const { left, right, top, bottom } = boxOf(foe)
        for (const x of [left + 1, right - 1]) {
          for (const y of [top + 1, bottom - 1]) {
            const cell = cellAt(
              room.grid,
              Math.floor(x / CELL),
              Math.floor(y / CELL),
            )
            expect(cell).not.toBe("solid")
          }
        }
        const far = Math.hypot(foe.x - run.hero.x, foe.y - run.hero.y)
        expect(far).toBeGreaterThan(4 * CELL)
        expect(foe.stunSteps).toBeGreaterThan(0)
      }
    }
  })

  it("are led by a champion at the end, far from the start", () => {
    const far = HELD.filter(({ siege }) => siege.count === 3)
    const lords = far.filter((held) => {
      const { run, room, siege } = besieged(held)
      while (siege.waves.length > 0) {
        fellAll(run)
        untilNext(run, siege)
      }
      return room.foes.some(({ reign }) => reign)
    })
    expect(lords.length).toBeGreaterThan(far.length * 0.7)
  })
})

describe("the hoard", () => {
  it("is there at the end, on a floor, with more than a chest has and a cake", () => {
    for (const held of HELD) {
      const { run, room, siege } = besieged(held)
      while (siege.state === "shut") {
        fellAll(run)
        untilNext(run, siege)
      }
      const hoard = room.props.find(({ kind }) => kind === "hoard")
      if (!hoard) throw new Error("There is no hoard")
      const { bottom } = boxOfProp(hoard)
      const under = cellAt(room.grid, Math.floor(hoard.x / CELL), bottom / CELL)
      expect(["solid", "platform"]).toContain(under)
      const far = Math.hypot(hoard.x - run.hero.x, hoard.y - run.hero.y)
      expect(far).toBeGreaterThan(CELL)
      expect(far).toBeLessThan(8 * CELL)
    }
    expect(PROPS.hoard.gold).toBeGreaterThan(PROPS.chest.gold)
    expect(PROPS.hoard.cakeOdds).toBe(1)
  })

  it("is won only when its last wave has fallen", () => {
    for (const of of HELD.slice(0, 12)) {
      const { run, room, siege } = besieged(of)
      while (siege.waves.length > 0) {
        fellAll(run)
        expect(isWon(room)).toBe(false)
        playUntil(run, () => room.foes.length > 0)
      }
      fellAll(run)
      expect(isWon(room)).toBe(true)
    }
  })

  it("keeps the seller under her umbrella until then", () => {
    const { run, siege } = besieged(HELD[0])
    const { x, y } = siege.homes[0]
    const seller = { room: run.at, x, y, stock: [], sold: 0, openSteps: 0 }
    run.finds.seller = seller
    fellAll(run)
    playUntil(run, () => siege.coming.length > 0)
    expect(seller.openSteps).toBe(0)
  })

  it("puts the hoard where it is not in front of the seller", () => {
    for (const of of HELD.slice(0, 12)) {
      const { run, room, siege } = besieged(of)
      siege.waves = []
      const { x, y } = run.hero
      const seller = { room: run.at, x: x + 3 * CELL, y }
      run.finds.seller = { ...seller, stock: [], sold: 0, openSteps: 0 }
      fellAll(run)
      playUntil(run, () => siege.state === "won")
      const hoard = room.props.find(({ kind }) => kind === "hoard")
      const away = Math.hypot(
        (hoard?.x ?? 0) - seller.x,
        (hoard?.y ?? 0) - seller.y,
      )
      expect(away).toBeGreaterThan(2 * CELL)
    }
  })
})
