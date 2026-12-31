import { describe, expect, it } from "vitest"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const goldIn = (run: Run) =>
  run.gold + run.rooms[run.at].loot.reduce((sum, { value }) => sum + value, 0)

describe("the penny in the slot", () => {
  it("lets a coin by with each blow, and comes down after a few", () => {
    const run = roomWith("pennyJam", { 1: "1" })
    let gold = 0
    let blows = 0
    while (pieceOf(run).state === "") {
      strikeAt(run)
      blows += 1
      expect(goldIn(run)).toBeGreaterThan(gold)
      gold = goldIn(run)
    }
    expect(blows).toBeGreaterThan(1)
    const { y } = pieceOf(run)
    playUntil(run, () => pieceOf(run).state === "lies")
    expect(pieceOf(run).y).toBeGreaterThan(y)
  })

  it("lies there to be stood on, and pays no more", () => {
    const run = roomWith("pennyJam", { 1: "1" })
    while (pieceOf(run).state === "") strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "lies")
    const gold = goldIn(run)
    strikeAt(run)
    expect(goldIn(run)).toBe(gold)
    setOn(run)
    play(run, {}, 5)
    expect(run.hero.y).toBe(ledgeOf(run).y)
  })
})
