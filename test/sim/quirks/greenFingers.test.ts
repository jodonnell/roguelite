import { describe, expect, it } from "vitest"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

describe("green fingers", () => {
  const withFlower = () => {
    const run = runWith("greenFingers")
    // For a first ringer, no Candleback that falls spills its candle.
    run.gone = 0
    const foe = calmFoe(run)
    Object.assign(foe, { x: run.hero.x + 120, health: 1 })
    play(run, { attack: true }, 1)
    playUntil(run, ({ odd }) => odd.flowers?.length === 1)
    return run
  }

  it("let a flower grow on the floor under a foe that fell", () => {
    const run = withFlower()
    expect(run.odd.flowers?.[0].y).toBe(run.hero.y)
  })

  it("do the ringer good, once, when the flower has grown", () => {
    const run = withFlower()
    run.hero.health = 10
    const [flower] = run.odd.flowers ?? []
    run.hero.x = flower.x
    const events = playUntil(run, ({ odd }) => odd.flowers?.length === 0)
    expect(events.at(-1)?.type).toBe("picked")
    expect(run.hero.health).toBeGreaterThan(10)
  })

  it("leave the flower for later if the ringer is well", () => {
    const run = withFlower()
    run.hero.x = run.odd.flowers?.[0].x ?? 0
    play(run, {}, 200)
    expect(run.odd.flowers).toHaveLength(1)
  })
})
