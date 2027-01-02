import { expect, it } from "vitest"
import type { Feller } from "@/src/sim/feller"
import { lightnessOf } from "@/src/sim/foes/lighter"
import { parts } from "@/src/sim/parts"

const common = { type: "foe", kind: "candleback" } as Feller
const lord = { type: "foe", kind: "tollcrab" } as Feller

it("has each hit of a common foe do all of its harm, from the second part on", () => {
  parts.slice(1).forEach((_, i) => expect(lightnessOf(common, i + 1)).toBe(1))
  expect(lightnessOf(common, 0)).toBeLessThanOrEqual(1)
})

it("never makes a lord hit softer", () => {
  parts.forEach((_, part) => expect(lightnessOf(lord, part)).toBe(1))
})
