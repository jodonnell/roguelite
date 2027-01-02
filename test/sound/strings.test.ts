import { describe, expect, it } from "vitest"
import { CELLO, tapOn, VIOLA, VIOLIN } from "@/src/sound/strings/body"
import {
  createOrchestra,
  GROUP_NAMES,
  type GroupName,
  type Told,
} from "@/src/sound/strings/orchestra"
import {
  createPlayer,
  type Note,
  type Person,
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
  sways: 0,
  hair: 0,
}
const note = (pitch: number, loud: number): Note => ({
  at: 0,
  seconds: 1.5,
  pitch,
  loud: [loud, loud, loud],
})
const SECONDS = 3
const play = (notes: readonly Note[], person = PERSON) => {
  const player = createPlayer(person, RATE, chance())
  for (const one of notes) player.ask(one)
  const heard = new Float32Array(SECONDS * RATE)
  player.play(heard, 0)
  return heard
}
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

  it("never howls, as high and as near the bridge as it is ever bowed", () => {
    const person = { ...PERSON, wanders: 5, sways: 0.16 }
    const usual = loudnessOf(between(play([note(1244.5, 0.5)]), 0.7, 1.4))
    const heard = play([note(1244.5, 1.2)], person)
    const most = heard.reduce((top, one) => Math.max(top, Math.abs(one)), 0)
    expect(most).toBeLessThan(usual * 15)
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

describe("all who play a string", () => {
  const BLOCK = 128
  /** What a group plays, on both sides together. */
  const listen = (tells: readonly Told[], group: GroupName) => {
    const orchestra = createOrchestra(RATE, chance())
    for (const told of tells) orchestra.tell(told)
    const heard = new Float32Array(SECONDS * RATE)
    for (let from = 0; from + BLOCK <= heard.length; from += BLOCK) {
      const sides = GROUP_NAMES.map(() => [
        new Float32Array(BLOCK),
        new Float32Array(BLOCK),
      ])
      orchestra.play(sides, from / RATE)
      const [left, right] = sides[GROUP_NAMES.indexOf(group)]
      for (let i = 0; i < BLOCK; i += 1) heard[from + i] = left[i] + right[i]
    }
    return heard
  }
  const sung = (pitch: number, at = 0, seconds = 2.5) => ({
    group: "violins" as const,
    line: `the one at ${pitch}`,
    note: { pitch, at, seconds, loud: [0.4, 0.6, 0.4] },
  })

  it("can hold a chord in one group, and only that is heard", () => {
    const chord = [293.7, 392, 466.2]
    const tells = chord.map((pitch) => sung(pitch))
    const heard = between(listen(tells, "violins"), 1, 2)
    for (const pitch of chord) {
      expect(partOf(heard, pitch)).toBeGreaterThan(partOf(heard, 340) * 5)
    }
    expect(loudnessOf(listen(tells, "celli"))).toBe(0)
  })

  it("lifts all bows when it is told to, and plays what is asked for after that", () => {
    const heard = listen(
      [sung(293.7), sung(392, 1.5), { at: 0.8, lifts: 0.2 }, sung(587.3, 2)],
      "violins",
    )
    const held = loudnessOf(between(heard, 0.5, 0.8))
    expect(loudnessOf(between(heard, 1.6, 1.9))).toBeLessThan(held / 30)
    expect(loudnessOf(between(heard, 2.6, 3))).toBeGreaterThan(held / 3)
  })
})
