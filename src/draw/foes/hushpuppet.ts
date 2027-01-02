import {
  between,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { easeOut, overshoot, swingOver, thump } from "../pose"
import {
  CURLED_UP,
  FALLS_FOR,
  PICKED_UP,
  WINDUP,
} from "@/src/sim/foes/hushpuppet"
import type { Foe } from "@/src/sim/foes/foe"
import type { FoeGlass } from "./figure"
import { HURT, isReeling } from "./reeling"
import { ARM, stirHushpuppet, stretch } from "./hushpuppetStirs"
import { lamps } from "./lamps"
import { mouthAt, NIGHT, NO_LEAD } from "./pieces"

const LINEN = "#f6e4c4"
const LINEN_LIGHT = "#fffbe6"
const LINEN_DEEP = "#74489e"
const VELVET = "#0c6a50"
const VELVET_LIGHT = "#8cf0a0"
const VELVET_DEEP = "#0c1c58"
const INKY = "#2f6ae0"
const INK_LIGHT = "#7ab8ff"
const BRASS = "#f0b440"

const linen = { deep: LINEN_DEEP, high: LINEN_LIGHT }
const velvet = { deep: VELVET_DEEP, high: VELVET_LIGHT }

/** One piece of a finger that points up from its 0, 0, and is round at both ends. */
const joint = (
  long: number,
  wide: number,
  strokes: readonly Stroke[] = [],
): Glass => [
  {
    points: limb(
      [
        0,
        23,
        0,
        18,
        0,
        8,
        0,
        -long * 0.5,
        0,
        -long - 8,
        0,
        -long - 18,
        0,
        -long - 23,
      ],
      [0.3, 0.72, 1, 1, 0.97, 0.7, 0.3].map((part) => wide * part),
    ),
    colors: [LINEN],
    light: 1.12,
    painted: { ...linen, round: 15, hatch: 0.08, strokes },
  },
]

/** The creases on the inside of a finger, where it bends. */
const creases = (y: number, wide: number) => [
  line([-wide * 0.66, y, 0, y + 5, wide * 0.66, y], 3, { strength: 0.55 }),
  line([-wide * 0.55, y - 9, 0, y - 5, wide * 0.55, y - 9], 2.4, {
    strength: 0.35,
  }),
]

/** One of those that it keeps folded, unless it forgets itself. */
const finger = (long: number, wide: number): Glass => [
  {
    points: limb(
      [0, 16, 0, -long * 0.3, 0, -long * 0.8, 0, -long],
      [wide * 0.9, wide, wide * 0.96, wide * 0.5],
    ),
    colors: [LINEN],
    light: 1.08,
    outer: 4.6,
    painted: {
      ...linen,
      round: 13,
      hatch: 0.08,
      strokes: [
        ...creases(-long * 0.42, wide),
        wash([-wide, 8, 0, 2, wide, 8], 14, 0.6),
      ],
    },
  },
]

const knuckle = (wide: number, high: number): Glass => [
  {
    points: [
      -wide,
      8,
      -wide - 1,
      -high * 0.5,
      -wide * 0.4,
      -high,
      wide * 0.5,
      -high,
      wide + 1,
      -high * 0.5,
      wide,
      9,
      0,
      17,
    ],
    colors: [LINEN],
    light: 1.15,
    outer: 4.6,
    painted: {
      ...linen,
      round: 12,
      strokes: [
        line(
          [-wide * 0.5, -high * 0.36, 0, -high * 0.5, wide * 0.5, -high * 0.36],
          2.6,
          { strength: 0.5 },
        ),
        wash([-wide, 11, 0, 15, wide, 11], 8, 0.5),
      ],
    },
  },
]

/** The heavy fold over an eye. */
const brow = (way: 1 | -1): Glass => [
  {
    points: [-19, 6, -18, -5, -2, -11, 17, -6, 21, 5, 3, 1].map((value, i) =>
      i % 2 ? value : value * way,
    ),
    colors: ["#e6c8b4"],
    light: 1.08,
    outer: 4,
    painted: {
      ...linen,
      round: 7,
      strokes: [line([-11 * way, -3, 2 * way, -6, 13 * way, -2], 2)],
    },
  },
]

const EYES = {
  at: [
    [-9, -57],
    [33, -57],
  ],
  size: 16.5,
  color: "#ffc23a",
  high: "#fff8c0",
} as const

const mouth = mouthAt(0, 0, 3)
/** Lips that say what they always say. */
const lips = (a: number, b: number, inner: number): Glass => [
  {
    points: round(0, 0, a, b),
    colors: ["#e8b8a8"],
    light: 1.1,
    outer: 3.6,
    painted: { ...linen, round: 6 },
  },
  ...mouthAt(0, 0, 2)(a * inner, b * inner),
]
/** Ink has got everywhere in the end. */
const panting: Glass = [
  ...mouth(15, 10),
  {
    points: [-9, 2, 0, -2, 9, 2, 11, 12, 6, 21, -3, 21, -9, 13],
    colors: [INKY],
    light: 1.15,
    outer: 3,
    painted: { deep: "#241a90", high: INK_LIGHT, round: 6 },
  },
]

/** A streak that its finger leaves in the air, so far from where it turns. */
const streak = (
  far: number,
  wide: number,
  long: number,
  color: string,
): Shape => {
  const at = (away: number, turn: number) => [
    Math.cos(turn) * away,
    Math.sin(turn) * away,
  ]
  const parts = Array.from({ length: 10 }, (_, i) => i / 9)
  return {
    points: [
      ...parts.flatMap((part) => at(far - wide * 0.16 * part, -part * long)),
      ...parts
        .toReversed()
        .slice(1)
        .flatMap((part) =>
          at(far - wide * (1 - part * 0.84), -part * long * 0.94),
        ),
    ],
    colors: [color],
    light: 1.3,
    outer: NO_LEAD,
    painted: { round: 14, high: LINEN_LIGHT, deep: color },
  }
}

const drop = (x: number, y: number, r: number): Shape => ({
  points: round(x, y, r, r * 1.15),
  colors: [INKY],
  light: 1.5,
  outer: NO_LEAD,
  painted: { deep: "#241a90", high: INK_LIGHT, round: r * 0.7 },
})

/** Gone, until a pose brings it. */
const HIDDEN = { tall: -1, wide: -1 }
const size = (by: number) => ({ tall: by, wide: by })

/** What is only there at times. */
const TUCKED = {
  middle: HIDDEN,
  ring: HIDDEN,
  little: HIDDEN,
  cheeks: HIDDEN,
  smear: HIDDEN,
  splash: HIDDEN,
  gleam: HIDDEN,
}
/** All of its fingers out, each as far to its side as this says. */
const spread = (by: number) => ({
  middle: { turn: -0.12 * by, tall: 0, wide: 0 },
  ring: { turn: -0.5 * by, tall: 0, wide: 0 },
  little: { turn: -0.95 * by, tall: 0, wide: 0 },
  knuckleMiddle: { y: 9, ...size(-0.35) },
  knuckleRing: { y: 9, ...size(-0.35) },
  knuckleLittle: { y: 9, ...size(-0.35) },
})
/** Its brows go up by so much, and frown by so much. */
const brows = (up: number, frown: number) => ({
  browNear: { y: -up, turn: frown },
  browFar: { y: -up, turn: -frown },
})

/** It lingers, and then it goes, but each picture of it is seen. */
const topple = (part: number) => part ** 1.9

/** All of it along the floor, as long as it is. */
const FLAT = {
  ...TUCKED,
  ...brows(6, -0.2),
  sleeve: { x: -16, wide: -0.3, tall: 0.1 },
  arm: { turn: 1.12, x: -12, y: 6 },
  button: { x: -32, y: -14 },
  wrist: { turn: 0.56, y: -8 },
  hand: { wide: -0.3, tall: 0.03 },
  face: { x: -6, wide: -0.24 },
  trim: { wide: -0.3 },
  hem: { wide: 0.1, tall: -0.1 },
  finger: { x: -13, y: 3, turn: -0.1 },
  thumb: { turn: -0.7 },
  thumbtip: { turn: 0.5 },
  knuckleMiddle: { x: -8 },
  knuckleRing: { x: 2 },
  knuckleLittle: { x: 8 },
} as const

const isCocked = ({ mood, moodSteps }: Foe) =>
  mood === "windup" && moodSteps >= WINDUP.cocks

const eyesOf = (foe: Foe): string => {
  const { mood, moodSteps, isAsleep } = foe
  if (isAsleep || foe.attack === HURT) return "shut"
  if (mood === "windup") {
    if (moodSteps < WINDUP.fist) return "wide"
    return isCocked(foe) ? "shut" : "angry"
  }
  if (mood === "strike") return moodSteps < FALLS_FOR ? "wide" : "shut"
  if (mood === "rest") {
    if (moodSteps < 16) return "shut"
    return moodSteps < PICKED_UP ? "dazed" : "tired"
  }
  return "idle"
}

const mouthOf = (foe: Foe): string => {
  const { mood, moodSteps, isAsleep } = foe
  if (isAsleep) return "idle"
  if (foe.attack === HURT) return "pants"
  if (mood === "windup") {
    if (moodSteps < WINDUP.fist) return "oh"
    if (moodSteps < WINDUP.rises) return "idle"
    return moodSteps < WINDUP.holds + 4 ? "draws" : "holds"
  }
  if (mood === "strike") return "shh"
  return mood === "rest" && moodSteps < CURLED_UP ? "pants" : "idle"
}

/** A white glove as large as a door, from the play of a giant, that was never taken off. */
export const hushpuppet: FoeGlass = {
  scale: 1.1,
  gives: 0.5,
  tells: true,
  acts: (foe) => (isReeling(foe) ? HURT : foe.attack),
  parts: {
    smear: {
      at: [0, -26],
      light: LINEN,
      shine: 0.3,
      glass: [
        streak(330, 96, 1.05, LINEN),
        streak(336, 34, 0.85, INK_LIGHT),
        streak(206, 44, 0.7, LINEN),
      ],
    },
    // It stands on its hem, and all else sways on that.
    arm: { at: [0, -26] },
    sleeve: {
      on: "arm",
      glass: [
        {
          points: [
            -38, 14, -54, 2, -54, -18, -46, -48, -42, -88, 0, -94, 42, -88, 46,
            -48, 54, -18, 54, 2, 38, 14, 0, 18,
          ],
          colors: [VELVET],
          light: 1.1,
          painted: {
            ...velvet,
            round: 26,
            hatch: 0.12,
            strokes: [
              ...between(
                [-32, -84, -34, -46, -44, 6],
                [34, -84, 36, -46, 46, 6],
                6,
                (points) => line(points, 3.6, { strength: 0.6 }),
              ),
              wash([-42, -78, 0, -70, 42, -78], 20, 0.65),
              // Where it gives way, it always gives way.
              line([-46, -38, -18, -32, 8, -37], 2.6, { strength: 0.4 }),
              line([48, -24, 24, -18, -2, -22], 2.6, { strength: 0.4 }),
            ],
          },
        },
      ],
    },
    // It hangs by a thread, and has done so for a hundred years.
    button: {
      on: "arm",
      at: [26, -44],
      late: 0.85,
      hangs: true,
      points: Math.PI / 2,
      glass: [
        {
          points: limb([0, -3, 1, 10, 0, 22], [2, 1.6, 2]),
          colors: [LINEN],
          outer: 2.4,
          painted: {},
        },
        {
          points: round(0, 32, 12, 12),
          colors: [BRASS],
          light: 1.35,
          outer: 4,
          painted: {
            high: "#fff6b8",
            deep: "#8a3c30",
            round: 6,
            strokes: [
              line(ring(0, 32, 7.5), 1.8, { width: [1.8], strength: 0.5 }),
              spot(ring(-2.6, 32, 1.7), "ink"),
              spot(ring(2.8, 32, 1.7), "ink"),
            ],
          },
        },
      ],
    },
    wrist: { on: "arm", at: [0, -ARM] },
    thumb: {
      on: "wrist",
      at: [-38, -30],
      glass: joint(30, 18),
    },
    thumbtip: {
      on: "thumb",
      at: [0, -30],
      late: 0.3,
      glass: [
        {
          points: limb([0, 13, 0, 2, 0, -18, 0, -32], [10, 17, 16.5, 9]),
          colors: [LINEN],
          light: 1.14,
          painted: {
            ...linen,
            round: 13,
            strokes: [line([-8, -2, 0, 2, 8, -2], 2.4, { strength: 0.45 })],
          },
        },
      ],
    },
    little: { on: "wrist", at: [-38, -86], late: 0.2, glass: finger(56, 14) },
    ring: { on: "wrist", at: [-18, -98], late: 0.2, glass: finger(74, 16) },
    middle: { on: "wrist", at: [6, -102], late: 0.2, glass: finger(84, 17) },
    hand: {
      on: "wrist",
      nods: 0.05,
      glass: [
        {
          points: [
            -36, 10, -51, -26, -53, -66, -42, -94, -10, -106, 32, -104, 54, -82,
            59, -44, 50, -12, 36, 10,
          ],
          colors: [LINEN],
          light: 1.12,
          painted: {
            ...linen,
            round: 34,
            hatch: 0.1,
            strokes: [
              // Three seams on the back of the hand, as good gloves have.
              ...[-34, -23, -12].map((x) =>
                line([x, -94, x - 3, -84, x - 2, -73], 3, { strength: 0.5 }),
              ),
              // The seam that goes round its thumb, stitch by stitch.
              ...[0, 1, 2, 3, 4].map((i) =>
                line(
                  [-44 + i * 4.4, -46 + i * 9, -36 + i * 4, -49 + i * 9],
                  2.4,
                  {
                    strength: 0.5,
                  },
                ),
              ),
              wash([-38, 0, 0, 6, 38, 0], 17, 0.55),
              wash([-46, -76, -46, -36, -34, -4], 18, 0.4),
              wash([-22, -60, 12, -64, 46, -60], 30, 0.25, LINEN_DEEP),
            ],
          },
        },
      ],
    },
    /** What its face is on: that leads, and the hand comes after it. */
    face: { on: "wrist", nods: 0.07, gazes: 4 },
    cheeks: {
      on: "face",
      at: [13, -24],
      glass: [-34, 32].map((x): Shape => ({
        points: round(x, 0, 25, 22),
        colors: ["#ffd8b8"],
        light: 1.16,
        painted: {
          ...linen,
          deep: "#b060a0",
          round: 16,
          strokes: [
            line(
              x < 0
                ? [x + 14, -12, x + 20, 0, x + 14, 12]
                : [x - 14, -12, x - 20, 0, x - 14, 12],
              2.6,
              { strength: 0.5 },
            ),
          ],
        },
      })),
    },
    mouth: {
      on: "face",
      at: [14, -22],
      wears: mouthOf,
      looks: {
        idle: mouth(10, 3),
        oh: mouth(10, 12),
        draws: lips(17, 21, 0.68),
        holds: lips(9, 7, 0.3),
        shh: lips(13, 15, 0.6),
        pants: panting,
      },
    },
    eyes: {
      on: "face",
      blinks: true,
      wears: eyesOf,
      looks: {
        idle: lamps(EYES, "sly"),
        wide: lamps(EYES, "wide"),
        angry: lamps(EYES, "angry"),
        shut: lamps(EYES, "shut"),
        dazed: lamps(EYES, "dazed"),
        tired: lamps(EYES, "tired"),
      },
    },
    browNear: { on: "face", at: [-8, -81], glass: brow(-1) },
    browFar: { on: "face", at: [33, -81], glass: brow(1) },
    trim: {
      on: "wrist",
      at: [0, 5],
      hops: 0.15,
      glass: [
        {
          points: [
            -50, -11, -26, -15, 0, -17, 26, -15, 50, -11, 58, 4, 44, 13, 33, 7,
            22, 15, 11, 9, 0, 17, -11, 9, -22, 15, -33, 7, -44, 13, -58, 4,
          ],
          colors: [LINEN],
          light: 1.1,
          outer: 4.4,
          painted: {
            ...linen,
            round: 9,
            strokes: [
              line([-50, -3, 0, -8, 50, -3], 2.6, { strength: 0.6 }),
              ...[-44, -22, 0, 22, 44].map((x) =>
                spot(ring(x, 4, 2.6), LINEN_DEEP, { strength: 0.8 }),
              ),
            ],
          },
        },
      ],
    },
    // The other three are folded over its forehead, like a fringe.
    knuckleLittle: { on: "wrist", at: [-37, -92], glass: knuckle(12, 19) },
    knuckleRing: { on: "wrist", at: [-16, -101], glass: knuckle(14, 24) },
    knuckleMiddle: { on: "wrist", at: [9, -104], glass: knuckle(15, 27) },
    // And this is the one that has everything to say.
    finger: {
      on: "wrist",
      at: [34, -98],
      glass: joint(50, 25, [
        ...creases(-42, 25),
        wash([-24, 8, 24, 8], 15, 0.5),
      ]),
    },
    fingerMid: {
      on: "finger",
      at: [0, -52],
      glass: joint(42, 24, creases(-34, 24)),
    },
    fingertip: {
      on: "fingerMid",
      at: [0, -44],
      glass: [
        {
          points: limb(
            [0, 23, 0, 18, 0, 8, 0, -26, 0, -44, 0, -56],
            [7, 17, 24, 23.5, 19.5, 9],
          ),
          colors: [INKY, LINEN],
          light: 1.15,
          cut: (x, y) => (y + x * 0.2 < -16 ? 0 : 1),
          painted: {
            ...linen,
            round: 13,
            strokes: [
              // It has turned many a page that wasn't dry.
              wash([-13, -34, 0, -26, 13, -34], 22, 0.5, "#241a90"),
              line([8, -46, 12, -34, 11, -23], 4, {
                paint: "#d8ecff",
                strength: 0.8,
              }),
              line([-9, -7, 0, -3, 9, -7], 2.4, { strength: 0.4 }),
            ],
          },
        },
      ],
    },
    // The ink in it gets restless.
    gleam: {
      on: "fingertip",
      at: [0, -34],
      light: INK_LIGHT,
      shine: 0.9,
      glass: [
        {
          points: limb([0, 15, 0, 4, 0, -10, 0, -20], [17, 19.5, 16, 6]),
          colors: ["#4a90ff"],
          light: 1.6,
          outer: NO_LEAD,
          painted: { deep: INKY, high: "#e8f6ff", round: 9 },
        },
      ],
    },
    splash: {
      at: [318, -14],
      light: INK_LIGHT,
      shine: 0.4,
      glass: [
        drop(-44, -30, 7),
        drop(-22, -56, 9),
        drop(4, -40, 6),
        drop(14, -66, 7),
        drop(30, -24, 8),
      ],
    },
    hem: {
      at: [0, -6],
      glass: [
        {
          points: [
            -58, -40, -66, -24, -84, -2, -66, 4, -50, -3, -33, 5, -17, -3, 0, 5,
            17, -3, 33, 5, 50, -3, 66, 4, 84, -2, 66, -24, 58, -40, 0, -33,
          ],
          colors: [VELVET],
          light: 1.14,
          painted: {
            ...velvet,
            round: 18,
            hatch: 0.1,
            strokes: [
              ...between([-50, -34, -64, -4], [50, -34, 64, -4], 7, (points) =>
                line(points, 3.2, { strength: 0.5 }),
              ),
              // Two rows of braid: it has always been in good houses.
              ...[-11, -22].map((y) =>
                line([-76, y, -36, y + 5, 0, y + 7, 36, y + 5, 76, y], 4, {
                  width: [4],
                  paint: BRASS,
                  strength: 0.95,
                }),
              ),
              wash([-58, -38, 0, -31, 58, -38], 9, 0.6, NIGHT),
            ],
          },
        },
      ],
    },
  },
  poses: {
    // Its finger hooks over its forehead to its lips, and waits for a reason.
    idle: {
      pose: {
        ...TUCKED,
        ...stretch(-0.07),
        finger: { turn: 0.72, x: -33, y: 9, ...size(-0.13) },
        fingerMid: { turn: 1.2 },
        fingertip: { turn: 1.15 },
        thumb: { turn: -0.95 },
        thumbtip: { turn: 0.45 },
      },
      steps: 20,
      ease: swingOver,
    },
    // Ow, and not a sound! It is bent back, and bites its lip, with its sore finger up.
    "idle hurt": {
      pose: {
        ...TUCKED,
        ...spread(0.55),
        ...brows(8, -0.45),
        ...stretch(-0.3),
        sleeve: { tall: -0.3, wide: 0.1 },
        hem: { wide: 0.1, tall: -0.08 },
        arm: { turn: -0.2 },
        wrist: { ...stretch(-0.3).wrist, turn: -0.16 },
        hand: { wide: 0.08, tall: -0.08 },
        face: { x: -8, y: 4 },
        cheeks: size(0.1),
        finger: { turn: 0, x: -14, tall: -0.14 },
        fingerMid: { turn: -0.6 },
        fingertip: { turn: 1.1 },
        thumb: { turn: -1.5 },
        thumbtip: { turn: -0.3 },
      },
      steps: 4,
      ease: overshoot,
    },
    windup: {
      // Somebody made a noise! All of its fingers fly out.
      pose: {
        ...TUCKED,
        ...spread(1),
        ...brows(13, -0.2),
        ...stretch(0.2),
        arm: { turn: -0.1 },
        hand: { tall: 0.04 },
        face: { y: -5, x: -3 },
        finger: { turn: 0.5 },
        fingerMid: { turn: 0.1 },
        fingertip: { turn: 0.1 },
        thumb: { turn: -1.35 },
        thumbtip: { turn: -0.2 },
      },
      steps: 5,
      next: [
        {
          // It makes a fist, and sinks into its own sleeve.
          after: WINDUP.fist,
          steps: 11,
          ease: easeOut,
          pose: {
            ...TUCKED,
            ...brows(-7, 0.3),
            ...stretch(-0.62),
            sleeve: { tall: -0.62, wide: 0.16 },
            hem: { wide: 0.14, tall: -0.12 },
            arm: { turn: -0.12 },
            hand: { wide: 0.1, tall: -0.1 },
            face: { y: 7, x: -2 },
            knuckleLittle: { y: 9 },
            knuckleRing: { y: 9 },
            knuckleMiddle: { y: 9 },
            finger: { turn: 0.85, x: -4, y: 6, ...size(-0.16) },
            fingerMid: { turn: 2.1 },
            fingertip: { turn: 2.0 },
            thumb: { turn: 0.25, y: 8, x: 4 },
            thumbtip: { turn: 1.1 },
          },
        },
        {
          // Up goes all of it, and the finger comes last.
          after: WINDUP.rises,
          steps: 9,
          ease: easeOut,
          pose: {
            ...TUCKED,
            ...brows(2, 0.3),
            ...stretch(0.42),
            sleeve: { tall: 0.42, wide: -0.12 },
            hem: { wide: -0.06, tall: 0.05 },
            arm: { turn: 0.05 },
            hand: { tall: 0.05, wide: -0.03 },
            finger: { turn: 0.12, x: -4 },
            fingerMid: { turn: 0.75 },
            fingertip: { turn: 1.2 },
            thumb: { turn: -1.0 },
            gleam: size(-0.6),
          },
        },
        {
          after: WINDUP.rises + 7,
          steps: 14,
          ease: overshoot,
          pose: {
            ...TUCKED,
            ...brows(1, 0.35),
            ...stretch(0.36),
            sleeve: { tall: 0.36, wide: -0.08 },
            arm: { turn: -0.08 },
            wrist: { ...stretch(0.36).wrist, turn: -0.05 },
            hand: { tall: 0.03 },
            finger: { turn: -0.04, x: -6 },
            fingerMid: { turn: -0.05 },
            fingertip: { turn: -0.07 },
            thumb: { turn: -1.2 },
            thumbtip: { turn: 0.2 },
            gleam: size(-0.35),
          },
        },
        {
          // It holds its breath, and bends back like a bow.
          after: WINDUP.holds + 4,
          steps: 15,
          ease: easeOut,
          pose: {
            ...TUCKED,
            ...brows(-3, 0.42),
            ...stretch(0.3),
            sleeve: { tall: 0.3, wide: 0.02 },
            arm: { turn: -0.2 },
            wrist: { ...stretch(0.3).wrist, turn: -0.1 },
            hand: { wide: 0.1, tall: 0 },
            cheeks: size(0.16),
            finger: { turn: -0.06, x: -6 },
            fingerMid: { turn: -0.09 },
            fingertip: { turn: -0.13 },
            thumb: { turn: -1.35 },
            thumbtip: { turn: -0.1 },
            gleam: size(-0.1),
          },
        },
        {
          // The last sign: it ducks, shuts its eyes, and cocks its finger.
          after: WINDUP.cocks,
          steps: 5,
          ease: easeOut,
          pose: {
            ...TUCKED,
            ...brows(-9, 0.5),
            ...stretch(0.1),
            sleeve: { tall: 0.1, wide: 0.1 },
            hem: { wide: 0.08, tall: -0.06 },
            arm: { turn: -0.34 },
            wrist: { ...stretch(0.1).wrist, turn: -0.12 },
            hand: { wide: 0.16, tall: -0.05 },
            cheeks: size(0.45),
            finger: { turn: -0.1, x: -6 },
            fingerMid: { turn: -0.2 },
            fingertip: { turn: -0.34 },
            thumb: { turn: -1.6 },
            thumbtip: { turn: -0.3 },
            gleam: size(0.5),
          },
        },
      ],
    },
    strike: {
      // Down it comes, all of it, like a tree.
      pose: { ...FLAT, smear: {}, gleam: size(0.3) },
      steps: FALLS_FOR,
      ease: topple,
      next: [
        {
          // It bounces once.
          after: FALLS_FOR + 1,
          steps: 4,
          ease: easeOut,
          pose: {
            ...FLAT,
            smear: { wide: 0, tall: -0.9 },
            gleam: size(-0.6),
            splash: size(0.25),
            arm: { turn: 1.04, x: -9, y: 2 },
            wrist: { turn: 0.52, y: -8 },
            hand: { wide: -0.42, tall: 0.08 },
            hem: { wide: 0.2, tall: -0.28 },
            finger: { ...FLAT.finger, turn: -0.14 },
            fingerMid: { turn: -0.1 },
            fingertip: { turn: -0.22 },
          },
        },
        {
          after: FALLS_FOR + 5,
          steps: 7,
          ease: thump,
          pose: { ...FLAT, splash: { y: 20, ...HIDDEN } },
        },
      ],
    },
    rest: {
      pose: FLAT,
      steps: 6,
      next: [
        {
          // It gets up on the tip of its finger first, like a caterpillar.
          after: PICKED_UP,
          steps: 11,
          ease: easeOut,
          pose: {
            ...FLAT,
            ...brows(-4, 0.25),
            arm: { turn: 0.84, x: -8, y: 4 },
            wrist: { turn: 0.3, y: -6 },
            hand: { wide: -0.14 },
            face: { x: -3, wide: -0.1 },
            sleeve: { x: -16, wide: -0.18, tall: 0.08 },
            finger: { x: -16, y: 4, turn: 0.1, ...size(-0.08) },
            fingerMid: { turn: 0.5 },
            fingertip: { turn: 0.6 },
            thumb: { turn: -1.1 },
          },
        },
        {
          // Then all of it swings up, and the finger comes last.
          after: PICKED_UP + 11,
          steps: 14,
          ease: swingOver,
          pose: {
            ...TUCKED,
            ...brows(4, -0.25),
            ...stretch(-0.14),
            sleeve: { tall: -0.14 },
            arm: { turn: 0.06 },
            wrist: { ...stretch(-0.14).wrist, turn: 0.1 },
            face: { y: 4 },
            finger: { turn: 0.95, x: -33, y: 2, ...size(-0.13) },
            fingerMid: { turn: 1.4 },
            fingertip: { turn: 0.95 },
            thumb: { turn: -0.6 },
          },
        },
      ],
    },
  },
  stirs: stirHushpuppet,
  glow: { color: "#5ab890", floor: "#c8ffd8" },
  splinters: [LINEN, LINEN_LIGHT, VELVET, INKY, BRASS],
}
