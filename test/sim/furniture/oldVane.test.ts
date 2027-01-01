import { describe, expect, it } from "vitest"
import { galeIn } from "@/src/sim/gale"
import { CELL } from "@/src/sim/grid"
import { NOWHERE } from "@/src/sim/furniture/piece"
import { play, playUntil } from "../play"
import { ledgeOf, pieceOf, roomWith, setOn, strikeAt } from "./roomWith"

const roof = (rows = {}) => roomWith("oldVane", { 10: "1", ...rows })

describe("the old vane", () => {
  it("holds whoever stands on it, until it spins", () => {
    const run = roof()
    setOn(run)
    play(run, {}, 5)
    expect(run.hero.y).toBe(ledgeOf(run).y)
    strikeAt(run)
    play(run, {}, 2)
    expect(ledgeOf(run)).toEqual(NOWHERE)
    playUntil(run, () => pieceOf(run).state === "")
    expect(ledgeOf(run)).not.toEqual(NOWHERE)
  })

  it("sweeps the foes around it, once each", () => {
    for (const row of ["1..c", "c..1"]) {
      const run = roof({ 10: row })
      const [foe] = run.rooms[run.at].foes
      const { health } = foe
      foe.heldSteps = 1e4
      foe.safeSteps = 0
      run.hero.x = 1700
      play(run, {}, 20)
      expect(foe.health).toBe(health)
      strikeAt(run)
      const events = playUntil(run, () => pieceOf(run).state === "")
      expect(foe.health).toBeLessThan(health)
      expect(events.filter(({ type }) => type === "foeHit")).toHaveLength(1)
    }
  })

  it("lets go of a wind the way it was struck, for a while", () => {
    for (const way of [1, -1] as const) {
      const run = roof()
      Object.assign(run.hero, { x: 16 * CELL, y: 11 * CELL })
      play(run, {}, 10)
      strikeAt(run, 0, way)
      play(run, {}, 20)
      expect(Math.sign(galeIn(run))).toBe(way)
      const { x } = run.hero
      playUntil(run, () => galeIn(run) === 0)
      expect((run.hero.x - x) * way).toBeGreaterThan(CELL)
      play(run, {}, 120)
      expect(pieceOf(run).state).toBe("")
      expect(galeIn(run)).toBe(0)
    }
  })

  it("has that wind go on after its arms hold one again", () => {
    const run = roof()
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "blows")
    expect(ledgeOf(run)).not.toEqual(NOWHERE)
    expect(galeIn(run)).not.toBe(0)
  })

  it("points the other way after that", () => {
    const run = roof()
    const { turn } = pieceOf(run)
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "")
    expect(Math.cos(pieceOf(run).turn)).toBeCloseTo(-Math.cos(turn))
  })
})
