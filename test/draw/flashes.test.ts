import { createFlashes } from "@/src/draw/flashes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"

/** How many full flashes there are in each second, if one is wanted this often. */
const countIn = (seconds: number, every: number) => {
  const flashes = createFlashes({ flashes: 1 })
  let count = 0
  for (let step = 0; step < seconds * STEPS_PER_SECOND; step += 1) {
    flashes.step()
    if (step % every === 0 && flashes.ask() === 1) count += 1
  }
  return count / seconds
}

describe("flashes", () => {
  it.each([5, 7, 9, 12, 19])(
    "are never more than three in a second, if wanted every %i steps",
    (every) => {
      expect(countIn(10, every)).toBeLessThanOrEqual(3)
      expect(countIn(10, every)).toBeGreaterThan(1)
    },
  )

  it("are full if they are rare, or come at the same time", () => {
    expect(countIn(10, STEPS_PER_SECOND)).toBe(1)
    const flashes = createFlashes({ flashes: 1 })
    expect([flashes.ask(), flashes.ask()]).toEqual([1, 1])
  })

  it("are weaker for whoever wants fewer", () => {
    expect(createFlashes({ flashes: 0.25 }).ask()).toBe(0.25)
  })
})
