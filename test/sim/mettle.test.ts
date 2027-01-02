import { expect, it } from "vitest"
import { lossOf } from "@/src/sim/help"
import { parts } from "@/src/sim/parts"
import { atBoss } from "./play"

/** What a blow takes from the lord of this part, after so many wins. */
const loss = (part: number, times = 0) => {
  const { boss } = parts[part]
  return lossOf(atBoss(boss, { part, beaten: { [boss]: times } }), 10)
}

it("has each lord be tougher than the one before, however often it was beaten", () => {
  for (let part = 0; part < parts.length; part += 1) {
    expect(loss(part, 2)).toBe(loss(part))
    if (part > 0) expect(loss(part)).toBeLessThan(loss(part - 1))
  }
})
