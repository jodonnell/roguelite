import type { GroupName } from "../strings/orchestra"
import { cameHome } from "./cameHome"
import { closer } from "./closer"
import { line } from "./line"
import { wider } from "./wider"
import type { Music } from "./written"

/** One leg of the way through a piece, or silence for so many beats. */
export type Leg =
  | Readonly<{
      from: number
      to: number
      /** How loud it is, as a whole. What is played softly may be brought closer. */
      loud: number
    }>
  | Readonly<{ rest: number }>

/** Who else plays a line, and by what its pitch is changed for them. */
type Swap = Readonly<{ group: GroupName; times: number }>

export type Piece = Readonly<{
  music: Music
  /**
   * The ways through it. All have one, but for the piece of the boss: that has one for
   * each part of the fight.
   */
  ways: readonly [Way, ...Way[]]
  /** Every other time around, these lines are played by others. */
  swaps?: Readonly<Record<string, Swap>>
  /** It doesn't break off this one, but waits until its leg is over. */
  follows?: string
}>
type Way = Readonly<{
  legs: readonly Leg[]
  /** Once it is through, it goes on from this leg. */
  again: number
}>

const leg = (from: number, to: number, loud: number): Leg => ({
  from,
  to,
  loud,
})
/** About so many beats are half a minute, and a whole one. */
const HALF_MINUTE = { rest: 28 }
const MINUTE = { rest: 54 }

/*
 * Each piece has one great crest, and here only that of the boss is ever played. The
 * others go around theirs: up to where they nearly rise, then silence, then the way
 * down, much softer than it would be after the crest.
 */
export const pieces = {
  /** The title, and all pages. */
  pages: {
    music: line,
    ways: [
      {
        legs: [
          // Many see the title only for a moment: the violin comes right away.
          leg(24.5, 73, 2.6),
          leg(74, 131, 1.8),
          leg(134, 166, 1.1),
          HALF_MINUTE,
          leg(226, 264, 0.8),
          leg(264, 304, 2),
          HALF_MINUTE,
          leg(0.5, 24.5, 2.6),
        ],
        again: 0,
      },
    ],
    swaps: {
      solo: { group: "cello", times: 0.5 },
      answer: { group: "viola", times: 1 },
    },
  },
  /** The way home after a win: the same line, which ends in major. */
  home: {
    music: line,
    ways: [
      {
        legs: [
          leg(264.5, 304, 2.2),
          HALF_MINUTE,
          leg(226, 264, 0.8),
          leg(264, 304, 2),
          HALF_MINUTE,
        ],
        again: 1,
      },
    ],
  },
  /** By a way home, before the last lord: a short phrase, and much later once more. */
  cameHome: {
    music: cameHome,
    ways: [{ legs: [leg(0.5, 24, 1.5), MINUTE, leg(0.5, 24, 1.1)], again: 1 }],
  },
  castle: {
    music: closer,
    ways: [
      {
        legs: [
          leg(0.5, 45, 2.1),
          leg(45, 95, 1.9),
          leg(95, 145, 1.35),
          leg(145, 184, 1),
          MINUTE,
          leg(231, 260, 0.8),
          leg(260, 291, 2),
          HALF_MINUTE,
        ],
        again: 0,
      },
    ],
    swaps: {
      violin: { group: "viola", times: 0.5 },
      viola: { group: "cello", times: 1 },
      cello: { group: "celli", times: 1 },
    },
  },
  /** The half of a part of the castle that is nearer to its boss. */
  deeper: {
    music: wider,
    ways: [
      {
        legs: [
          leg(0.5, 65, 2.2),
          leg(66, 131, 1.7),
          leg(132, 167, 1.2),
          MINUTE,
          leg(238, 303, 1.4),
          HALF_MINUTE,
        ],
        again: 0,
      },
    ],
    swaps: {
      firstViolins: { group: "violin", times: 1 },
      theOne: { group: "viola", times: 0.5 },
    },
    follows: "castle",
  },
  /** The boss. It climbs with each part of the fight, and has the crest in the last.
   * What it goes around in stops short of the high violins, which are for the crest. */
  boss: {
    music: wider,
    ways: [
      { legs: [leg(132, 159, 1.8), leg(168, 188, 1.5)], again: 0 },
      { legs: [leg(188, 199, 1.3), leg(168, 188, 1.6)], again: 0 },
      {
        legs: [leg(198, 224, 0.85), leg(178, 199, 1.3), leg(168, 188, 1.6)],
        again: 1,
      },
    ],
  },
} as const satisfies Record<string, Piece>

export type PieceName = keyof typeof pieces
