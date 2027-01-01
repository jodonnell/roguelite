import type { GameEvent } from "@/src/sim/events"
import type { GroupName } from "../strings/orchestra"

/*
 * What the strings say of a lord that remembers somebody: if that one is avenged, a
 * single violin climbs up through the chord that is there, and stays on top of it. If
 * the lord has hit again, a viola shrugs. Neither waits for the beat.
 */

export type Told = Extract<GameEvent, { type: "revenge" }>["what"]

/** A note of a single player: from when on, and for how long, in seconds. */
export type Sung = Readonly<{
  group: GroupName
  line: string
  after: number
  seconds: number
  note: string
  loud: readonly number[]
  isBound?: boolean
  slides?: number
  bites?: number
  lifts?: number
}>

/** What is sung over each note that a chord stands on. The cello holds the first. */
const CLIMBS: Readonly<Record<string, readonly string[]>> = {
  G: ["G3", "D5", "G5", "Bb5"],
  Bb: ["Bb2", "D5", "F5", "Bb5"],
  D: ["D3", "A4", "D5", "F#5"],
  F: ["F3", "C5", "F5", "A5"],
  C: ["C3", "C5", "Eb5", "G5"],
  Eb: ["Eb3", "Bb4", "Eb5", "G5"],
}
const STEP = 0.24
const STAYS = 2.3

const climb = (ground: string): Sung[] => {
  const [low, first, second, top] = CLIMBS[ground] ?? CLIMBS.G
  const violin = { group: "violin", line: "revenge" } as const
  return [
    {
      group: "cello",
      line: "revengeBelow",
      after: 0,
      seconds: STEP * 2 + STAYS * 0.8,
      note: low,
      loud: [0.28, 0.38, 0.22, 0],
      lifts: 0.8,
    },
    {
      ...violin,
      after: 0,
      seconds: STEP,
      note: first,
      loud: [0.34, 0.39],
      bites: 0.05,
    },
    {
      ...violin,
      after: STEP,
      seconds: STEP,
      note: second,
      loud: [0.39, 0.44],
      isBound: true,
    },
    {
      ...violin,
      after: STEP * 2,
      seconds: STAYS,
      note: top,
      loud: [0.47, 0.52, 0.33, 0.14, 0],
      isBound: true,
      slides: 0.09,
      lifts: 0.9,
    },
  ]
}

const SHRUG: readonly Sung[] = [
  {
    group: "viola",
    line: "revenge",
    after: 0.25,
    seconds: 0.3,
    note: "Eb4",
    loud: [0.6, 0.75],
    bites: 0.05,
  },
  {
    group: "viola",
    line: "revenge",
    after: 0.55,
    seconds: 1.1,
    note: "D4",
    loud: [0.7, 0.45, 0],
    isBound: true,
    slides: 0.16,
    lifts: 0.5,
  },
]

/** What is played now, while the chord stands on this note. */
export const sungOf = (told: Told, ground: string): readonly Sung[] =>
  told === "avenged" ? climb(ground) : told === "pleased" ? SHRUG : []
