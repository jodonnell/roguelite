import { GO_PLACE, nextPlace, placeOfFeather } from "@/src/session/feathers"
import { FEATHERS } from "@/src/sim/upgrades/upgrade"

const places = new Map([
  ["go", GO_PLACE],
  ...Array.from(
    { length: FEATHERS },
    (_, feather) => [String(feather), placeOfFeather(feather)] as const,
  ),
])
const WAYS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const
/** Enough for a feather's eye, and its price below it. */
const EYE = 124

describe("the tail with all its feathers", () => {
  it("has room for each of them", () => {
    const all = [...places.values()]
    all.forEach((a, i) => {
      for (const b of all.slice(i + 1)) {
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(EYE)
      }
    })
  })

  it("can be gone through with the arrows, from anywhere to anywhere", () => {
    for (const start of places.keys()) {
      const seen = new Set([start])
      for (const from of seen) {
        for (const [right, down] of WAYS) {
          seen.add(nextPlace(places, from, right, down))
        }
      }
      expect(seen.size).toBe(places.size)
    }
  })

  it("goes along the tail with left and right", () => {
    // From the middle of the tail, where all feathers are side by side.
    const [middle] = [...places.entries()]
      .filter(([, { y }]) => y < 200)
      .map(([name]) => name)
    const next = nextPlace(places, middle, 1, 0)
    expect(next).toBe(String(Number(middle) + 1))
    expect(nextPlace(places, next, -1, 0)).toBe(middle)
  })

  it("stays where it is if there is nothing that way", () => {
    expect(nextPlace(places, "go", 1, 0)).toBe("go")
  })
})
