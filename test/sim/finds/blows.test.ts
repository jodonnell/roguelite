import { describe, expect, it } from "vitest"
import { SHADOW_REACH } from "@/src/sim/finds/leftBehindShadow"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, plungeDown, putFoe } from "./field"

describe("the left-behind shadow", () => {
  it("strikes a while later, where a dash began", () => {
    const run = fieldWith(["leftBehindShadow"])
    const foe = putFoe(run, -SHADOW_REACH / 2)
    const far = putFoe(run, -SHADOW_REACH * 3)
    play(run, { right: true, dash: true }, 1)
    play(run, { right: true }, 10)
    expect(lossOf(foe)).toBe(0)
    playUntil(run, () => lossOf(foe) > 0, { right: true }, 60)
    const once = lossOf(foe)
    playUntil(run, ({ finds }) => finds.things.length === 0)
    expect(lossOf(foe)).toBe(once)
    expect(lossOf(far)).toBe(0)
  })

  it("has foes take it for the hero until it strikes", () => {
    const run = fieldWith(["leftBehindShadow"])
    const { x } = run.hero
    play(run, { right: true, dash: true }, 1)
    play(run, { right: true }, 10)
    expect(Math.abs((run.lure?.x ?? 0) - x)).toBeLessThan(run.hero.width)
    playUntil(run, ({ finds }) => finds.things.length === 0, { right: true })
    play(run, {}, 1)
    expect(run.lure).toBeNull()
  })
})

describe("thunder in a sock", () => {
  it("strikes three of those near when a plunge comes down", () => {
    const run = fieldWith(["sockThunder"])
    const foes = [150, 220, 290, 360, 430].map((away) => putFoe(run, away))
    plungeDown(run)
    play(run, {}, 5)
    expect(foes.filter((foe) => lossOf(foe) > 0)).toHaveLength(3)
  })
})

describe("the duchess's cushion", () => {
  it("bursts harder with each bounce, until the hero lands", () => {
    const run = fieldWith(["duchessCushion"])
    const beside = putFoe(run, 110)
    const losses = [0, 1, 2].map(() => {
      const before = beside.health
      putFoe(run, 0)
      plungeDown(run)
      play(run, {}, 8)
      return before - beside.health
    })
    expect(losses[0]).toBeGreaterThan(0)
    expect(losses[1]).toBeGreaterThan(losses[0])
    expect(losses[2]).toBeGreaterThan(losses[1])
    playUntil(run, ({ hero }) => hero.isGrounded)
    play(run, {}, 2)
    const before = beside.health
    putFoe(run, 0)
    plungeDown(run)
    play(run, {}, 8)
    expect(before - beside.health).toBeCloseTo(losses[0])
  })
})
