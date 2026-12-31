import { describe, expect, it } from "vitest"
import { play } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

describe("the storm in a jar", () => {
  it("thunders and rains coins with each blow, until it is rained out", () => {
    const run = roomWith("stormJar", { 9: "1" })
    let blows = 0
    let coins = 0
    while (pieceOf(run).state !== "clear") {
      strikeAt(run)
      const count = run.rooms[run.at].loot.length
      expect(count).toBeGreaterThan(coins)
      coins = count
      blows += 1
    }
    expect(blows).toBeGreaterThan(3)
    strikeAt(run)
    expect(run.rooms[run.at].loot.length).toBe(coins)
  })

  it("tells of thunder, and at last that it has cleared up", () => {
    const run = roomWith("stormJar", { 9: "1" })
    while (pieceOf(run).state !== "clear") strikeAt(run)
    const told = run.events.flatMap((event) =>
      event.type === "furniture" ? [event.what] : [],
    )
    expect(new Set(told.slice(0, -1))).toEqual(new Set(["thunder"]))
    expect(told.at(-1)).toBe("clears")
  })

  it("has a lid to stand on", () => {
    const run = roomWith("stormJar", { 9: "1" })
    setOn(run)
    play(run, {}, 30)
    expect(run.hero.y).toBe(ledgeOf(run).y)
  })
})
