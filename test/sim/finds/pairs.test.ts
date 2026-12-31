import { describe, expect, it } from "vitest"
import { findNames, findOf } from "@/src/sim/finds"
import { pairOf, pairs } from "@/src/sim/finds/pairs"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

const isReady = ({ freeze, hero }: Run) => freeze === 0 && hero.move === "free"
const swing = (run: Run) => {
  playUntil(run, isReady)
  run.hero.facing = 1
  play(run, { attack: true }, 1)
  playUntil(run, isReady)
}
const fellOne = (run: Run) => {
  putFoe(run, 100, { health: 1 })
  swing(run)
}

describe("pairs that do something wonderful", () => {
  it("are told of, by either of the two, and never twice", () => {
    expect(pairs.length).toBeGreaterThanOrEqual(6)
    const seen = new Set<string>()
    for (const { both, line } of pairs) {
      const [one, other] = both
      expect(findNames).toContain(one)
      expect(one).not.toBe(other)
      expect(pairOf(one, [other])?.line).toBe(line)
      expect(pairOf(other, [one])?.line).toBe(line)
      expect(line.length).toBeLessThan(80)
      seen.add([...both].sort().join())
    }
    expect(seen.size).toBe(pairs.length)
    expect(pairOf("lateClock", [])).toBeUndefined()
  })

  it("turn foes into jars, and jars into bees", () => {
    const run = fieldWith(["pottersApology", "pickledBees"])
    fellOne(run)
    fellOne(run)
    const [jar] = run.rooms[run.at].props
    expect(findOf("pickledBees").count?.(run)).toBe(0)
    run.hero.x = jar.x - 100
    swing(run)
    expect(findOf("pickledBees").count?.(run)).toBeGreaterThan(0)
  })

  it("turn a won room into fire for the next", () => {
    const run = fieldWith(["tableForOne", "dragonsLeftovers"])
    run.gold = 50
    fellOne(run)
    playUntil(run, () => {
      const cake = run.rooms[run.at].loot.find(({ look }) => look === "cake")
      if (cake && !cake.isTaken) run.hero.x = cake.x
      return !!findOf("dragonsLeftovers").count?.(run)
    })
    const foe = putFoe(run, run.stats.reach + 100)
    swing(run)
    play(run, {}, 30)
    expect(lossOf(foe)).toBeGreaterThan(0)
  })

  it("have who gets up again burn at once", () => {
    const run = fieldWith(["spareTomorrow", "lastCandleEnd"])
    const foe = putFoe(run, 0)
    run.hero.health = 1
    run.hero.safeSteps = 0
    playUntil(run, ({ events }) => events.some(({ type }) => type === "nip"))
    expect(foe.health).toBeGreaterThan(0)
    expect(run.ending).toBeNull()
  })

  it("make a jar worth an egg sooner or later", () => {
    const run = fieldWith(["pottersApology", "gandersCough"])
    for (let i = 0; i < 6; i += 1) fellOne(run)
    playUntil(run, () => {
      const { loot } = run.rooms[run.at]
      const coin = loot.find(({ isTaken }) => !isTaken)
      if (coin) run.hero.x = coin.x
      return loot.length === 0
    })
    expect(findOf("gandersCough").count?.(run)).toBeGreaterThan(0)
  })
})
