import { describe, expect, it } from "vitest"
import { SHADOW_REACH } from "@/src/sim/finds/leftBehindShadow"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, putFoe } from "./field"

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
