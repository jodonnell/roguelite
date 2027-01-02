import { ATTACKS, LAST_SIGN, STARTS } from "@/src/sim/foes/nobodyAttacks"
import type { Foe } from "@/src/sim/foes/foe"
import { GULPS_AT } from "@/src/sim/foes/nobody"
import {
  AT_EASE,
  BRIGHT_REACH,
  DIM_REACH,
  hollowOf,
} from "@/src/sim/foes/nobodyMind"
import { clamp01 } from "../between"
import { LANTERN } from "../furniture/lantern"
import {
  alongLines,
  line,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, easeIn, easeOut, overshoot, thump } from "../pose"
import type { FoeGlass } from "./figure"
import { hat, tag } from "./nobodyHat"
import { NO_LEAD } from "./pieces"

/*
 * What Nobody wears. All of it is lost property: a coat that somebody has outgrown, a
 * hat that blew under the bed, and two gloves that never were a pair (`nobodyGlove.ts`).
 * In it is nothing but two eyes. It hangs from its shoulders as from a hook, and its
 * empty sleeves reach out for its gloves. How it is seen in the dark and in the light is
 * in `src/draw/hollow.ts`.
 */

const COAT = "#2f9aa6"
const COAT_LIGHT = "#4bb9b4"
const COAT_DEEP = "#2b2a80"
const COAT_HIGH = "#d2fff0"
const LINING = "#f0b07c"
const CREAM = "#ffe9c4"
const HAT = "#3b6fb0"
const NIGHT = "#150a2a"
const BRASS = "#ffc65a"
const FLAME = "#ffcf70"

type Pose = FoeGlass["poses"][string]["pose"]

const SCALE = 1.14
/** His shoulders are so high over where his feet would be. */
const SHOULDERS = 240
const DOWN = Math.PI / 2

/** What hangs down is bent as it goes, and so it is cut lying: down is to the right. */
const laid = (points: readonly number[]): number[] =>
  points.flatMap((_, i) => (i % 2 ? [] : [points[i + 1], -points[i]]))
const hanging = (glass: Glass): Glass =>
  glass.map((pane): Shape => {
    const { cut, painted } = pane
    return {
      ...pane,
      points: laid(pane.points),
      ...(cut && { cut: (x: number, y: number) => cut(-y, x) }),
      ...(painted && {
        painted: {
          ...painted,
          strokes: painted.strokes?.map((stroke) => ({
            ...stroke,
            points: laid(stroke.points),
          })),
        },
      }),
    }
  })

const cloth = (strokes: readonly Stroke[] = [], plump = 22) => ({
  deep: COAT_DEEP,
  high: COAT_HIGH,
  round: plump,
  hatch: 0.14,
  strokes,
})

/** The inside of his back: an edge of lining, and then there is nobody. */
const back: Glass = hanging([
  {
    points: [
      -58, 0, -66, 60, -74, 130, -80, 186, -62, 196, -40, 188, -18, 200, 4, 190,
      26, 201, 48, 189, 66, 196, 80, 186, 74, 130, 66, 60, 58, 0,
    ],
    colors: [LINING, "#e0906e"],
    light: 1.02,
    cut: (x) => (x < 0 ? 0 : 1),
    inner: 0,
    outer: 6,
    painted: {
      deep: "#6a2f82",
      high: "#fff0c8",
      round: 14,
      hatch: 0.12,
      strokes: [
        line([-60, 20, -66, 90, -72, 170], 3),
        line([60, 20, 66, 90, 72, 170], 3),
      ],
    },
  },
  {
    points: [
      -44, 0, -50, 70, -58, 150, -50, 176, -20, 184, 10, 178, 50, 176, 58, 150,
      50, 70, 44, 0,
    ],
    colors: [NIGHT, "#22124a"],
    light: 0.36,
    cut: (x, y) => (x * 0.5 + y < 90 ? 0 : 1),
    inner: 0,
    outer: NO_LEAD,
    painted: {
      deep: "#05020e",
      high: "#4a34a0",
      round: 26,
      strokes: [
        line([-24, 20, -28, 90, -34, 160], 4, { paint: "#3c2a86" }),
        line([20, 30, 25, 90, 30, 160], 4, { paint: "#3c2a86" }),
      ],
    },
  },
])

const button = (x: number, y: number, color: string): Shape => ({
  points: round(x, y, 9),
  colors: [color],
  light: 1.4,
  outer: 4,
  painted: {
    deep: "#8a4a5c",
    high: "#fffbe0",
    round: 4,
    strokes: [
      spot(round(x - 2.6, y, 1.6), "ink"),
      spot(round(x + 2.6, y, 1.6), "ink"),
    ],
  },
})

/** One half of his front. Its middle is at the left, and it is worn at the hem. */
const flap = (side: 1 | -1): Glass => {
  const at = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? value : value * side))
  return hanging([
    {
      points: at([
        -38, 0, -37, 60, -40, 130, -46, 196, -32, 208, -18, 194, -2, 210, 14,
        195, 30, 209, 46, 194, 44, 130, 41, 60, 36, 0,
      ]),
      colors: side > 0 ? [COAT_LIGHT, COAT] : [COAT, "#3a86b4"],
      light: 1.16,
      cut: alongLines(at([6, -20, 2, 70, 0, 230])),
      inner: 3.6,
      outer: 7,
      painted: cloth(
        [
          line(at([24, 30, 28, 110, 32, 184]), 4.6, { paint: "light" }),
          line(at([12, 24, 14, 100, 18, 186]), 3),
          line(at([-20, 90, -22, 140, -28, 186]), 3.2),
          wash(at([-34, 190, 0, 196, 40, 188]), 13, 0.45),
          // A pocket that he has nothing to put into.
          line(at([-4, 104, 10, 112, 28, 106]), 4.4),
          line(at([-2, 112, 10, 119, 26, 114]), 2.6),
          // The edge where it is buttoned.
          line(at([-30, 6, -30, 80, -34, 180]), 2.4, { strength: 0.6 }),
        ],
        26,
      ),
    },
    ...(side < 0
      ? [button(21, 52, CREAM), button(23, 96, "#9fe0c0")]
      : [
          // A patch, sewn on by somebody who was kind.
          {
            points: [4, 140, 31, 136, 35, 161, 8, 166],
            colors: ["#e6c25e"],
            light: 1.2,
            outer: 3.5,
            isSharp: true,
            painted: {
              deep: "#9a5a5a",
              high: "#fff3b8",
              round: 6,
              strokes: [
                line([8, 145, 27, 142], 2.6),
                line([11, 158, 30, 154], 2.6),
              ],
            },
          } satisfies Shape,
        ]),
  ])
}

/** A cape over his shoulders, as rain coats have. It keeps nobody dry. */
const cape: Glass = [
  {
    points: [
      -30, -18, -60, -8, -80, 14, -90, 44, -76, 50, -58, 43, -40, 54, -20, 46,
      0, 56, 20, 46, 40, 54, 58, 43, 76, 50, 90, 44, 80, 14, 60, -8, 30, -18, 0,
      -12,
    ],
    colors: [COAT_LIGHT, COAT, COAT_LIGHT],
    light: 1.2,
    cut: alongLines([-24, -40, -30, 70], [22, -40, 30, 70]),
    inner: 3.4,
    outer: 7,
    painted: cloth(
      [
        line([-52, -4, -66, 16, -72, 36], 4.4, { paint: "light" }),
        line([48, -4, 62, 14, 70, 34], 4.4, { paint: "light" }),
        line([-40, 2, -46, 24, -48, 42], 3),
        line([10, 0, 12, 24, 10, 44], 3),
        wash([-80, 38, 0, 48, 80, 38], 10, 0.4),
      ],
      20,
    ),
  },
  button(-2, 22, BRASS),
]

/** There is no arm in it: one looks in, and sees the night. */
const sleeve: Glass = hanging([
  {
    points: [
      -20, -4, -25, 22, -28, 50, -26, 66, 26, 66, 28, 50, 25, 22, 20, -4, 0, -9,
    ],
    colors: [COAT, COAT_LIGHT],
    light: 1.14,
    cut: alongLines([4, -30, 2, 30, -2, 90]),
    inner: 3,
    outer: 6,
    painted: cloth(
      [
        line([13, 4, 16, 26, 17, 52], 4, { paint: "light" }),
        line([-15, 26, 0, 33, 14, 28], 3),
        line([-16, 42, -2, 49, 12, 44], 3),
      ],
      16,
    ),
  },
  {
    points: [-32, 54, -36, 74, -32, 86, 0, 92, 32, 86, 36, 74, 32, 54, 0, 61],
    colors: [LINING],
    light: 1.2,
    outer: 5.5,
    painted: {
      deep: "#8a3a7a",
      high: "#fff0c8",
      round: 9,
      strokes: [
        line([-26, 64, 0, 71, 26, 64], 2.8, { paint: "light" }),
        line([-28, 74, 0, 81, 28, 74], 2.6),
      ],
    },
  },
  {
    points: round(0, 86, 26, 8),
    colors: [NIGHT],
    light: 0.34,
    outer: 3.4,
    painted: {},
  },
])

/** It stands up on both sides of where a face would be. */
const lapel = (side: 1 | -1): Glass => [
  {
    points: [
      -2, 14, 26, 8, 50, -10, 62, -44, 60, -66, 38, -56, 22, -34, 2, -16,
    ].map((value, i) => (i % 2 ? value : value * side)),
    colors: [side > 0 ? COAT : COAT_LIGHT],
    light: 1.24,
    outer: 6.5,
    painted: cloth(
      [
        line(
          [52, -54, 40, -26, 12, -4].map((value, i) =>
            i % 2 ? value : value * side,
          ),
          3.6,
          { paint: "light" },
        ),
        wash(
          [6, 4, 24, -12, 36, -34].map((value, i) =>
            i % 2 ? value : value * side,
          ),
          9,
          0.45,
        ),
      ],
      14,
    ),
  },
]

/** The dark that he is made of. */
const hollow: Glass = [
  {
    points: round(0, 0, 50, 42),
    colors: [NIGHT, "#1d1040"],
    light: 0.4,
    outer: 4,
    cut: (x, y) => (x * 0.3 + y < 6 ? 0 : 1),
    inner: 0,
    painted: { deep: "#05020e", high: "#3a2a78", round: 16, strokes: [] },
  },
]

const eyesOf = (left: Look, right: Look = left, size = 13): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 20,
        y: 0,
        size,
        color: "#ffc23a",
        high: "#fff8c0",
        inward: side < 0 ? 1 : -1,
        dark: NIGHT,
      },
      side < 0 ? left : right,
    ),
  )
const EYES = {
  idle: eyesOf("calm"),
  sly: eyesOf("sly"),
  wide: eyesOf("wide", "wide", 15),
  angry: eyesOf("angry", "angry", 14),
  aims: eyesOf("shut", "angry", 14),
  tired: eyesOf("tired"),
  dazed: eyesOf("dazed"),
  shut: eyesOf("shut"),
  peeps: eyesOf("shut", "wide", 14),
} as const

/** What is only there to shine: he has swallowed a lamp. */
const ember: Glass = [
  {
    points: round(0, 0, 34, 44),
    colors: [FLAME],
    light: 1.5,
    outer: NO_LEAD,
    painted: { deep: "#ffb04a", high: "#fffdf0", round: 20 },
  },
]

const stepsLeft = ({ attack, moodSteps }: Foe) =>
  (ATTACKS[attack]?.windupSteps ?? 99) - moodSteps
/** His hat is down over his eyes: he can't look while he does it. */
const isBlind = (foe: Foe) => {
  if (foe.attack === "fetch") return false
  if (foe.mood === "strike") return true
  return foe.mood === "windup" && stepsLeft(foe) < LAST_SIGN - 1
}

const PEEPS = { from: 34, until: 56 }

/** What his eyes say, of which there is nothing at all while his hat is down. */
const eyesFor = (foe: Foe): keyof typeof EYES | undefined => {
  const { mood, attack, moodSteps, cracks } = foe
  if (attack === "wake") return moodSteps < 70 ? "sly" : "idle"
  if (attack === "home") return moodSteps < 130 ? "wide" : "idle"
  if (attack === "crack")
    return cracks === 2 && moodSteps > 70 ? "shut" : "wide"
  if (isBlind(foe)) return undefined
  if (mood === "windup") {
    if (moodSteps < STARTS) return "wide"
    return attack === "shove" ? "aims" : attack === "fetch" ? "sly" : "angry"
  }
  if (attack === "fetch") return "idle"
  if (attack === "caught") {
    if (moodSteps < 7) return "wide"
    return moodSteps >= PEEPS.from && moodSteps < PEEPS.until ? "peeps" : "shut"
  }
  if (mood !== "rest") return "idle"
  if (moodSteps < 7) return undefined
  // First he looks whether it has done anything.
  return moodSteps < 17 ? "wide" : "tired"
}

const hasLamp = ({ cracks, attack, moodSteps }: Foe) =>
  cracks === 2 && (attack !== "crack" || moodSteps >= GULPS_AT)

/** The same the other way round, for what goes to where he doesn't look. */
const turned = (pose: Pose): Pose =>
  Object.fromEntries(
    Object.entries(pose).map(([part, place]) => {
      const { x = 0, turn = 0 } = place
      const other =
        part === "flapB" ? "flapF" : part === "flapF" ? "flapB" : part
      return [other, { ...place, x: -x, turn: -turn }]
    }),
  )
const turnedKey = (one: FoeGlass["poses"][string]) => ({
  ...one,
  pose: turned(one.pose),
  next: one.next?.map((next) => ({ ...next, pose: turned(next.pose) })),
})

const endOf = (attack: string) => ATTACKS[attack].windupSteps - LAST_SIGN

/** The hat falls down to his collar. It is the same before each blow. */
const HAT_DOWN = { y: 47, tall: -0.06, wide: 0.06 } as const
/** He hears something: his hat goes up, and his collar too. */
const START: Pose = {
  frame: { y: -14, tall: 0.05 },
  hat: { y: -24, turn: 0.06 },
  eyes: { y: -4 },
  lapelB: { turn: -0.22 },
  lapelF: { turn: 0.22 },
}

/** He draws himself up, until there is no more of him to draw up. */
const SLAP: FoeGlass["poses"][string] = {
  pose: START,
  steps: 5,
  ease: overshoot,
  next: [
    {
      after: STARTS,
      pose: {
        frame: { y: 52, tall: -0.24, wide: 0.12, turn: 0.08 },
        hat: { y: 6 },
        head: { y: 8 },
        flapB: { turn: 0.16 },
        flapF: { turn: -0.16 },
      },
      steps: 11,
    },
    {
      after: 21,
      pose: {
        frame: { y: -74, tall: 0.3, wide: -0.2, turn: -0.1 },
        head: { tall: -0.14, turn: -0.14 },
        hat: { y: -12, turn: -0.16 },
        eyes: { y: -6 },
        flapB: { turn: -0.05 },
        flapF: { turn: 0.05 },
      },
      steps: 18,
      ease: overshoot,
    },
    {
      after: endOf("slap"),
      pose: {
        frame: { y: -92, tall: 0.36, wide: -0.26, turn: -0.17 },
        head: { tall: -0.18, turn: -0.12 },
        hat: HAT_DOWN,
      },
      steps: 7,
      ease: easeIn,
    },
  ],
}
const SLAPPED: FoeGlass["poses"][string] = {
  pose: {
    frame: { y: 56, x: 16, tall: -0.3, wide: 0.16, turn: 0.2 },
    hat: { y: 40, turn: 0.1 },
    flapB: { turn: 0.24 },
    flapF: { turn: -0.24 },
  },
  steps: 5,
}

/** He leans back like a bow. It is relative to the way that he looks. */
const SWEEP: FoeGlass["poses"][string] = {
  pose: START,
  steps: 5,
  ease: overshoot,
  next: [
    {
      after: STARTS,
      pose: {
        frame: { y: -4, x: -10, turn: -0.2 },
        hat: { turn: 0.1, y: 2 },
        flapB: { turn: 0.1 },
      },
      steps: 20,
    },
    {
      after: 32,
      pose: {
        frame: { y: -2, x: -46, turn: -0.44, tall: -0.08 },
        head: { turn: 0.12 },
        hat: { turn: 0.1 },
        back: { turn: -0.1 },
        flapB: { turn: 0.02 },
        flapF: { turn: -0.16 },
      },
      steps: 16,
      ease: overshoot,
    },
    {
      after: endOf("sweep"),
      pose: {
        frame: { y: 2, x: -58, turn: -0.52, tall: -0.14 },
        hat: HAT_DOWN,
        back: { turn: -0.12 },
        flapB: { turn: 0.02 },
        flapF: { turn: -0.2 },
      },
      steps: 7,
      ease: easeIn,
    },
  ],
}
const SWEPT: FoeGlass["poses"][string] = {
  pose: {
    frame: { y: 2, x: 30, turn: 0.34, tall: -0.12 },
    head: { turn: -0.1 },
    hat: HAT_DOWN,
    back: { turn: 0.05 },
    flapB: { turn: 0.1 },
    flapF: { turn: -0.02 },
  },
  steps: 9,
}

const CLAP: FoeGlass["poses"][string] = {
  pose: START,
  steps: 5,
  ease: overshoot,
  next: [
    {
      after: STARTS,
      // He wraps himself up first,
      pose: {
        frame: { y: 30, wide: -0.28, tall: -0.1 },
        hat: { y: 10 },
        flapB: { x: 10, turn: -0.1 },
        flapF: { x: -10, turn: 0.1 },
      },
      steps: 10,
    },
    {
      after: 20,
      // and then he shows all that he has in his coat.
      pose: {
        frame: { y: -22, wide: 0.1, tall: 0.06 },
        hat: { y: -16 },
        lapelB: { turn: -0.34 },
        lapelF: { turn: 0.34 },
        flapB: { x: -22, turn: 0.8 },
        flapF: { x: 22, turn: -0.8 },
        back: { wide: 0.1 },
      },
      steps: 18,
      ease: overshoot,
    },
    {
      after: endOf("clap"),
      pose: {
        frame: { y: -34, wide: 0.16, tall: 0.08 },
        hat: HAT_DOWN,
        lapelB: { turn: -0.44 },
        lapelF: { turn: 0.44 },
        flapB: { x: -28, turn: 1.04 },
        flapF: { x: 28, turn: -1.04 },
        back: { wide: 0.14 },
      },
      steps: 7,
      ease: easeIn,
    },
  ],
}

/** He crouches behind his lamp, shuts one eye, and aims. */
const SHOVE: FoeGlass["poses"][string] = {
  pose: START,
  steps: 5,
  ease: overshoot,
  next: [
    {
      after: STARTS,
      pose: {
        frame: { y: 78, x: -26, tall: -0.36, wide: 0.12, turn: 0.16 },
        head: { y: 4, tall: 0.1 },
        hat: { y: 2, turn: -0.1 },
        flapB: { turn: 0.24 },
        flapF: { turn: -0.14 },
      },
      steps: 15,
    },
    {
      after: endOf("shove"),
      pose: {
        frame: { y: 92, x: -46, tall: -0.44, wide: 0.18, turn: 0.1 },
        head: { tall: 0.14 },
        hat: HAT_DOWN,
        flapB: { turn: 0.3 },
        flapF: { turn: -0.2 },
      },
      steps: 7,
      ease: easeIn,
    },
  ],
}

const FETCH: FoeGlass["poses"][string] = {
  pose: START,
  steps: 5,
  ease: overshoot,
  next: [
    {
      after: STARTS,
      pose: {
        frame: { y: 4, x: 30, turn: 0.36 },
        head: { turn: -0.16 },
        hat: { turn: -0.08, y: -6 },
        back: { turn: -0.2 },
        flapB: { turn: -0.24 },
        flapF: { turn: -0.2 },
      },
      steps: 18,
      ease: overshoot,
    },
  ],
}

/** All the air goes out of him, and it is seen that there was nothing else in him. */
const SPENT: Pose = {
  frame: { y: 66, tall: -0.28, wide: 0.12, turn: 0.05 },
  head: { y: 10, turn: 0.08 },
  hat: { y: 4, turn: 0.22, x: 8 },
  eyes: { y: 4 },
  flapB: { turn: 0.2 },
  flapF: { turn: -0.2 },
}

export const nobody: FoeGlass = {
  scale: SCALE,
  gives: 0.6,
  tells: true,
  scatters: 2,
  hovers: () => true,
  acts: ({ attack, mood, cracks, facing, hollow: own }) => {
    if (attack === "crack" && cracks === 2) return "swallow"
    const isBusy = mood === "windup" || mood === "strike"
    // He goes along with his glove, and not with where he looks.
    if (attack === "sweep" && isBusy && own && own.way !== facing)
      return "sweep back"
    return attack
  },
  parts: {
    frame: { isLost: true, at: [0, -SHOULDERS] },
    sleeveB: {
      isLost: true,
      on: "frame",
      at: [-62, 18],
      bends: [DOWN, DOWN, DOWN],
      isBroad: true,
      late: 0.3,
      glass: sleeve,
    },
    back: {
      isLost: true,
      on: "frame",
      bends: [DOWN, DOWN, DOWN, DOWN],
      isBroad: true,
      late: 0.45,
      glass: back,
    },
    ember: {
      isLost: true,
      on: "frame",
      at: [0, 62],
      isSeldom: true,
      light: FLAME,
      shine: 0.95,
      glass: ember,
    },
    lamp: {
      isLost: true,
      on: "frame",
      at: [0, 66],
      late: 0.4,
      hangs: true,
      points: DOWN,
      looks: { idle: LANTERN },
      wears: (foe) => (hasLamp(foe) ? "idle" : undefined),
    },
    flapB: {
      isLost: true,
      on: "frame",
      at: [-43, 6],
      bends: [DOWN, DOWN, DOWN, DOWN],
      isBroad: true,
      late: 0.5,
      glass: flap(-1),
    },
    flapF: {
      isLost: true,
      on: "frame",
      at: [43, 6],
      bends: [DOWN, DOWN, DOWN, DOWN],
      isBroad: true,
      late: 0.54,
      glass: flap(1),
    },
    sleeveF: {
      isLost: true,
      on: "frame",
      at: [66, 18],
      bends: [DOWN, DOWN, DOWN],
      isBroad: true,
      late: 0.34,
      glass: sleeve,
    },
    cape: { isLost: true, on: "frame", glass: cape },
    // Shy as he is, he can't keep his eyes off whoever has come.
    head: { isLost: true, on: "frame", at: [0, -34], nods: 0.14 },
    hollow: { isLost: true, on: "head", glass: hollow },
    eyes: {
      isLost: true,
      on: "head",
      at: [4, 0],
      blinks: true,
      gazes: 5,
      looks: EYES,
      wears: eyesFor,
    },
    lapelB: {
      isLost: true,
      on: "frame",
      at: [-30, -4],
      late: 0.14,
      glass: lapel(-1),
    },
    lapelF: {
      isLost: true,
      on: "frame",
      at: [30, -4],
      late: 0.18,
      glass: lapel(1),
    },
    hat: { isLost: true, on: "head", at: [0, -38], late: 0.12, glass: hat },
    tag: {
      isLost: true,
      on: "hat",
      at: [74, 8],
      late: 0.6,
      hangs: true,
      points: DOWN,
      glass: tag,
    },
  },
  poses: {
    idle: { pose: {}, steps: 16, ease: overshoot },
    // Until he comes, there is nothing but a heap of old things.
    "idle wake": {
      pose: {
        frame: { y: 120, tall: -0.56, wide: 0.1 },
        hat: { y: 30 },
      },
      steps: 1,
    },
    "idle crack": {
      pose: {
        frame: { y: -18, tall: 0.05 },
        hat: { y: -14, turn: 0.1 },
        lapelB: { turn: -0.2 },
        lapelF: { turn: 0.2 },
      },
      steps: 10,
      ease: overshoot,
    },
    "idle swallow": {
      pose: { frame: { y: -8 }, hat: { y: -20, turn: 0.1 } },
      steps: 10,
      next: [
        {
          // His hat goes up, as he opens wide.
          after: 34,
          pose: {
            frame: { y: 14, tall: -0.08 },
            hat: { y: -112, turn: -0.3, x: -26 },
            lapelB: { turn: -0.5 },
            lapelF: { turn: 0.5 },
            eyes: { y: 10 },
          },
          steps: 16,
          ease: overshoot,
        },
        {
          after: 68,
          pose: {
            frame: { y: 40, tall: -0.2, wide: 0.24 },
            hat: { y: 30, tall: -0.14 },
            lamp: { y: -80 },
            ember: { y: -80 },
          },
          steps: 6,
          ease: thump,
        },
        {
          after: 84,
          pose: {
            frame: { y: -20, tall: 0.08, wide: 0.06 },
            hat: { y: -12 },
            flapB: { turn: 0.24 },
            flapF: { turn: -0.24 },
          },
          steps: 12,
          ease: overshoot,
        },
      ],
    },
    // It is taken off to whoever has seen him.
    "idle home": {
      pose: {
        hat: { y: -22, turn: -0.14 },
        head: { turn: 0.06 },
        flapB: { turn: 0.06 },
        flapF: { turn: -0.06 },
      },
      steps: 26,
    },
    "windup slap": SLAP,
    "strike slap": SLAPPED,
    "rest slap": {
      pose: {
        ...SLAPPED.pose,
        hat: { y: -40, turn: 0.2, tall: 0.08 },
      },
      steps: 4,
      next: [{ after: 8, pose: SPENT, steps: 16, ease: thump }],
    },
    "windup sweep": SWEEP,
    "windup sweep back": turnedKey(SWEEP),
    "strike sweep": SWEPT,
    "strike sweep back": turnedKey(SWEPT),
    "rest sweep": {
      pose: {
        frame: { y: -8, turn: 0.2, tall: -0.06 },
        hat: { y: -28, turn: 0.3 },
        flapB: { turn: 0.3 },
        flapF: { turn: 0.1 },
      },
      steps: 5,
      next: [{ after: 8, pose: SPENT, steps: 13 }],
    },
    "windup clap": CLAP,
    "strike clap": {
      pose: {
        frame: { y: 20, wide: -0.24, tall: -0.1 },
        hat: HAT_DOWN,
        flapB: { x: 8, turn: -0.2 },
        flapF: { x: -8, turn: 0.2 },
      },
      steps: 6,
    },
    "rest clap": {
      pose: {
        frame: { y: 38, wide: -0.14, tall: -0.2 },
        hat: { y: -44, turn: 0.24, tall: 0.1 },
        flapB: { turn: 0.16 },
        flapF: { turn: -0.16 },
      },
      steps: 4,
      next: [{ after: 9, pose: SPENT, steps: 16, ease: thump }],
    },
    "windup shove": SHOVE,
    "strike shove": {
      pose: {
        frame: { y: -10, x: 40, turn: 0.3, tall: 0.04 },
        hat: { y: 30, turn: 0.1 },
      },
      steps: 4,
    },
    "rest shove": {
      pose: { frame: { y: 4, turn: 0.1 }, hat: { y: -26, turn: 0.1 } },
      steps: 6,
      ease: overshoot,
    },
    "windup fetch": FETCH,
    "strike fetch": {
      pose: FETCH.next?.[0].pose ?? {},
      steps: 8,
      ease: creep,
    },
    rest: { pose: SPENT, steps: 14, ease: easeOut },
    // He makes himself as small as he can behind his hands.
    "rest caught": {
      pose: {
        frame: { y: -24, tall: 0.1, wide: -0.1, turn: -0.14 },
        hat: { y: -34, turn: 0.3 },
        lapelB: { turn: -0.3 },
        lapelF: { turn: 0.3 },
      },
      steps: 4,
      ease: easeOut,
      next: [
        {
          after: 7,
          pose: {
            frame: { y: 36, tall: -0.2, wide: -0.04, turn: 0.1 },
            head: { y: 8, turn: 0.1 },
            hat: { y: 4, turn: 0.2, x: 6 },
          },
          steps: 12,
          ease: overshoot,
        },
        {
          after: PEEPS.from,
          pose: {
            frame: { y: -14, tall: 0.02, wide: -0.06, turn: -0.03 },
            head: { y: -12, turn: -0.06 },
            hat: { y: -14, turn: 0.1 },
          },
          steps: 10,
          ease: overshoot,
        },
        {
          after: PEEPS.until,
          pose: {
            frame: { y: 44, tall: -0.24, wide: -0.06, turn: 0.13 },
            head: { y: 12, turn: 0.12 },
            hat: { y: 12, turn: 0.22, x: 6 },
          },
          steps: 6,
          ease: overshoot,
        },
      ],
    },
  },
  stirs: (moment) => stir(moment),
  splinters: [COAT, COAT_LIGHT, LINING, CREAM, HAT],
}

type Moment = Parameters<NonNullable<FoeGlass["stirs"]>>[0]

/** Which way a sleeve has to go for the glove that belongs to it, as a turn from down. */
const reachFor = ({ x, y, facing, hollow: own }: Foe, side: 1 | -1): number => {
  if (!own) return 0
  const hand = own.hands[side * facing > 0 ? 1 : 0]
  const aside = ((hand.x - x) * facing) / SCALE - side * 64
  // As he crouches or draws himself up, his shoulders go along.
  const over = SHOULDERS + (own.shape.top - AT_EASE.top) * 0.55
  const down = (hand.y - y) / SCALE + over - 18
  // From down over its own side to up, and a little further.
  const turn = Math.atan2(-aside * side, down)
  return side * (turn > 1.2 ? turn - Math.PI * 2 : turn)
}

/** What he does while he waits: he looks over his shoulder, and hides in his collar. */
const WAITS = { every: 340, looks: 90, hides: 220, long: 62 }

const stir = ({ foe, time, ahead }: Moment): Pose => {
  const { mood, attack, moodSteps } = foe
  const slow = Math.sin(time / 24)
  const isBusy = mood === "windup" || mood === "strike"
  const isStill = isBusy ? 0.4 : 1
  // He goes on tiptoe, though he has no feet.
  const going = clamp01(Math.abs(ahead) / 4)
  const tiptoe = Math.abs(Math.sin(foe.x / 46)) * going
  const ripple = (by: number) => Math.sin(time / 15 + by) * 0.05
  const at = time % WAITS.every
  const during = (from: number) => {
    const part = (at - from) / WAITS.long
    return mood === "idle" && part > 0 && part < 1
      ? clamp01(Math.sin(part * Math.PI) * 2.2)
      : 0
  }
  const looks = attack === "ready" ? during(WAITS.looks) : 0
  const hides = attack === "ready" ? during(WAITS.hides) : 0
  // Out of breath he heaves, as a tent does in the wind.
  const pants =
    mood === "rest" && attack !== "caught" ? Math.sin(moodSteps / 3.4) : 0
  const shivers =
    mood === "rest" && attack === "caught" ? Math.sin(time * 1.3) * 0.012 : 0
  const isLast = mood === "windup" && isBlind(foe)
  const strains = isLast ? Math.sin(time * 1.4) * 0.01 : 0
  const { light } = hollowOf(foe)
  const bright = light
    ? clamp01((light.reach - DIM_REACH) / (BRIGHT_REACH - DIM_REACH))
    : 0
  const shines = hasLamp(foe)
    ? 0.55 + bright * 0.75 + Math.sin(time / 7) * 0.04
    : 0
  return {
    frame: {
      y: slow * 4 * isStill - tiptoe * 14 + hides * 26 + pants * 5,
      turn: shivers + strains + ahead * 0.014,
      tall: pants * 0.03 - hides * 0.1,
      wide: pants * -0.03,
    },
    head: {
      turn: -looks * 0.14 - ahead * 0.006,
      y: hides * 10 + Math.sin(time / 24 - 0.5) * 1.6,
      x: -looks * 6,
    },
    eyes: {
      x: -looks * 17,
      y: -hides * 5 + Math.sin(time / 60) * 1.5,
    },
    hat: {
      y: Math.sin(time / 24 - 0.9) * 2.4 + hides * 6,
      turn: -looks * 0.06,
    },
    lapelB: { turn: -hides * 0.1, y: -hides * 10 },
    lapelF: { turn: hides * 0.1, y: -hides * 10 },
    back: { turn: ripple(0) * 0.6 },
    flapB: { turn: ripple(1) + 0.03 + pants * 0.04 },
    flapF: { turn: ripple(2.4) - 0.03 - pants * 0.04 },
    sleeveB: { turn: reachFor(foe, -1) * 0.92 + ripple(3) },
    sleeveF: { turn: reachFor(foe, 1) * 0.92 + ripple(4) },
    ember: { wide: shines - 1, tall: shines - 1 },
  }
}
