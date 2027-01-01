import { describe, expect, it } from "vitest"
import { hungerFor, patienceFor } from "@/src/sim/hunter/hunter"
import { CELL } from "@/src/sim/grid"
import {
  doorsFrom,
  isBeforeLord,
  isGuarded,
  isOpenTo,
} from "@/src/sim/hunter/roads"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { stepRun } from "@/src/sim/run"
import { NO_INPUT } from "@/src/sim/input"
import { rooms } from "@/src/sim/rooms"
import { newRun, play, playUntil } from "../play"
import { apart, chased, emptyCastle, huntOf } from "./hunts"

const SEEDS = [1, 2, 3, 4, 5, 6]
const PARTS = [0, 1, 2, 3, 4]

describe("the way of the hunter over the map", () => {
  it("begins some way in, in each part of the castle", () => {
    for (const part of PARTS) {
      for (const seed of SEEDS) {
        const run = newRun({ seed, part, last: 4, isHunted: true })
        const { room } = huntOf(run)
        expect(isOpenTo(run, room)).toBe(true)
        expect(doorsFrom(run, run.at).get(room)).toBeGreaterThan(1)
      }
    }
  })

  it("doesn't wait where guards would have to leave their gates open for it", () => {
    for (const seed of SEEDS) {
      const run = newRun({ seed, gone: 3, isHunted: true })
      const hunter = huntOf(run)
      const isGuardedNow = () => isGuarded(run, hunter.room)
      const { rooms } = run
      const guarded = rooms.findIndex((_, room) => isGuarded(run, room))
      expect(guarded).toBeGreaterThan(0)
      expect(isGuardedNow()).toBe(false)
      Object.assign(hunter, { room: guarded, to: null })
      const [{ box }] = rooms[guarded].doors
      Object.assign(hunter.foe, { x: box.left + CELL / 2, y: box.bottom })
      playUntil(run, () => !isGuardedNow(), {}, 60 * STEPS_PER_SECOND)
      expect(isGuardedNow()).toBe(false)
    }
  })

  it("isn't there for the first heir of a family", () => {
    expect(newRun({ gone: 0, isHunted: true }).hunter).toBeNull()
    expect(newRun({ gone: 1, isHunted: true }).hunter).not.toBeNull()
    // Nor does it come later on, farther up the castle.
    expect(newRun({ gone: 0, part: 1, isHunted: true }).hunter).toBeNull()
  })

  it.each(SEEDS)(
    "only ever leads through doors, and never where it may not go: castle %i",
    (seed) => {
      const run = emptyCastle({ seed })
      apart(run, 2)
      run.gold = 5000
      const hunter = huntOf(run)
      let { room } = hunter
      for (let i = 0; i < 90 * STEPS_PER_SECOND; i += 1) {
        stepRun(run, NO_INPUT)
        const kind = rooms[run.castle.rooms[hunter.room].template].kind
        expect(["start", "trial", "boss", "hidden"]).not.toContain(kind)
        if (hunter.room === room) continue
        const ways = run.castle.rooms[room].exits.map(({ to }) => to)
        expect(ways).toContain(hunter.room)
        room = hunter.room
      }
    },
  )

  it("keeps it a room or two away as it prowls, and not before the lord", () => {
    for (const seed of SEEDS) {
      const run = emptyCastle({ seed })
      if (!apart(run, 3)) continue
      const hunter = huntOf(run)
      play(run, {}, 60 * STEPS_PER_SECOND)
      const far = doorsFrom(run, run.at).get(hunter.room)
      expect(far).toBeGreaterThan(0)
      expect(far).toBeLessThan(4)
      expect(isBeforeLord(run, hunter.room)).toBe(false)
    }
  })
})

describe("the gold", () => {
  it("draws it sooner the more there is", () => {
    const purses = [0, 200, 500, 1000, 2000, 4000]
    const waits = purses.map(patienceFor)
    expect(waits).toEqual(waits.toSorted((a, b) => b - a))
    expect(waits[0]).toBeGreaterThan(10 * waits.at(-1)!)
    expect(hungerFor(0)).toBe(0)
    expect(hungerFor(1e6)).toBeLessThanOrEqual(1)
  })

  it("brings it in after a while", () => {
    const run = emptyCastle()
    apart(run, 2)
    run.gold = 3000
    playUntil(
      run,
      ({ at }) => huntOf(run).room === at && huntOf(run).mood === "hunts",
      {},
      patienceFor(3000) + 30 * STEPS_PER_SECOND,
    )
    expect(huntOf(run).hunts).toBe(1)
  })
})

describe("getting away from it", () => {
  it("takes some seconds in which it has no trail", () => {
    const run = chased()
    const hunter = huntOf(run)
    // The first room of all is closed to it.
    run.at = run.castle.start
    const events = playUntil(run, () => hunter.mood === "prowls")
    expect(
      events.some((one) => one.type === "hunter" && one.what === "loses"),
    ).toBe(true)
    expect(hunter.appetite).toBeLessThan(0.01)
    expect(hunter.shaken).toBe(1)
  })

  it("happens at once two rooms ahead", () => {
    const run = emptyCastle()
    expect(apart(run, 2)).toBe(true)
    Object.assign(huntOf(run), { mood: "hunts", hasSeen: true })
    play(run, {}, 1)
    expect(huntOf(run).mood).toBe("prowls")
  })

  it("keeps it from coming through gates that are shut", () => {
    const run = chased()
    const room = run.rooms[run.at]
    room.siege = {
      state: "shut",
      gates: [],
      doors: [],
      count: 1,
      waves: [["biter"]],
      hasLord: false,
      homes: [],
      coming: [],
      steps: -1e9,
      bars: [],
    }
    play(run, {}, 20 * STEPS_PER_SECOND)
    expect(huntOf(run).room).not.toBe(run.at)
    expect(huntOf(run).mood).toBe("prowls")
  })
})
