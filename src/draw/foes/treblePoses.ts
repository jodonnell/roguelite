import { type Ease, easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { LEG } from "./trebleGlass"

/*
 * How Dame Treble holds herself in all that she does. She is three tubes, so she can be
 * half as tall as she is, or half as tall again, and nobody else can do that.
 */

type Arm = readonly [shoulder: number, elbow: number, wrist?: number]
type Bearing = Readonly<{
  /** How far all of her leans: forwards if it is more than 0. */
  leans?: number
  /** How far she is off the floor as she stands on her toes. */
  toes?: number
  /** How far her tubes are pulled out of each other, or pushed in if it is less than 0. */
  out?: number
  bows?: number
  /** How wide she is filled with wind. */
  full?: number
  nods?: number
  /** How far her head is tipped back where it is joined to her: her mouth is as wide open. */
  opens?: number
  /** Her head sinks in between her shoulders. */
  sinks?: number
  front?: Arm
  back?: Arm
  /** How much longer her arms get, or only the front one. They have tubes in them, too. */
  reach?: number
  reachesWith?: "one" | "both"
  /** How high she lifts her brows, and how angry they are. */
  brows?: number
  frowns?: number
  /** She goes up with all that she is, as if she hung from her hands. */
  up?: number
  feet?: number
}>

/** One hand at her heart, the other at her hip. */
const FRONT: Arm = [-0.42, 2.5, 0.25]
const BACK: Arm = [0.78, -1.75, 0.2]

const bear = ({
  leans = 0,
  toes = 0,
  out = 0,
  bows = 0,
  full = 0,
  nods = 0,
  opens = 0,
  sinks = 0,
  front = FRONT,
  back = BACK,
  reach = 0,
  reachesWith = "one",
  brows = 0,
  frowns = 0,
  up = 0,
  feet = 0,
}: Bearing) => ({
  all: { turn: leans, y: -up },
  hips: { y: -toes },
  sleeve: { turn: bows * 0.5 },
  body: { y: -out, turn: bows, wide: full, x: bows * -6 },
  // As short as she gets, it would stand on the floor, and she on it.
  stole: { y: Math.min(0, out + 20) * 0.85 + Math.min(0, toes) * 0.25 },
  head: { turn: nods - opens, y: sinks - opens * 8, wide: full * 0.3 },
  frontArm: { turn: front[0], x: full * 40, y: reach * -40, tall: reach },
  frontFore: { turn: front[1] },
  frontHand: { turn: front[2] ?? 0 },
  backArm: {
    turn: back[0],
    x: full * -40,
    ...(reachesWith === "both" ? { y: reach * -40, tall: reach } : {}),
  },
  backFore: { turn: back[1] },
  backHand: { turn: back[2] ?? 0 },
  farBrow: { y: -brows, turn: frowns },
  nearBrow: { y: -brows, turn: -frowns },
  backLeg: { turn: feet, tall: toes / LEG },
  frontLeg: { turn: -feet, tall: toes / LEG },
})

const to = (bearing: Bearing, steps = 12, ease: Ease = easeOut) => ({
  pose: bear(bearing),
  steps,
  ease,
})
/** Slow, then fast, then slow: as of somebody who weighs something. */
const sways: Ease = (part) => part * part * (3 - 2 * part)

/** Up it goes, with both brows: what was that? */
const START: Bearing = {
  toes: 12,
  out: 14,
  nods: -0.12,
  brows: 13,
  front: [-1, 1.9, -0.4],
  back: [1, -1.2, 0.4],
}

/** The back of her hand is at her brow: she can't bear it. */
const SWOON: Bearing = {
  leans: -0.3,
  toes: 10,
  out: 70,
  bows: -0.13,
  nods: -0.12,
  brows: 9,
  front: [-2.72, -1.35, -0.6],
  back: [1.5, 0.15, 0.5],
  feet: -0.2,
}
/** All of her wind, in as little of her as there can be. */
const COILED: Bearing = {
  out: -72,
  bows: 0.1,
  full: 0.2,
  nods: 0.08,
  sinks: 46,
  front: [-0.75, 2, 0.2],
  back: [1.35, 0.3, 0.7],
  frowns: 0.15,
}
const CLIMBS = [
  { out: -44, sinks: 30, front: [-0.9, -0.5], toes: 0 },
  { out: -12, sinks: 10, front: [-1.5, -0.6], toes: 6 },
  { out: 30, sinks: 0, front: [-2.2, -0.5], toes: 14 },
  { out: 74, sinks: 0, front: [-2.9, -0.1, 0], toes: 26, reach: 0.42 },
] as const satisfies readonly Bearing[]
/** Up on her toes, with one finger at the ceiling: it is to come from there. */
const NEEDLE: Bearing = {
  ...CLIMBS[3],
  full: -0.06,
  nods: -0.1,
  back: [0.9, -1.9, 0.2],
  brows: 6,
}

/** With her hands together over her head, as who jumps into a lake. */
const DIVER: Pick<Bearing, "front" | "back"> = {
  front: [-2.95, -0.6, 0.25],
  back: [2.95, 0.6, -0.25],
}
/** Her hands are at the ceiling, and all the rest of her goes up to them. */
const CLINGS: Bearing = {
  out: -70,
  sinks: 40,
  up: 106,
  full: 0.08,
  front: [-2.85, 0.1, 0.4],
  back: [2.85, -0.1, -0.4],
  feet: 0.5,
  nods: 0.1,
}
const WIDE_OPEN: Pick<Bearing, "front" | "back"> = {
  front: [-1.75, -0.25, -0.2],
  back: [1.75, 0.25, 0.2],
}
const V: Pick<Bearing, "front" | "back"> = {
  front: [-2.45, -0.15, 0.1],
  back: [2.45, 0.15, -0.1],
}

/** When her tubes shut in the end: her belly, her legs, and then her head. */
export const SHUTS = [36, 44, 52] as const
/** The last note, held for so long as there is any wind in her. */
export const LAST_NOTE = { from: 9, until: SHUTS[0] } as const
/** Her arms lie on the floor to both sides of what is left of her. */
const LYING: Pick<Bearing, "front" | "back"> = {
  front: [-1.15, -0.3, 0.2],
  back: [1.15, 0.3, -0.2],
}

/** And when they open as she wakes. */
export const OPENS = [34, 52, 66] as const
const PUT_AWAY: Bearing = {
  out: -84,
  toes: -44,
  front: [-0.5, 2.5, 0.2],
  back: [0.6, -2.2, 0.2],
}

/** Each attack has a name for each part of its wind-up: see `acts` in `treble.ts`. */
export const poses: FoeGlass["poses"] = {
  idle: to({}, 18),
  windup: to(START, 6, overshoot),
  strike: to({ opens: 0.5 }, 4),

  "windup timber": to(SWOON, 26, sways),
  "windup timber holds": to({ ...SWOON, leans: -0.38, out: 80 }, 26, sways),
  // Both arms go up, and for a moment she stands quite straight.
  "windup timber last": to(
    {
      leans: 0.05,
      toes: 16,
      out: 62,
      opens: 0.3,
      brows: 12,
      front: [-2.3, 0.3, -0.4],
      back: [2.3, -0.3, 0.4],
    },
    12,
    easeIn,
  ),
  "strike timber": to(
    {
      out: 0,
      opens: 0.16,
      brows: 12,
      front: [-0.3, 2.4, 0],
      back: [2.1, 0.3, 0.5],
    },
    9,
  ),
  "rest timber": to(
    { front: [-0.3, 2.5, 0], back: [1.95, 0.5, 0.8], feet: 0.15 },
    8,
    overshoot,
  ),
  // One more swoon, with a note to it. And then she shuts like the spyglass that she is.
  "rest ends": {
    ...to(
      {
        leans: -0.16,
        toes: 8,
        out: 30,
        bows: -0.12,
        nods: 0.2,
        brows: 14,
        front: [-1.9, -0.7, -0.5],
        back: [1.3, 0.8, 0.5],
      },
      5,
      overshoot,
    ),
    next: [
      {
        after: LAST_NOTE.from,
        ...to({ ...SWOON, leans: -0.2, out: 84, opens: 0.42 }, 15, sways),
      },
      {
        after: SHUTS[0],
        ...to(
          { out: 2, sinks: 6, brows: 14, full: 0.05, ...V, opens: 0.05 },
          3,
          easeIn,
        ),
      },
      {
        after: SHUTS[1],
        ...to(
          { out: -74, sinks: 8, brows: 16, full: 0.08, ...WIDE_OPEN },
          3,
          easeIn,
        ),
      },
      {
        after: SHUTS[2],
        ...to(
          { out: -84, toes: -44, sinks: 62, full: 0.12, brows: 4, ...LYING },
          3,
          easeIn,
        ),
      },
      {
        after: SHUTS[2] + 9,
        ...to(
          {
            out: -64,
            toes: -44,
            sinks: 30,
            full: 0.08,
            nods: -0.12,
            brows: 12,
            ...LYING,
          },
          8,
          overshoot,
        ),
      },
      {
        after: SHUTS[2] + 20,
        ...to(
          {
            out: -88,
            toes: -46,
            sinks: 74,
            full: 0.12,
            nods: 0.16,
            frowns: -0.2,
            ...LYING,
          },
          9,
          sways,
        ),
      },
    ],
  },
  "rest flat": to(
    { front: [-0.3, 2.5, 0], back: [1.95, 0.5, 0.8], feet: 0.15 },
    8,
    overshoot,
  ),

  "windup scale": to(COILED, 17, sways),
  ...Object.fromEntries(
    CLIMBS.map((one, i) => [
      `windup scale ${i + 1}`,
      to({ back: [1, -1.6, 0.3], ...one }, 7, overshoot),
    ]),
  ),
  "windup scale last": to(
    {
      ...NEEDLE,
      out: 80,
      toes: 30,
      opens: 0.24,
      front: [-2.95, -0.15, 0],
      reach: 0.5,
    },
    9,
  ),
  "strike scale": to(
    { ...NEEDLE, nods: 0, opens: 0.66, front: [-2.85, -0.1, 0] },
    4,
    overshoot,
  ),

  // Three strokes of his, and she is as round as a barrel.
  "windup chord": to({ out: -14, full: 0.06, bows: -0.03 }, 10),
  "windup chord 1": to(
    { full: 0.13, out: -6, front: [-0.5, 0.4], back: [0.5, -0.4] },
    12,
    overshoot,
  ),
  "windup chord 2": to(
    {
      full: 0.34,
      out: 4,
      sinks: 6,
      front: [-0.85, 0.3],
      back: [0.85, -0.3],
      brows: 6,
    },
    12,
    overshoot,
  ),
  "windup chord 3": to(
    {
      full: 0.58,
      out: 6,
      sinks: 16,
      toes: 8,
      front: [-1.2, 0.2, -0.3],
      back: [1.2, -0.2, 0.3],
      brows: 12,
    },
    12,
    overshoot,
  ),
  "windup chord last": to(
    {
      full: 0.76,
      out: -26,
      sinks: 38,
      nods: 0.08,
      front: [-1, 0.1, 0.4],
      back: [1, -0.1, -0.4],
    },
    8,
  ),
  "strike chord": to(
    { ...WIDE_OPEN, out: 34, toes: 10, opens: 0.72, full: 0.05, brows: 8 },
    5,
    overshoot,
  ),

  "windup skylark": to({ toes: 20, out: 10, ...V, brows: 8 }, 8),
  "windup skylark holds": to(
    { ...DIVER, out: -66, sinks: 40, full: 0.16, frowns: 0.15 },
    14,
    sways,
  ),
  "windup skylark last": to(
    { ...DIVER, out: -78, sinks: 54, full: 0.26, frowns: 0.25 },
    9,
  ),
  "strike skylark": to(
    {
      ...DIVER,
      out: 40,
      full: -0.14,
      nods: -0.1,
      feet: 0.5,
      reach: 0.4,
      reachesWith: "both",
    },
    3,
  ),

  "windup dive": to({ ...CLINGS, out: -8, sinks: 6, up: 20 }, 8, overshoot),
  "windup dive holds": to(CLINGS, 22, sways),
  // One hand has let go, and she hangs by the other.
  "windup dive last": to(
    {
      ...CLINGS,
      out: -40,
      sinks: 10,
      up: 46,
      leans: 0.06,
      front: [-1.5, -0.5, -0.4],
      brows: 12,
    },
    7,
    overshoot,
  ),
  "strike dive": to(
    {
      out: 34,
      full: -0.12,
      opens: 0.34,
      brows: 14,
      front: [-2.75, -0.2, 0.1],
      back: [2.75, 0.2, -0.1],
      reach: 0.4,
      reachesWith: "both",
    },
    4,
  ),
  "rest dive": {
    ...to({ out: -40, sinks: 26, ...WIDE_OPEN, full: 0.1 }, 3),
    next: [
      {
        after: 6,
        ...to({ ...WIDE_OPEN, brows: 8, front: [-1.5, -0.5] }, 14, overshoot),
      },
      // She tries to pull her point out of the floor.
      {
        after: 34,
        ...to({ bows: 0.12, front: [-0.2, 0.2], back: [0.2, -0.2] }, 14),
      },
    ],
  },

  "windup yodel": to({ ...COILED, nods: 0.02 }, 26, sways),
  "windup yodel holds": to(
    {
      out: 6,
      full: 0.46,
      sinks: 14,
      nods: -0.08,
      bows: -0.12,
      front: [-0.75, 2.1, 0.3],
      back: [1.9, 0.5, 0.4],
      brows: 8,
    },
    22,
    sways,
  ),
  "windup yodel last": to(
    {
      out: -10,
      full: 0.56,
      sinks: 28,
      nods: 0.06,
      bows: -0.05,
      front: [-0.9, 2.1, 0.3],
      back: [1.6, 0.4, 0.4],
    },
    8,
  ),
  // Down here: one hand shows where it goes, over the floor.
  "strike yodel low": to(
    {
      out: -46,
      bows: 0.2,
      full: 0.14,
      opens: 0.5,
      sinks: 6,
      front: [-1.1, -0.1, -0.2],
      back: [1.1, 0.1, 0.2],
      frowns: 0.15,
    },
    10,
    overshoot,
  ),
  // And up there.
  "strike yodel high": to(
    {
      out: 56,
      toes: 22,
      full: -0.08,
      opens: 0.66,
      front: [-2.6, -0.2, -0.1],
      back: [2.5, 0.2, 0.1],
      brows: 12,
    },
    10,
    overshoot,
  ),

  // She holds the end of a rope as she would hold a train.
  "windup rope": to(
    {
      leans: -0.1,
      out: 22,
      nods: -0.14,
      front: [-0.55, -0.75, 0],
      back: [2.3, 0.5, 0.4],
      brows: 8,
    },
    18,
    sways,
  ),
  "windup rope last": to(
    {
      leans: -0.16,
      out: 34,
      nods: -0.18,
      front: [-0.9, -0.7, 0],
      back: [2.5, 0.5, 0.4],
      brows: 12,
    },
    8,
  ),
  "strike rope": to({ nods: -0.06, front: [-0.5, -0.8, 0] }, 6),
  "strike tangle": to(
    { leans: 0.14, opens: 0.45, brows: 14, ...V, feet: 0.4 },
    4,
  ),
  "rest knot": to(
    {
      out: -30,
      sinks: 22,
      full: -0.08,
      front: [0.1, 0.35],
      back: [-0.1, -0.35],
      frowns: 0.2,
    },
    6,
  ),

  "windup umbrella": to({ ...COILED, front: [-0.9, 0.3], out: -30 }, 16, sways),
  "windup umbrella holds": to(
    { ...V, out: 70, toes: 22, nods: -0.16, brows: 8 },
    20,
    overshoot,
  ),
  "windup umbrella last": to(
    {
      out: 80,
      toes: 30,
      opens: 0.2,
      front: [-2.2, -0.1, 0.5],
      back: [2.2, 0.1, -0.5],
      brows: 4,
    },
    7,
  ),
  "strike umbrella": to({ ...V, out: 40, toes: 10, opens: 0.56 }, 5, overshoot),

  // She fans herself. It doesn't help.
  rest: to(
    {
      leans: 0.05,
      out: -50,
      bows: 0.2,
      sinks: 20,
      nods: 0.12,
      front: [-1.15, 1.75, 0.2],
      back: [0.55, 0.25, 0.3],
      feet: 0.16,
      brows: -3,
      frowns: -0.25,
    },
    16,
  ),
  // She bends down to him, to be sure that he hears it.
  "rest quarrel": to(
    {
      bows: 0.12,
      opens: 0.3,
      front: [-1, -0.6, 0],
      back: [0.8, -1.8, 0.2],
      frowns: 0.3,
    },
    8,
    overshoot,
  ),

  // She is put away like a spyglass. He snores, and with each time that he does she is out
  // further: her belly, her legs and her head. And then she looks who it was.
  "idle entrance": {
    ...to({ ...PUT_AWAY, sinks: 62, nods: 0.1 }, 1),
    next: [
      {
        after: OPENS[0],
        ...to({ out: 8, toes: -44, sinks: 58, ...WIDE_OPEN }, 7, overshoot),
      },
      {
        after: OPENS[0] + 9,
        ...to({ out: -2, toes: -42, sinks: 62, nods: 0.08 }, 8, sways),
      },
      {
        after: OPENS[1],
        ...to({ out: 6, toes: 14, sinks: 52, ...WIDE_OPEN }, 7, overshoot),
      },
      {
        after: OPENS[1] + 8,
        ...to({ out: -4, sinks: 60, nods: 0.08 }, 5, sways),
      },
      {
        after: OPENS[2],
        ...to({ ...START, toes: 20, out: 30, ...V }, 7, overshoot),
      },
      {
        after: OPENS[2] + 13,
        ...to({ nods: -0.06, front: [-0.5, 2.3, 0.2] }, 12),
      },
    ],
  },
  "idle entrance sings": to(
    { ...WIDE_OPEN, out: 46, toes: 12, opens: 0.6, brows: 10 },
    12,
    overshoot,
  ),
  "idle encore": to({ opens: 0.5, out: 14, ...WIDE_OPEN, brows: 8 }, 10),
  "idle grief": {
    ...to({ opens: 0.5, brows: 14, ...V, out: 20 }, 6, overshoot),
    next: [
      // Both hands at her face.
      {
        after: 16,
        ...to(
          {
            out: -34,
            sinks: 14,
            bows: 0.14,
            opens: 0.24,
            front: [-2.3, 2.2, 0.2],
            back: [2.1, -2.1, -0.2],
            frowns: -0.35,
            brows: 2,
          },
          16,
        ),
      },
      // Then again: she is all that they have come for now.
      {
        after: 78,
        ...to({ out: 30, nods: -0.16, brows: 8, toes: 8 }, 20, overshoot),
      },
    ],
  },
  "idle pats": to({ nods: -0.05, front: [-2.5, -0.95, -0.4], brows: 5 }, 14),
  "idle looks down": to(
    {
      bows: 0.14,
      nods: 0.1,
      out: 10,
      front: [-0.1, 0.1],
      back: [0.9, -1.9, 0.2],
      brows: 7,
    },
    16,
  ),
  "idle hums": to({ out: 20, nods: -0.1, front: [-0.5, 2.3, 0.2] }, 18),
}
