import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { dodges } from "../dodger"
import { playUntil } from "../play"
import { isAt, meet, untilTrick } from "./arena"

describe("Duke Butterhands", () => {
  it("skates right through whoever stands there", () => {
    const { run, hero, foe } = meet("slipsmith", { aside: 6 })
    untilTrick(run, foe)
    playUntil(run, isAt(foe, "strike"))
    const side = Math.sign(foe.x - hero.x)
    playUntil(run, () => foe.mood !== "strike")
    expect(hero.health).toBeLessThan(run.stats.health)
    expect(Math.sign(foe.x - hero.x)).toBe(-side)
  })

  it("lies there then, not far from whoever has jumped", () => {
    const { run, hero, foe } = meet("slipsmith", { aside: 6 })
    untilTrick(run, foe)
    expect(dodges(run, () => foe.dazedSteps > 0)).toBe(true)
    expect(Math.abs(foe.x - hero.x)).toBeLessThan(12 * CELL)
  })
})
