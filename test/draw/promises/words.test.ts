import { describe, expect, it } from "vitest"
import { howOf, promiseOf } from "@/src/draw/promises/words"
import { type FoeName, foes } from "@/src/sim/foes"
import { parts } from "@/src/sim/parts"
import type { Vow } from "@/src/sim/promises/vow"

const WREN = { name: "Wren Longfellow", hero: "beekeeper" } as const
const OF = { of: WREN, isLast: true, pays: 90 }

const all: Vow[] = [
  { kind: "gold", gold: 1250, pays: 90 },
  ...parts.map((_, part): Vow => ({ kind: "hat", part, ...OF })),
  ...(Object.keys(foes) as FoeName[]).map((foe): Vow => ({
    kind: "score",
    foe,
    part: 0,
    ...OF,
  })),
  ...parts.map((_, i): Vow => ({ kind: "first", part: i + 1, pays: 90 })),
]

describe("what somebody promises", () => {
  it.each(all.map((vow) => [promiseOf(vow), howOf(vow)]))(
    "has eight words at most: %s",
    (says, how) => {
      expect(says.split(" ").length).toBeLessThanOrEqual(8)
      expect(how.split(" ").length).toBeLessThanOrEqual(8)
    },
  )
})
