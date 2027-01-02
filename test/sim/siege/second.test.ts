import { describe, expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { isWon } from "@/src/sim/room"
import { rooms } from "@/src/sim/rooms"
import { isInFullSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { newRun, play, playUntil } from "../play"

const RUNS = Array.from({ length: 160 }, (_, seed) => newRun({ seed }))
const HALLS = RUNS.flatMap((run, seed) =>
  run.rooms.flatMap((room, at) =>
    rooms[run.castle.rooms[at].template].kind === "hall"
      ? { seed, at, room }
      : [],
  ),
)
const HELD = HALLS.filter(({ room }) => room.siege?.gates.length === 0)

/** In these the ones who come may stand around a corner of the climb. */
const WINDING: readonly string[] = ["flueClimb", "crookedClimb"]

/** The hero is in a hall, where one of its first foes on a floor stands. */
const goInto = ({ seed, at }: (typeof HELD)[number]) => {
  const run = newRun({ seed })
  const [exit] = run.castle.rooms[at].exits
  enterRoom(run, at, exit.door)
  const room = run.rooms[at]
  const { siege } = room
  if (!siege) throw new Error("Nobody else comes here")
  const home = siege.homes.find(
    ({ isGrounded, vy, kind }) =>
      !isGrounded && vy === 0 && kind !== "biter" && kind !== "dingle",
  )
  run.hero.safeSteps = 1e6
  Object.assign(run.hero, { x: home?.x, y: home?.y, vx: 0, vy: 0 })
  return { run, room, siege, exit }
}
const fellAll = (run: Run) => {
  while (run.rooms[run.at].foes.length > 0) {
    for (const foe of run.rooms[run.at].foes) {
      foe.safeSteps = 0
      foe.isWarded = false
      foe.mood = "rest"
      hurtFoe(run, foe, 1000, foe.facing)
    }
    play(run, {}, 1)
  }
}
const untilTheyCome = (run: Run) =>
  playUntil(run, () => run.rooms[run.at].foes.length > 0)

describe("a second group", () => {
  it("comes in most halls of two screens or more, and in no small one", () => {
    const large = HALLS.filter(
      ({ room: { screens, foes, siege, boldness, visitor } }) =>
        boldness > 0 &&
        !visitor &&
        screens.length > 1 &&
        !siege?.gates.length &&
        !foes.some(({ reign }) => reign),
    )
    expect(HELD.length).toBeGreaterThan(large.length * 0.8)
    for (const { room } of HELD) {
      expect(room.screens.length).toBeGreaterThan(1)
    }
  })

  it("has no more of one kind in it than are enough", () => {
    const grown = Array.from({ length: 40 }, (_, seed) =>
      newRun({ seed, gone: 12, part: seed % 2 }),
    )
    for (const { rooms: built } of grown) {
      for (const wave of built.flatMap(({ siege }) => siege?.waves ?? [])) {
        for (const kind of new Set(wave)) {
          const many = wave.filter((one) => one === kind).length
          const { enough = Infinity } = kindOf(kind)
          expect(many, kind).toBeLessThanOrEqual(enough)
        }
      }
    }
  })

  it("comes once all the others have fallen, and only then is the room won", () => {
    for (const held of HELD.slice(0, 15)) {
      const { run, room } = goInto(held)
      fellAll(run)
      expect(isWon(room)).toBe(false)
      expect(room.color).toBeLessThan(1)
      untilTheyCome(run)
      fellAll(run)
      expect(isWon(room)).toBe(true)
      expect(room.color).toBe(1)
      play(run, {}, 300)
      expect(room.foes).toEqual([])
      expect(room.props.some(({ kind }) => kind === "hoard")).toBe(false)
    }
  })

  it("comes while the last ones still stand, from the second part on", () => {
    const leftWhenTheyCome = (part: number) => {
      const held = HELD.find(({ room }) => room.foes.length > 3)
      if (!held) throw new Error("No hall is full enough")
      const { run, room, siege } = goInto(held)
      run.part = part
      while (siege.coming.length === 0 && room.foes.length > 0) {
        const [foe] = room.foes
        foe.safeSteps = 0
        foe.health = 0.1
        foe.mood = "rest"
        hurtFoe(run, foe, 1000, foe.facing)
        for (let i = 0; i < 30 && siege.coming.length === 0; i += 1) {
          run.hero.safeSteps = 1e6
          play(run, {}, 1)
        }
      }
      return room.foes.length
    }
    expect(leftWhenTheyCome(0)).toBe(0)
    expect(leftWhenTheyCome(4)).toBeGreaterThan(0)
  })

  it("is announced in sight, and not on top of the hero", () => {
    let near = 0
    let open = 0
    for (const held of HELD) {
      const { run, room, siege } = goInto(held)
      const { hero, castle } = run
      const isOpen = !WINDING.includes(castle.rooms[held.at].template)
      if (isOpen) open += 1
      fellAll(run)
      playUntil(run, () => siege.coming.length > 0, {}, 60)
      const signs = [...siege.coming]
      // Later the hero may have gone on, or down from where it stood.
      if (isOpen && signs.every((foe) => isInFullSight(foe, run))) near += 1
      for (const foe of signs) {
        const far = Math.hypot(foe.x - hero.x, foe.y - hero.y)
        expect(far).toBeGreaterThan(2 * CELL)
        const others = signs.filter((other) => other !== foe)
        for (const other of others) {
          expect(overlaps(boxOf(foe), boxOf(other))).toBe(false)
        }
      }
      play(run, {}, 45)
      expect(room.foes).toEqual([])
      untilTheyCome(run)
      for (const foe of room.foes) expect(foe.stunSteps).toBeGreaterThan(0)
    }
    expect(open).toBeGreaterThan(HELD.length / 2)
    // One more may stand around a corner by chance.
    expect(near).toBeGreaterThanOrEqual(open * 0.95 - 1)
  })

  it("locks nobody in", () => {
    for (const held of HELD.slice(0, 20)) {
      const { run, room, siege } = goInto(held)
      const before = room.grid.map((cells) => cells.join())
      play(run, {}, 30)
      fellAll(run)
      playUntil(run, () => siege.coming.length > 0)
      const leaves = new Set(room.leaves.map(({ row }) => row))
      room.grid.forEach((cells, row) => {
        if (!leaves.has(row)) expect(cells.join()).toBe(before[row])
      })
    }
  })

  it("waits for a hero who left, and then comes to where it is", () => {
    const { run, room, siege, exit } = goInto(HELD[0])
    fellAll(run)
    playUntil(run, () => siege.coming.length > 0)
    enterRoom(run, exit.to, exit.by)
    play(run, {}, 200)
    expect(isWon(room)).toBe(false)
    expect(room.foes).toEqual([])
    enterRoom(run, HELD[0].at, exit.door)
    playUntil(run, () => siege.coming.length > 0)
    for (const foe of siege.coming) expect(isInFullSight(foe, run)).toBe(true)
  })
})
