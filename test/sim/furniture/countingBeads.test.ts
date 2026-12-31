import { describe, expect, it } from "vitest"
import { SLIDE_STEPS } from "@/src/sim/furniture/countingBeads"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const frame = (rows = {}) => roomWith("countingBeads", { 10: "1", ...rows })
const isStill = (run: ReturnType<typeof frame>) => pieceOf(run).state === ""

describe("the counting beads", () => {
  it("slide to the other end of their rod, and back the other way", () => {
    const run = frame()
    const { left } = ledgeOf(run)
    run.hero.facing = 1
    strikeAt(run)
    playUntil(run, () => isStill(run))
    expect(ledgeOf(run).left).toBeGreaterThan(left)
    run.hero.facing = -1
    strikeAt(run)
    playUntil(run, () => isStill(run))
    expect(ledgeOf(run).left).toBe(left)
  })

  it("only click if they are struck toward the end that they are at", () => {
    const run = frame()
    const { left } = ledgeOf(run)
    run.hero.facing = -1
    strikeAt(run)
    play(run, {}, SLIDE_STEPS)
    expect(ledgeOf(run).left).toBe(left)
  })

  it("take whoever stands on them along", () => {
    const run = frame()
    setOn(run)
    play(run, {}, 5)
    const { x } = run.hero
    playUntil(run, () => !isStill(run), { attack: true, right: true }, 60)
    playUntil(run, () => isStill(run))
    expect(run.hero.x).toBeGreaterThan(x + 200)
    expect(run.hero.y).toBe(ledgeOf(run).y)
  })

  it("run over each foe on their way once, and leave it alone at rest", () => {
    const run = frame({ 10: "1...c" })
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    foe.heldSteps = 1e4
    run.hero.x = 1700
    play(run, {}, 30)
    expect(foe.health).toBe(health)
    run.hero.facing = 1
    strikeAt(run)
    const events = playUntil(run, () => isStill(run))
    expect(foe.health).toBeLessThan(health)
    expect(events.filter(({ type }) => type === "foeHit")).toHaveLength(1)
  })
})
