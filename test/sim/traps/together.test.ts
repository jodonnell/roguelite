import { describe, expect, it } from "vitest"
import { isAtTrick } from "@/src/sim/champions/champion"
import { crown } from "@/src/sim/champions/crown"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { middleOf } from "@/src/sim/traps/trap"
import { play, playUntil } from "../play"
import { FLOOR, hallWith, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"
import { CELL } from "@/src/sim/grid"

/*
 * What becomes of champions, of pairs and of turns, where there are traps too.
 */

/** Two slices of toast are about to fly through where these foes are. */
const overToaster = (kinds: readonly FoeName[]) => {
  const { run, trap } = hallWith(PLANS.toaster)
  const x = middleOf(trap.box)
  putHero(run, x - 8 * CELL)
  run.hero.safeSteps = 1e6
  const foes = kinds.map((kind, i) => {
    const foe = createFoe(kind, 100 + i, x + i * 5 * CELL, FLOOR * CELL)
    foe.isGrounded = true
    foe.health = 999
    return foe
  })
  run.rooms[run.at].foes = foes
  return { run, x, foes }
}
const makeStrike = (run: Run) => {
  const trap = trapIn(run)
  Object.assign(trap, { mood: "windup", moodSteps: 9999 })
}
const windUp = (foe: Foe, attack = "") =>
  Object.assign(foe, { mood: "windup", moodSteps: 1, attack })

describe("a trap", () => {
  it("hurts a champion at its trick, and neither throws it nor breaks that off", () => {
    const { run, foes } = overToaster(["candleback"])
    const [lord] = foes
    crown(lord)
    windUp(lord, "trick")
    const { x, y, health } = lord
    makeStrike(run)
    playUntil(run, () => lord.health < health)
    play(run, {}, 5)
    expect(isAtTrick(lord)).toBe(true)
    expect(lord).toMatchObject({ x, y })
  })

  it("throws a champion that isn't at it", () => {
    const { run, foes } = overToaster(["candleback"])
    const [lord] = foes
    crown(lord)
    const { y, health } = lord
    makeStrike(run)
    playUntil(run, () => lord.health < health)
    playUntil(run, () => run.freeze === 0)
    play(run, {}, 5)
    expect(lord.y).toBeLessThan(y)
  })

  it.each([0, 1])("parts two that are at something, whichever it hits", (n) => {
    const { run, x, foes } = overToaster(["candleback", "candleback"])
    const [lead, mate] = foes
    // It hits the other one if the two have changed places.
    if (n === 1) [lead.x, mate.x] = [x + 5 * CELL, x]
    lead.bond = { pair: "pincers", mate: mate.id, isLead: true, beat: 0 }
    mate.bond = { pair: "pincers", mate: lead.id, isLead: false, beat: 0 }
    // One that guards itself feels no blow, but is thrown.
    mate.facing = x < mate.x ? -1 : 1
    for (const foe of foes) windUp(foe, "pincers")
    makeStrike(run)
    playUntil(run, () => trapIn(run).struck.length > 0)
    playUntil(run, () => run.freeze === 0)
    play(run, {}, 1)
    expect(foes.map(({ bond }) => bond)).toEqual([null, null])
  })

  it("takes the turn from a foe that it throws", () => {
    const { run, foes } = overToaster(["sloshpot"])
    const [foe] = foes
    windUp(foe)
    foe.waited = 50
    makeStrike(run)
    playUntil(run, () => trapIn(run).struck.length > 0)
    expect(foe).toMatchObject({ mood: "idle", waited: 0 })
    expect(foe.stunSteps).toBeGreaterThan(0)
  })
})

describe("the proofreader", () => {
  const study = () => {
    const { run, trap } = hallWith(PLANS.proofreader)
    putHero(run, middleOf(trap.box))
    run.hero.safeSteps = 1e6
    const foe = createFoe("candleback", 100, trap.box.right, FLOOR * CELL)
    run.rooms[run.at].foes = [foe]
    return { run, foe }
  }

  it("lets a champion finish its trick before it takes aim", () => {
    const { run, foe } = study()
    crown(foe)
    trapIn(run).moodSteps = 999
    windUp(foe, "trick")
    play(run, {}, 1)
    expect(trapIn(run).mood).toBe("idle")
    playUntil(run, () => !isAtTrick(foe))
    playUntil(run, () => trapIn(run).mood === "windup" || isAtTrick(foe))
    expect(trapIn(run).mood).toBe("windup")
  })
})
