import { describe, expect, it } from "vitest"
import { inBell, slotsFor } from "@/src/draw/belfry/slots"
import { BELL_PANES } from "@/src/draw/pages/plates/belfry"

describe("the places in the bell", () => {
  it.each([1, 3, 6, 11, 30, 50])(
    "fill all of it, whether there are %i of them or more",
    (count) => {
      const slots = slotsFor(count)
      expect(slots).toHaveLength(count)
      const panes = slots.flatMap((slot) => slot.panes)
      expect(panes.toSorted((a, b) => a - b)).toEqual(
        Array.from({ length: BELL_PANES }, (_, i) => i),
      )
      for (const slot of slots) expect(slot.panes).not.toEqual([])
    },
  )

  it("are larger for a few", () => {
    expect(slotsFor(3)[0].size).toBeGreaterThan(slotsFor(50)[0].size)
  })

  it("aren't more than it has panes", () => {
    expect(slotsFor(300)).toHaveLength(BELL_PANES)
    expect(slotsFor(0)).toEqual([])
  })
})

it("leaves out the eldest of too many, but nobody who is told of", () => {
  const ringers = Array.from({ length: BELL_PANES + 3 }, (_, i) => i)
  const seen = inBell(ringers, [0, 5])
  expect(seen).toHaveLength(BELL_PANES)
  expect(seen).toEqual(ringers.filter((one) => ![1, 2, 3].includes(one)))
  expect(inBell([1, 2], [])).toEqual([1, 2])
})
