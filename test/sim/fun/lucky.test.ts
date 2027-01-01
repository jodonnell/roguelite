import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { placeFun } from "@/src/sim/fun"
import { createFun } from "@/src/sim/fun/fun"
import { NO_INPUT } from "@/src/sim/input"
import { hurtFoe } from "@/src/sim/hurt"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { newRun } from "../play"

const LOST = 400
const LONG = 60 * 30

const started = (seed: number): Run => {
  const run = newRun({
    seed,
    left: {
      hasWon: false,
      last: {
        name: "Odalys Pepperpot",
        hero: "grandmother",
        lost: LOST,
        felledBy: { type: "foe", kind: "candleback", isChampion: false },
      },
    },
  })
  run.fun = createFun("lucky")
  placeFun(run)
  return run
}

const luckyOf = (run: Run) => {
  const lucky = run.fun?.lucky
  if (!lucky) throw new Error("Nobody was lucky")
  const foe = run.rooms[lucky.room].foes.find(({ id }) => id === lucky.id)
  if (!foe) throw new Error("It is nowhere")
  return { lucky, foe }
}

/** Beside it, and nobody can hurt the hero. */
const met = (seed: number): Run => {
  const run = started(seed)
  const { lucky, foe } = luckyOf(run)
  enterRoom(run, lucky.room, { x: foe.x + 90, y: foe.y - 4 })
  run.hero.safeSteps = 1e9
  return run
}

describe("the foe that felled the last heir", () => {
  it.each([1, 2, 3, 4, 5, 6])(
    "is in castle %i, with a part of the gold",
    (seed) => {
      const { foe } = luckyOf(started(seed))
      expect(foe.kind).toBe("candleback")
      expect(foe.purse).toBeGreaterThan(0)
      expect(foe.purse).toBeLessThan(LOST)
    },
  )

  it.each([1, 2, 3, 4, 5, 6])(
    "runs from the hero, until it is out of breath, in castle %i",
    (seed) => {
      const run = met(seed)
      const moods = new Set<string>()
      for (let i = 0; i < LONG; i += 1) {
        const { lucky, foe } = luckyOf(run)
        moods.add(lucky.mood)
        if (lucky.mood === "cornered") break
        if (lucky.room !== run.at)
          enterRoom(run, lucky.room, { x: foe.x + 90, y: foe.y - 4 })
        run.hero.safeSteps = 1e9
        stepRun(run, NO_INPUT)
      }
      expect([...moods]).toEqual(["struts", "gasps", "flees", "cornered"])
    },
  )

  it("can't be felled before it has run", () => {
    const run = met(1)
    while (luckyOf(run).lucky.mood !== "gasps") stepRun(run, NO_INPUT)
    hurtFoe(run, luckyOf(run).foe, 1e6, 1, { isMighty: true })
    expect(luckyOf(run).foe.health).toBeGreaterThan(0)
  })

  it("gives back what it had on it", () => {
    const run = met(1)
    const { foe } = luckyOf(run)
    const { purse } = foe
    foe.safeSteps = 0
    hurtFoe(run, foe, 1e6, 1, { isMighty: true })
    const coins = run.rooms[run.at].loot.reduce(
      (sum, { value }) => sum + value,
      0,
    )
    expect(coins).toBeGreaterThanOrEqual(purse)
    // A blow that fells somebody has all stand still for a moment.
    for (let i = 0; i < 60; i += 1) stepRun(run, NO_INPUT)
    expect(run.fun?.lucky).toBeNull()
  })
})
