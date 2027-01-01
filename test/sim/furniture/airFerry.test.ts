import { describe, expect, it } from "vitest"
import { DECK, FERRY_STEPS, WAITS_STEPS } from "@/src/sim/furniture/airFerry"
import { CELL } from "@/src/sim/grid"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn } from "./roomWith"

/** It lies at the left, and there is room for it to cross. */
const dock = (rows = {}) =>
  roomWith("airFerry", { 8: "1..............", ...rows })

describe("the ferry on its rail", () => {
  it("lies still until somebody steps aboard, and takes them across", () => {
    const run = dock()
    const { left } = ledgeOf(run)
    run.hero.x = 2 * CELL
    play(run, {}, FERRY_STEPS)
    expect(ledgeOf(run).left).toBe(left)
    setOn(run)
    const { x } = run.hero
    playUntil(run, () => pieceOf(run).state === "there", {}, 2 * FERRY_STEPS)
    expect(run.hero.isGrounded).toBe(true)
    expect(run.hero.x - x).toBeCloseTo(ledgeOf(run).left - left)
    expect(run.hero.x - x).toBeGreaterThan(DECK.width)
  })

  it("comes back by itself, for whoever was left behind", () => {
    const run = dock()
    const { left } = ledgeOf(run)
    setOn(run)
    playUntil(run, () => pieceOf(run).state === "there", {}, 2 * FERRY_STEPS)
    run.hero.x = 2 * CELL
    playUntil(
      run,
      () => pieceOf(run).state === "",
      {},
      WAITS_STEPS + 2 * FERRY_STEPS,
    )
    expect(ledgeOf(run).left).toBeCloseTo(left)
  })

  it("runs down a foe in its way, once, and never the hero", () => {
    const run = dock({ 8: "1........b....." })
    const [foe] = run.rooms[run.at].foes
    foe.health = 1000
    foe.heldSteps = 1e4
    setOn(run)
    const at = {
      x: pieceOf(run).homeX + DECK.width,
      y: pieceOf(run).homeY + CELL,
    }
    const lost = new Set<number>()
    playUntil(
      run,
      () => {
        Object.assign(foe, { ...at, vx: 0, vy: 0 })
        run.hero.safeSteps = 9
        lost.add(foe.health)
        return pieceOf(run).state === "there"
      },
      {},
      2 * FERRY_STEPS,
    )
    expect(lost.size).toBe(2)
  })
})
