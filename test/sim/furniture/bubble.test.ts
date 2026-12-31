import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { pieceOf, roomWith, strikeAt } from "./roomWith"

const pond = () => roomWith("bubble", { 13: "1" }, 16)

describe("a bubble", () => {
  it("swells, rises, bursts, and comes anew", () => {
    const run = pond()
    const bubble = pieceOf(run)
    playUntil(run, () => bubble.state === "rises")
    const { y } = bubble
    play(run, {}, 40)
    expect(bubble.y).toBeLessThan(y)
    playUntil(run, () => bubble.state === "")
    expect(bubble.y).toBe(bubble.homeY)
    playUntil(run, () => bubble.state === "rises")
  })

  it("bursts when it is hit, and has gold in it only once", () => {
    const run = pond()
    const bubble = pieceOf(run)
    const { loot } = run.rooms[run.at]
    playUntil(run, () => bubble.state === "rises")
    strikeAt(run)
    expect(bubble.state).toBe("")
    expect(loot.length).toBeGreaterThan(0)
    const { length } = loot
    playUntil(run, () => bubble.state === "rises")
    strikeAt(run)
    expect(loot).toHaveLength(length)
  })
})
