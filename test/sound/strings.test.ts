import { describe, expect, it } from "vitest"
import { CELLO, tapOn, VIOLA, VIOLIN } from "@/src/sound/strings/body"
import {
  type Note,
  type Person,
  playNotes,
  THICK,
  THIN,
} from "@/src/sound/strings/player"

const RATE = 44100

const chance = () => {
  let seed = 7
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
}
const PERSON: Person = {
  string: THIN,
  off: 0,
  wanders: 0,
  late: 0,
  uneven: 0,
  rate: 5.5,
  cents: 0,
  hair: 0,
}
const note = (pitch: number, loud: number): Note => ({
  at: 0,
  seconds: 1.5,
  pitch,
  loud: [loud, loud, loud],
})
const play = (notes: readonly Note[], person = PERSON) =>
  playNotes(notes, person, {
    sampleRate: RATE,
    seconds: 3,
    random: chance(),
  })
const between = (samples: Float32Array, from: number, to: number) =>
  samples.subarray(from * RATE, to * RATE)
const loudnessOf = (samples: Float32Array) =>
  Math.sqrt(samples.reduce((sum, one) => sum + one * one, 0) / samples.length)

const changesOf = (samples: Float32Array) =>
  samples.subarray(1).map((one, i) => one - samples[i])

/** How much of a pitch there is. */
const partOf = (samples: Float32Array, pitch: number) => {
  let [x, y] = [0, 0]
  for (const [i, one] of samples.entries()) {
    const turn = (2 * Math.PI * pitch * i) / RATE
    x += one * Math.cos(turn)
    y += one * Math.sin(turn)
  }
  return Math.hypot(x, y) / samples.length
}

describe("a string under a bow", () => {
  it.each([
    ["a cello", 73.4, THICK],
    ["a cello", 146.8, THICK],
    ["a violin", 440, THIN],
    ["a violin", 1244.5, THIN],
  ])("of %s sings at %d Hz as it is told", (_, pitch, string) => {
    const heard = between(
      play([note(pitch, 0.5)], { ...PERSON, string }),
      0.7,
      1.4,
    )
    const wanted = partOf(heard, pitch)
    // A third of a half tone away there is less.
    for (const off of [2 ** (-1 / 36), 2 ** (1 / 36)]) {
      expect(partOf(heard, pitch * off)).toBeLessThan(wanted)
    }
  })

  it("is brighter the louder it is", () => {
    const [soft, loud] = [0.1, 0.9].map((how) => {
      const heard = between(play([note(440, how)]), 0.7, 1.4)
      return {
        loud: loudnessOf(heard),
        // The higher a tone, the more it changes from one moment to the next.
        bright: loudnessOf(changesOf(heard)) / loudnessOf(heard),
      }
    })
    expect(loud.loud).toBeGreaterThan(soft.loud * 3)
    expect(loud.bright).toBeGreaterThan(soft.bright * 1.2)
  })

  it("comes out of nothing, and is quiet once the bow is lifted", () => {
    const heard = play([note(440, 0.7)])
    const held = loudnessOf(between(heard, 0.7, 1.4))
    expect(loudnessOf(between(heard, 0, 0.01))).toBeLessThan(held / 10)
    expect(loudnessOf(between(heard, 2.6, 3))).toBeLessThan(held / 1000)
  })
})

describe("a body of wood", () => {
  it("rings lower the larger it is", () => {
    const lowness = [VIOLIN, VIOLA, CELLO].map((body) => {
      const tap = tapOn(body, RATE, chance())
      return partOf(tap, 98) / partOf(tap, 2500)
    })
    expect(lowness).toEqual(lowness.toSorted((a, b) => a - b))
  })
})
