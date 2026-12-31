import { describe, expect, it } from "vitest"
import { HAND_RISES } from "@/src/sim/furniture/knightHand"
import { CELL } from "@/src/sim/grid"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn } from "./roomWith"

const high = () => {
  const run = roomWith("knightHand", { 16: "1" }, 18)
  // Not over the hand
  run.hero.x = 2 * CELL
  return run
}

describe("the hand of the empty knight", () => {
  it("lies still until somebody stands on it for a moment", () => {
    const run = high()
    const { y } = ledgeOf(run)
    play(run, {}, 100)
    expect(ledgeOf(run).y).toBe(y)
    setOn(run)
    play(run, {}, 3)
    expect(ledgeOf(run).y).toBe(y)
  })

  it("lifts the hero up to its head, and holds it there", () => {
    const run = high()
    const { y } = ledgeOf(run)
    setOn(run)
    playUntil(run, () => pieceOf(run).state === "holds")
    expect(y - ledgeOf(run).y).toBeCloseTo(HAND_RISES)
    play(run, {}, 300)
    expect(run.hero.y).toBeCloseTo(ledgeOf(run).y)
    expect(y - ledgeOf(run).y).toBeCloseTo(HAND_RISES)
  })

  it("comes down again when nobody is on it any more", () => {
    const run = high()
    const { y } = ledgeOf(run)
    setOn(run)
    playUntil(run, () => pieceOf(run).state === "holds")
    Object.assign(run.hero, { x: 100, isGrounded: false })
    playUntil(run, () => pieceOf(run).state === "")
    expect(ledgeOf(run).y).toBeCloseTo(y)
  })
})
