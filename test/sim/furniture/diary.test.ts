import { describe, expect, it } from "vitest"
import { spineOf } from "@/src/sim/furniture/diary"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const well = (rows = {}) => roomWith("diary", { 12: "1", ...rows }, 16)

describe("the page of the diary", () => {
  it("lies on one side of the book, and on the other when it is hit", () => {
    const run = well()
    const x = spineOf(pieceOf(run))
    const before = ledgeOf(run)
    expect(before.right).toBeLessThanOrEqual(x)
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "")
    expect(ledgeOf(run).left).toBeGreaterThanOrEqual(x)
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "")
    expect(ledgeOf(run)).toEqual(before)
  })

  it("throws over whoever stands on it", () => {
    const run = well()
    const x = spineOf(pieceOf(run))
    setOn(run)
    // As near as who hits it has to be.
    run.hero.x = x - 90
    strikeAt(run)
    play(run, {}, 1)
    expect(run.hero.isGrounded).toBe(false)
    expect(run.hero.vx).toBeGreaterThan(0)
    playUntil(run, () => run.hero.x > x)
  })

  it("sweeps foes along", () => {
    const run = well({ 13: "w......" })
    const [foe] = run.rooms[run.at].foes
    run.hero.safeSteps = 10000
    const { health } = foe
    strikeAt(run)
    playUntil(run, () => foe.health < health, {}, 60)
    expect(foe.vx).toBeGreaterThan(0)
  })
})
