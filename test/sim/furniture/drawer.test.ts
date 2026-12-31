import { describe, expect, it } from "vitest"
import { SLIDE_STEPS } from "@/src/sim/furniture/drawer"
import type { Run } from "@/src/sim/state"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import { play } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const strike = (run: Run, which: number) => {
  const { x, y } = pieceOf(run, which)
  run.hero.struck = []
  const box = { left: x - 1, right: x + 1, top: y + 5, bottom: y + 9 }
  strikeFurniture(run, box, run.hero.struck)
  play(run, {}, SLIDE_STEPS)
}

describe("a drawer", () => {
  it("can be stood on only once a blow has had it slide out", () => {
    const run = roomWith("drawer", { 6: "1" })
    const { x, y } = pieceOf(run)
    Object.assign(run.hero, { x, y: y - 5 })
    play(run, {}, 10)
    expect(run.hero.y).toBeGreaterThan(y)
    strike(run, 0)
    expect(ledgeOf(run).y).toBe(y)
    setOn(run)
    play(run, {}, 10)
    expect(run.hero.y).toBe(y)
  })

  it("has the first go back in when too many are out", () => {
    const run = roomWith("drawer", { 2: "1.....1.....1.....1" })
    const states = () => [0, 1, 2, 3].map((i) => pieceOf(run, i).state)
    for (const which of [0, 1, 2]) strike(run, which)
    expect(states()).toEqual(["out", "out", "out", ""])
    strike(run, 3)
    expect(states()).toEqual(["in", "out", "out", "out"])
  })
})

describe("a stuck drawer", () => {
  it("takes some blows, and pays for them once", () => {
    const run = roomWith("stuckDrawer", { 6: "1" })
    const goldIn = () =>
      run.gold +
      run.rooms[run.at].loot.reduce((sum, { value }) => sum + value, 0)
    strikeAt(run)
    expect(pieceOf(run).state).toBe("")
    expect(goldIn()).toBe(0)
    strikeAt(run)
    strikeAt(run)
    expect(pieceOf(run).state).toBe("out")
    const gold = goldIn()
    expect(gold).toBeGreaterThan(0)
    pieceOf(run).state = "in"
    strikeAt(run)
    expect(pieceOf(run).state).toBe("out")
    expect(goldIn()).toBe(gold)
  })
})
