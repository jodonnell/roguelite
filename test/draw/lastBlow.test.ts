import { lastBlow } from "@/src/draw/foes/breaks/lastBlow"
import type { GameEvent } from "@/src/sim/events"

const at = { x: 100, y: 200 }
const hit = (damage: number, more = {}): GameEvent => ({
  ...at,
  type: "foeHit",
  foe: 1,
  damage,
  direction: 1,
  ...more,
})

describe("how hard the last blow was", () => {
  it("goes by its damage, and never beyond 1", () => {
    const blows = [1, 10, 20, 500].map((damage) => lastBlow([hit(damage)], at))
    expect(blows).toEqual(blows.toSorted((a, b) => a - b))
    expect(blows[1]).toBeLessThan(blows[2])
    expect(blows[3]).toBe(1)
  })

  it("is harder if it was a lucky one", () => {
    const lucky = lastBlow([hit(10, { isCrit: true })], at)
    expect(lucky).toBeGreaterThan(lastBlow([hit(10)], at))
  })

  it("isn't that of another foe that was hit as well", () => {
    expect(lastBlow([hit(30, { x: 400 }), hit(1)], at)).toBe(0)
  })
})
