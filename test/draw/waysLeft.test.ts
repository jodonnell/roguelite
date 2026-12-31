import { describe, expect, it } from "vitest"
import { createWaiting, waysLeft, wayToOne } from "@/src/draw/hud/waysLeft"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { newRun } from "../sim/play"

/** Walks into rooms until none is left, and tells what it does before each. */
const seeAll = (run: Run, look: (run: Run) => void) => {
  for (;;) {
    look(run)
    const [way] = waysLeft(run)
    if (!way) return
    run.at = run.castle.rooms[way.room].exits[way.exit].to
    run.rooms[run.at].isVisited = true
  }
}

describe("the ways that weren't taken yet", () => {
  it("lead from rooms that were seen to others, until all were", () => {
    const run = newRun({ seed: 3 })
    let looks = 0
    seeAll(run, () => {
      looks += 1
      for (const { room, exit } of waysLeft(run)) {
        const { to } = run.castle.rooms[room].exits[exit]
        expect(run.rooms[room].isVisited).toBe(true)
        expect(run.rooms[to].isVisited).toBe(false)
      }
    })
    // Nobody knows of a room behind a wall.
    const known = run.rooms.filter(
      (_, room) => rooms[run.castle.rooms[room].template].kind !== "hidden",
    )
    expect(looks).toBe(known.length)
    expect(known.every(({ isVisited }) => isVisited)).toBe(true)
  })

  it("can be got to from anywhere by the exit that is told", () => {
    const run = newRun({ seed: 4 })
    seeAll(run, () => {
      if (waysLeft(run).length === 0) {
        expect(wayToOne(run)).toBe(null)
        return
      }
      const { at } = run
      // Each exit on the way brings it nearer.
      for (let steps = 0; run.rooms[run.at].isVisited; steps += 1) {
        expect(steps).toBeLessThan(run.rooms.length)
        const exit = wayToOne(run)
        expect(exit).not.toBe(null)
        run.at = run.castle.rooms[run.at].exits[exit ?? 0].to
      }
      run.at = at
    })
  })
})

describe("the help to find the way on", () => {
  /** For how long it takes to come, or null if it doesn't. */
  const waitIn = (run: Run) => {
    const waits = createWaiting()
    for (let seconds = 0; seconds < 120; seconds += 1) {
      if (waits(run, 1)) return seconds
    }
    return null
  }
  const atEnd = () => {
    const run = newRun({ seed: 5 })
    const end = run.castle.rooms.findIndex(
      ({ exits }, room) => exits.length === 1 && room !== run.castle.boss,
    )
    run.at = end
    run.rooms[end].isVisited = true
    run.rooms[end].foes = []
    run.rooms[run.castle.rooms[end].exits[0].to].isVisited = true
    return run
  }

  it("comes after a while, and sooner where only the way back is left", () => {
    const first = waitIn(newRun({ seed: 5 }))
    const end = waitIn(atEnd())
    expect(first).toBeGreaterThan(0)
    expect(end).toBeGreaterThan(0)
    expect(end).toBeLessThan(first ?? 0)
  })

  it("doesn't come in a fight, nor when all was seen", () => {
    const run = atEnd()
    const other = newRun({ seed: 5 })
    run.rooms[run.at].foes = other.rooms.flatMap(({ foes }) => foes).slice(0, 1)
    expect(waitIn(run)).toBe(null)
    run.rooms[run.at].foes = []
    for (const room of run.rooms) room.isVisited = true
    expect(waitIn(run)).toBe(null)
  })
})
