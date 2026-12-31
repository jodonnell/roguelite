import { describe, expect, it } from "vitest"
import { hurtFoe } from "@/src/sim/hurt"
import { kindOf } from "@/src/sim/stepFoes"
import type { Run } from "@/src/sim/state"
import { comeInto, enterBoss, newRun, playUntil } from "./play"

const roomOf = (run: Run) => run.rooms[run.at]

/** A run that has just come into the first room like this, in the first castle with one. */
const inRoom = (isIt: (foes: number) => boolean, color = 0, seed = 1): Run => {
  const run = newRun({ color, seed })
  const room = run.rooms.findIndex(
    ({ foes, traps, siege }, i) =>
      i !== run.castle.boss &&
      i !== run.at &&
      // A trap keeps a room without foes dark until it is over.
      traps.length === 0 &&
      isIt(foes.length) &&
      !siege &&
      // No more of them come while they fall.
      !foes.some(({ kind }) => kindOf(kind).splitsInto),
  )
  if (room < 0) return inRoom(isIt, color, seed + 1)
  comeInto(run, room)
  return run
}
const fell = (run: Run) => {
  const [foe] = roomOf(run).foes
  // Nothing keeps it from harm while it rests.
  Object.assign(foe, { mood: "rest", isWarded: false, safeSteps: 0 })
  hurtFoe(run, foe, foe.health, 1)
  return foe
}

describe("the color of a room", () => {
  it("is lost while all its foes stand", () => {
    expect(roomOf(inRoom((foes) => foes > 1)).color).toBe(0)
  })

  it("comes back with each foe that falls, and wholly with the last", () => {
    const run = inRoom((foes) => foes > 1)
    let last = 0
    while (roomOf(run).foes.length > 0) {
      expect(roomOf(run).color).toBeLessThan(1)
      fell(run)
      expect(roomOf(run).color).toBeGreaterThan(last)
      last = roomOf(run).color
    }
    expect(last).toBe(1)
  })

  it("remembers where each foe fell", () => {
    const run = inRoom((foes) => foes > 1)
    const { x } = fell(run)
    fell(run)
    expect(roomOf(run).fallen).toHaveLength(2)
    expect(roomOf(run).fallen[0].x).toBe(x)
  })

  it("stays when the hero goes and comes back", () => {
    const run = inRoom((foes) => foes > 1)
    const room = run.at
    fell(run)
    const { color } = roomOf(run)
    comeInto(run, run.castle.start)
    comeInto(run, room)
    expect(roomOf(run).color).toBe(color)
  })

  it("comes back at once in a room without foes, and not before", () => {
    const run = inRoom((foes) => foes === 0)
    expect(roomOf(run).color).toBe(1)
    const { rooms, castle } = newRun()
    expect(rooms[castle.start].color).toBe(1)
    rooms.forEach(({ color }, i) => {
      if (i !== castle.start) expect(color).toBe(0)
    })
  })

  it("comes back in the whole castle when the boss falls", () => {
    const run = newRun()
    enterBoss(run, "bellChamber")
    expect(run.rooms.some(({ color }) => color < 1)).toBe(true)
    // It can't be hurt until it has landed.
    playUntil(run, () => roomOf(run).foes[0].safeSteps === 0)
    // Its bell is open only while it stands.
    roomOf(run).foes[0].mood = "rest"
    fell(run)
    expect(run.rooms.every(({ color }) => color === 1)).toBe(true)
  })

  it("begins with what has lasted from the runs before", () => {
    const run = inRoom((foes) => foes > 1, 0.2)
    expect(roomOf(run).color).toBe(0.2)
    fell(run)
    expect(roomOf(run).color).toBeGreaterThan(0.2)
    while (roomOf(run).foes.length > 0) fell(run)
    expect(roomOf(run).color).toBe(1)
  })
})
