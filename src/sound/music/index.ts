import type { GroupName } from "../strings/orchestra"
import { allOfThem } from "./allOfThem"
import { cameHome } from "./cameHome"
import { closer } from "./closer"
import { line } from "./line"
import { heels, heelsWays } from "./lords/heels"
import { oneNote, oneNoteWays } from "./lords/oneNote"
import { stairs, stairsWays } from "./lords/stairs"
import { overRoofs } from "./places/overRoofs"
import { quietFloor } from "./places/quietFloor"
import { underRoof } from "./places/underRoof"
import { whereWritten } from "./places/whereWritten"
import { FALL, wider, WIN } from "./wider"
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
   * The ways through it. That of a boss has one for each part of the fight. That of a
   * place has a second one, for the last room before its lord: there it rises at last.
   */
  ways: readonly [Way, ...Way[]]
  /** Every other time around, these lines are played by others. */
  swaps?: Readonly<Record<string, Swap>>
  /** So many beats are a bar. The fight goes on to its next part only at the end of one. */
  bar?: number
  /** In so many seconds it fades before it goes on to another of its ways, and rests. */
  turns?: Readonly<{ fades: number; rests: number }>
  /** How a fight ends, once it is won or the hero has fallen. */
  ends?: Readonly<{ win: Leg; fall: Leg }>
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

/** What goes around its crest, until it comes to it once and goes on as before. */
const risesAfter = (
  legs: readonly Leg[],
  rise: readonly Leg[],
): Pick<Piece, "ways" | "turns"> => ({
  turns: { fades: 2, rests: 1.6 },
  ways: [
    { legs, again: 0 },
    { legs: [...rise, MINUTE, ...legs], again: rise.length + 1 },
  ],
})

/*
 * Each piece has one great crest. In the castle it is gone around: up to where it nearly
 * rises, then silence, then the way down, much softer than it would be after the crest.
 * Only in the room before the lord it is played, once, as all who get so far are there for
 * half a minute and more.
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
    ...risesAfter(
      [
        leg(0.5, 45, 2.1),
        leg(45, 95, 1.9),
        leg(95, 145, 1.35),
        leg(145, 184, 1),
        MINUTE,
        leg(231, 260, 0.8),
        leg(260, 291, 2),
        HALF_MINUTE,
      ],
      [leg(184, 231, 0.6), leg(231, 260, 0.8), leg(260, 291, 2)],
    ),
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
    bar: 1,
    turns: { fades: 1, rests: 0.8 },
    ends: { win: leg(WIN, WIN + 11.5, 1.6), fall: leg(FALL, FALL + 7.5, 1.6) },
  },
  /*
   * These are for a lord of their own: `lords.ts` says for whom. Each part of such a fight has
   * a minute and a half, and there is a short end for a win and for a fall.
   */
  heels: { music: heels, ...heelsWays },
  stairs: { music: stairs, ...stairsWays },
  oneNote: { music: oneNote, ...oneNoteWays },
  /*
   * From the second part of the castle on, each has its own. They go around their crest too.
   */
  quietFloor: {
    music: quietFloor,
    ...risesAfter(
      [
        leg(0.5, 72, 1.6),
        leg(73, 131, 1.45),
        MINUTE,
        leg(156, 206, 1.4),
        HALF_MINUTE,
      ],
      [leg(131.5, 156, 1.5), leg(156, 206, 1.4)],
    ),
    swaps: {
      viola: { group: "violin", times: 1 },
      third: { group: "viola", times: 1 },
    },
  },
  underRoof: {
    music: underRoof,
    ...risesAfter(
      [
        leg(0, 80, 1.5),
        leg(80, 130, 0.9),
        MINUTE,
        leg(160, 202, 1),
        HALF_MINUTE,
      ],
      [leg(130, 160, 0.85), leg(160, 202, 1)],
    ),
    swaps: {
      song: { group: "viola", times: 1 },
    },
  },
  overRoofs: {
    music: overRoofs,
    ...risesAfter(
      [
        leg(0.5, 52, 1.3),
        leg(52, 92, 1),
        MINUTE,
        leg(132, 175, 1.1),
        HALF_MINUTE,
      ],
      [leg(90, 132, 0.85), leg(132, 175, 1.1)],
    ),
  },
  whereWritten: {
    music: whereWritten,
    ...risesAfter(
      [
        leg(0.5, 46, 2.2),
        leg(46, 114, 1.45),
        MINUTE,
        leg(140, 198, 1.2),
        HALF_MINUTE,
      ],
      [leg(114, 140, 1.45), leg(140, 198, 1.2)],
    ),
    swaps: {
      pen: { group: "viola", times: 0.5 },
      otherPen: { group: "violin", times: 2 },
    },
  },
  /** After the last lord, in the belfry: until the last pane is alight, and from there on. */
  end: {
    music: allOfThem,
    bar: 1,
    ways: [
      {
        legs: [leg(0.5, 28, 1.6), leg(28, 46, 1.25), leg(39, 46, 1.25)],
        again: 2,
      },
      { legs: [leg(46, 84, 1), MINUTE, leg(64, 84, 1), MINUTE], again: 1 },
    ],
  },
} as const satisfies Record<string, Piece>

/** What a lord may be fought to. */
export type LordPiece = "boss" | "heels" | "stairs" | "oneNote"

export type PieceName = keyof typeof pieces
