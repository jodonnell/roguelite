import { describe, expect, it } from "vitest"
import { runWith } from "./odd"

describe("someone who exaggerates", () => {
  it("throws foes farther and earns more, but can take less", () => {
    const { stats } = runWith("exaggerates")
    const plain = runWith("storyteller").stats
    expect(stats.push).toBeGreaterThan(plain.push)
    expect(stats.goldShare).toBeGreaterThan(plain.goldShare)
    expect(stats.health).toBeLessThan(plain.health)
  })
})
