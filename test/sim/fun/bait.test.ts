import { describe, expect, it } from "vitest"
import { createFun } from "@/src/sim/fun/fun"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { chased, huntOf } from "../hunter/hunts"

const LONG = 60 * 20

/** Somebody with a full purse, with the hunter in the same room. */
const hunted = (isTried = true): Run => {
  const run = chased({ seed: 5 })
  if (isTried) run.fun = createFun("bait")
  run.gold = 500
  for (let i = 0; i < LONG && huntOf(run).room !== run.at; i += 1)
    stepRun(run, NO_INPUT)
  return run
}

const until = (run: Run, isDone: () => boolean, isDown = false) => {
  for (let i = 0; i < LONG && !isDone(); i += 1)
    stepRun(run, { ...NO_INPUT, down: isDown })
  expect(isDone()).toBe(true)
}

const isCounting = (run: Run) => huntOf(run).foe.attack === "counts"

describe("a handful of gold for the hunter", () => {
  it("falls from whoever kneels, and the hunter counts it", () => {
    const run = hunted()
    until(run, () => !!run.fun?.bait, true)
    expect(run.gold).toBeLessThan(500)
    until(run, () => isCounting(run))
  })

  it("is the hunter's once it has counted it", () => {
    const run = hunted()
    until(run, () => !!run.fun?.bait, true)
    until(run, () => run.hoard.gold > 0)
    expect(run.hoard.gold + run.gold).toBe(500)
  })

  it("doesn't fall in the plain game", () => {
    const run = hunted(false)
    for (let i = 0; i < 200; i += 1) stepRun(run, { ...NO_INPUT, down: true })
    expect(run.gold).toBe(500)
  })

  it("is thrown after who puts the hunter out too often", () => {
    const run = hunted()
    until(run, () => !!run.fun?.bait, true)
    until(run, () => isCounting(run))
    for (let i = 0; i < 9 && isCounting(run); i += 1) {
      huntOf(run).foe.health -= 5
      for (let step = 0; step < 50; step += 1) stepRun(run, NO_INPUT)
    }
    expect(isCounting(run)).toBe(false)
    expect(run.hoard.gold).toBe(0)
  })

  it("takes a flurry of blows for one", () => {
    const run = hunted()
    until(run, () => !!run.fun?.bait, true)
    until(run, () => isCounting(run))
    for (let i = 0; i < 9; i += 1) {
      huntOf(run).foe.health -= 5
      stepRun(run, NO_INPUT)
    }
    expect(run.fun?.bait?.slips).toBe(1)
  })
})
