import { describe, expect, it } from "vitest"
import { createLegacy } from "@/src/sim/legacy"
import { lookAt, newsAt } from "@/src/sim/news"

describe("what is new to a family", () => {
  it("is each deed until the chronicle was looked at", () => {
    const legacy = createLegacy(5)
    expect(newsAt(legacy, "chronicle")).toEqual([])
    legacy.deeds.push("crownsOff")
    expect(newsAt(legacy, "chronicle")).toEqual(["crownsOff"])
    lookAt(legacy, "chronicle")
    expect(newsAt(legacy, "chronicle")).toEqual([])
    legacy.deeds.push("fullTable")
    expect(newsAt(legacy, "chronicle")).toEqual(["fullTable"])
  })
})
