import { describe, expect, it } from "vitest"
import { beatenIn, KNOWN_FROM, timesBeaten } from "@/src/sim/again"
import { endRun, leftOf } from "@/src/sim/legacy"
import { parts } from "@/src/sim/parts"
import { createOldFamily } from "./family"
import { newRun } from "./play"

/** Which lords a family has beaten, and how often. */
describe("the lords that a family has beaten", () => {
  const at = (part: number, from: number) =>
    Object.assign(newRun({ part, last: 4 }), { from })

  it("are those of the parts that a run came through", () => {
    expect(beatenIn(at(2, 0))).toEqual([parts[0].boss, parts[1].boss])
    expect(beatenIn(at(2, 2))).toEqual([])
  })

  it("count with the last one, once that has fallen", () => {
    const run = at(2, 2)
    run.ending = "won"
    expect(beatenIn(run)).toEqual([parts[2].boss])
  })

  it("are remembered by whoever comes next", () => {
    const legacy = createOldFamily()
    for (let i = 0; i < KNOWN_FROM; i += 1) endRun(legacy, at(3, 2))
    expect(timesBeaten(legacy.family)).toEqual({ [parts[2].boss]: KNOWN_FROM })
    expect(leftOf(legacy)?.beaten).toEqual(timesBeaten(legacy.family))
  })
})
