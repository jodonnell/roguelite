import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { playUntil } from "../play"
import { pieceOf, roomWith, strikeAt } from "./roomWith"

/** A small house at one end, and foes far from it. */
const attic = (foes = "") => roomWith("littleHouse", { 8: foes, 16: "1" }, 18)

const shake = (run: ReturnType<typeof attic>, during = () => {}) => {
  strikeAt(run)
  return playUntil(run, () => {
    during()
    return pieceOf(run).state === "spent"
  })
}
const settle = (run: ReturnType<typeof attic>) =>
  playUntil(run, () => pieceOf(run).state === "")
const goldIn = (run: ReturnType<typeof attic>) => run.rooms[run.at].loot.length

describe("the little house", () => {
  it("shakes all who stand in the large one, wherever that is", () => {
    const run = attic("c...........s")
    const { foes } = run.rooms[run.at]
    shake(run, () => {
      for (const foe of foes) foe.isGrounded = true
    })
    for (const { dazedSteps } of foes) expect(dazedSteps).toBeGreaterThan(60)
  })

  it("does nothing to whoever is in the air", () => {
    const run = attic("c")
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    shake(run, () => {
      Object.assign(foe, { y: 5 * CELL, vy: 0, isGrounded: false })
    })
    expect(foe.dazedSteps).toBe(0)
    expect(foe.health).toBe(health)
  })

  it("warns first, and has to settle before it can be shaken again", () => {
    const run = attic("c")
    strikeAt(run)
    expect(pieceOf(run).state).toBe("warns")
    playUntil(run, () => pieceOf(run).state === "spent")
    expect(strikeAt(run)).toBe(false)
    settle(run)
    expect(strikeAt(run)).toBe(true)
  })

  it("lets go of what was hidden under its roof in peace, and only once", () => {
    const fighting = attic("c")
    shake(fighting)
    expect(goldIn(fighting)).toBe(0)

    const run = attic()
    shake(run)
    expect(goldIn(run)).toBeGreaterThan(0)
    run.rooms[run.at].loot = []
    settle(run)
    shake(run)
    expect(goldIn(run)).toBe(0)
  })
})
