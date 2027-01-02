import type { Foe } from "@/src/sim/foes/foe"
import { TRICK_WINDUP } from "@/src/sim/champions/sloshpot"
import { LETS_GO, WINDUP_STEPS } from "@/src/sim/foes/sloshpot"
import { clamp01, smoothFrom } from "../between"
import { line, ring, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { creep, type Ease, easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NO_LEAD } from "./pieces"

const BLUE = "#2f8ec4"
const BLUE_HIGH = "#b8f4f0"
const BLUE_DEEP = "#1c2a7a"
const INK = "#6a2ed0"
const INK_HIGH = "#c890ff"
const INK_DEEP = "#280c6a"
const QUILL = "#f8e2b0"
const NIGHT = "#140a34"
const BRASS = "#e8a43a"
const TONGUE = "#a04ae8"

const glass = { deep: BLUE_DEEP, high: BLUE_HIGH }
const ink = { deep: INK_DEEP, high: INK_HIGH }
const brass = { deep: "#7a2a4c", high: "#fff0a0" }

/** A mouth: nothing shines in there. */
const hole = (points: readonly number[], outer = 2): Shape => ({
  points,
  colors: [NIGHT],
  light: 0.4,
  outer,
  painted: { strokes: [spot(points, NIGHT)] },
})

/** It has seen its chance: for so long it only starts, before it gathers. */
const STARTS = 9
/** So long before it lets go, always, it ducks under its ball and shuts its eyes. */
const LAST_SIGN = 12
const DUCKS_AT = WINDUP_STEPS - LAST_SIGN
const TRICK_DUCKS_AT = TRICK_WINDUP - LAST_SIGN
/** All of the jam is out of it by then, and in the ball. */
const HAS_IT = 46

/** In three gulps, each of which one sees. */
const climbs: Ease = (part) =>
  easeOut(part) * 0.25 + part * 0.75 - Math.sin(part * Math.PI * 6) * 0.045

/** One of its lids, from the hinge out to the right, or to the left: its wings, and hands. */
const wing = (way: 1 | -1): Glass => {
  const turned = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? value : value * way))
  return [
    {
      points: round(way * 43, -41, 10, 9),
      colors: [BRASS],
      light: 1.25,
      outer: 5,
      painted: brass,
    },
    {
      points: turned([
        -6, 4, 0, -14, 14, -30, 37, -37, 58, -28, 71, -8, 72, 4, 34, 4,
      ]),
      colors: [BRASS],
      light: 1.12,
      outer: 6,
      painted: {
        ...brass,
        round: 18,
        strokes: [
          // It was beaten into folds, from the knob down.
          ...[13, 30, 52, 65].map((x) =>
            line(turned([43 + (x - 43) * 0.3, -33, x, -16, x, 0]), 2.6, {
              strength: 0.5,
            }),
          ),
          wash(turned([20, -19, 38, -27, 56, -21]), 9, 0.6, "light"),
        ],
      },
    },
    {
      points: turned([-7, -2, 34, 0, 74, -2, 77, 5, 73, 12, 34, 14, -6, 11]),
      colors: [BRASS],
      light: 1.25,
      outer: 4.5,
      painted: {
        ...brass,
        round: 7,
        strokes: [line(turned([4, 5, 35, 7, 69, 5]), 2.4, { paint: "light" })],
      },
    },
  ]
}

/** Drops that have run over its rim, and never quite fall. */
const runs: Glass = [
  {
    points: [
      -44, -8, -20, -10, 6, -9, 30, -8, 33, 1, 27, 9, 19, 4, 9, 1, 3, 11, 2, 25,
      -5, 31, -12, 24, -11, 8, -18, 1, -32, 4, -44, 1,
    ],
    colors: [INK],
    light: 1.15,
    outer: 3.6,
    painted: {
      ...ink,
      round: 9,
      strokes: [line([-7, 6, -7, 23], 3.4, { paint: "#e8ccff" })],
    },
  },
]

/** The jam in it: the lower part of a ball, so that it can lean to any side. */
const JAM = 47
const LEVEL = 8
const side = Math.sqrt(JAM ** 2 - LEVEL ** 2)
const jam: Glass = [
  {
    points: [
      -side,
      LEVEL - 3,
      -side * 0.5,
      LEVEL - 5,
      0,
      LEVEL + 1,
      side * 0.5,
      LEVEL - 5,
      side,
      LEVEL - 3,
      ...ring(0, 0, JAM, JAM, 0.28, Math.PI - 0.28),
    ],
    colors: [INK],
    light: 1.08,
    outer: 3.4,
    painted: {
      ...ink,
      round: 18,
      hatch: 0.1,
      strokes: [
        line(
          [-38, LEVEL + 2, -20, LEVEL, 0, LEVEL + 5, 20, LEVEL, 38, LEVEL + 2],
          4,
          { width: [2, 4, 2.6, 4, 2], paint: "#dcb4ff", strength: 0.9 },
        ),
        // Whole berries.
        ...[
          [-24, 25, 7],
          [-6, 36, 5.5],
          [17, 30, 7.5],
        ].flatMap(([x = 0, y = 0, r = 0]) => [
          spot(round(x, y, r), "#3c14a0"),
          spot(round(x + r * 0.3, y - r * 0.35, r * 0.34), "#d8a8ff"),
        ]),
      ],
    },
  },
]

/** All of its jam in one, as it will fly: it stands on the rim, at 0, 0. */
const BALL = 43
const ball: Glass = [
  {
    points: round(0, -BALL + 4, BALL, BALL),
    colors: ["#6a38e0"],
    light: 1.3,
    outer: 6.5,
    painted: {
      deep: "#1e0c66",
      high: "#dcb4ff",
      round: 36,
      hatch: 0.1,
      strokes: [
        line([-33, -34, -20, -15, 0, -6], 4, { paint: "light" }),
        line([-12, -72, 8, -75, 25, -64], 4, { paint: "light" }),
        spot([-30, -53, -18, -68, -7, -72, -13, -62, -22, -50], "#f0e4ff"),
      ],
    },
  },
]

/** What the jam draws after it as it leaves. */
const smear: Glass = [
  {
    points: [
      -44, 8, -30, -26, 4, -50, 46, -52, 78, -34, 52, -35, 62, -22, 34, -28, 14,
      -16, 30, -8, 4, -6, -14, 12,
    ],
    colors: [INK],
    light: 1.4,
    outer: 3,
    painted: {
      ...ink,
      round: 12,
      strokes: [
        line([-32, 2, -14, -26, 14, -40, 52, -43], 5, { paint: "#f0dcff" }),
      ],
    },
  },
]

const EYES = {
  at: [
    [0, -66],
    [34, -66],
  ],
  size: 12,
  color: "#ffc23a",
  high: "#fff8c0",
  dark: NIGHT,
} as const
const eyes = (look: Look) => lamps(EYES, look)

const dark = (points: readonly number[]): Glass => [hole(points)]

/** Shut in peace: two lashes that hang. */
const lids: Glass = EYES.at.map(([x, y]) =>
  hole(
    [-13, -2, -6, 4, 5, 5, 13, -2, 9, 8, 0, 12, -9, 8].map((by, i) =>
      i % 2 ? y + by : x + by,
    ),
    1.6,
  ),
)

/** Full of air, on both sides of its mouth. */
const cheeks = (size: number): Glass =>
  [-24, 24].map((x) =>
    disc(x, 0, size, size * 0.9, "#58c8ec", {
      light: 1.15,
      outer: 3,
      painted: { deep: "#2f6ec4", high: "#e0fff8", round: 10 },
    }),
  )

/** The ball has a face too, and would rather stay. Its eyes open as it sees where to. */
const ballFace = (look: Look): Glass => [
  ...lamps(
    {
      at: [
        [-6, -BALL + 2],
        [22, -BALL + 2],
      ],
      size: 10,
      color: "#ffb02e",
      high: "#fff6b0",
      dark: "#160838",
    },
    look,
  ),
  hole(
    look === "wide" ? round(10, 25 - BALL, 9, 8) : round(10, 25 - BALL, 7, 3),
  ),
]

/** Whether it holds its ball: the very one that flies off. */
const isHeld = ({ mood, moodSteps, attack }: Foe) =>
  !attack &&
  ((mood === "windup" && moodSteps > STARTS) ||
    (mood === "strike" && moodSteps < LETS_GO))

/** What its face says now, for its eyes and for its mouth. */
type Face =
  "idle" | "starts" | "strains" | "ducks" | "lets" | "spent" | "asleep"
const faceOf = ({ mood, moodSteps, attack, isAsleep }: Foe): Face => {
  if (isAsleep) return "asleep"
  if (mood === "windup") {
    if (moodSteps < STARTS + 4) return "starts"
    return moodSteps < (attack ? TRICK_DUCKS_AT : DUCKS_AT)
      ? "strains"
      : "ducks"
  }
  if (mood === "strike") return "lets"
  return mood === "rest" ? "spent" : "idle"
}

type Stirs = NonNullable<FoeGlass["stirs"]>

/** A bubble on its rim grows with every breath. */
const sleeps: Stirs = ({ time }) => {
  const breath = Math.sin(time * 0.05)
  return {
    nearWing: { turn: breath * 0.05 },
    farWing: { turn: -breath * 0.05 },
    ball: { wide: breath * 0.18, tall: breath * 0.18 },
  }
}

/** How high its ball stands over its rim: what lies on that is lifted by it. */
export const ballTop = ({ moodSteps }: Foe) => {
  const grown = climbs(clamp01((moodSteps - STARTS) / (HAS_IT - STARTS)))
  const swells = clamp01((moodSteps - HAS_IT) / (DUCKS_AT - HAS_IT))
  const stretched = smoothFrom(DUCKS_AT, DUCKS_AT + 7, moodSteps)
  return 2 * BALL * (grown * 1.08 + swells * 0.12 + stretched * 0.4)
}

/** It shakes under all that, a little more all the time. */
const strains: Stirs = ({ foe: { moodSteps } }) => {
  const grown = clamp01((moodSteps - STARTS) / (HAS_IT - STARTS))
  const boil = Math.sin(moodSteps * 0.75) * (1 - grown * 0.4)
  const strain = Math.sin(moodSteps * 1.5) * grown * 0.018
  return {
    pot: { turn: strain },
    nearWing: { turn: strain * 2 },
    farWing: { turn: Math.sin(moodSteps * 0.3) * 0.05 * grown },
    ink: { turn: boil * 0.3 },
    ball: { wide: boil * 0.05, tall: -boil * 0.05 },
    blob: { tall: boil * 0.2 },
  }
}

/** It has thrown itself along with its ball, and dangles to and fro. */
const dangles: Stirs = ({ foe: { moodSteps } }) => {
  const since = Math.max(0, moodSteps - LETS_GO - 3)
  const sway = Math.sin(since * 0.55) * Math.exp(-since * 0.07)
  return {
    all: { turn: sway * 0.2 },
    pot: { tall: -sway * 0.07, wide: sway * 0.05 },
    farWing: { turn: sway * 0.4 },
    ink: { turn: -sway * 0.5 },
  }
}

/** Empty, it flaps with one lid after the other, and hardly stays up. */
const pants: Stirs = ({ foe: { moodSteps }, time }) => {
  const beat = Math.sin(time * 0.42)
  const limp = Math.sin(time * 0.21 - 1)
  return {
    all: { y: -4 - limp * 3, turn: Math.sin(time * 0.1) * 0.09 },
    nearWing: { turn: beat * 0.42 },
    farWing: { turn: limp * 0.3 },
    ink: { turn: Math.sin(time * 0.11) * 0.3 },
    tongue: { tall: Math.sin(moodSteps * 0.2) * 0.16 },
  }
}

/** Heavy strokes: fast down, which lifts it, and slowly up, while it drops. */
const flaps: Stirs = ({ time, ahead, down }) => {
  const slosh = Math.sin(time * 0.11)
  const phase = time * 0.17
  const beat = Math.sin(phase + 0.55 * Math.sin(phase))
  const lift = Math.sin(phase + 1.35)
  // Now and then it swirls what it has, and looks how much that is.
  const since = time % 260
  const swirls = smoothFrom(0, 16, since) * (1 - smoothFrom(52, 70, since))
  const swirl = (behind: number) => Math.sin(since * 0.3 - behind) * swirls
  return {
    all: { y: -9 + lift * 9, turn: ahead * 0.03 },
    pot: {
      turn: slosh * 0.05 + swirl(0) * 0.13,
      tall: lift * 0.045,
      wide: -lift * 0.035,
    },
    nearWing: { turn: 0.1 + beat * 0.62 },
    farWing: { turn: -0.1 - beat * 0.62 },
    ink: {
      turn: Math.sin(time * 0.11 - 1) * 0.13 - ahead * 0.06 + swirl(1.2) * 0.4,
    },
    runs: { tall: Math.sin(time * 0.06) * 0.14 - down * 0.03 },
    blob: { tall: slosh * 0.12 - down * 0.06, turn: -ahead * 0.03 },
    eyes: { y: swirls * 5 },
  }
}

const stirsIn = ({ mood, isAsleep }: Foe): Stirs => {
  if (isAsleep) return sleeps
  return { idle: flaps, windup: strains, strike: dangles, rest: pants }[mood]
}

/** A full pot of jam that is easily upset, and flies on its own two lids. */
export const sloshpot: FoeGlass = {
  scale: 0.95,
  tells: true,
  trick: ["ink", "blob", "ball", "ballFace", "smear"],
  parts: {
    pot: { at: [0, -6], hops: 0.3 },
    farWing: {
      on: "pot",
      at: [42, -84],
      isBehind: true,
      late: 0.14,
      points: 0,
      glass: wing(1),
    },
    nearWing: {
      on: "pot",
      at: [-42, -84],
      isBehind: true,
      late: 0.14,
      points: Math.PI,
      glass: wing(-1),
    },
    smear: {
      on: "pot",
      at: [0, -104],
      isLost: true,
      looks: { idle: smear },
      wears: ({ mood, moodSteps, attack }) =>
        mood === "strike" && !attack && moodSteps <= LETS_GO + 3
          ? "idle"
          : undefined,
    },
    ball: {
      on: "pot",
      at: [0, -102],
      late: 0.3,
      looks: { idle: ball },
      wears: (foe) => (foe.isAsleep || isHeld(foe) ? "idle" : undefined),
    },
    ballFace: {
      on: "ball",
      at: [0, 0],
      looks: { idle: ballFace("shut"), wide: ballFace("wide") },
      wears: (foe) => {
        if (foe.isAsleep || !isHeld(foe)) return undefined
        const isAwake = foe.mood === "strike" || foe.moodSteps >= DUCKS_AT
        return isAwake ? "wide" : "idle"
      },
    },
    blob: {
      on: "pot",
      at: [0, -98],
      late: 0.25,
      glass: [
        {
          points: [
            -35, 6, -37, -8, -22, -19, -6, -15, 10, -24, 28, -15, 37, -7, 35, 6,
          ],
          colors: [INK],
          light: 1.15,
          outer: 6,
          painted: {
            ...ink,
            round: 12,
            strokes: [spot(round(16, -14, 6, 4), "#f0dcff")],
          },
        },
      ],
    },
    glass: {
      on: "pot",
      glass: [
        {
          points: [
            -33, -99, -37, -88, -51, -69, -57, -46, -50, -20, -32, -2, 0, 3, 32,
            -2, 50, -20, 57, -46, 51, -69, 37, -88, 33, -99,
          ],
          colors: [BLUE],
          outer: 6.5,
          painted: {
            ...glass,
            round: 26,
            relief: 0.8,
            hatch: 0.1,
            strokes: [
              wash([-46, -44, -41, -64, -29, -80], 10, 0.85, "#d8fff8"),
              wash([48, -28, 50, -46, 44, -62], 5, 0.5, "#8ae8ff"),
              line([-38, -18, -22, -6, 2, -3, 24, -8], 3.4, { paint: "light" }),
              wash([28, -78, 36, -66, 40, -54], 6, 0.7, "#f0fffc"),
              // Marks that tell how much is left.
              ...[-58, -47, -36].map((y) =>
                line([42, y, 53, y + 1], 2.4, { width: [2.4], strength: 0.55 }),
              ),
            ],
          },
        },
      ],
    },
    ink: { on: "pot", at: [0, -47], late: 0.7, hangs: true, glass: jam },
    rim: {
      on: "pot",
      at: [0, -98],
      glass: [
        {
          points: [
            -46, -9, 0, -11, 46, -9, 49, 0, 45, 9, 0, 11, -45, 9, -49, 0,
          ],
          colors: ["#2868b8"],
          outer: 6,
          painted: {
            ...glass,
            round: 9,
            strokes: [wash([-34, -3, 0, -5, 32, -3], 5, 0.7, "light")],
          },
        },
      ],
    },
    runs: { on: "pot", at: [-10, -91], late: 0.1, hops: 0.12, glass: runs },
    mouth: {
      on: "pot",
      at: [18, -38],
      gazes: 3,
      wears: faceOf,
      looks: {
        idle: dark([-18, -9, -7, -2, 7, -3, 19, -11, 15, 4, 2, 11, -13, 5]),
        starts: [hole(round(0, 0, 7, 8), 2)],
        // Its lips are pressed together, and its cheeks are full.
        strains: [
          ...cheeks(13),
          ...dark([-14, 2, -8, -8, 0, -1, 8, -8, 14, 1, 9, 9, 0, 5, -8, 10]),
        ],
        ducks: [
          ...cheeks(15),
          ...dark([-9, 0, -4, -7, 5, -7, 10, 0, 5, 6, -5, 6]),
        ],
        lets: [
          hole(round(0, 4, 21, 20), 3),
          disc(0, 15, 13, 8, TONGUE, {
            light: 1.3,
            outer: NO_LEAD,
            painted: ink,
          }),
        ],
        spent: [hole(round(0, 2, 13, 9), 2.4)],
        asleep: [hole(round(0, 1, 6, 5), 2)],
      },
    },
    tongue: {
      on: "pot",
      at: [21, -34],
      late: 0.5,
      hangs: true,
      looks: {
        idle: [
          {
            points: [-8, -2, 0, -5, 8, -2, 9, 12, 6, 24, 0, 28, -6, 24, -9, 12],
            colors: [TONGUE],
            light: 1.25,
            outer: 3,
            painted: {
              ...ink,
              round: 8,
              strokes: [line([0, 0, 1, 10, 0, 19], 2.6, { strength: 0.6 })],
            },
          },
        ],
      },
      wears: ({ mood, isAsleep }) =>
        mood === "rest" && !isAsleep ? "idle" : undefined,
    },
    eyes: {
      on: "pot",
      blinks: true,
      gazes: 5,
      wears: faceOf,
      looks: {
        idle: eyes("calm"),
        starts: eyes("wide"),
        strains: eyes("angry"),
        ducks: eyes("shut"),
        lets: eyes("wide"),
        spent: eyes("tired"),
        asleep: lids,
      },
    },
  },
  poses: {
    idle: { pose: { ball: { tall: -0.9, wide: -0.9 } }, steps: 34 },
    // It jumps, with both lids up: there is somebody.
    windup: {
      pose: {
        pot: { tall: 0.12, wide: -0.1 },
        nearWing: { turn: 0.66 },
        farWing: { turn: -0.66 },
        ball: { tall: -0.9, wide: -0.9 },
      },
      steps: 6,
      next: [
        // It leans away, and its jam climbs out into one ball, which a lid holds from
        // behind. The other lid shows where that is to go.
        {
          after: STARTS,
          pose: {
            all: { turn: -0.46, x: 18, y: -6 },
            pot: { wide: 0.1, tall: 0 },
            nearWing: { turn: 1.45 },
            farWing: { turn: 0.62, wide: 0.1 },
            ball: { wide: 0.08, tall: 0.08 },
            blob: { tall: -1, wide: -0.2 },
            runs: { tall: -0.35 },
            ink: { wide: -0.72, tall: -0.72, y: 34 },
          },
          steps: HAS_IT - STARTS,
          ease: climbs,
        },
        {
          after: HAS_IT,
          pose: {
            all: { turn: -0.54, x: 22, y: -8 },
            pot: { wide: 0.14, tall: 0.03 },
            nearWing: { turn: 1.5 },
            farWing: { turn: 0.7, wide: 0.16 },
            ball: { wide: 0.2, tall: 0.2 },
            blob: { tall: -1, wide: -0.2 },
            runs: { tall: -0.45 },
            ink: { wide: -0.8, tall: -0.8, y: 38 },
          },
          steps: DUCKS_AT - HAS_IT,
          ease: creep,
        },
        // The last sign: it ducks under it.
        {
          after: DUCKS_AT,
          pose: {
            all: { turn: -0.66, x: 30 },
            pot: { wide: 0.24, tall: -0.2 },
            nearWing: { turn: 1.05, wide: 0.1 },
            farWing: { turn: 0.74, wide: 0.34 },
            ball: { wide: 0.34, tall: 0.6 },
            blob: { tall: -1, wide: -0.2 },
            runs: { tall: -0.5 },
            ink: { wide: -0.8, tall: -0.8, y: 38 },
          },
          steps: 7,
          ease: easeOut,
        },
      ],
    },
    // A crowned one blows itself up, to spit it out ahead: see `champions/`.
    "windup trick": {
      pose: {
        all: { turn: -0.34, x: 26, y: -6 },
        pot: { wide: 0.34, tall: 0.02 },
        nearWing: { turn: -1.15 },
        farWing: { turn: 1.3 },
        ink: { y: -6 },
      },
      steps: 34,
      next: [
        {
          after: TRICK_DUCKS_AT,
          pose: {
            all: { turn: -0.48, x: 32 },
            pot: { wide: 0.4, tall: -0.16 },
            nearWing: { turn: -1.25 },
            farWing: { turn: 1.6 },
            ink: { y: -6 },
          },
          steps: 7,
        },
      ],
    },
    // All of it goes over, and the lid after it.
    strike: {
      pose: {
        all: { turn: 0.44, x: -14, y: -8 },
        pot: { wide: -0.14, tall: 0.24 },
        nearWing: { turn: 2.6 },
        farWing: { turn: 0.3 },
        ball: { wide: -0.15, tall: 0.1 },
        blob: { tall: -1, wide: -0.3 },
        ink: { wide: -0.85, tall: -0.85, y: 40 },
      },
      steps: LETS_GO + 1,
      ease: easeIn,
      next: [
        {
          after: LETS_GO + 2,
          pose: {
            all: { turn: 0.62, x: -32, y: -4 },
            pot: { wide: 0.06, tall: -0.08 },
            // That lid lies over its rim now: it is shut, and too late.
            nearWing: { turn: 2.5 },
            farWing: { turn: 0.85 },
            blob: { tall: -1, wide: -0.4 },
            ink: { wide: -0.85, tall: -0.85, y: 40 },
          },
          steps: 10,
          ease: easeOut,
        },
      ],
    },
    "strike trick": {
      pose: {
        all: { turn: 0.34, x: -16, y: -6 },
        pot: { wide: -0.1, tall: 0.1 },
        nearWing: { turn: -0.2 },
        farWing: { turn: 0.5 },
        ink: { wide: -0.85, tall: -0.85, y: 40 },
      },
      steps: 4,
      next: [
        {
          after: 7,
          pose: {
            all: { turn: 0.2, x: -6, y: -4 },
            pot: { wide: 0.06, tall: -0.08 },
            nearWing: { turn: -0.9 },
            farWing: { turn: 0.7 },
            blob: { tall: -1, wide: -0.4 },
            ink: { wide: -0.85, tall: -0.85, y: 40 },
          },
          steps: 10,
        },
      ],
    },
    // There is nothing left in it, and its lids hardly hold it.
    rest: {
      pose: {
        all: { turn: -0.13, x: 4 },
        pot: { wide: 0.1, tall: -0.14 },
        blob: { tall: -1, wide: -0.4 },
        nearWing: { turn: -0.7 },
        farWing: { turn: 0.7 },
        runs: { tall: 0.3 },
        ink: { wide: -0.68, tall: -0.68, y: 32 },
      },
      steps: 26,
      ease: overshoot,
    },
    // It has shut itself, and hangs there.
    asleep: {
      pose: {
        pot: { wide: 0.06, tall: -0.08, turn: 0.07 },
        blob: { tall: -0.6, wide: -0.2 },
        ball: { wide: -0.72, tall: -0.72 },
        nearWing: { turn: -1.15 },
        farWing: { turn: 1.15 },
      },
      steps: 20,
      ease: overshoot,
    },
  },
  stirs: (moment) => stirsIn(moment.foe)(moment),
  glow: { color: "#3a7ae0", floor: "#a880ff" },
  splinters: [BLUE, INK, BLUE_HIGH, BRASS, QUILL],
}
