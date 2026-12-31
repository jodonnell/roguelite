import { describe, expect, it } from "vitest"
import { NOWHERE } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const [HIS, HERS] = [0, 2]
const FLOOR = 19 * CELL
const house = (rows = {}) => {
  const run = roomWith("weatherPair", { 15: "11", ...rows }, 20)
  Object.assign(run.hero, { x: 2 * CELL, y: FLOOR, isGrounded: true })
  return run
}
const isStill = (run: Run) => pieceOf(run).state === ""
const turn = (run: Run) => {
  strikeAt(run)
  playUntil(run, isStill)
}
const isOut = (run: Run, whose: number) => ledgeOf(run, whose) !== NOWHERE

describe("the couple of the weather house", () => {
  it("is never out together, and changes places at a blow", () => {
    const run = house()
    for (const whose of [HIS, HERS, HIS]) {
      expect(isOut(run, whose)).toBe(true)
      expect(isOut(run, whose === HIS ? HERS : HIS)).toBe(false)
      turn(run)
    }
  })

  it("comes out on a side of its own", () => {
    const run = house()
    const { homeX } = pieceOf(run)
    expect(ledgeOf(run, HIS).right).toBeLessThan(homeX)
    turn(run)
    expect(ledgeOf(run, HERS).left).toBeGreaterThan(homeX)
  })

  it("holds the hero on the beam, and over their heads", () => {
    const run = house()
    for (const ledge of [HIS, HIS + 1]) {
      setOn(run, ledge)
      play(run, {}, 5)
      expect(run.hero.y).toBe(ledgeOf(run, ledge).y)
    }
    expect(ledgeOf(run, HIS + 1).y).toBeLessThan(ledgeOf(run, HIS).y)
  })

  it("knocks a foe aside that is in the way", () => {
    const run = house({ 8: "............b" })
    const [foe] = run.rooms[run.at].foes
    foe.health = 500
    strikeAt(run)
    playUntil(run, () => {
      const { homeX, homeY } = pieceOf(run)
      Object.assign(foe, { x: homeX + 5 * CELL, y: homeY - 7.5 * CELL })
      return isStill(run)
    })
    expect(foe.health).toBeLessThan(500)
  })

  it("tells what the weather is now", () => {
    const run = house()
    const told: string[] = []
    for (let i = 0; i < 2; i += 1) {
      strikeAt(run)
      for (let step = 0; step < 90; step += 1) {
        for (const event of play(run, {}, 1)) {
          if (event.type === "furniture") told.push(event.what)
        }
      }
    }
    expect(told.indexOf("shines")).toBeGreaterThanOrEqual(0)
    expect(told.indexOf("rains")).toBeGreaterThan(told.indexOf("shines"))
  })
})
