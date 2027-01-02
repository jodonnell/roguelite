import { describe, expect, it } from "vitest"
import { whatDidIt } from "@/src/draw/pages/whatDidIt"
import { type FoeName, foes } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"

const by = (kind: FoeName, felledWith: Run["felledWith"]) =>
  whatDidIt({
    felledBy: { type: "foe", kind, isChampion: false },
    felledWith,
  })

describe("what is said plainly of the last hit", () => {
  it("names the foe, and whether it threw or was only touched", () => {
    for (const kind of Object.keys(foes) as FoeName[]) {
      const lines = (["touch", "blot"] as const).map((how) => by(kind, how))
      for (const line of lines)
        expect(line).toContain(foes[kind].name.replace(/^The /, ""))
      expect(new Set(lines).size).toBe(lines.length)
    }
  })

  it("says nothing of a plain blow, as the picture of the foe is right there", () => {
    expect(by("candleback", "attack")).toBeNull()
  })

  it("names spikes, and says nothing of what nobody knows", () => {
    const spikes = { type: "spikes" } as const
    expect(whatDidIt({ felledBy: spikes, felledWith: null })).toContain(
      "spikes",
    )
    expect(whatDidIt({ felledBy: null, felledWith: null })).toBeNull()
  })
})
