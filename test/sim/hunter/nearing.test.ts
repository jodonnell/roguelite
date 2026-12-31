import { describe, expect, it } from "vitest"
import { nearingOf } from "@/src/sim/hunter/nearing"
import { newRun } from "../play"
import { apart, chased, emptyCastle, huntOf } from "./hunts"

describe("how near the hunter is", () => {
  it("isn't known without one, or once it is beaten", () => {
    expect(nearingOf(newRun())).toBeNull()
    const run = chased()
    huntOf(run).isBeaten = true
    expect(nearingOf(run)).toBeNull()
  })

  it("isn't known from more than two rooms away", () => {
    const run = emptyCastle({ seed: 3 })
    expect(apart(run, 3)).toBe(true)
    expect(nearingOf(run)).toBeNull()
  })

  it("grows with each room that it is nearer", () => {
    const from = [2, 1, 0].map((far) => {
      const run = emptyCastle({ seed: 3 })
      if (far > 0) apart(run, far)
      else huntOf(run).room = run.at
      return nearingOf(run)
    })
    expect(from.map((one) => one?.rooms)).toEqual([2, 1, 0])
    const nears = from.map((one) => one?.near ?? 0)
    expect(nears).toEqual([...nears].sort((a, b) => a - b))
    expect(nears[2]).toBe(1)
  })

  it("grows on as it comes to the door, and tells which door that is", () => {
    const run = chased()
    const hunter = huntOf(run)
    const { doors } = run.rooms[hunter.room]
    const way = run.castle.rooms[hunter.room].exits.findIndex(
      ({ to }) => to === run.at,
    )
    const [{ left, right, top, bottom }] = [doors[way].box]
    const at = { x: (left + right) / 2, y: (top + bottom) / 2 }
    const nearAt = (away: number) => {
      Object.assign(hunter.foe, { x: at.x + away, y: at.y })
      return nearingOf(run)
    }
    expect(nearAt(60)?.near).toBeGreaterThan(nearAt(900)?.near ?? 1)
    const { door } = nearAt(60) ?? {}
    expect(run.castle.rooms[run.at].exits[door ?? -1].to).toBe(hunter.room)
  })
})
