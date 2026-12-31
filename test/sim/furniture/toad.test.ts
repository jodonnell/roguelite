import { describe, expect, it } from "vitest"
import { REACH, TONGUE_LENGTH } from "@/src/sim/furniture/toad"
import { NOWHERE } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const FLOOR = 15 * CELL
/** He sits to the right, and the hero is behind him. */
const pond = (rows = {}) => {
  const run = roomWith("toad", { 14: "1", ...rows }, 16)
  const toad = pieceOf(run)
  toad.homeX = toad.x = toad.wasX = 25 * CELL
  Object.assign(run.hero, { x: 30 * CELL, y: FLOOR, isGrounded: true })
  return run
}
const isAsleep = (run: Run) => pieceOf(run).state === ""
const TONGUE = 0

describe("the toad who waits", () => {
  it("is slow to wake, and then lays his tongue across the room", () => {
    const run = pond()
    expect(ledgeOf(run, TONGUE)).toEqual(NOWHERE)
    strikeAt(run)
    play(run, {}, 5)
    expect(ledgeOf(run, TONGUE)).toEqual(NOWHERE)
    playUntil(run, () => pieceOf(run).state === "holds")
    const { left, right } = ledgeOf(run, TONGUE)
    expect(right - left).toBeCloseTo(TONGUE_LENGTH)
    expect(right).toBeLessThan(pieceOf(run).x)
  })

  it("holds the hero on his tongue, for time enough to walk along it", () => {
    const run = pond()
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "holds")
    setOn(run, TONGUE)
    run.hero.x = ledgeOf(run, TONGUE).right - CELL
    playUntil(run, ({ hero }) => hero.x < 9 * CELL, { left: true }, 400)
    expect(run.hero.y).toBe(ledgeOf(run, TONGUE).y)
    playUntil(run, isAsleep)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(run.hero.y).toBeGreaterThan(pieceOf(run).y - 5 * CELL)
  })

  it("licks up the nearest foe before him instead, if there is one", () => {
    const run = pond({ 14: "c.......1" })
    pieceOf(run).x = pieceOf(run).homeX = 25 * CELL
    const [foe] = run.rooms[run.at].foes
    foe.health = 500
    strikeAt(run)
    const states = new Set<string>()
    playUntil(run, () => {
      states.add(pieceOf(run).state)
      return states.size > 1 && isAsleep(run)
    })
    expect(foe.health).toBeLessThan(500)
    expect(states.has("holds")).toBe(false)
  })

  it("doesn't reach for a foe that is behind him or too far off", () => {
    for (const x of [29 * CELL, 25 * CELL - REACH - 3 * CELL]) {
      const run = pond({ 14: "c.......1" })
      pieceOf(run).x = pieceOf(run).homeX = 25 * CELL
      const [foe] = run.rooms[run.at].foes
      const { health } = foe
      strikeAt(run)
      playUntil(run, () => {
        Object.assign(foe, { x, vx: 0 })
        run.hero.safeSteps = 9
        return pieceOf(run).state === "holds"
      })
      expect(foe.health).toBe(health)
    }
  })

  it("can be climbed: a knee, and the top of his head", () => {
    const run = pond()
    for (const ledge of [1, 2]) {
      setOn(run, ledge)
      play(run, {}, 5)
      expect(run.hero.y).toBe(ledgeOf(run, ledge).y)
    }
    expect(ledgeOf(run, 2).y).toBeLessThan(ledgeOf(run, 1).y)
  })
})
