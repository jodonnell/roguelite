import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { hitTraps } from "@/src/sim/stepTraps"
import { lettersOf } from "@/src/sim/traps/letters"
import { boxOfPlan } from "@/src/sim/traps/trap"
import { play } from "../play"
import { PLANS } from "./plans"
import { FLOOR, hallWith, isHurt, putHero, trapIn, until } from "./stage"

const plan = PLANS.letters
const box = boxOfPlan(plan)
const middle = (box.left + box.right) / 2
const HIGH_UP = (FLOOR - 6) * CELL

/** Stays at a place for one whole flight, in the air too. */
const stayThrough = (run: Run, y: number) => {
  while (trapIn(run).mood === "windup" || trapIn(run).mood === "strike") {
    putHero(run, middle, y)
    play(run, {}, 1)
  }
}

describe("letters that nobody answered", () => {
  it("fly at whoever stays as high up as it is", () => {
    const { run } = hallWith(plan)
    putHero(run, middle)
    until(run, "windup")
    stayThrough(run, FLOOR * CELL)
    expect(isHurt(run)).toBe(true)
  })

  it("pass by whoever gets out of their row in time", () => {
    const { run } = hallWith(plan)
    putHero(run, middle)
    until(run, "windup")
    stayThrough(run, HIGH_UP)
    expect(isHurt(run)).toBe(false)
  })

  it("come from the other side each time", () => {
    const { run } = hallWith(plan)
    const ways = [0, 0, 0].map(() => {
      putHero(run, middle)
      until(run, "windup")
      const { way } = trapIn(run)
      until(run, "rest")
      return way
    })
    expect(ways[1]).toBe(-ways[0])
    expect(ways[2]).toBe(ways[0])
  })

  it("give way to a blow, and have a coin in them, but not for ever", () => {
    const { run } = hallWith(plan)
    const coins = () => run.gold + run.rooms[run.at].loot.length
    const strikeOne = () => {
      until(run, "strike")
      run.hero.safeSteps = 999
      play(run, {}, 30)
      const trap = trapIn(run)
      const all = lettersOf(trap)
      const blow = { direction: 1, isPlunge: false, struck: [] } as const
      hitTraps(run, all[0], { ...blow, struck: [] })
      return [all.length, lettersOf(trap).length]
    }
    putHero(run, middle)
    const before = coins()
    const [had, has] = strikeOne()
    expect(has).toBeLessThan(had)
    expect(coins()).toBeGreaterThan(before)
    for (let i = 0; i < 20; i += 1) {
      until(run, "rest")
      strikeOne()
    }
    until(run, "rest")
    play(run, {}, 200)
    const late = coins()
    strikeOne()
    play(run, {}, 10)
    expect(coins()).toBe(late)
  })
})
