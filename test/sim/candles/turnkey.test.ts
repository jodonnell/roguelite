import { describe, expect, it } from "vitest"
import type { CandleName } from "@/src/sim/candles"
import { type DoorKey, keysOf, newKey } from "@/src/sim/candles/keys"
import { canOpenDoor, type LordDoor, sillOf } from "@/src/sim/lordDoors"
import { CELL } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "../play"
import { addFoe, litRun } from "./lit"

const LONG = 600

const begun = (seed: number, ...lit: CandleName[]) => {
  const run = newRun({ seed, part: seed % 3, candles: ["turnkey", ...lit] })
  play(run, {}, 1)
  run.hero.safeSteps = 1e6
  return run
}

const toldOf = (events: Run["events"]) =>
  events.flatMap((one) =>
    one.type === "candle" && one.candle === "turnkey" ? [one.what] : [],
  )

/** Two who stand there and do nothing, of whom the first has a key. */
const withTwo = (...lit: CandleName[]) => {
  const run = litRun("turnkey", ...lit)
  const { hero } = run
  hero.safeSteps = 1e6
  const [wearer, other] = [70, 70 + 8 * CELL].map((aside) =>
    Object.assign(addFoe(run, "candleback", aside), {
      stunSteps: 1e6,
      health: 1e6,
    }),
  )
  const key = newKey(run.at, wearer.id)
  // There is another one somewhere.
  run.candles.keys = [key, newKey(-1, 0)]
  play(run, {}, 5)
  return { run, key, wearer, other }
}
/** A real blow at whoever is right before the hero. */
const strike = (run: Run, key: DoorKey) =>
  playUntil(run, () => key.flight !== null || key.isFound, { attack: true }, 40)

/** The hero stands before a great door, and nobody else is there. */
const standAt = (run: Run, door: LordDoor) => {
  run.at = door.room
  const room = run.rooms[run.at]
  room.foes = room.foes.filter(({ id }) =>
    keysOf(run).some((key) => key.room === run.at && key.by === id),
  )
  for (const foe of room.foes) foe.stunSteps = 1e6
  room.siege = null
  const x = sillOf(door) + (door.side === "left" ? 1 : -1) * CELL
  const y = door.box.bottom
  Object.assign(run.hero, { x, wasX: x, y, wasY: y, vx: 0, vy: 0 })
  run.hero.isGrounded = true
  play(run, {}, 5)
}
const doorTo = (run: Run, hall: number | null) => {
  const door = run.lordDoors.find(({ to }) => to === hall)
  if (!door) throw new Error("There is no great door")
  return door
}
const press = (run: Run) => [
  ...play(run, { up: true }, 3),
  ...play(run, {}, 20),
]

describe("the turnkey", () => {
  it("gives two keys to enemies in two halls, in every castle", () => {
    for (let seed = 0; seed < 90; seed += 1) {
      const run = begun(seed)
      const keys = keysOf(run)
      expect(new Set(keys.map(({ room }) => room)).size).toBe(2)
      for (const { room, by, isFound } of keys) {
        expect(isFound).toBe(false)
        const { template } = run.castle.rooms[room]
        expect(rooms[template].kind).toBe("hall")
        expect(run.rooms[room].foes.some(({ id }) => id === by)).toBe(true)
      }
    }
  })

  it("has no keys, and no locks, if it isn't lit", () => {
    const run = newRun({ part: 1 })
    play(run, {}, 5)
    expect(keysOf(run)).toEqual([])
    const door = doorTo(run, run.castle.boss)
    standAt(run, door)
    expect(canOpenDoor(run)).toBe(true)
    press(run)
    expect(door.state).not.toBe("shut")
  })

  it("has the one who is hit throw the key to another", () => {
    const { run, key, wearer, other } = withTwo()
    expect(toldOf(strike(run, key))).toEqual(["thrown"])
    expect(run.rooms[run.at].foes).toContain(wearer)
    // Whoever only stands there doesn't get it.
    run.hero.x -= CELL
    const events = playUntil(run, () => key.by === other.id, {}, LONG)
    expect(toldOf(events)).toContain("caught")
    expect(key.isFound).toBe(false)
  })

  it("lets the hero catch it in the air", () => {
    const { run, key } = withTwo()
    strike(run, key)
    const events = playUntil(run, () => key.isFound, {
      jump: true,
      right: true,
    })
    expect(toldOf(events)).toContain("found")
  })

  it("is the hero's who fells whoever has it, also if that gets up again", () => {
    for (const lit of [[], ["stubbornStub"]] as const) {
      const { run, key, wearer } = withTwo(...lit)
      wearer.health = 0.1
      strike(run, key)
      expect(key.isFound).toBe(true)
    }
  })

  it("isn't thrown when nobody else is there", () => {
    const { run, key, wearer } = withTwo()
    run.rooms[run.at].foes = [wearer]
    play(run, { attack: true }, 40)
    expect(wearer.health).toBeLessThan(1e6)
    expect(key.by).toBe(wearer.id)
  })

  it("is never lost, whatever becomes of who has it, or will", () => {
    const { run, key } = withTwo()
    run.rooms[run.at].foes = []
    play(run, {}, 2)
    expect(key.isFound).toBe(true)
    const two = withTwo()
    strike(two.run, two.key)
    two.run.rooms[two.run.at].foes = []
    playUntil(two.run, () => two.key.isFound, {}, LONG)
  })

  it("keeps the door of the boss locked until both are found", () => {
    const run = begun(3)
    const door = doorTo(run, run.castle.boss)
    standAt(run, door)
    expect(canOpenDoor(run)).toBe(false)
    // It is told once for each time that somebody tries.
    expect(toldOf(press(run))).toEqual(["rattles"])
    expect(door.state).toBe("shut")
    const [one, two] = keysOf(run)
    one.isFound = true
    press(run)
    expect(door.state).toBe("shut")
    two.isFound = true
    press(run)
    expect(door.state).not.toBe("shut")
  })

  it("leaves the door of a lodger alone", () => {
    const run = begun(4, "lodger")
    const door = doorTo(run, run.castle.lodger)
    standAt(run, door)
    press(run)
    expect(door.state).not.toBe("shut")
  })
})
