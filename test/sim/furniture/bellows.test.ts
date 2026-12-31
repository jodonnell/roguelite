import { describe, expect, it } from "vitest"
import { BLOW_STEPS } from "@/src/sim/furniture/bellows"
import { CELL } from "@/src/sim/grid"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn } from "./roomWith"

const HEIGHT = 40
const flue = (rows: Record<number, string> = {}) =>
  roomWith("bellows", { [HEIGHT - 2]: "1", ...rows }, HEIGHT)
const FAST = 14

describe("the bellows", () => {
  it("blow whoever comes down on them up the flue, further than any jump", () => {
    const run = flue()
    const { y } = ledgeOf(run)
    setOn(run, 0, FAST)
    let highest = y
    play(run, {}, BLOW_STEPS, () => {
      highest = Math.min(highest, run.hero.y)
      return false
    })
    expect(y - highest).toBeGreaterThan(15 * CELL)
  })

  it("don't blow for one that only steps on them", () => {
    const run = flue()
    setOn(run)
    play(run, {}, 30)
    expect(pieceOf(run).state).toBe("")
    expect(run.hero.isGrounded).toBe(true)
  })

  it("draw in air before they blow again", () => {
    const run = flue()
    setOn(run, 0, FAST)
    expect(pieceOf(run).state).toBe("blows")
    run.hero.x = CELL * 2
    playUntil(run, () => pieceOf(run).state === "fills")
    setOn(run, 0, FAST)
    expect(pieceOf(run).state).toBe("fills")
    playUntil(run, () => pieceOf(run).state === "")
  })

  it("leave one alone who isn't over them, or who dashes out", () => {
    const run = flue()
    run.stats.ownDash = null
    setOn(run, 0, FAST)
    play(run, {}, 20)
    const { vy } = run.hero
    expect(vy).toBeLessThan(0)
    run.hero.dashes = 1
    play(run, { right: true, dash: true }, 2)
    expect(run.hero.vy).toBe(0)
  })
})
