import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { DANGLER } from "@/src/sim/furniture/dangler"
import { play, playUntil } from "../play"
import { pieceOf, roomWith, strikeAt } from "./roomWith"

const hung = () => roomWith("pan", { 3: "1" })
const lootOf = ({ rooms, at }: ReturnType<typeof hung>) => rooms[at].loot

describe("what hangs from a nail", () => {
  it("swings away from a blow, and comes to rest", () => {
    const run = hung()
    run.hero.facing = 1
    strikeAt(run)
    play(run, {}, 5)
    // It hangs, so its lower end goes right when it turns to the left.
    expect(pieceOf(run).turn).toBeLessThan(0)
    play(run, {}, 900)
    expect(Math.abs(pieceOf(run).turn)).toBeLessThan(0.01)
  })

  it("never swings over its nail, however hard it is struck", () => {
    const run = hung()
    for (let i = 0; i < 40; i += 1) {
      strikeAt(run)
      play(run, {}, 3)
      expect(Math.abs(pieceOf(run).turn)).toBeLessThan(Math.PI / 2)
    }
  })

  it("drops what somebody hid in it, once", () => {
    const run = hung()
    strikeAt(run)
    expect(lootOf(run).length).toBeGreaterThan(0)
    lootOf(run).length = 0
    play(run, {}, 60)
    strikeAt(run)
    expect(lootOf(run)).toHaveLength(0)
  })

  it("rings at every blow", () => {
    const run = hung()
    for (let i = 0; i < 2; i += 1) {
      play(run, {}, 1)
      strikeAt(run)
      const told = run.events.map((event) => "what" in event && event.what)
      expect(told).toContain("rings")
    }
  })

  it("is pushed by whoever runs by", () => {
    const run = hung()
    const { x, homeY } = pieceOf(run)
    Object.assign(run.hero, { x: x - 60, y: homeY + DANGLER.long / 2 })
    playUntil(run, () => pieceOf(run).turn !== 0, { right: true })
    expect(boxOf(run.hero).right).toBeGreaterThan(x - DANGLER.half * 2)
  })
})
