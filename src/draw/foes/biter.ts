import { between, line, round, spot, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { starOf } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import { TRICK_OPENS } from "@/src/sim/champions/biter"
import { OPENS } from "@/src/sim/foes/biter"
import type { Foe } from "@/src/sim/foes/foe"
import { BITER_SCALE, faceOf, type Opens, stirBiter } from "./biterStirs"
import type { FoeGlass } from "./figure"
import { disc, NO_LEAD } from "./pieces"
import { HURT, isReeling } from "./reeling"

const WINE = "#74203a"
const WINE_HIGH = "#e89058"
const WINE_DEEP = "#2a0a46"
const GOLD = "#eaa632"
const GOLD_DEEP = "#7a2a3c"
const GOLD_HIGH = "#fff0a0"
const PAPER = "#f8e2b0"
const PAPER_DEEP = "#b8788a"
const PAPER_HIGH = "#fffbe6"
const RIBBON = "#ff7a96"
const NIGHT = "#1a0a2c"

const leather = { deep: WINE_DEEP, high: WINE_HIGH }
const gold = { deep: GOLD_DEEP, high: GOLD_HIGH }
const paper = { deep: PAPER_DEEP, high: PAPER_HIGH }

const INK = "#6a2ed0"
const ink = { deep: "#280c6a", high: "#d0a0ff" }

/**
 * A wing that was once a few leaves of it: one fan of pages from 0, 0, and the first
 * of them is the longest. Each ends in a tip of its own, as feathers do.
 */
const wing = (count: number, long: number, from: number, to: number): Glass => {
  const step = (to - from) / (count - 1)
  const at = (way: number, far: number) => [
    Math.cos(way) * far,
    Math.sin(way) * far,
  ]
  const pages = Array.from({ length: count }, (_, i) => ({
    way: from + step * i,
    far: long * (1 - (0.24 * i) / (count - 1)),
  }))
  const side = Math.sign(step)
  return [
    {
      points: [
        ...at(from - side * 1.5, 9),
        ...at(from - side * 0.22, long * 0.55),
        ...pages.flatMap(({ way, far }) => [
          ...at(way - step * 0.16, far),
          ...at(way + step * 0.2, far * 0.97),
          ...at(way + step * 0.5, far * 0.84),
        ]),
        ...at(to + side * 0.7, long * 0.3),
        ...at(to + side * 1.5, 9),
      ],
      colors: [PAPER],
      light: 1.14,
      outer: 5.4,
      inner: 3.4,
      cut: (x, y) => {
        const way = Math.atan2(y, x)
        // Behind it, the way goes on from -PI to PI.
        const on = way > 1.2 ? way - Math.PI * 2 : way
        const part = Math.round((on - from) / step)
        return Math.max(0, Math.min(count - 1, part))
      },
      painted: {
        ...paper,
        round: 16,
        relief: 0.8,
        grain: from,
        strokes: [
          wash([0, 0, ...at((from + to) / 2, long * 0.34)], 40, 0.6, "#b0487a"),
          ...pages.flatMap(({ way, far }) =>
            [0.52, 0.68].map((along) =>
              line(
                [
                  ...at(way - step * 0.24, far * along),
                  ...at(way + step * 0.24, far * along),
                ],
                3.4,
                { paint: "#6a2a86", strength: 0.75 },
              ),
            ),
          ),
        ],
      },
    },
  ]
}

/** A corner that somebody has folded down, to find the place again. It listens. */
const ear = (color: string, cloth: typeof paper): Glass => [
  {
    points: [-12, 7, -17, -15, -28, -42, 2, -25, 14, -5, 12, 7],
    colors: [color],
    outer: 5,
    painted: {
      ...cloth,
      round: 9,
      strokes: [line([-2, 2, -8, -15, -19, -32], 3.4, { strength: 0.6 })],
    },
  },
]

/** Its teeth are torn from its own pages, and the foremost is the longest. */
const teeth = (at: readonly number[], way: 1 | -1, long: number): Shape[] =>
  at.map((x, i) => {
    const far = long * (0.62 + (0.38 * (i + 1)) / at.length)
    return {
      points: [x - 15, way * -9, x + 14, way * -9, x + 6, way * far],
      colors: [PAPER],
      isSharp: true,
      light: 1.24,
      outer: 4.4,
      painted: {
        ...paper,
        round: 8,
        strokes: [
          wash([x - 14, way * -4, x + 13, way * -4], 9, 0.5, "#b0487a"),
        ],
      },
    }
  })

/** One of its pages, as it is seen from its edge when it stands open: written full, and torn. */
const leaf = (long: number, bow: number, color: string): Glass => {
  const half = (x: number) => 5 + (x / long) * 13
  const mid = (x: number) => bow * Math.sin((x / long) * Math.PI)
  const at = (x: number, side: number) => [x, mid(x) + side * half(x)]
  return [
    {
      points: [
        ...at(4, -1),
        ...at(long * 0.4, -1),
        ...at(long * 0.75, -1),
        ...at(long * 0.97, -1.05),
        ...at(long * 0.9, -0.5),
        ...at(long * 1.03, -0.15),
        ...at(long * 0.92, 0.3),
        ...at(long, 0.95),
        ...at(long * 0.75, 1),
        ...at(long * 0.4, 1),
        ...at(4, 1),
      ],
      colors: [color],
      light: 1.1,
      outer: 4,
      painted: {
        ...paper,
        round: 8,
        relief: 0.7,
        grain: 0,
        strokes: [
          wash([0, 0, long * 0.34, mid(long * 0.34)], 30, 0.85, "#8a2f7a"),
          ...[-0.35, 0.35].map((side) =>
            line(
              [0.42, 0.56, 0.7, 0.84].flatMap((part) => at(long * part, side)),
              2.6,
              { paint: "#7a3a8a", strength: 0.55 },
            ),
          ),
        ],
      },
    },
  ]
}
const LEAVES = [
  leaf(112, -7, PAPER),
  leaf(118, -3, "#ffeabf"),
  leaf(118, 3, PAPER),
  leaf(110, 7, "#ffeabf"),
] as const

/** Its one eye. What it looks out of is a boss of gold on its cover. */
const EYE = { x: 74, y: -39 }
const eyeIn = (look: Look, size = 14.5): Glass =>
  lampEye(
    {
      x: 0,
      y: 0,
      size,
      color: "#ffc23a",
      high: "#fff8c0",
      inward: 1,
      pupil: NIGHT,
    },
    look,
  )
/** Wide, and its pupil is no more than a point. */
const PINNED: Glass = [
  disc(0, 0, 18, 18, "#ffd24a", {
    light: 1.8,
    outer: 3,
    painted: {
      deep: "#ffb02e",
      high: "#fffbe0",
      relief: 0.5,
      strokes: [spot(round(3, 0, 3.4, 5), NIGHT)],
    },
  }),
]

/** The block of its pages, seen from the side: what makes a book of two boards. */
const block = (at: number, points: readonly number[]): Shape => ({
  points,
  colors: [PAPER],
  light: 1.12,
  outer: 4.4,
  painted: {
    ...paper,
    round: 6,
    relief: 0.5,
    grain: 0,
    strokes: [-4, 0.5, 5].map((by) =>
      line([2, at * 1.35 + by, 60, at * 1.4 + by, 120, at * 1.35 + by], 2, {
        paint: "#a85a78",
        strength: 0.6,
      }),
    ),
  },
})

/** Brass on a corner of its cover, as good as a beak. */
const corner = (
  points: readonly number[],
  rivet: readonly [number, number],
): Shape => ({
  points,
  colors: [GOLD],
  light: 1.15,
  outer: 4,
  painted: {
    ...gold,
    round: 8,
    strokes: [
      spot(round(...rivet, 4), GOLD_DEEP),
      spot(round(rivet[0] + 1, rivet[1] - 1.4, 1.7), GOLD_HIGH),
    ],
  },
})

/** A thin line of gold leaf, as it runs around old covers. */
const gilt = (points: readonly number[], wide = 3.2) =>
  line(points, wide, { width: [wide], paint: "#ffc85a", strength: 0.85 })

/** What it leaves behind in the air: its own colors, torn to ribbons. */
const streak = (
  y: number,
  long: number,
  high: number,
  color: string,
): Shape => ({
  points: [
    30,
    y - high,
    -long * 0.3,
    y - high * 0.9,
    -long,
    y * 0.5,
    -long * 0.45,
    y + high * 0.2,
    -long * 0.7,
    y + high * 0.7,
    20,
    y + high,
  ],
  colors: [color],
  light: 1.3,
  outer: NO_LEAD,
  painted: { high: PAPER_HIGH, round: high },
})

/** It is only there, and only costs anything to draw, while this is so. */
const seenIf = (isSeen: (foe: Foe) => boolean, glass: Glass) => ({
  looks: { idle: glass },
  wears: (foe: Foe) => (isSeen(foe) ? "idle" : undefined),
})
const isOpen = ({ mood, attack }: Foe) => mood !== "idle" && attack !== "stuck"

const HIDDEN = { tall: -1, wide: -1 }
/**
 * Its covers stand apart, the upper one by so much and the lower one by so much, and its
 * pages fan out between them: as long as they are if `out` is 1. Else the throat is dark.
 */
export const gape = (up: number, down: number, out = 1, fans = 1) => {
  const half = (up + down) / 2
  const middle = (down - up) / 2
  return {
    upper: { turn: -up },
    lower: { turn: down },
    eye: { turn: up * 0.6 },
    gullet: {
      turn: middle,
      // It fills all that is between them, and never looks out beyond.
      tall: Math.min(1.45, Math.tan(Math.min(half, 1.1)) * 1.14) - 1,
      wide: -0.12,
    },
    ...Object.fromEntries(
      LEAVES.map((_, i) => [
        `leaf${i}`,
        {
          turn: middle + half * fans * (-0.66 + i * 0.44),
          wide: out * (0.9 + half * 0.1) - 1,
          tall: Math.min(0, out - 0.75),
        },
      ]),
    ),
  }
}
/** How far its lid is down, from -1 to 1, and how much it scowls. */
export const lid = (down: number, scowl = 0) => ({
  lid: { tall: down, turn: scowl },
})
export const wings = (near: number, far = near, wide = 0) => ({
  nearWing: { turn: near, wide },
  farWing: { turn: far, wide },
})
export const AWAY = { smear: HIDDEN, glow: HIDDEN, drips: HIDDEN }

/** It claps shut, rears back, throws itself open, and then snaps open all the way. */
const opening = ({
  rears,
  opens,
  snaps,
}: Opens): FoeGlass["poses"][string] => ({
  // It starts: shut tight, and as thin as it gets.
  pose: {
    ...AWAY,
    ...gape(-0.06, -0.06, 0.4),
    ...lid(-0.9),
    ...wings(0.5, 0.6, 0.1),
    body: { x: -6, y: -14, tall: -0.1, wide: 0.04 },
    nearEar: { turn: 0.45, tall: 0.35 },
    tail: { turn: 0.9 },
    tongue: { wide: -0.9 },
  },
  steps: Math.min(3, rears),
  next: [
    {
      // It draws itself together and back, with its wings high over it.
      after: rears,
      steps: opens - rears,
      ease: easeOut,
      pose: {
        ...AWAY,
        ...gape(-0.03, -0.03, 0.4),
        ...lid(0.1, 0.28),
        ...wings(0.7, 0.9, 0.2),
        body: { x: -26, y: -8, tall: 0.12, wide: -0.24 },
        nearEar: { turn: -0.7 },
        tail: { turn: -0.5 },
        tongue: { wide: -0.9 },
      },
    },
    {
      // Open it goes, in two heaves.
      after: opens,
      steps: Math.round((snaps - opens) * 0.72),
      ease: (part) => easeOut(part) - Math.sin(part * Math.PI * 4) * 0.05,
      pose: {
        ...AWAY,
        ...gape(0.94, 0.86),
        ...lid(-0.35, 0.3),
        ...wings(-0.45, 0.3, 0.2),
        glow: { tall: 0.1, wide: 0.1 },
        body: { x: -20, y: -12 },
        nearEar: { turn: -0.9 },
        tail: { turn: 0.5 },
        tongue: { wide: -0.4 },
      },
    },
    {
      // The last sign: further than any book goes, with its tongue straight out.
      after: snaps,
      steps: 6,
      ease: overshoot,
      pose: {
        ...AWAY,
        ...gape(1.24, 1.16),
        ...lid(-0.95),
        ...wings(-0.9, -2.1, 0.45),
        glow: { tall: 0.85, wide: 0.95 },
        body: { x: -34, y: -24, tall: 0.1 },
        nearEar: { turn: -1.35 },
        tail: { turn: -0.2 },
        tongue: { wide: 0.5, tall: 0.2 },
      },
    },
  ],
})

/** A heavy book that has grown teeth, and flies with its own pages. */
export const biter: FoeGlass = {
  scale: BITER_SCALE,
  tells: true,
  gives: 0.6,
  trick: ["tongue"],
  // Its later lunges, if it has a crown, are quicker.
  acts: (foe) =>
    isReeling(foe)
      ? HURT
      : foe.attack === "trick" && foe.reign && foe.reign.beat > 0
        ? "again"
        : foe.attack,
  parts: {
    body: { at: [-34, -58] },
    smear: {
      on: "body",
      light: RIBBON,
      shine: 0.25,
      ...seenIf(
        ({ mood }) => mood === "strike",
        [
          streak(-36, 200, 20, WINE),
          streak(36, 165, 19, WINE),
          streak(0, 240, 26, PAPER),
          streak(-16, 150, 9, GOLD),
        ],
      ),
    },
    // It steers with the ribbon that kept somebody's place.
    tail: {
      on: "body",
      at: [-10, 14],
      late: 0.75,
      bends: [2.8, 2.5, 2.9, 3.4],
      glass: [
        {
          points: [
            -4, -6, 15, -8, 34, -9, 52, -14, 44, 0, 52, 14, 34, 9, 15, 8, -4, 6,
          ],
          colors: [RIBBON],
          isSharp: true,
          outer: 4.4,
          light: 1.05,
          painted: {
            deep: "#a02a7a",
            high: "#ffd0b8",
            relief: 0.5,
            grain: 0,
            strokes: [line([2, 0, 20, 0, 38, 0], 2.2, { paint: "#a83a74" })],
          },
        },
      ],
    },
    farWing: {
      on: "body",
      at: [14, -24],
      glass: wing(4, 84, -1.05, -2.2),
      late: 0.35,
      points: -1.6,
    },
    gullet: {
      on: "body",
      glass: [
        {
          points: [
            -6, 0, 44, -38, 78, -60, 94, -32, 100, 0, 94, 32, 78, 60, 44, 38,
          ],
          colors: ["#4a1460"],
          light: 0.5,
          painted: { deep: NIGHT, high: "#7a2a8a" },
        },
      ],
    },
    // Somebody has left a light on in there.
    glow: {
      on: "body",
      at: [26, 0],
      light: "#ffb84a",
      shine: 0.5,
      ...seenIf(
        ({ mood }) => mood === "windup" || mood === "strike",
        [
          disc(0, 0, 30, 34, "#ffb02a", {
            light: 2.1,
            outer: NO_LEAD,
            painted: { deep: "#ff6a1a", high: "#fff6b0", round: 30 },
          }),
        ],
      ),
    },
    ...Object.fromEntries(
      LEAVES.map((glass, i) => [
        `leaf${i}`,
        {
          on: "body",
          at: [4, -4.5 + i * 3],
          late: 0.16,
          points: 0,
          ...seenIf(isOpen, glass),
        } as const,
      ]),
    ),
    tongue: {
      on: "body",
      at: [16, 2],
      late: 0.08,
      bends: [0, -0.1, 0.08, 0.16],
      glass: [
        {
          points: [0, -9, 40, -11, 96, -13, 82, 0, 96, 13, 40, 11, 0, 9],
          colors: [RIBBON],
          isSharp: true,
          outer: 4.4,
          light: 1.05,
          painted: {
            deep: "#a02a7a",
            high: "#ffd0b8",
            relief: 0.5,
            grain: 0,
            strokes: [-1, 1].map((side) =>
              line([4, side * 4, 46, side * 6, 84, side * 7], 2.4, {
                paint: "#a83a74",
                strength: 0.7,
              }),
            ),
          },
        },
      ],
    },
    lower: {
      on: "body",
      at: [0, 6],
      glass: [
        ...teeth([44, 76, 110], -1, 24),
        block(8, [-4, 4, 60, 3, 124, 4, 122, 21, 60, 22, -2, 21]),
        {
          points: [
            -12, 17, 58, 18, 124, 16, 136, 19, 133, 36, 120, 43, 56, 45, 0, 39,
          ],
          colors: [WINE],
          outer: 6,
          painted: {
            ...leather,
            round: 20,
            hatch: 0.1,
            strokes: [gilt([8, 29, 54, 33, 98, 31])],
          },
        },
        corner([104, 15, 136, 16, 134, 38, 120, 44, 107, 31], [122, 29]),
      ],
    },
    upper: {
      on: "body",
      at: [0, -6],
      glass: [
        ...teeth([36, 64, 92, 120], 1, 32),
        block(-8, [-4, -4, 60, -3, 126, -3, 126, -21, 60, -22, -4, -21]),
        {
          // The cover bulges over the eye, and ends in a snout.
          points: [
            -12, -16, -6, -38, 26, -52, 76, -58, 112, -49, 137, -35, 136, -16,
            60, -18,
          ],
          colors: [WINE],
          light: 1.1,
          outer: 6,
          painted: {
            ...leather,
            round: 26,
            hatch: 0.1,
            strokes: [
              gilt([6, -25, 40, -27, 100, -24]),
              gilt([6, -25, 18, -38, 42, -46]),
              wash([20, -30, 50, -34], 12, 0.35, "#ff9a70"),
            ],
          },
        },
        corner(
          [110, -48, 128, -42, 138, -32, 136, -13, 107, -16, 114, -31],
          [124, -28],
        ),
        disc(EYE.x, EYE.y, 28, 28, GOLD, {
          outer: 5,
          light: 1.2,
          painted: {
            ...gold,
            round: 7,
            strokes: [spot(round(EYE.x, EYE.y, 19.5), NIGHT)],
          },
        }),
      ],
    },
    nearEar: {
      on: "upper",
      at: [22, -34],
      late: 0.45,
      glass: ear(WINE, leather),
    },
    // What it has drunk from a pot drips out of the corners of its mouth.
    drips: {
      on: "upper",
      ...seenIf(
        ({ isInked }) => isInked,
        [
          {
            points: [
              40, -10, 70, -13, 120, -13, 122, -4, 116, 8, 111, -2, 100, 2, 95,
              21, 88, 3, 76, 0, 70, 12, 63, 1, 46, -1,
            ],
            colors: [INK],
            light: 1.25,
            outer: 3.2,
            painted: {
              ...ink,
              round: 7,
              strokes: [line([94, 0, 95, 14], 2.6, { paint: "#f0dcff" })],
            },
          },
        ],
      ),
    },
    eye: {
      on: "upper",
      at: [EYE.x, EYE.y],
      gazes: 5,
      looks: {
        idle: eyeIn("calm"),
        wide: eyeIn("wide"),
        angry: eyeIn("angry"),
        pinned: PINNED,
        tired: eyeIn("tired"),
        dazed: eyeIn("dazed", 16),
        shut: eyeIn("shut"),
      },
      wears: faceOf,
    },
    // A flap of its leather, which hangs over that from above.
    lid: {
      on: "upper",
      at: [EYE.x, EYE.y - 21],
      glass: [
        {
          points: [
            -24, 4, -15, -6, 0, -9, 15, -6, 24, 4, 21, 15, 0, 19, -21, 15,
          ],
          colors: [WINE],
          light: 1.1,
          outer: 4.4,
          painted: {
            ...leather,
            round: 9,
            strokes: [line([-17, 11, 0, 14, 17, 11], 2.6)],
          },
        },
      ],
    },
    spine: {
      on: "body",
      glass: [
        {
          points: [
            13, -42, -14, -38, -27, -20, -32, 0, -27, 20, -14, 39, 13, 43, 22,
            0,
          ],
          colors: [WINE],
          outer: 6,
          painted: {
            ...leather,
            round: 22,
            strokes: [
              ...between(
                [-26, -23, -2, -27, 19, -23],
                [-26, 23, -2, 27, 19, 23],
                3,
                (points) =>
                  line(points, 6, {
                    width: [6],
                    paint: "#e8a83a",
                    strength: 0.9,
                  }),
              ),
              ...[-12.5, 12.5].map((y) =>
                spot(starOf(-6, y, 7.5, 3, 4), "#ffd870", { strength: 0.9 }),
              ),
            ],
          },
        },
      ],
    },
    nearWing: {
      on: "body",
      at: [-2, -22],
      glass: wing(5, 92, -2.0, -3.6),
      late: 0.4,
      points: -2.2,
    },
  },
  poses: {
    idle: {
      pose: {
        ...AWAY,
        ...gape(0.13, 0.11, 0.4),
        ...lid(-0.25, -0.05),
        ...wings(-0.16, -0.1),
        tongue: { wide: -0.35 },
      },
      steps: 16,
    },
    asleep: {
      pose: {
        ...AWAY,
        ...gape(-0.03, -0.03, 0.4),
        ...lid(0.5),
        ...wings(-0.75, -0.9, -0.2),
        nearEar: { turn: 0.5 },
        tongue: { wide: -0.95 },
      },
      steps: 24,
    },
    // It has bitten its own tongue: its covers are shut on that, and all else flies ahead.
    "idle hurt": {
      pose: {
        ...AWAY,
        ...gape(0.1, 0.02, 0.4),
        ...lid(-0.2, 0.2),
        ...wings(-0.55, 0.9, 0.15),
        body: { x: -12, y: -6, turn: -0.34, wide: -0.16, tall: 0.1 },
        nearEar: { turn: 0.9, tall: 0.15 },
        tail: { turn: 0.9 },
        tongue: { wide: 0.5, turn: 0.45 },
      },
      steps: 4,
      ease: overshoot,
    },
    windup: opening(OPENS),
    "windup trick": opening(TRICK_OPENS.first),
    "windup again": opening(TRICK_OPENS.again),
    // It has something in its jaws, or is about to: that goes by its own beat.
    ...Object.fromEntries(
      ["windup airMail", "windup torch"].map((name) => [
        name,
        {
          pose: {
            ...AWAY,
            ...gape(0.3, 0.26),
            ...lid(0.1, 0.3),
            ...wings(0.9, 0.7, 0.15),
            tongue: { wide: -0.5 },
          },
          steps: 20,
        },
      ]),
    ),
    // As long and thin as a dart, with its wings laid back and its jaws ahead.
    strike: {
      pose: {
        ...AWAY,
        ...gape(0.44, 0.38, 0.72),
        ...lid(0, 0.35),
        ...wings(-0.75, -1.0, -0.1),
        smear: {},
        glow: { tall: -0.2, wide: -0.1 },
        body: { x: 2, wide: 0.24, tall: -0.18 },
        nearEar: { turn: -1.3 },
        tongue: { wide: -0.3 },
      },
      steps: 3,
      next: [
        {
          after: 7,
          steps: 7,
          pose: {
            ...AWAY,
            ...gape(0.5, 0.44, 0.72),
            ...lid(0, 0.35),
            ...wings(-0.75, -1.0, -0.1),
            smear: { tall: -0.75, wide: -0.3 },
            glow: { tall: -0.2, wide: -0.1 },
            body: { x: -4, wide: 0.12, tall: -0.1 },
            nearEar: { turn: -1.3 },
            tongue: { wide: -0.3 },
          },
        },
      ],
    },
    // It snaps shut on nothing, goes over, and hangs in the air by its wings.
    rest: {
      pose: {
        ...AWAY,
        ...gape(-0.05, -0.05, 0.4),
        ...lid(0.7),
        ...wings(-0.5, -0.5),
        body: { x: 12, y: 6, turn: 0.5, wide: 0.06, tall: -0.14 },
        nearEar: { turn: 0.6 },
        tongue: { wide: -0.9 },
      },
      steps: 3,
      next: [
        {
          after: 8,
          steps: 14,
          ease: overshoot,
          pose: {
            ...AWAY,
            ...gape(0.06, 0.34, 0.5),
            ...lid(0.25, -0.2),
            ...wings(0.5, 0.35),
            body: { x: 0, y: 12, turn: 0.12 },
            nearEar: { turn: -1.5 },
            tongue: { turn: 0.8, wide: -0.05 },
          },
        },
      ],
    },
    // Its teeth are in the stone, and all the rest of it runs into that from behind.
    "rest stuck": {
      pose: {
        ...AWAY,
        ...gape(0.5, 0.46, 0.45),
        ...lid(-0.95),
        ...wings(0.6, 0.4, 0.1),
        body: { x: 16, wide: -0.24, tall: 0.22 },
        nearEar: { turn: 0.9 },
        tongue: { wide: -0.8 },
      },
      steps: 2,
      next: [
        {
          after: 4,
          steps: 15,
          ease: overshoot,
          pose: {
            ...AWAY,
            ...gape(0.4, 0.36, 0.45),
            ...lid(-0.5, -0.25),
            ...wings(-1.55, -1.1),
            nearEar: { turn: 0.35 },
            tail: { turn: -0.35 },
            tongue: { wide: -0.6 },
          },
        },
      ],
    },
  },
  stirs: stirBiter,
  glow: { color: "#a03a6a", floor: "#ff9a8a" },
  splinters: [WINE, PAPER, WINE_HIGH, GOLD, PAPER_HIGH],
}
