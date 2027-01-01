import { describe, expect, it } from "vitest"
import {
  type Beat,
  beatAt,
  hurryOn,
  LAST_SEEN,
  taleOf,
  TELLS_MOST,
} from "@/src/session/belfry"
import type { Gone } from "@/src/sim/guild"
import { STEPS_PER_SECOND } from "@/src/sim/pace"

const one = (i: number, hasWon = false): Gone => ({
  name: `Number ${i}`,
  hero: "bellguard",
  quirk: "storyteller",
  gold: 0,
  rooms: 1,
  hasWon,
  felledBy: hasWon ? null : { type: "spikes" },
})
/** A guild of so many, the last of whom has won. */
const ringersOf = (count: number) =>
  Array.from({ length: count }, (_, i) => one(i, i === count - 1))
const secondsOf = (ringers: Gone[]) => taleOf(ringers).ends / STEPS_PER_SECOND
const whatOf = (beats: readonly Beat[]) => beats.map(({ what }) => what)

describe("the tale at the end", () => {
  it.each([4, 12, 60, 150])(
    "takes a minute to a minute and a half at the first win of %i",
    (count) => {
      expect(secondsOf(ringersOf(count))).toBeGreaterThanOrEqual(58)
      expect(secondsOf(ringersOf(count))).toBeLessThanOrEqual(90)
    },
  )

  it("is less than half as long after that", () => {
    const ringers = ringersOf(30)
    const again = [...ringers, ...ringersOf(9)]
    expect(secondsOf(again)).toBeLessThan(secondsOf(ringers) / 2)
  })

  it("leaves nobody out of those who were lost", () => {
    const ringers = ringersOf(60)
    const { told, others } = taleOf(ringers)
    expect(told).toHaveLength(TELLS_MOST)
    expect(new Set([...told, ...others])).toEqual(new Set(ringers.slice(0, -1)))
  })

  it("speaks of nobody who was lost if nobody was", () => {
    const beats = whatOf(taleOf(ringersOf(1)).beats)
    expect(beats).not.toContain("told")
    expect(beats).not.toContain("others")
  })

  it("has one part right after the other", () => {
    const { beats, ends } = taleOf(ringersOf(20))
    beats.forEach(({ to }, i) => expect(beats[i + 1]?.from ?? ends).toBe(to))
  })
})

describe("a press on it", () => {
  const tale = taleOf(ringersOf(20))

  it("goes on to what comes next, and not to the end", () => {
    const next = hurryOn(tale, 90, 90)
    expect(next).toBe(tale.beats[1].from)
  })

  it("does nothing right after another", () => {
    expect(hurryOn(tale, 90, 2)).toBe(90)
  })

  it("ends it only once the last words were there", () => {
    const { from } = beatAt(tale, Infinity)
    expect(hurryOn(tale, from + LAST_SEEN - 1, 90)).not.toBeNull()
    expect(hurryOn(tale, from + LAST_SEEN, 90)).toBeNull()
  })
})
