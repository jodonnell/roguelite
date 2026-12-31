import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const sink = () => roomWith("suds", { 16: "1" }, 18)

describe("the suds in the sink", () => {
  it("hold who stands on them", () => {
    const run = sink()
    setOn(run)
    play(run, {}, 5)
    expect(run.hero.isGrounded).toBe(true)
    expect(run.hero.y).toBe(ledgeOf(run).y)
  })

  it("rise with the hero when the tap is hit, and sink again more slowly", () => {
    const run = sink()
    setOn(run)
    const { y } = ledgeOf(run)
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "stays")
    const up = run.step
    expect(run.hero.y).toBeLessThan(y)
    expect(run.hero.y).toBe(ledgeOf(run).y)
    playUntil(run, () => pieceOf(run).state === "")
    expect(ledgeOf(run).y).toBe(y)
    expect(run.step - up).toBeGreaterThan(up)
  })

  it("rise again from where they are", () => {
    const run = sink()
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "sinks")
    play(run, {}, 60)
    const { y } = ledgeOf(run)
    strikeAt(run)
    play(run, {}, 5)
    expect(ledgeOf(run).y).toBeLessThan(y)
  })
})
