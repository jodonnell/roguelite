import { describe, expect, it } from "vitest"
import { bookIn } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import type { TrinketName } from "@/src/sim/trinkets"
import { play, playUntil } from "../play"
import {
  facingHim,
  him,
  standBy,
  takesNotes,
  told,
  untilHeard,
} from "../foes/taking"
import { knackOf, pressKnack } from "./magpie"

/** Throws this at the Stenotaph from too far off to rob him, and tells what came of it until it had hit. */
const throwAtHim = (isHot: boolean, trinket: TrinketName = "ink") => {
  const run = facingHim("magpie")
  standBy(run, 420)
  takesNotes(run, "reads")
  knackOf(run).collar = [{ trinket, thrown: 0, isHot }]
  const { health } = him(run)
  pressKnack(run)
  const events = playUntil(run, () => knackOf(run).thrown.length === 0, {}, 60)
  return { run, lost: health - him(run).health, events }
}
const isWritten = (run: Run) =>
  !!bookIn(run)?.lines.some(({ blows }) => blows.length > 0)

describe("loot that is thrown at the Stenotaph", () => {
  it("is written down as any other blow, and hurts him as it is read out", () => {
    const { run, lost } = throwAtHim(false, "brass")
    play(run, {}, 2)
    expect(isWritten(run)).toBe(true)
    const { health } = him(run)
    untilHeard(run)
    expect(health - him(run).health).toBeGreaterThan(lost)
  })

  it("is his own word if it is hot, and he is caught at once", () => {
    const { lost, events, run } = throwAtHim(true)
    expect(lost).toBeGreaterThan(0)
    expect(told(events)).toContain("own word")
    expect(him(run).attack).toBe("caught")
  })
})
