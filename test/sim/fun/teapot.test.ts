import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { placeFun } from "@/src/sim/fun"
import { createFun } from "@/src/sim/fun/fun"
import { waysHomeOf } from "@/src/sim/homeward"
import { doorsFrom } from "@/src/sim/hunter/roads"
import { hurtHero } from "@/src/sim/hurt"
import { NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { newRun } from "../play"

const SEEDS = [1, 2, 3, 4, 5, 6]

const potOf = (run: Run) => {
  const pot = run.fun?.pot
  if (!pot) throw new Error("There is no teapot")
  return pot
}

const started = (seed: number): Run => {
  const run = newRun({ seed, gone: 3 })
  run.fun = createFun("teapot")
  placeFun(run)
  return run
}

const carried = (seed: number): Run => {
  const run = started(seed)
  const { room, x, y } = potOf(run)
  run.rooms[room].foes = []
  enterRoom(run, room, { x, y })
  stepRun(run, { ...NO_INPUT, up: true })
  return run
}

const wait = (run: Run, steps: number) => {
  for (let i = 0; i < steps; i += 1) stepRun(run, NO_INPUT)
}

describe("the teapot that tells", () => {
  it.each(SEEDS)("stands away from the ways home in castle %i", (seed) => {
    const run = started(seed)
    for (const { room } of waysHomeOf(run)) {
      const far = doorsFrom(run, room).get(potOf(run).room) ?? 9
      expect(far).toBeGreaterThanOrEqual(2)
    }
  })

  it("is in every castle", () => {
    for (let seed = 1; seed <= 40; seed += 1)
      expect(started(seed).fun?.pot).toBeTruthy()
  })

  it.each(SEEDS)("is taken with up, and calls foes in castle %i", (seed) => {
    const run = carried(seed)
    expect(potOf(run).isCarried).toBe(true)
    run.hero.safeSteps = 1e9
    wait(run, 60 * 4)
    expect(run.rooms[run.at].foes.length).toBeGreaterThan(0)
  })

  it("never fills a room with foes, however often it is taken up", () => {
    const run = carried(1)
    for (let i = 0; i < 12; i += 1) {
      potOf(run).isCarried = false
      wait(run, 30)
      stepRun(run, { ...NO_INPUT, up: true })
      run.hero.safeSteps = 1e9
      wait(run, 120)
    }
    expect(run.rooms[run.at].foes.length).toBeLessThanOrEqual(4)
  })

  it("leaves everybody alone who leaves it alone", () => {
    const run = carried(1)
    potOf(run).isCarried = false
    wait(run, 60 * 20)
    expect(run.rooms[run.at].foes).toEqual([])
  })

  it("is knocked out of the hands by a hit, and is silent then", () => {
    const run = carried(1)
    run.hero.safeSteps = 0
    hurtHero(run, 1, 1)
    // A hit has all stand still for a moment.
    wait(run, 40)
    expect(potOf(run).isCarried).toBe(false)
  })

  it("is worth gold only at home", () => {
    const run = carried(1)
    const { gold } = run
    wait(run, 10)
    expect(run.gold).toBe(gold)
    run.ending = "home"
    wait(run, 3)
    expect(run.gold).toBeGreaterThan(gold)
    const paid = run.gold
    wait(run, 10)
    expect(run.gold).toBe(paid)
  })
})
