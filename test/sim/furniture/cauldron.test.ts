import { describe, expect, it } from "vitest"
import { NOWHERE } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const FLOOR = 15 * CELL
const CREST = 2
const kitchen = (rows = {}) => {
  const run = roomWith("cauldron", { 14: "11", ...rows }, 16)
  Object.assign(run.hero, { x: 3 * CELL, y: FLOOR, isGrounded: true })
  return run
}
const isPouring = (run: Run) => pieceOf(run).state === "pours"

describe("the cauldron", () => {
  it("tips slowly, and pours the way it was struck", () => {
    for (const facing of [-1, 1] as const) {
      const run = kitchen()
      run.hero.facing = facing
      strikeAt(run)
      play(run, {}, 5)
      expect(isPouring(run)).toBe(false)
      playUntil(run, isPouring)
      const from = ledgeOf(run, CREST).left
      play(run, {}, 10)
      expect(Math.sign(ledgeOf(run, CREST).left - from)).toBe(facing)
    }
  })

  it("sweeps foes along the floor, and hurts them", () => {
    const run = kitchen({ 14: "c........11.........." })
    const [foe] = run.rooms[run.at].foes
    foe.health = 500
    run.hero.facing = -1
    strikeAt(run)
    playUntil(run, isPouring)
    const { x } = foe
    playUntil(run, (now) => !isPouring(now))
    expect(foe.health).toBeLessThan(500)
    expect(foe.x).toBeLessThan(x)
  })

  it("does the hero no harm, and carries whoever comes down on its crest", () => {
    const run = kitchen()
    run.hero.facing = 1
    const { health } = run.hero
    strikeAt(run)
    playUntil(run, isPouring)
    setOn(run, CREST)
    const { x } = run.hero
    play(run, {}, 12)
    expect(run.hero.x).toBeGreaterThan(x + 2 * CELL)
    playUntil(run, (now) => !isPouring(now))
    expect(run.hero.health).toBe(health)
    expect(ledgeOf(run, CREST)).toEqual(NOWHERE)
  })

  it("goes no further than a wall, and then fills up again", () => {
    const run = kitchen()
    strikeAt(run)
    playUntil(run, isPouring)
    playUntil(run, (now) => !isPouring(now))
    strikeAt(run)
    expect(pieceOf(run).state).toBe("fills")
    playUntil(run, (now) => pieceOf(now).state === "")
    strikeAt(run)
    expect(pieceOf(run).state).toBe("tips")
  })

  it("had something in it, but only once", () => {
    const run = kitchen()
    const loot = () => run.rooms[run.at].loot.length
    strikeAt(run)
    playUntil(run, isPouring)
    const first = loot()
    expect(first).toBeGreaterThan(0)
    playUntil(run, (now) => pieceOf(now).state === "")
    run.rooms[run.at].loot = []
    strikeAt(run)
    playUntil(run, isPouring)
    expect(loot()).toBe(0)
  })

  it("holds the hero on its rim until it tips", () => {
    const run = kitchen()
    setOn(run, 0)
    play(run, {}, 5)
    expect(run.hero.isGrounded).toBe(true)
    strikeAt(run)
    playUntil(run, isPouring)
    expect(run.hero.isGrounded && run.hero.y < FLOOR - 4 * CELL).toBe(false)
  })
})
