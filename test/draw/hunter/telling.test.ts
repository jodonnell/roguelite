import { describe, expect, it } from "vitest"
import {
  barLine,
  countLine,
  reminder,
  takenLine,
  tauntOf,
} from "@/src/draw/hunter/telling"
import { type Hoard, NO_HOARD } from "@/src/sim/hunter/hoard"
import { huntOf } from "../../sim/hunter/hunts"
import { newRun } from "../../sim/play"

const hoard: Hoard = {
  ...NO_HOARD,
  gold: 1340,
  taken: 2240,
  felled: 4,
  kept: [
    { hero: "miller", name: "Hilde Underwood", gold: 900 },
    { hero: "magpie", name: "Osric Brasspenny", gold: 440 },
  ],
  returned: [{ name: "Clement", gold: 900 }],
}

describe("what is said of the hunter", () => {
  it("tells how much it holds, and nothing once that is nothing", () => {
    expect(barLine({ hoard })).toBe("The Vespergilt, with 1,340 of your gold")
    expect(reminder(hoard, true)).toContain("1,340")
    expect(barLine({ hoard: NO_HOARD })).toBe("The Vespergilt")
    expect(reminder(NO_HOARD, false)).toBe("")
  })

  it("says what it is to whoever has never met it", () => {
    expect(reminder(hoard, false)).toContain("1,340")
    expect(reminder(hoard, false)).toContain("hunts for gold")
    expect(reminder(hoard, true)).not.toContain("hunts for gold")
  })

  it("tells whoever fell to it where the gold is", () => {
    expect(takenLine(412)).toBe(
      "It has your 412 gold now. Beat it to get it back.",
    )
    expect(takenLine(0)).not.toContain("0")
  })

  it("counts what it took, and who took it back", () => {
    expect(countLine(NO_HOARD)).toBe("")
    expect(countLine({ ...hoard, returned: [] })).toContain("still has it")
    expect(countLine(hoard)).toContain("Clement took 900 back")
    const returned = ["Ada", "Bo", "Cy"].map((name) => ({ name, gold: 100 }))
    expect(countLine({ ...hoard, returned })).toContain(
      "Cy and 2 others took 300 back",
    )
  })

  it("has it speak of those whom it felled, seldom and by their first names", () => {
    const run = newRun({ isHunted: true })
    const said = Array.from({ length: 60 }, (_, i) => {
      run.hoard = { ...hoard, taken: i }
      return tauntOf(run)
    }).filter((line) => line !== "")
    expect(said.length).toBeLessThan(30)
    expect(new Set(said).size).toBeGreaterThan(5)
    for (const line of said) expect(line).toMatch(/Hilde|Osric/)
    expect(said.join()).not.toMatch(/Underwood|Brasspenny/)
    run.hoard = NO_HOARD
    expect(tauntOf(run)).toBe("")
  })

  it("has it ask whether somebody rang, if somebody did", () => {
    const run = newRun({ isHunted: true })
    huntOf(run).isCalled = true
    expect(tauntOf(run)).toBe("You rang?")
  })
})
