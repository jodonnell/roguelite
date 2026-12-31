import { describe, expect, it } from "vitest"
import type { GameEvent } from "@/src/sim/events"
import { isSwept, SWEEP } from "@/src/sim/sweep"
import type { Run } from "@/src/sim/state"
import { newRun, play } from "./play"

const fall = (gone: number, ending: Run["ending"] = "fallen") => {
  const run = newRun()
  Object.assign(run, { gone, ending })
  return run
}
const told = (events: readonly GameEvent[]) =>
  events.flatMap((event) => (event.type === "sweep" ? [event.what] : []))

describe("the first fall of the family", () => {
  it("is swept up, one thing after the other", () => {
    const run = fall(0)
    expect(isSwept(run)).toBe(true)
    const events = play(run, {}, SWEEP.ends)
    expect(told(events)).toEqual([
      "comes",
      "pats",
      "scoops",
      "flings",
      "leaves",
    ])
    expect(run.ending).toBe("fallen")
  })

  it("is the only one, and no win is", () => {
    for (const run of [fall(1), fall(0, "won"), fall(0, null)]) {
      expect(isSwept(run)).toBe(false)
      expect(told(play(run, {}, SWEEP.ends))).toEqual([])
    }
  })
})
