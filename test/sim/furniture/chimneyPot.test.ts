import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { PLAIN_STATS } from "@/src/sim/stats"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const roofs = (rows = {}) => roomWith("chimneyPot", { 10: "1.....1", ...rows })
/** Puts a foe right over a pot, and holds it there. */
const over = (run: ReturnType<typeof roofs>, which: number) => {
  const [foe] = run.rooms[run.at].foes
  const { left, right, y } = ledgeOf(run, which)
  Object.assign(foe, { x: (left + right) / 2, y: y - CELL, vx: 0, vy: 0 })
  foe.heldSteps = 1e4
  return foe
}

describe("the chimney pots", () => {
  it("cough where one hasn't struck them, after a warning", () => {
    const run = roofs({ 5: "b" })
    const foe = over(run, 0)
    const { health } = foe
    // The ledges of all pots come one after the other: the second pot has the second.
    Object.assign(foe, { x: pieceOf(run, 1).homeX })
    strikeAt(run)
    expect(pieceOf(run, 1).state).toBe("swells")
    play(run, {}, 10)
    expect(foe.health).toBe(health)
    playUntil(run, () => foe.health < health, {}, 90)
  })

  it("choke for a while where one has", () => {
    const run = roofs({ 5: "b" })
    const foe = over(run, 0)
    const { health } = foe
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "")
    expect(foe.health).toBe(health)
  })

  it("take no other blow until they have drawn breath again", () => {
    const run = roofs()
    strikeAt(run)
    play(run, {}, 5)
    const { steps } = pieceOf(run, 1)
    strikeAt(run)
    expect(pieceOf(run, 1).steps).toBe(steps)
    playUntil(run, () => pieceOf(run, 1).state === "")
  })

  it("cough one after the other, as it runs along the flue", () => {
    const run = roomWith("chimneyPot", { 10: "1.....1.....1" })
    strikeAt(run)
    playUntil(run, () => pieceOf(run, 1).state === "puffs")
    expect(pieceOf(run, 2).state).toBe("waits")
    playUntil(run, () => pieceOf(run, 2).state === "puffs")
    expect(pieceOf(run, 1).state).toBe("")
    expect(pieceOf(run).state).toBe("chokes")
    playUntil(run, () => pieceOf(run).state === "")
  })

  it("lift whoever stands on them, far higher than a jump", () => {
    const run = roomWith("chimneyPot", { 14: "1.....1" }, 18)
    setOn(run)
    // On the other one
    run.hero.x = pieceOf(run, 1).homeX
    play(run, {}, 2)
    const { y } = run.hero
    expect(run.hero.isGrounded).toBe(true)
    strikeAt(run)
    const { health } = run.hero
    let top = y
    playUntil(run, () => pieceOf(run, 1).state === "puffs")
    for (let step = 0; step < 80; step += 1) {
      play(run, {}, 1)
      top = Math.min(top, run.hero.y)
    }
    expect(y - top).toBeGreaterThan(1.5 * (PLAIN_STATS.jumpSpeed ** 2 / 2))
    expect(run.hero.health).toBe(health)
  })
})
