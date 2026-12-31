import { describe, expect, it } from "vitest"
import { NOWHERE } from "@/src/sim/furniture/piece"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

describe("a plug of wax", () => {
  it("gives way to a few blows, and lets honey run with a cake in it", () => {
    const run = roomWith("honeyPlug", { 5: "1" })
    const { loot } = run.rooms[run.at]
    let blows = 0
    while (pieceOf(run).state === "") {
      strikeAt(run)
      blows += 1
    }
    expect(blows).toBeGreaterThan(1)
    expect(pieceOf(run).state).toBe("runs")
    expect(loot.filter(({ look }) => look === "cake")).toHaveLength(1)
    expect(loot.some(({ look }) => look === "coin")).toBe(true)
    playUntil(run, () => pieceOf(run).state === "dry")
    const count = run.rooms[run.at].loot.length
    strikeAt(run)
    expect(run.rooms[run.at].loot.length).toBe(count)
  })
})

describe("a lid of wax", () => {
  it("holds whoever stands on it", () => {
    const run = roomWith("waxLid", { 5: "1" })
    setOn(run)
    play(run, {}, 200)
    expect(run.hero.y).toBe(ledgeOf(run).y)
  })

  it("breaks under a plunge, for good", () => {
    const run = roomWith("waxLid", { 5: "1" })
    setOn(run)
    play(run, { jump: true }, 12)
    play(run, { jump: true, down: true, attack: true }, 1)
    playUntil(run, () => pieceOf(run).state === "broken")
    expect(ledgeOf(run)).toEqual(NOWHERE)
    play(run, {}, 600)
    expect(ledgeOf(run)).toEqual(NOWHERE)
  })

  it("breaks after a few blows too", () => {
    const run = roomWith("waxLid", { 5: "1" })
    for (let i = 0; i < 3; i += 1) strikeAt(run)
    expect(pieceOf(run).state).toBe("broken")
  })
})
