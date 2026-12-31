import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const [LEFT, , RIGHT] = [0, 1, 2]
const plank = (rows = {}) => roomWith("seesaw", { 10: "1", ...rows })
const highOf = (run: ReturnType<typeof plank>) =>
  ledgeOf(run, LEFT).y < ledgeOf(run, RIGHT).y ? LEFT : RIGHT
const settle = (run: ReturnType<typeof plank>) =>
  playUntil(run, () => pieceOf(run).state === "")

describe("the plank on the trunk", () => {
  it("tips under whoever comes down on its high end", () => {
    const run = plank()
    for (let i = 0; i < 2; i += 1) {
      const high = highOf(run)
      setOn(run, high, 10)
      settle(run)
      expect(highOf(run)).not.toBe(high)
      expect(run.hero.y).toBe(ledgeOf(run, high).y)
    }
  })

  it("stays as it is for whoever lands on its low end", () => {
    const run = plank()
    const high = highOf(run)
    setOn(run, high === LEFT ? RIGHT : LEFT, 10)
    play(run, {}, 30)
    expect(highOf(run)).toBe(high)
  })

  it("tips from a blow to its high end too", () => {
    const run = plank()
    const high = highOf(run)
    strikeAt(run, high === LEFT ? 0 : 1)
    settle(run)
    expect(highOf(run)).not.toBe(high)
  })

  it("throws up the foe that stands at its low end", () => {
    const run = plank({ 10: "1..c" })
    const [foe] = run.rooms[run.at].foes
    // It takes more than that to fell it.
    const health = 500
    foe.health = health
    const high = highOf(run)
    const { left, right, y } = ledgeOf(run, high === LEFT ? RIGHT : LEFT)
    foe.heldSteps = 0
    Object.assign(foe, { x: (left + right) / 2, y, safeSteps: 0 })
    strikeAt(run, high === LEFT ? 0 : 1)
    let highest = foe.y
    for (let i = 0; i < 40; i += 1) {
      play(run, {}, 1)
      highest = Math.min(highest, foe.y)
    }
    expect(foe.health).toBeLessThan(health)
    expect(highest).toBeLessThan(y - 120)
  })
})
