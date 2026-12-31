import { describe, expect, it } from "vitest"
import { play } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

describe("the twin bells", () => {
  it("sink under whoever stands on one, and the other rises as much", () => {
    for (const [on, off] of [
      [0, 1],
      [1, 0],
    ]) {
      const run = roomWith("twinBells", { 8: "1" }, 20)
      const level = ledgeOf(run, on).y
      setOn(run, on)
      play(run, {}, 60)
      const sunk = ledgeOf(run, on).y - level
      expect(sunk).toBeGreaterThan(60)
      expect(level - ledgeOf(run, off).y).toBeCloseTo(sunk)
      expect(run.hero.y).toBeCloseTo(ledgeOf(run, on).y)
    }
  })

  it("stop before they are at the wheel, and hang level again in time", () => {
    const run = roomWith("twinBells", { 8: "1" }, 20)
    const level = ledgeOf(run).y
    setOn(run)
    play(run, {}, 400)
    const lowest = ledgeOf(run).y
    play(run, {}, 100)
    expect(ledgeOf(run).y).toBe(lowest)
    run.hero.x = 100
    run.hero.isGrounded = false
    play(run, {}, 900)
    expect(Math.abs(ledgeOf(run).y - level)).toBeLessThan((lowest - level) / 4)
  })

  it("daze a foe that is near when one is struck, and not one far off", () => {
    const run = roomWith("twinBells", { 6: "1", 8: "b...........b" })
    const [near, far] = run.rooms[run.at].foes
    const { x, y } = pieceOf(run)
    Object.assign(near, { x: x - 300, y, mood: "windup" })
    Object.assign(far, { x: x + 850, y, mood: "windup" })
    strikeAt(run, 0)
    expect(near.stunSteps).toBeGreaterThan(0)
    expect(near.mood).toBe("idle")
    expect(far.stunSteps).toBe(0)
  })

  it("don't ring again at once", () => {
    const run = roomWith("twinBells", { 6: "1" })
    const rings = () =>
      run.events.filter(
        (event) => event.type === "furniture" && event.what.startsWith("rings"),
      ).length
    strikeAt(run)
    strikeAt(run)
    expect(rings()).toBe(1)
    play(run, {}, 200)
    strikeAt(run)
    expect(rings()).toBe(1)
  })
})
