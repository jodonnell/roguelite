import { describe, expect, it } from "vitest"
import { lightRuns } from "@/src/sound/moments"
import { listenIn } from "./listenIn"

describe("the music of the light that runs through the castle", () => {
  /** How much is played at each door of a castle this deep. */
  const countAll = (deep: number) =>
    Array.from({ length: deep + 1 }, (_, door) => {
      const { ends, synth } = listenIn()
      lightRuns(synth, { left: deep - door, part: door / deep, lit: 1 })
      return ends.length
    })

  it.each([1, 5, 9, 20])("grows to its end in a castle %d deep", (deep) => {
    const counts = countAll(deep)
    expect(counts[0]).toBeGreaterThan(0)
    expect(Math.max(...counts)).toBe(counts.at(-1))
  })
})
