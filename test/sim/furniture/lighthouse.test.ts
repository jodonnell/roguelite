import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { pieceOf, roomWith, strikeAt } from "./roomWith"

describe("the lighthouse", () => {
  /** Its lamp is far from the foe, but looks its way. */
  const harbor = () =>
    roomWith(
      "lighthouse",
      { 3: "...................1", 8: "w......", 9: "-------" },
      16,
    )

  it("sends its beam round when it is hit, and dazzles whatever is in it", () => {
    const run = harbor()
    const [foe] = run.rooms[run.at].foes
    run.hero.safeSteps = 10000
    play(run, {}, 30)
    expect(foe.stunSteps).toBe(0)
    strikeAt(run)
    playUntil(run, () => foe.stunSteps > 30)
    expect(foe.mood).toBe("idle")
    playUntil(run, () => pieceOf(run).state === "")
  })

  it("isn't lit again while it goes round", () => {
    const run = harbor()
    strikeAt(run)
    play(run, {}, 40)
    const { steps } = pieceOf(run)
    strikeAt(run)
    play(run, {}, 1)
    expect(pieceOf(run).steps).toBeGreaterThan(steps)
  })
})
