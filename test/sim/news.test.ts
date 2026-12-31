import { describe, expect, it } from "vitest"
import { openCandles } from "@/src/sim/gate"
import { MATERIALS } from "@/src/sim/gear/materials"
import { craft } from "@/src/sim/gear/wardrobe"
import { createLegacy } from "@/src/sim/legacy"
import { lookAt, newsAt } from "@/src/sim/news"

describe("what is new to a family", () => {
  it("is each deed until the chronicle was looked at", () => {
    const legacy = createLegacy(5)
    expect(newsAt(legacy, "chronicle")).toEqual([])
    legacy.deeds.push("byAThread")
    expect(newsAt(legacy, "chronicle")).toEqual(["byAThread"])
    lookAt(legacy, "chronicle")
    expect(newsAt(legacy, "chronicle")).toEqual([])
    legacy.deeds.push("everyPane")
    expect(newsAt(legacy, "chronicle")).toEqual(["everyPane"])
  })

  it("is each candle that it can choose for the first time", () => {
    const legacy = createLegacy(5)
    expect(newsAt(legacy, "gate")).toEqual([])
    legacy.bosses = 1
    const first = openCandles(legacy)
    expect(newsAt(legacy, "gate")).toEqual(first)
    lookAt(legacy, "gate")
    legacy.brightest = 1
    const next = openCandles(legacy).filter((one) => !first.includes(one))
    expect(newsAt(legacy, "gate")).toEqual(next)
  })

  it("is what was found to wear, and what there is enough for by now", () => {
    const legacy = createLegacy(5)
    const { gear } = legacy
    gear.known = ["nightPorter"]
    gear.has = { knockerCap: 0 }
    expect(newsAt(legacy, "wardrobe")).toHaveLength(1)
    lookAt(legacy, "wardrobe")
    // One that is finer is as good as new.
    gear.has = { knockerCap: 1 }
    expect(newsAt(legacy, "wardrobe")).toHaveLength(1)
    lookAt(legacy, "wardrobe")
    const enough = () => {
      legacy.gold = 100
      for (const one of MATERIALS) gear.materials[one] = 3
    }
    enough()
    expect(newsAt(legacy, "wardrobe")).not.toEqual([])
    lookAt(legacy, "wardrobe")
    // What was passed by once doesn't call again.
    legacy.gold = 0
    lookAt(legacy, "wardrobe")
    enough()
    expect(newsAt(legacy, "wardrobe")).toEqual([])
    expect(craft(legacy, "wrongKeys")).toBe(true)
    expect(newsAt(legacy, "wardrobe")).toHaveLength(1)
  })
})
