import { describe, expect, it } from "vitest"
import { lineOf } from "@/src/draw/pages/felledLines"
import { candleNames } from "@/src/sim/candles"
import { type TrapName, traps } from "@/src/sim/traps"
import { champions } from "@/src/sim/champions"
import type { Feller } from "@/src/sim/feller"
import { type FoeName, foes } from "@/src/sim/foes"
import { allFurniture, type FurnitureName } from "@/src/sim/furniture"

const kinds = Object.keys(foes) as FoeName[]
const all: (Feller | null)[] = [
  ...kinds.flatMap((kind) =>
    [false, true].map((isChampion) => ({
      type: "foe" as const,
      kind,
      isChampion,
    })),
  ),
  ...(Object.keys(allFurniture()) as FurnitureName[]).map((kind) => ({
    type: "piece" as const,
    kind,
  })),
  ...(Object.keys(traps) as TrapName[]).map((kind) => ({
    type: "trap" as const,
    kind,
  })),
  ...candleNames.map((kind) => ({ type: "candle" as const, kind })),
  { type: "quirk", kind: "birthday" },
  { type: "quirk", kind: "giantSteps" },
  { type: "find", kind: "tickingParcel" },
  { type: "spikes" },
  null,
]

describe("the line about what felled a ringer", () => {
  it("names the ringer by its first name, whatever it was", () => {
    for (const by of all) {
      const line = lineOf(by, "Hob Inkthumb")
      expect(line).toContain("Hob")
      expect(line).not.toMatch(/#|Inkthumb|undefined/)
    }
  })

  it("names the foe, and a champion by its own name", () => {
    const wordOf = (name: string) => name.split(" ").at(-1) ?? name
    for (const kind of kinds) {
      const by = { type: "foe", kind, isChampion: false } as const
      expect(lineOf(by, "Hob")).toContain(foes[kind].name)
      const champion = champions[kind]
      if (!champion) continue
      const line = lineOf({ ...by, isChampion: true }, "Hob")
      expect(line).toContain(wordOf(champion.name))
    }
  })
})
