import type { Foe } from "@/src/sim/foes/foe"
import {
  EMPTIED,
  SOCK_FULL,
  SOCK_LAST_SIGN,
  SOCK_STARTS,
  SOCK_WINDUP,
} from "@/src/sim/foes/sockdolager"
import { along, between, line, ring, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { creep, easeIn, easeOut, overshoot, swingOver } from "../pose"
import type { FoeGlass } from "./figure"
import { winceOf } from "./flinch"
import { lamps } from "./lamps"
import { isTaut, SLACK, stirSock, TAUT } from "./sockdolagerStirs"

const CLOTH = "#e8742e"
const CLOTH_HIGH = "#ffd070"
const CLOTH_DEEP = "#7a1f62"
const CREAM = "#fbe8c4"
const BRASS = "#eaa632"
const NIGHT = "#170b30"
const TONGUE = "#c8508c"

const cloth = { deep: CLOTH_DEEP, high: CLOTH_HIGH }
const wool = { deep: "#8a5aa0", high: "#fffae0" }
const brass = { deep: "#7a3440", high: "#fff2a4" }

/**
 * One ring of cloth, from its seam at 0 back to the next. It bulges, as wind is in it,
 * and goes on a little under the one before, so that no gap opens as it bends.
 */
const band = (
  [front, middle, back]: readonly [number, number, number],
  long: number,
  color: string,
  more: Glass = [],
  /** So far its seams bow out, as on a ball. */
  bows = 5,
): Glass => {
  const upper = [
    [9, 0.55],
    [-3, 0.9],
  ].flatMap(([x = 0, part = 0]) => [x, -front * part])
  const top = [
    ...upper,
    -long * 0.5,
    -middle,
    -long * 0.88,
    -back * 1.01,
    -long - bows * 0.3,
    -back * 0.88,
    -long - bows,
    -back * 0.45,
  ]
  const bottom = Array.from({ length: top.length / 2 }, (_, i) => {
    const at = top.length - 2 - i * 2
    return [top[at], -top[at + 1]]
  }).flat()
  return [
    {
      points: [...top, ...bottom],
      colors: [color],
      light: bows > 5 ? 1.16 : 1.04,
      outer: 5,
      painted: {
        ...(color === CLOTH ? cloth : wool),
        round: bows > 5 ? 34 : 22,
        relief: 1.15,
        hatch: 0.1,
        grain: 0,
        strokes: [
          ...[-0.55, 0.12, 0.62].map((part) =>
            line(
              [
                2,
                front * part,
                -long * 0.5,
                middle * part * 1.04,
                -long - 2,
                back * part,
              ],
              2.6,
              { strength: bows > 5 ? 0.35 : 0.5 },
            ),
          ),
          // The ring before it throws its shadow here.
          wash([-3, -front, -6, 0, -3, front], 9, 0.45),
        ],
      },
    },
    ...more,
  ]
}

/** Somebody has mended it once, with what there was. */
const patch: Glass = [
  {
    points: [-30, 2, -12, 0, -10, 18, -28, 21],
    colors: ["#a04c9c"],
    light: 1.05,
    outer: 2.6,
    isSharp: true,
    painted: {
      deep: "#4a1466",
      high: "#f0a0e0",
      round: 7,
      strokes: along([-28, 4, -14, 3, -12, 16, -26, 18, -28, 4], 9, (x, y) =>
        line([x - 2, y - 2, x + 2, y + 2], 2, { paint: "#ffe8b0", width: [2] }),
      ),
    },
  },
]

/** The same on a tight belly: all of its stitches are about to go. */
const fullPatch: Glass = [
  {
    points: [-31, 14, -9, 10, -6, 40, -28, 47],
    colors: ["#a04c9c"],
    light: 1.15,
    outer: 2.6,
    isSharp: true,
    painted: {
      deep: "#4a1466",
      high: "#f0a0e0",
      round: 8,
      strokes: along([-28, 17, -12, 14, -9, 38, -26, 43, -28, 17], 9, (x, y) =>
        line([x - 4, y - 2, x + 4, y + 2], 2, { paint: "#ffe8b0", width: [2] }),
      ),
    },
  },
]

/** It was whole once. It has seen much weather. */
const fray: Glass = [
  {
    points: [
      8, -17, -12, -21, -31, -27, -22, -14, -39, -12, -25, -4, -43, 4, -24, 8,
      -34, 24, -13, 20, 8, 17,
    ],
    colors: [CLOTH],
    light: 1.06,
    outer: 4.5,
    isSharp: true,
    painted: {
      ...cloth,
      round: 10,
      strokes: [
        line([5, -9, -10, -11, -24, -19], 2.4, { strength: 0.55 }),
        line([5, 0, -12, -1, -30, 2], 2.4, { strength: 0.55 }),
        line([5, 9, -10, 11, -25, 17], 2.4, { strength: 0.55 }),
        wash([3, -14, 1, 0, 3, 14], 8, 0.4),
      ],
    },
  },
]

/** The part with the face, whose left end the tail is sewn to. */
const cuff: Glass = [
  {
    points: [
      -6, -37, 18, -42, 44, -45, 66, -45, 70, 0, 66, 45, 44, 45, 18, 42, -6, 37,
      -10, 0,
    ],
    colors: [CLOTH],
    light: 1.04,
    outer: 6,
    painted: {
      ...cloth,
      round: 34,
      relief: 1.15,
      hatch: 0.12,
      strokes: [
        ...between([4, 28, 26, 32, 56, 35], [4, 35, 26, 40, 56, 42], 2, (p) =>
          line(p, 2.8, { strength: 0.5 }),
        ),
        wash([-2, -30, -4, 0, -2, 30], 13, 0.5),
        // The thread with which it is sewn to its hoop.
        ...along([59, -36, 62, 0, 59, 36], 8, (x, y) =>
          line([x - 5, y - 2, x + 4, y + 2], 2.8, {
            paint: "#fff0c0",
            width: [2.8],
          }),
        ),
      ],
    },
  },
]

/** A full cheek. Its whole profession is in there. */
const cheek: Glass = [
  {
    points: round(0, 0, 16, 14),
    colors: [CLOTH],
    light: 1.08,
    outer: 2.4,
    painted: {
      deep: "#c04a5a",
      high: CLOTH_HIGH,
      round: 14,
      strokes: [
        wash([-6, 3, 6, 3], 9, 0.4, "#ff7a8a"),
        spot(ellipse(5, -6, 3.4, 2.2, 10), "#fff4d0"),
      ],
    },
  },
]

/** The hoop that holds its mouth open. It is all mouth, from the front. */
const hoop: Glass = [
  {
    points: ellipse(0, 0, 17, 49, 26),
    colors: [BRASS],
    light: 1.14,
    outer: 5.5,
    painted: { ...brass, round: 7 },
  },
  {
    points: ellipse(2, 0, 8.5, 39, 22),
    colors: [NIGHT],
    light: 0.6,
    outer: 3.5,
    painted: {
      deep: "#0c0420",
      high: "#5a3a9a",
      round: 6,
      strokes: [wash(ring(0, 8, 4, 22).slice(0, 14), 5, 0.6, "#6a4ad0")],
    },
  },
]

/** As far open as it goes: one sees all the way down. */
const gape: Glass = [
  {
    points: ellipse(0, 0, 27, 54, 28),
    colors: [BRASS],
    light: 1.2,
    outer: 5.5,
    painted: { ...brass, round: 7 },
  },
  {
    points: ellipse(3, 0, 18, 44, 24),
    colors: ["#4a2486"],
    light: 0.8,
    outer: 3.5,
    painted: {
      deep: "#140628",
      high: "#a070e0",
      round: 12,
      strokes: [
        // Its rings, seen from inside, and the night at their end.
        line(ring(0, 0, 13, 33), 2.6, { width: [2.6], strength: 0.6 }),
        spot(ellipse(-3, 0, 8, 22, 18), "#12052a"),
        // And what hangs at the back of every throat.
        line([-3, -22, -3, -6], 4, { width: [3, 4, 7], paint: TONGUE }),
      ],
    },
  },
]

/** Pulled shut by its own thread, as a purse is. The hoop is bent double in there. */
const pursed: Glass = [
  {
    points: [
      -16, -43, -6, -40, 2, -25, 14, -13, 27, -11, 30, 0, 27, 12, 14, 14, 2, 26,
      -6, 41, -16, 44, -20, 0,
    ],
    colors: [CLOTH],
    light: 1.12,
    outer: 5,
    painted: {
      ...cloth,
      round: 16,
      strokes: [-32, -19, -7, 7, 20, 33].map((y) =>
        line([-14, y, 2, y * 0.55, 16, y * 0.2], 3, { strength: 0.75 }),
      ),
    },
  },
  {
    points: ellipse(25, 0, 7.5, 15, 16),
    colors: [BRASS],
    light: 1.3,
    outer: 4,
    painted: { ...brass, round: 5 },
  },
  {
    points: ellipse(27, 0, 2.4, 6, 10),
    colors: [NIGHT],
    light: 0.4,
    outer: 1.5,
    painted: {},
  },
]

const EYES = {
  at: [
    [4, -12],
    [38, -12],
  ],
  size: 14,
  color: "#ffd04a",
  high: "#fffac8",
  dark: NIGHT,
} as const
const eyes = (look: Look) => lamps(EYES, look)

/** A fold of its own cloth, that it can frown with. `way` is where its other eye is. */
const brow = (way: 1 | -1): Glass => [
  {
    points: [-19, 3, -15, -7, 0, -10, 16, -5, 19, 5, 2, 1].map((value, i) =>
      i % 2 ? value : value * way,
    ),
    colors: [CLOTH],
    light: 1.1,
    outer: 4,
    painted: { ...cloth, round: 7 },
  },
]

const tongue: Glass = [
  {
    points: [-8, -4, 8, -4, 11, 14, 12, 34, 5, 46, -4, 45, -10, 34, -9, 14],
    colors: [TONGUE],
    light: 1.15,
    outer: 3.8,
    painted: {
      deep: "#5a1a68",
      high: "#ffc0d8",
      round: 9,
      strokes: [line([0, 2, 1, 20, 1, 38], 2.6, { strength: 0.6 })],
    },
  },
]

/** What its mouth draws after it as it shoots ahead. */
const smear: Glass = [
  {
    points: [
      8, -50, -60, -62, -150, -44, -98, -36, -176, -14, -104, -8, -164, 20, -92,
      22, -120, 46, -50, 48, 8, 50, 20, 0,
    ],
    colors: [CLOTH],
    light: 1.3,
    outer: 0,
    painted: {
      ...cloth,
      round: 14,
      strokes: [
        line([-136, -40, -60, -48, 4, -38], 8, { paint: "#fff0c0" }),
        line([-150, -12, -70, -14, 6, -10], 7, { paint: "#fff0c0" }),
        line([-104, 32, -50, 32, 4, 34], 7, { paint: "#fff0c0" }),
      ],
    },
  },
]

/** What its face says now. */
type Face = "idle" | "starts" | "gulps" | "holds" | "pops" | "blows" | "spent"
const faceOf = (foe: Foe): Face | "empty" | "asleep" => {
  const { mood, moodSteps, attack, isAsleep } = foe
  const winced = winceOf(foe)
  if (winced) return winced === "shut" ? "holds" : "starts"
  if (isAsleep) return "asleep"
  if (mood === "windup") {
    if (moodSteps < SOCK_STARTS) return "starts"
    if (moodSteps < SOCK_FULL) return "gulps"
    return moodSteps < SOCK_WINDUP - SOCK_LAST_SIGN ? "holds" : "pops"
  }
  if (mood === "strike") return "blows"
  if (mood === "rest") return attack === EMPTIED ? "empty" : "spent"
  return "idle"
}

const LEFT = Math.PI
/** How far each of its seams is from the one before. */
const LONG = [36, 35, 33, 31] as const

/** The way that its tail goes on at each seam. Above 0 it goes up, below 0 down. */
const curl = (a: number, b: number, c: number, d: number, e: number) => ({
  seam0: { turn: a },
  seam1: { turn: b },
  seam2: { turn: c },
  seam3: { turn: d },
  toe: { turn: e },
})
/** Its rings are so much taller. */
const rings = (...tall: readonly number[]) =>
  Object.fromEntries(tall.map((by, i) => [`ring${i}`, { tall: by }]))
/** Its brows go up by so much, and frown by so much. */
const brows = (up: number, frown: number) => ({
  browNear: { y: -up, turn: frown },
  browFar: { y: -up, turn: -frown },
})

/** A windsock that has come off its pole, and has never looked back. */
export const sockdolager: FoeGlass = {
  scale: 1.2,
  tells: true,
  trick: ["hoop"],
  gives: 0.35,
  parts: {
    body: { at: [62, -52] },
    smear: {
      on: "body",
      at: [66, 0],
      isLost: true,
      light: CLOTH_HIGH,
      shine: 0.4,
      looks: { idle: smear },
      wears: ({ mood, moodSteps }) =>
        mood === "strike" && moodSteps <= 3 ? "idle" : undefined,
    },
    ...Object.fromEntries(
      ([[CLOTH], [CREAM], [CLOTH, patch, fullPatch], [CREAM]] as const).flatMap(
        ([color, more, moreOfFull], i) => [
          [
            `seam${i}`,
            {
              on: i > 0 ? `seam${i - 1}` : "body",
              at: [i > 0 ? -LONG[i - 1] : 2, 0],
              isBehind: true,
              late: 0.05 + i * 0.05,
              points: LEFT,
            } as const,
          ],
          [
            `ring${i}`,
            {
              on: `seam${i}`,
              wears: (foe: Foe) => (isTaut(i, foe) ? "taut" : "idle"),
              looks: {
                idle: band(SLACK[i], LONG[i], color, more),
                taut: band(TAUT[i], LONG[i], color, moreOfFull, 13),
              },
            },
          ],
        ],
      ),
    ),
    toe: {
      on: "seam3",
      at: [-LONG[3], 0],
      isBehind: true,
      late: 0.34,
      points: LEFT,
      glass: fray,
    },
    cuff: { on: "body", nods: 0.16, glass: cuff },
    cheek: {
      on: "cuff",
      isInner: true,
      at: [15, 20],
      late: 0.1,
      glass: cheek,
    },
    tongue: {
      on: "cuff",
      at: [72, 26],
      late: 0.5,
      hangs: true,
      looks: { idle: tongue },
      wears: ({ mood }) => (mood === "rest" ? "idle" : undefined),
    },
    hoop: {
      on: "cuff",
      at: [68, 0],
      late: 0.06,
      wears(foe) {
        // A wince is no wind-up: its mouth stays open.
        const face =
          foe.mood === "windup" || foe.mood === "strike" ? faceOf(foe) : "idle"
        if (face === "holds" || face === "pops") return "pursed"
        return face === "gulps" || face === "blows" ? "gape" : "idle"
      },
      looks: { idle: hoop, gape, pursed },
    },
    eyes: {
      on: "cuff",
      isInner: true,
      blinks: true,
      wears: faceOf,
      looks: {
        idle: eyes("tired"),
        starts: eyes("wide"),
        gulps: eyes("calm"),
        holds: eyes("shut"),
        pops: eyes("wide"),
        blows: eyes("angry"),
        spent: eyes("tired"),
        empty: eyes("dazed"),
        asleep: eyes("shut"),
      },
    },
    browNear: { on: "cuff", isInner: true, at: [4, -33], glass: brow(-1) },
    browFar: { on: "cuff", isInner: true, at: [38, -33], glass: brow(1) },
  },
  poses: {
    idle: { pose: { ...brows(-3, -0.14) }, steps: 20 },
    windup: {
      // A gust, or somebody: all of it is stiff at once.
      pose: {
        ...brows(12, -0.2),
        ...curl(-0.05, 0, 0, 0, 0),
        ...rings(0.1, 0.1, 0.1, 0.1),
        cuff: { turn: -0.12, tall: 0.12, wide: -0.06 },
        body: { x: -18, y: -14 },
      },
      steps: 5,
      next: [
        {
          // It rears up, away from where it is to go, and its mouth takes in the sky.
          after: SOCK_STARTS,
          pose: {
            ...brows(8, -0.1),
            ...curl(-0.24, 0, 0.05, 0.12, 0.3),
            body: { x: -50, y: -26 },
            cuff: { turn: -0.62 },
            hoop: { wide: 0.1 },
          },
          steps: 18,
          ease: easeOut,
        },
        {
          // Shut, with all of that in it. It tucks in its chin.
          after: SOCK_FULL,
          pose: {
            ...brows(-9, 0.42),
            ...curl(0.02, 0.05, 0.08, 0.12, 0.5),
            body: { x: -44, y: -38 },
            cuff: { turn: 0.16, tall: 0.3, wide: -0.08 },
            cheek: { wide: 0.9, tall: 1, y: 2 },
            eyes: { y: -4 },
          },
          steps: 9,
          ease: overshoot,
        },
        {
          // The last sign: it is pressed together, and its eyes fly open.
          after: SOCK_WINDUP - SOCK_LAST_SIGN,
          pose: {
            ...brows(13, -0.1),
            ...curl(0.06, 0.06, 0.08, 0.1, 0.3),
            body: { x: -48, y: -42 },
            cuff: { turn: 0.26, tall: 0.42, wide: -0.16 },
            cheek: { wide: 1.35, tall: 1.45, y: 2, x: 4 },
            eyes: { y: -4 },
          },
          steps: 8,
          ease: easeOut,
        },
      ],
    },
    strike: {
      pose: {
        ...brows(-6, 0.45),
        ...curl(0, 0, 0, 0, 0),
        body: { x: -34 },
        cuff: { turn: 0.02, wide: 0.4, tall: 0 },
        cheek: { wide: 0.1, tall: -0.1, x: 8 },
      },
      steps: 4,
      ease: easeOut,
      next: [
        {
          after: 6,
          pose: {
            ...brows(-5, 0.4),
            ...curl(0.04, 0.02, 0, 0, 0),
            body: { x: -12, y: -14 },
            cuff: { turn: 0, wide: 0.04, tall: 0.08 },
            cheek: { wide: 0.3, tall: 0.2, x: 3 },
          },
          steps: 20,
        },
        {
          // It has to press for the last of it.
          after: 100,
          pose: {
            ...brows(-7, 0.5),
            ...curl(0, -0.02, -0.06, -0.1, -0.2),
            ...rings(-0.1, -0.24, -0.36, -0.4),
            body: { x: -4, y: 0 },
            cuff: { turn: 0.08, tall: 0 },
            cheek: { wide: -0.1, tall: -0.1 },
          },
          steps: 50,
          ease: creep,
        },
      ],
    },
    rest: {
      // Nothing holds it up any more: it hangs from its own hoop, with its tongue out.
      pose: {
        ...brows(4, -0.4),
        ...curl(-0.5, -0.55, -0.42, -0.2, 0),
        ...rings(-0.18, -0.24, -0.26, -0.24),
        body: { x: -22, y: -38 },
        cuff: { turn: 0.34, tall: -0.12 },
        cheek: { wide: -0.3, tall: -0.35 },
        hoop: { tall: -0.12, wide: -0.1 },
      },
      steps: 22,
      ease: swingOver,
    },
    "rest empty": {
      pose: {
        ...brows(8, -0.4),
        ...curl(0.1, -0.1, 0.1, -0.1, 0),
        ...rings(-0.34, -0.42, -0.45, -0.4),
        cuff: { tall: -0.24, wide: 0.05 },
        cheek: { wide: -0.35, tall: -0.45 },
        hoop: { tall: -0.2, wide: -0.1 },
      },
      steps: 10,
      ease: easeOut,
      next: [
        {
          after: 48,
          pose: {
            ...brows(4, -0.45),
            ...curl(-0.6, -0.6, -0.4, -0.2, 0.1),
            ...rings(-0.3, -0.36, -0.36, -0.3),
            body: { x: -22, y: -38 },
            cuff: { turn: 0.44, tall: -0.2 },
            cheek: { wide: -0.35, tall: -0.45 },
            hoop: { tall: -0.2, wide: -0.1 },
          },
          steps: 24,
          ease: easeIn,
        },
      ],
    },
    asleep: {
      pose: {
        ...brows(-6, -0.2),
        ...curl(-0.2, -0.2, 0.1, 0.2, 0.2),
        ...rings(-0.15, -0.2, -0.2, -0.2),
        cuff: { turn: 0.14, tall: -0.08 },
      },
      steps: 24,
    },
  },
  stirs: stirSock,
  splinters: [CLOTH, CREAM, BRASS],
}
