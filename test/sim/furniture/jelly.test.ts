import { describe, expect, it } from "vitest"
import type { Input } from "@/src/sim/input"
import { play } from "../play"
import { ledgeOf, roomWith, setOn } from "./roomWith"

const HEIGHT = 30
const jelly = () => roomWith("jelly", { [HEIGHT - 2]: "1" }, HEIGHT)
/** How high one gets that comes down at this speed. */
const thrown = (speed: number) => {
  const run = jelly()
  const { y } = ledgeOf(run)
  setOn(run, 0, speed)
  let highest = y
  play(run, {}, 60, () => {
    highest = Math.min(highest, run.hero.y)
    return false
  })
  return y - highest
}
/** How high a jump goes by itself. */
const jumped = () => {
  const run = jelly()
  setOn(run)
  const { y } = run.hero
  let highest = y
  play(run, { jump: true }, 40, () => {
    highest = Math.min(highest, run.hero.y)
    return false
  })
  return y - highest
}

describe("the jelly", () => {
  it("throws up whoever comes down on it, and higher the harder", () => {
    expect(thrown(14)).toBeGreaterThan(jumped())
    expect(thrown(22)).toBeGreaterThan(thrown(14))
  })

  it("throws a plunge the highest", () => {
    const run = jelly()
    const { left, right, y } = ledgeOf(run)
    Object.assign(run.hero, { x: (left + right) / 2, y: y - 400 })
    const keys: Partial<Input> = { down: true, attack: true }
    play(run, keys, 60, ({ hero }) => hero.vy < -10)
    expect(run.hero.vy).toBeLessThan(-30)
  })

  it("lets one stand on it that steps on, or holds down", () => {
    const run = jelly()
    setOn(run)
    play(run, {}, 20)
    expect(run.hero.y).toBe(ledgeOf(run).y)
    setOn(run, 0, 18)
    expect(run.hero.vy).toBeLessThan(0)
    play(run, { down: true }, 1)
    const { y } = ledgeOf(run)
    Object.assign(run.hero, { y: y - 1, vy: 18 })
    play(run, { down: true }, 5)
    expect(run.hero.y).toBe(y)
  })
})
