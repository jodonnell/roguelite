import { ATTACKS, HAT_JUMPS, throwsOf } from "@/src/sim/foes/bridegoneAttacks"
import { isDown, KNOT } from "@/src/sim/foes/bridegoneFalls"
import type { Foe } from "@/src/sim/foes/foe"
import { clamp } from "@/src/sim/between"
import {
  alongLines,
  line,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { limb, soften } from "../glass/shapes"
import { mix } from "../between"
import { creep, easeOut, overshoot, thump } from "../pose"
import type { FoeGlass } from "./figure"
import { LORDLY } from "./flinch"

/** A morning coat that has seen a hundred years of rain, and was white once. */
const COAT = "#f3e6cc"
const COAT_DEEP = "#7a58c0"
const COAT_HIGH = "#fffbe4"
/** What is left of the night in which he ran: his trousers and his hat. */
const DUSK = "#5672d0"
const DUSK_LIGHT = "#7c9ae6"
const LINING = "#f0ac34"
const LINING_DEEP = "#9a3c6a"
const LINING_HIGH = "#fff0b0"
const FACE = "#ecd4e0"
const FLOWER = "#ffb02e"
const NIGHT = "#1a0a2c"
const LEAD = { outer: 6 }
/** He is drawn so much larger than his parts are. The rules know him by this size too. */
const SCALE = 0.88

const coat = (strokes: readonly Stroke[] = [], round = 10) => ({
  depth: 0.55,
  deep: COAT_DEEP,
  high: COAT_HIGH,
  round,
  hatch: 0.08,
  strokes,
})
const lining = (strokes: readonly Stroke[] = [], round = 7) => ({
  deep: LINING_DEEP,
  high: LINING_HIGH,
  round,
  strokes,
})
const dusk = (strokes: readonly Stroke[] = [], round = 9) => ({
  deep: "#24126a",
  high: "#dcecff",
  round,
  strokes,
})
const stripe = (points: readonly number[]) =>
  line(points, 2.6, { paint: "#dcd6ff", width: [2.4], strength: 0.75 })

/** Striped trousers, as wide as one wore them a hundred years ago. */
const thigh: Glass = [
  {
    points: limb([0, -4, 2, 22, 0, 50], [17, 14, 10]),
    colors: [DUSK],
    light: 1.2,
    ...LEAD,
    painted: dusk([
      stripe([-8, 0, -5, 24, -4, 48]),
      stripe([5, 0, 7, 24, 4, 48]),
    ]),
  },
]
/** They are too short by now, and so one sees his socks, which are no pair. */
const shin = (sock: string, isBare = false): Glass => [
  {
    points: isBare
      ? soften([-8, 20, 8, 20, 8, 36, 20, 40, 32, 40, 35, 48, 28, 53, -9, 53])
      : limb([0, 20, 0, 42], [7, 6.5]),
    colors: [sock],
    light: 1.35,
    outer: 4.5,
    painted: { deep: COAT_DEEP, high: COAT_HIGH },
  },
  {
    points: soften([-10, -4, 10, -4, 12, 12, 14, 29, 0, 26, -14, 30, -11, 12]),
    colors: [DUSK],
    light: 1.2,
    ...LEAD,
    painted: dusk([stripe([-4, 0, -6, 24]), stripe([4, 0, 6, 24])]),
  },
  // Dancing shoes, with toes that always point to the door.
  ...(isBare
    ? []
    : [
        {
          points: soften([
            -12, 38, 2, 35, 14, 40, 28, 45, 40, 38, 47, 30, 49, 40, 42, 51, 30,
            54, -12, 54,
          ]),
          colors: ["#6a4aa8"],
          light: 1.3,
          outer: 5,
          painted: {
            deep: "#2a1060",
            high: "#e4d0ff",
            round: 8,
            strokes: [
              line([-9, 49, 10, 50, 32, 49], 3),
              line([6, 42, 24, 46], 4, { paint: "light" }),
            ],
          },
        },
      ]),
]

/** All chest and no courage: broad at the shoulders, and gone at the waist. */
const body: Glass = [
  {
    points: soften([
      -15, 10, -17, -10, -25, -30, -35, -50, -29, -65, -8, -72, 14, -71, 31,
      -62, 34, -44, 26, -24, 17, -8, 17, 10, 0, 14,
    ]),
    colors: [COAT],
    light: 1.4,
    ...LEAD,
    painted: coat(
      [
        line([-25, -52, -14, -28, -11, 4], 3, { strength: 0.6 }),
        wash([-16, 4, 0, 7, 14, 4], 8, 0.35),
      ],
      12,
    ),
  },
  // His waistcoat, and two lapels that were ironed by somebody who loved him.
  {
    points: [-4, -64, 22, -62, 22, -40, 15, -16, 9, 2, 1, -14, -4, -40],
    colors: [LINING],
    light: 1.3,
    outer: 4.5,
    painted: lining(
      [-40, -27, -14].map((y) => spot(round(9, y, 2.8), "#8a3c5a")),
      7,
    ),
  },
  {
    points: [-5, -71, 4, -64, 4, -40, 6, -14, -12, -34, -20, -50, -14, -55, -18, -62], // prettier-ignore
    colors: ["#fffaf0"],
    light: 1.35,
    outer: 4,
    painted: coat([], 6),
  },
]

/**
 * One of his two tails, as long as a swallow's, and lined with gold. It lies along the x
 * axis, as it bends.
 */
const tail = (isNear: boolean): Glass => [
  {
    points: soften([
      -6, -11, 20, -17, 46, -20, 70, -15, 90, -2, 70, 2, 58, 13, 42, 17, 20, 15,
      -6, 11,
    ]),
    colors: isNear ? [COAT, LINING] : [LINING, "#d88a2c"],
    light: isNear ? 1.3 : 1.05,
    cut: (x, y) => (y > 5 - x * 0.05 ? 1 : 0),
    inner: 3.2,
    ...LEAD,
    painted: isNear
      ? coat([line([4, -8, 36, -12, 72, -7], 3, { strength: 0.5 })], 9)
      : lining([line([4, -6, 36, -9, 72, -5], 3, { strength: 0.6 })]),
  },
]

const sleeve: Glass = [
  {
    points: limb([0, -4, 1, 18, 0, 42], [15, 12, 10]),
    colors: [COAT],
    light: 1.36,
    ...LEAD,
    painted: coat([line([-8, 30, 1, 34, 9, 30], 2.6, { strength: 0.6 })], 9),
  },
]
const fore: Glass = [
  {
    points: soften([-9, -5, 9, -5, 12, 12, 15, 27, -15, 28, -11, 12]),
    colors: [COAT],
    light: 1.36,
    ...LEAD,
    painted: coat([], 8),
  },
  {
    points: [-15, 23, 15, 22, 16, 33, -16, 34],
    colors: [LINING],
    light: 1.35,
    outer: 4.5,
    painted: lining([spot(round(9, 28, 2.8), "#8a3c5a")], 4),
  },
]

const GLOVE = {
  colors: ["#fff6e0"],
  light: 1.35,
  painted: { deep: COAT_DEEP, high: COAT_HIGH, round: 7 },
}
const finger = (points: readonly number[], wide = 4.6) => ({
  ...GLOVE,
  points: soften(limb(points, [wide, wide, wide * 0.8])),
  outer: 4,
})
/** White gloves, and most of what he says is said with them. Each points down from its wrist. */
const HANDS = {
  fist: [
    {
      ...GLOVE,
      points: soften([-9, -3, 9, -3, 16, 9, 13, 22, 5, 29, -5, 29, -13, 20]),
      outer: 5,
      painted: {
        ...GLOVE.painted,
        strokes: [line([-3, 27, -2, 17], 2.6), line([5, 27, 5, 17], 2.6)],
      },
    },
  ],
  spread: [
    finger([-3, 12, -14, 24, -20, 35]),
    finger([0, 12, -4, 30, -6, 43]),
    finger([3, 12, 7, 30, 9, 42]),
    finger([6, 9, 18, 18, 27, 24]),
    {
      ...GLOVE,
      points: soften([-9, -3, 9, -3, 13, 9, 9, 21, -7, 21, -12, 10]),
      outer: 4.5,
    },
  ],
} satisfies Record<string, Glass>

/** A long face with a long nose, which has always come round the corner first. */
const head: Glass = [
  // A collar like two doors that won't shut behind him any more.
  {
    points: [-25, -6, -13, 2, 2, 12, 17, 2, 29, -8, 25, 15, 3, 21, -21, 17],
    colors: ["#fffaf0"],
    light: 1.35,
    outer: 5,
    painted: coat([line([2, 12, 2, 20], 3)], 6),
  },
  {
    points: soften([
      -20, -40, 18, -42, 25, -31, 41, -25, 53, -14, 49, -7, 32, -9, 23, -6, 21,
      4, 9, 13, -7, 11, -18, -3, -24, -22,
    ]),
    colors: [FACE],
    light: 1.28,
    ...LEAD,
    painted: {
      deep: "#7a5cc0",
      high: "#fffbe8",
      round: 13,
      strokes: [
        // The tip of it is always cold.
        wash([44, -18, 50, -12], 8, 0.5, "#f08a78"),
        line([27, -13, 36, -13, 42, -11], 2.8),
        line([-19, -20, -15, -25, -12, -18, -16, -13], 2.8),
      ],
    },
  },
  ...([-1, 1] as const).map((side) => ({
    points: soften([2, 14, 2 + side * 19, 6, 2 + side * 21, 25, 2, 19]),
    colors: [LINING],
    light: 1.35,
    outer: 4,
    painted: lining([line([2 + side * 5, 16, 2 + side * 14, 14], 2.4)], 5),
  })),
]

/** A hat that was a stovepipe in earnest: it has a seam, a bend, and it smokes. */
const hat: Glass = [
  {
    points: soften([
      -25, 3, -25, -18, -29, -34, -39, -52, -20, -58, 2, -61, 23, -59, 22, -38,
      24, -18, 26, 3, 0, 7,
    ]),
    colors: [DUSK, DUSK_LIGHT],
    light: 1.2,
    cut: alongLines([-50, -34, 0, -31, 40, -38]),
    inner: 4,
    ...LEAD,
    painted: dusk(
      [
        line([13, -22, 11, -38, 12, -53], 6, { paint: "light" }),
        line([-15, -20, -18, -34, -27, -52], 3, { strength: 0.6 }),
        ...[-24, -38, -48].map((y) =>
          spot(round(-5 + (y + 20) * 0.12, y, 2.8), "ink"),
        ),
      ],
      17,
    ),
  },
  {
    points: [-25, -17, 0, -12, 25, -18, 26, -3, 0, 3, -26, -2],
    colors: [LINING],
    light: 1.35,
    outer: 4.5,
    painted: lining([], 5),
  },
  {
    points: soften([
      -47, -9, -30, -3, 0, 0, 30, -4, 47, -11, 45, 2, 27, 9, 0, 11, -28, 9, -45,
      4,
    ]),
    colors: [DUSK],
    light: 1.25,
    outer: 5.5,
    painted: dusk([line([10, 4, 38, -2], 4, { paint: "light" })], 6),
  },
]

const eyesIn = (look: Look): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 11 + 8,
        y: -2,
        size: side < 0 ? 10 : 9,
        color: "#ffc23a",
        high: "#fff8c0",
        inward: side < 0 ? 1 : -1,
        dark: NIGHT,
      },
      look,
    ),
  )

/** All that he doesn't say is in his whiskers. */
const whiskers = (from: number, tip: number, curl = 0): Glass => [
  {
    points: [
      ...limb(
        [2, 0, -10, from, -23, tip, -32, tip - curl, -28, tip - curl * 1.8],
        [5.6, 7, 5, 3.4, 1.6],
      ),
    ],
    colors: ["#8a5ac8"],
    light: 1.2,
    outer: 3.6,
    painted: { deep: "#3a1a80", high: "#e8d0ff", round: 4 },
  },
  {
    points: [
      ...limb(
        [2, 0, 14, from, 27, tip, 36, tip - curl, 32, tip - curl * 1.8],
        [5.6, 7, 5, 3.4, 1.6],
      ),
    ],
    colors: ["#8a5ac8"],
    light: 1.2,
    outer: 3.6,
    painted: { deep: "#3a1a80", high: "#e8d0ff", round: 4 },
  },
]
const WHISKERS = {
  sad: whiskers(3, 15),
  proud: whiskers(3, 1, 11),
  stiff: whiskers(-1, -2),
  fright: whiskers(-5, -15),
}

const flower: Glass = [
  ...Array.from({ length: 5 }, (_, i) => {
    const turn = (i / 5) * Math.PI * 2 - 1.3
    return {
      points: round(Math.cos(turn) * 7, Math.sin(turn) * 7, 6.4),
      colors: [FLOWER],
      light: 1.45,
      outer: 3.6,
      painted: { deep: "#c0601e", high: "#fff6b0", round: 5 },
    }
  }),
  {
    points: round(0, 0, 4),
    colors: ["#fff2c0"],
    light: 1.5,
    outer: 2.6,
    painted: {},
  },
]

/** The dark of an open mouth, with what is left of his manners above it. */
const mouth = (wide: number, high: number, isYelling: boolean): Glass => [
  {
    points: soften([
      -wide,
      -4,
      wide,
      -5,
      wide * 1.15,
      high * 0.5,
      wide * 0.6,
      high + 5,
      -wide * 0.5,
      high + 6,
      -wide * 1.1,
      high * 0.5,
    ]),
    colors: [FACE],
    light: 1.25,
    outer: 4.5,
    painted: { deep: "#7a5cc0", high: "#fffbe8", round: 6 },
  },
  {
    points: soften([
      -wide * 0.72,
      -2,
      wide * 0.74,
      -3,
      wide * 0.8,
      high * 0.5,
      wide * 0.3,
      high,
      -wide * 0.4,
      high,
      -wide * 0.8,
      high * 0.5,
    ]),
    colors: ["#4a1440"],
    light: 0.7,
    outer: 2.6,
    painted: {
      strokes: isYelling
        ? [
            spot(round(0, high * 0.84, wide * 0.44, high * 0.26), "#e8707a"),
            spot(
              [-wide * 0.6, -2, wide * 0.6, -3, wide * 0.5, 5, -wide * 0.5, 5],
              "#fff8e6",
            ),
          ]
        : [spot(round(0, high * 0.8, wide * 0.4, high * 0.2), "#e8707a")],
    },
  },
]
const MOUTHS = {
  gasp: mouth(9, 15, false),
  yell: mouth(15, 29, true),
  grit: [
    {
      points: soften([-14, -3, 15, -4, 17, 8, 12, 15, -11, 16, -16, 7]),
      colors: ["#fff8e6"],
      light: 1.3,
      outer: 4.5,
      painted: {
        deep: "#a890d8",
        high: "#fffef4",
        round: 5,
        strokes: [
          line([-15, 6, 16, 5], 2.4),
          ...[-7, 1, 8].map((x) => line([x, -2, x, 15], 2.2)),
        ],
      },
    },
  ],
} satisfies Record<string, Glass>

/** An old boot out of his coat, far too large for it. */
const boot: Glass = [
  {
    points: soften([
      -14, -6, 16, -8, 17, 16, 24, 27, 46, 34, 52, 46, 48, 56, -14, 56, -17, 26,
    ]),
    colors: ["#f0783c"],
    light: 1.35,
    ...LEAD,
    painted: {
      deep: "#8a2f5c",
      high: "#ffe6a8",
      round: 11,
      strokes: [
        line([2, 8, 12, 12], 3),
        line([3, 18, 15, 22], 3),
        line([36, 38, 46, 46], 4, { paint: "light" }),
      ],
    },
  },
  {
    points: [-18, 52, 54, 50, 55, 62, 14, 62, 12, 58, 0, 58, -2, 65, -18, 65],
    colors: ["#7a4ab0"],
    light: 1.2,
    outer: 4.5,
    painted: { deep: "#2a1060", high: "#e4d0ff", round: 4 },
  },
  {
    points: soften([-18, -12, 19, -14, 20, -2, -17, 1]),
    colors: [LINING],
    light: 1.35,
    outer: 4.5,
    painted: lining([], 4),
  },
]
/** His good slipper: white, with a buckle and a heel, and it shines. */
const slipper: Glass = [
  {
    points: soften([
      -13, 6, 2, 3, 16, 14, 34, 19, 48, 12, 52, 20, 44, 34, 30, 37, 0, 31, -4,
      42, -14, 42,
    ]),
    colors: ["#fffaf0"],
    light: 1.55,
    outer: 5,
    painted: { deep: "#8a78d8", high: "#fffef0", round: 8 },
  },
  {
    points: round(17, 20, 6.4),
    colors: [FLOWER],
    light: 1.5,
    outer: 3.4,
    painted: {},
  },
]

/** A bow of glass, from thin to wide, that something leaves behind it for an instant. */
const sweep = (
  [x, y]: readonly [number, number],
  far: number,
  wide: number,
  from: number,
  to: number,
  colors: readonly string[],
  flat = 1,
): Glass => {
  const turns = Array.from({ length: 15 }, (_, i) => i / 14)
  const at = (part: number, out: number) => {
    const turn = from + (to - from) * part
    return [x + Math.cos(turn) * out, y + Math.sin(turn) * out * flat]
  }
  const thick = (part: number) => wide * Math.sin(part ** 1.6 * Math.PI * 0.92)
  return [
    {
      points: [
        ...turns.flatMap((part) => at(part, far)),
        ...turns.toReversed().flatMap((part) => at(part, far - thick(part))),
      ],
      colors,
      light: 1.5,
      cut: (px, py) =>
        Math.hypot(px - x, (py - y) / flat) > far - wide * 0.4 ? 0 : 1,
      outer: 3.4,
      inner: 2.4,
      painted: { deep: "#c8742c", high: "#fffbe0", round: 7 },
    },
  ]
}

/** The same of something that goes straight on. */
const streak = (
  [fromX, fromY]: readonly [number, number],
  [toX, toY]: readonly [number, number],
  wide: number,
  colors: readonly string[],
): Glass => {
  const far = Math.hypot(toX - fromX, toY - fromY)
  const [dx, dy] = [(toX - fromX) / far, (toY - fromY) / far]
  const at = (along: number, aside: number) => [
    fromX + dx * far * along - dy * wide * aside,
    fromY + dy * far * along + dx * wide * aside,
  ]
  return [
    {
      points: [
        ...at(0, 0),
        ...at(0.45, -0.34),
        ...at(1, -0.5),
        ...at(0.92, 0),
        ...at(1, 0.5),
        ...at(0.5, 0.26),
      ],
      colors,
      light: 1.45,
      cut: (x, y) => ((x - fromX) * -dy + (y - fromY) * dx > 0 ? 1 : 0),
      outer: 3.4,
      inner: 2.4,
      painted: { deep: "#6a4ac0", high: "#fffbe0", round: 8 },
    },
  ]
}

/** His legs as he runs at somebody: so many that they are a window of their own. */
const wheel: Glass = [
  ...Array.from({ length: 5 }, (_, i) => {
    const way = (i / 5) * Math.PI * 2
    const [c, s] = [Math.cos(way), Math.sin(way)]
    const turned = (points: readonly number[]) =>
      points.map((value, j) =>
        j % 2 ? points[j - 1] * s + value * c : value * c - points[j + 1] * s,
      )
    return [
      {
        points: turned(soften(limb([0, 0, 18, 7, 42, 0], [15, 12, 9]))),
        colors: [DUSK],
        light: 1.2,
        outer: 4.5,
        painted: dusk([
          line(turned([6, -4, 20, 2, 38, -4]), 2.6, {
            paint: "#dcd6ff",
            strength: 0.75,
          }),
        ]),
      },
      {
        points: turned(
          soften([
            38, -10, 52, -11, 57, 2, 60, 18, 55, 33, 44, 40, 50, 27, 46, 12, 38,
            9,
          ]),
        ),
        colors: ["#7a52c0"],
        light: 1.3,
        outer: 4.5,
        painted: { deep: "#2a1060", high: "#e4d0ff", round: 7 },
      },
      {
        points: turned([35, -9, 42, -10, 42, 9, 35, 8]),
        colors: [i % 2 ? FLOWER : "#b48af0"],
        light: 1.35,
        outer: 3,
        painted: {},
      },
    ]
  }).flat(),
  {
    points: round(0, 0, 15),
    colors: [DUSK_LIGHT],
    light: 1.25,
    outer: 4.5,
    painted: dusk([], 8),
  },
]

/** His own string, three times round his legs. */
const bonds: Glass = [-16, 0, 16].map((y) => ({
  points: limb([-19, y - 5, -6, y + 5, 8, y + 5, 20, y - 4], [3, 4, 4, 3]),
  colors: [FLOWER],
  light: 1.4,
  outer: 3.6,
  painted: { deep: "#a8501e", high: "#fff6b0", round: 4 },
}))

type Moves = "x" | "y" | "turn" | "wide" | "tall"
type Limb = readonly [upper: number, lower: number]
type Poses = FoeGlass["poses"]
type Pose = Poses[string]["pose"]

/**
 * How he stands. All is told as it is seen in the room, whatever it is fastened to: arms
 * and legs hang down at 0, and point ahead at 1.57, and tails swing out behind him the same.
 * The second number of a limb is how far it is bent.
 */
type Stance = Readonly<{
  x?: number
  /** How far he sinks. He never gets through the roof, so too much does no harm. */
  y?: number
  /** All of him is turned about his feet. */
  lean?: number
  wide?: number
  tall?: number
  /** His back is bent forward. */
  body?: number
  chest?: Readonly<{ x?: number; y?: number; tall?: number; wide?: number }>
  head?: number
  /** He looks behind him. */
  isTurned?: boolean
  near?: Limb
  far?: Limb
  nearLeg?: Limb
  farLeg?: Limb
  tails?: Limb
  hat?: Readonly<{ x?: number; y?: number; turn?: number }>
  /** How much longer than it is his near arm gets. */
  reach?: number
  farReach?: number
  /** How what he has in his hand is turned. */
  holds?: number
}>

const HEAD = 1.12
const stance = ({
  x = 0,
  y = 0,
  lean = 0,
  wide = 0,
  tall = 0,
  body = 0.04,
  chest = {},
  head = 0,
  isTurned = false,
  near = [-0.1, 0.35],
  far = [0.15, 0.4],
  nearLeg = [0.06, 0.06],
  farLeg = [-0.1, 0.04],
  tails = [0.06, 0.16],
  hat = {},
  reach = 0,
  farReach = 0,
  holds = 0,
}: Stance): Pose => {
  // His hand, and what is in it, stay as large as they are.
  const same = 1 / (1 + reach) - 1
  const farSame = 1 / (1 + farReach) - 1
  const back = { turn: body - lean, ...chest }
  return {
    all: { x, y, turn: lean, wide, tall },
    body: back,
    back,
    head: {
      turn: head - body,
      wide: isTurned ? -1 - HEAD : HEAD - 1,
      tall: HEAD - 1,
    },
    nearArm: { turn: -near[0] - body, tall: reach },
    farArm: { turn: -far[0] - body, tall: farReach },
    nearFore: { turn: -near[1] },
    farFore: { turn: -far[1] },
    nearThigh: { turn: -nearLeg[0] - lean },
    farThigh: { turn: -farLeg[0] - lean },
    nearShin: { turn: nearLeg[1] },
    farShin: { turn: farLeg[1] },
    nearTail: { turn: tails[0] - body },
    farTail: { turn: tails[1] - body },
    hat,
    nearHand: { tall: same },
    held: { turn: holds, tall: same },
    farHand: { tall: farSame },
    farHeld: { turn: holds, tall: farSame },
  }
}
const DEEP = 90

/** His hat is on again after it has jumped. */
const jumpOf = ({ mood, attack, moodSteps }: Foe): number => {
  if (mood !== "windup" || !(attack in ATTACKS)) return 0
  const since = moodSteps - (ATTACKS[attack].windupSteps - HAT_JUMPS)
  return since > 0 ? Math.sin(Math.min(1, since / 11) * Math.PI) : 0
}

/** What he does with his boots just now, one throw after the other. */
const HURLS_FOR = 7
const handlesBoots = (foe: Foe): string => {
  const throws = throwsOf(foe)
  const next = throws.findIndex((at) => at > foe.moodSteps)
  const since = foe.moodSteps - (throws[next - 1] ?? -99)
  if (since < HURLS_FOR || next < 0) return "boots"
  if (next < throws.length - 1) return "again"
  return throws[next] - foe.moodSteps > 14 ? "slips" : "sorry"
}

const isRunningAt = ({ attack, mood, flight }: Foe) =>
  attack === "feet" && mood === "strike" && !flight?.leap
const PUSHES_OFF = 4
const isWheel = (foe: Foe) => isRunningAt(foe) && foe.moodSteps > PUSHES_OFF

/** What he is up to, more closely than the rules say it. */
const actOf = (foe: Foe): string => {
  const { attack, mood, flight, vy } = foe
  const isFalling = vy > 2
  if (attack === "bolt")
    return flight?.leap
      ? isFalling
        ? "sink"
        : "leap"
      : flight?.isHugged
        ? "hug"
        : "bolt"
  if (attack === "boots" && mood === "strike") return handlesBoots(foe)
  if (attack === "spring" && mood === "strike")
    return isFalling ? "spring" : "soar"
  return attack
}

type Face = Readonly<{
  eyes: keyof typeof EYES
  whiskers: keyof typeof WHISKERS
  mouth?: keyof typeof MOUTHS
}>
const EYES = {
  wide: eyesIn("wide"),
  tired: eyesIn("tired"),
  angry: eyesIn("angry"),
  sly: eyesIn("sly"),
  shut: eyesIn("shut"),
  dazed: eyesIn("dazed"),
}
const STARTLED: Face = { eyes: "wide", whiskers: "fright", mouth: "gasp" }
const YELLS: Face = { eyes: "wide", whiskers: "fright", mouth: "yell" }
const GRIM: Face = { eyes: "angry", whiskers: "stiff" }
const STRAINS: Face = { eyes: "angry", whiskers: "stiff", mouth: "grit" }
const PROUD: Face = { eyes: "sly", whiskers: "proud" }
const SPENT: Face = { eyes: "tired", whiskers: "sad" }
const PANTS: Face = { ...SPENT, mouth: "gasp" }
const HURTS: Face = { eyes: "shut", whiskers: "fright", mouth: "grit" }
const DIZZY: Face = { eyes: "dazed", whiskers: "sad", mouth: "gasp" }

/** Each from a step of what he does on. */
type Faces = readonly (readonly [from: number, face: Face])[]
const FACES: Readonly<Record<string, Faces>> = {
  idle: [[0, SPENT]],
  "idle wake": [
    [0, SPENT],
    [34, { eyes: "wide", whiskers: "sad" }],
    [50, STARTLED],
    [60, YELLS],
  ],
  "idle crack": [[0, YELLS]],
  "idle bolt": [
    [0, YELLS],
    [16, { eyes: "wide", whiskers: "sad", mouth: "gasp" }],
  ],
  "idle hug": [[0, GRIM]],
  "idle leap": [[0, YELLS]],
  "idle sink": [[0, STARTLED]],
  "windup boots": [
    [0, STARTLED],
    [10, PROUD],
    [34, GRIM],
    [54, STRAINS],
  ],
  "strike boots": [[0, YELLS]],
  "strike again": [[0, STRAINS]],
  "strike slips": [[0, { eyes: "wide", whiskers: "sad" }]],
  "strike sorry": [[0, { eyes: "shut", whiskers: "sad", mouth: "grit" }]],
  "rest boots": [[0, STARTLED], [14, HURTS], [34, SPENT]], // prettier-ignore
  "windup feet": [
    [0, STARTLED],
    [10, GRIM],
    [40, STRAINS],
  ],
  "strike feet": [[0, YELLS]],
  "rest feet": [
    [0, YELLS],
    [20, PANTS],
  ],
  "windup bow": [
    [0, STARTLED],
    [12, PROUD],
  ],
  "strike bow": [[0, { eyes: "shut", whiskers: "proud" }]],
  "rest bow": [
    [0, { eyes: "shut", whiskers: "proud" }],
    [14, HURTS],
  ],
  "windup spring": [
    [0, YELLS],
    [16, { eyes: "wide", whiskers: "stiff" }],
    [40, STRAINS],
  ],
  "strike soar": [[0, { eyes: "angry", whiskers: "proud", mouth: "yell" }]],
  "strike spring": [[0, YELLS]],
  "rest spring": [
    [0, HURTS],
    [22, DIZZY],
  ],
  "windup string": [
    [0, { eyes: "sly", whiskers: "sad" }],
    [9, STRAINS],
    [44, GRIM],
  ],
  "strike string": [[0, { eyes: "angry", whiskers: "proud", mouth: "yell" }]],
  "rest string": [[0, DIZZY]],
  "rest pant": [
    [0, PANTS],
    [44, { eyes: "wide", whiskers: "sad" }],
    [64, PANTS],
  ],
  "rest tripped": [
    [0, YELLS],
    [2, HURTS],
    [16, DIZZY],
    [86, SPENT],
  ],
  "rest dropped": [
    [0, YELLS],
    [2, HURTS],
    [16, DIZZY],
    [86, SPENT],
  ],
  "rest booted": [
    [0, HURTS],
    [14, DIZZY],
  ],
  "rest tied": [
    [0, YELLS],
    [30, STRAINS],
    [60, YELLS],
    [90, STRAINS],
  ],
}
const faceOf = (foe: Foe): Face => {
  const faces = FACES[`${foe.mood} ${actOf(foe)}`] ?? FACES.idle
  return faces.findLast(([from]) => foe.moodSteps >= from)?.[1] ?? SPENT
}

/** Both hands are open when he is startled, and as he falls. */
const handOf = (foe: Foe, isNear: boolean): keyof typeof HANDS => {
  const act = `${foe.mood} ${actOf(foe)}`
  const { moodSteps } = foe
  const isShown =
    /crack|leap|sink|soar|strike spring|rest feet|rest spring/.test(act) ||
    (act === "idle wake" && moodSteps > 50) ||
    (act === "rest boots" && (isNear || moodSteps < 12)) ||
    (isDown(foe) && foe.attack !== "tied") ||
    (act === "windup boots" && !isNear) ||
    (act.endsWith("bow") && isNear) ||
    act === "windup spring"
  return isShown ? "spread" : "fist"
}

/** From when on he has a boot out of his coat, and his hat in his hand. */
const FINDS_BOOT = 20
const LIFTS_HAT = 13
const isBareheaded = ({ attack, mood, moodSteps }: Foe) =>
  attack === "bow" &&
  (mood === "windup" ? moodSteps >= LIFTS_HAT : moodSteps < 38)
const holdsWhat = (foe: Foe): string | undefined => {
  const act = `${foe.mood} ${actOf(foe)}`
  if (act === "windup boots")
    return foe.moodSteps >= FINDS_BOOT ? "boot" : undefined
  if (act === "strike again") return "boot"
  return act === "strike sorry" ? "slipper" : undefined
}
/** He threw the slipper off his own foot. */
const isBarefoot = (foe: Foe) => {
  const act = `${foe.mood} ${actOf(foe)}`
  return act === "strike sorry" || act === "rest boots"
}

/** From his feet to his hip, from there to his shoulder, and from that to his hand. */
const HIP = 98
const BACK = 48
const REACH = 90
/** How far he bends over the string as he hauls at it, and that he leans against it later. */
const bendOf = ({ mood, moodSteps }: Foe, way: number): number => {
  if (mood === "strike") {
    const begins = clamp(moodSteps / 12, 0, 1)
    return mix(1.2, -0.42 * Math.sin(way), easeOut(begins))
  }
  const hauls = easeOut(clamp(moodSteps / 30, 0, 1)) * 0.75
  const heaves = clamp((moodSteps - 10) / 8, 0, 1)
  const pulls = Math.sin(moodSteps / 4.2) * 0.1 * heaves
  return hauls + pulls + easeOut(clamp((moodSteps - 38) / 32, 0, 1)) * 0.45
}
/** And his hip goes ahead of his feet. */
const leadOf = ({ mood, moodSteps }: Foe) =>
  mood === "strike"
    ? 38 * (1 - clamp(moodSteps / 12, 0, 1))
    : 38 * clamp((moodSteps - 10) / 55, 0, 1)
const shoulderOf = (foe: Foe, way: number) => {
  const bend = bendOf(foe, way)
  const hip = foe.mood === "strike" ? HIP - 6 : HIP - leadOf(foe) * 0.75
  return {
    x: foe.x + (leadOf(foe) + Math.sin(bend) * BACK) * SCALE * foe.facing,
    y: foe.y - (hip + Math.cos(bend) * BACK) * SCALE,
  }
}
/**
 * The way from his shoulder to his kettles: ahead of him at 1.57, and on over his head and
 * behind him, without a jump on top.
 */
const wayToKettles = ({ x, y, facing, mood, flight }: Foe): number => {
  if (!flight) return 0
  const { kettles } = flight
  const ahead = (kettles.x - x) * facing
  const way = Math.atan2(ahead, kettles.y - 30 - y + (HIP + BACK) * SCALE)
  return mood === "strike" && way > 0 ? way - Math.PI * 2 : way
}
/** Where his hand is while he has the string in it, and how much he has it. */
export const handOnString = (foe: Foe) => {
  const isHolding =
    foe.attack === "string" && (foe.mood === "strike" || foe.mood === "windup")
  if (!isHolding) return null
  const part = foe.mood === "strike" ? 1 : clamp((foe.moodSteps - 4) / 8, 0, 1)
  const way = wayToKettles(foe)
  const { x, y } = shoulderOf(foe, way)
  return {
    part,
    x: x + Math.sin(way) * REACH * SCALE * foe.facing,
    y: y + Math.cos(way) * REACH * SCALE,
  }
}

/** How high the string is tied to him: it goes down as he falls. */
export const knotOf = (foe: Foe): number =>
  isDown(foe) ? mix(KNOT, 30, clamp(foe.moodSteps / 6, 0, 1)) : KNOT

const SWEEPS = {
  hurl: sweep([6, -140], 118, 44, -2.5, 0.5, ["#ffb08a", "#fff6e0"]),
  drop: streak([-96, -290], [14, -50], 104, [LINING, COAT]),
  bow: sweep([0, -78], 186, 52, 2.9, 0.1, [LINING, COAT], 0.4),
}
const isHurling = (foe: Foe): boolean =>
  foe.mood === "strike" &&
  actOf(foe) === "boots" &&
  throwsOf(foe).some((at) => foe.moodSteps >= at && foe.moodSteps < at + 3)
/** As he has just begun to come down. */
const isDropping = (foe: Foe) =>
  foe.mood === "strike" &&
  actOf(foe) === "spring" &&
  foe.vy > 8 &&
  foe.vy < 11.5
const isBowing = ({ attack, mood, moodSteps }: Foe) =>
  attack === "bow" && mood === "strike" && moodSteps < 5

/** He lies flat on his face, and gets up again at last: first his seat, and then the rest. */
const flat = (lasts: number): Poses[string] => ({
  // In the air, with all that he has stretched out ahead.
  pose: stance({
    lean: 1.25,
    x: -60,
    y: -20,
    body: 1.35,
    head: 0.8,
    near: [2.3, 0.1],
    far: [1.9, 0.2],
    nearLeg: [-1.9, 0.2],
    farLeg: [-1.3, 0.7],
    tails: [2.1, 2.6],
    hat: { x: 8, y: -24, turn: 0.4 },
  }),
  steps: 7,
  next: [
    {
      after: 1,
      pose: stance({
        lean: 1.5,
        x: -84,
        y: DEEP,
        body: 1.56,
        head: 1.45,
        near: [2.1, -0.3],
        far: [1.8, 0.5],
        nearLeg: [-1.5, 1.5],
        farLeg: [-1.5, 1],
        tails: [1.7, 2.2],
        hat: { x: 16, y: -30, turn: 0.7 },
      }),
      steps: 5,
      ease: thump,
    },
    {
      after: 9,
      pose: stance({
        lean: 1.5,
        x: -84,
        y: DEEP,
        body: 1.56,
        head: 1.2,
        near: [2, -0.5],
        far: [1.4, 0.5],
        nearLeg: [-1.56, 0.2],
        farLeg: [-1.5, 0.1],
        tails: [1.45, 1.5],
        hat: { x: 20, y: -18, turn: 0.55 },
      }),
      steps: 10,
      ease: thump,
    },
    {
      after: lasts - 30,
      pose: stance({
        x: -20,
        y: DEEP,
        body: 1.75,
        head: 1,
        near: [0.9, 0.3],
        far: [0.6, 0.5],
        nearLeg: [0.5, 1.5],
        farLeg: [-0.3, 1],
        tails: [1.2, 1.5],
        hat: { x: 6, y: -6, turn: 0.3 },
      }),
      steps: 14,
      ease: easeOut,
    },
    {
      after: lasts - 13,
      pose: stance({
        y: 30,
        body: 0.5,
        head: 0.1,
        near: [0.1, 0.5],
        far: [0.5, 1.9],
        nearLeg: [0.4, 0.6],
        farLeg: [0, 0.4],
        tails: [0.3, 0.5],
      }),
      steps: 12,
      ease: overshoot,
    },
  ],
})

const onlyIf =
  <Name extends string>(isSo: (foe: Foe) => boolean, name: Name) =>
  (foe: Foe) =>
    isSo(foe) ? name : undefined
const isOnLegs = (foe: Foe) => !isWheel(foe)
const DOWN = Math.PI / 2
const HANGS = [DOWN + 0.1, DOWN + 0.24, DOWN + 0.44] as const

/**
 * A bridegroom who has run over the roofs for a hundred years. His kettles and the string
 * are in `src/draw/kettles.ts`, as they have a place of their own.
 *
 * Each of his attacks begins with an outline of its own: as low and long as a ram, on one
 * leg with a boot far behind him, twice as high with his hat on his arm, as small as a
 * ball with two wings, and bent over a string. His hat jumps before he lets go.
 */
export const bridegone: FoeGlass = {
  /** His hat stays where it was for a moment, and his hands are up before he knows why. */
  takes: LORDLY,
  winces: ({ flung }) => ({
    body: { turn: flung() * 0.22 },
    back: { turn: flung() * 0.22 },
    head: { turn: flung(2) * 0.3 },
    hat: { y: -Math.abs(flung(3)) * 34, turn: -flung(4) * 0.5 },
    flower: { turn: flung(3) * 1.1 },
    whiskers: { y: -Math.abs(flung(2)) * 5 },
    nearArm: { turn: -Math.abs(flung(1)) * 0.9 },
    farArm: { turn: -Math.abs(flung(2)) * 1.1 },
    nearTail: { turn: flung(4) * 0.5 },
    farTail: { turn: flung(5) * 0.5 },
  }),
  scale: SCALE,
  scatters: 2,
  gives: 0.8,
  glow: { color: "#ffe2b0", floor: "#ffd890" },
  acts: actOf,
  parts: {
    hurl: {
      looks: { idle: SWEEPS.hurl },
      wears: onlyIf(isHurling, "idle"),
    },
    drop: {
      looks: { idle: SWEEPS.drop },
      wears: onlyIf(isDropping, "idle"),
    },
    // What is behind his legs turns as his body does.
    back: { at: [0, -98] },
    farTail: {
      on: "back",
      at: [-8, -12],
      late: 0.5,
      bends: HANGS,
      glass: tail(false),
    },
    farArm: {
      isLost: true,
      on: "back",
      at: [12, -48],
      late: 0.1,
      points: DOWN,
      glass: sleeve,
    },
    farFore: {
      isLost: true,
      on: "farArm",
      at: [0, 40],
      late: 0.14,
      points: DOWN,
      glass: fore,
    },
    // His hat goes into the hand behind his face, as that is what one is to see.
    farHeld: {
      on: "farFore",
      at: [0, 52],
      looks: { idle: hat },
      wears: onlyIf(isBareheaded, "idle"),
    },
    farHand: {
      on: "farFore",
      at: [0, 34],
      looks: { idle: HANDS.fist, ...HANDS },
      wears: (foe) => handOf(foe, false),
    },
    farThigh: {
      at: [6, -100],
      points: DOWN,
      looks: { idle: thigh },
      wears: onlyIf(isOnLegs, "idle"),
    },
    farShin: {
      on: "farThigh",
      at: [0, 48],
      points: DOWN,
      looks: { idle: shin(FLOWER) },
      wears: onlyIf(isOnLegs, "idle"),
    },
    wheel: {
      at: [0, -60],
      looks: { idle: wheel },
      wears: onlyIf(isWheel, "idle"),
    },
    nearThigh: {
      at: [-4, -100],
      points: DOWN,
      looks: { idle: thigh },
      wears: onlyIf(isOnLegs, "idle"),
    },
    nearShin: {
      on: "nearThigh",
      at: [0, 48],
      points: DOWN,
      looks: { idle: shin("#9a6ae0"), bare: shin("#9a6ae0", true) },
      wears: (foe) =>
        isBarefoot(foe) ? "bare" : isOnLegs(foe) ? "idle" : undefined,
    },
    bonds: {
      on: "nearThigh",
      at: [5, 40],
      looks: { idle: bonds },
      wears: onlyIf(({ attack }) => attack === "tied", "idle"),
    },
    body: { isLost: true, at: [0, -98], glass: body },
    nearTail: {
      on: "body",
      at: [-10, -14],
      isBehind: true,
      late: 0.55,
      bends: HANGS,
      glass: tail(true),
    },
    flower: {
      isLost: true,
      on: "body",
      at: [13, -46],
      hops: 0.2,
      glass: flower,
    },
    head: { isLost: true, on: "body", at: [3, -74], late: 0.08, glass: head },
    mouth: {
      on: "head",
      at: [15, 3],
      looks: { idle: MOUTHS.gasp, ...MOUTHS },
      wears: (foe) => faceOf(foe).mouth,
    },
    whiskers: {
      on: "head",
      at: [17, -4],
      looks: { idle: WHISKERS.sad, ...WHISKERS },
      wears: (foe) => faceOf(foe).whiskers,
    },
    eyes: {
      on: "head",
      at: [3, -21],
      blinks: true,
      looks: { idle: EYES.wide, hurt: EYES.shut, ...EYES },
      wears: (foe) => faceOf(foe).eyes,
    },
    hat: {
      on: "head",
      at: [-3, -40],
      hops: 0.45,
      looks: { idle: hat },
      wears: onlyIf((foe) => !isBareheaded(foe), "idle"),
    },
    nearArm: {
      isLost: true,
      on: "body",
      at: [-5, -48],
      late: 0.1,
      points: DOWN,
      glass: sleeve,
    },
    nearFore: {
      isLost: true,
      on: "nearArm",
      at: [0, 40],
      late: 0.14,
      points: DOWN,
      glass: fore,
    },
    held: {
      on: "nearFore",
      at: [0, 52],
      looks: { idle: boot, boot, slipper },
      wears: holdsWhat,
    },
    nearHand: {
      on: "nearFore",
      at: [0, 34],
      looks: { idle: HANDS.fist, ...HANDS },
      wears: (foe) => handOf(foe, true),
    },
    knot: {
      on: "body",
      at: [2, -26],
      looks: { idle: bonds },
      wears: onlyIf(({ attack }) => attack === "tied", "idle"),
    },
    sweep: {
      looks: { idle: SWEEPS.bow },
      wears: onlyIf(isBowing, "idle"),
    },
  },
  poses: {
    idle: { pose: stance({}), steps: 10 },
    // He sits on the roof, with his chin in his hand, and looks at the moon.
    "idle wake": {
      pose: stance({
        y: DEEP,
        body: 0.3,
        head: -0.3,
        near: [0.9, 2.4],
        far: [0.3, 0.2],
        nearLeg: [1.75, 1.3],
        farLeg: [1.45, 0.6],
        tails: [1.35, 1.5],
      }),
      steps: 1,
      next: [
        // Was that a door?
        {
          after: 38,
          pose: stance({
            y: DEEP,
            body: 0.05,
            head: 0.12,
            near: [0.7, 1.6],
            far: [-0.5, 0.1],
            nearLeg: [1.75, 1.3],
            farLeg: [1.5, 1.2],
            tails: [1.35, 1.5],
            hat: { y: -5 },
          }),
          steps: 9,
        },
        {
          after: 54,
          pose: stance({
            y: -34,
            body: -0.15,
            head: -0.1,
            near: [-2.4, 0.1],
            far: [2.2, 0.2],
            nearLeg: [0.9, 1.2],
            farLeg: [-0.7, 1.1],
            tails: [1.8, 2.3],
            hat: { y: -34, turn: -0.25 },
          }),
          steps: 7,
        },
        {
          after: 66,
          pose: stance({
            y: 40,
            body: -0.25,
            head: 0.1,
            near: [0.6, 1.7],
            far: [0.9, 1.6],
            nearLeg: [0.5, 1],
            farLeg: [-0.1, 0.9],
            tails: [0.4, 0.6],
          }),
          steps: 7,
          ease: thump,
        },
      ],
    },
    // All of him wants to go somewhere else, each part to another place.
    "idle crack": {
      pose: stance({
        y: -40,
        body: -0.2,
        head: -0.15,
        near: [-2.5, 0.1],
        far: [2.3, 0.2],
        nearLeg: [0.9, 0.5],
        farLeg: [-0.9, 0.5],
        tails: [1.9, 2.4],
        hat: { y: -38, turn: -0.3 },
      }),
      steps: 5,
      next: [
        {
          after: 9,
          pose: stance({
            y: DEEP,
            body: 0.5,
            head: 0.15,
            near: [0.3, 2],
            far: [0.7, 1.9],
            nearLeg: [0.9, 1.5],
            farLeg: [0.2, 1.3],
            tails: [0.3, 0.5],
            hat: { y: 5 },
          }),
          steps: 7,
          ease: thump,
        },
        {
          after: 19,
          pose: stance({
            y: 40,
            body: 0,
            head: 0,
            isTurned: true,
            near: [0.35, 2],
            far: [0.7, 1.9],
            nearLeg: [0.5, 0.9],
            farLeg: [-0.1, 0.8],
            tails: [0.3, 0.5],
          }),
          steps: 6,
        },
      ],
    },
    // One hand on his hat, and his nose first.
    "idle bolt": {
      pose: stance({
        body: 0.42,
        head: 0.1,
        near: [-0.3, 1.25],
        far: [2.35, 0.9],
        nearLeg: [0, 0],
        farLeg: [0, 0],
        tails: [1.25, 1.45],
        hat: { turn: -0.08 },
      }),
      steps: 5,
    },
    "idle hug": {
      pose: stance({
        body: 0.36,
        head: 0.1,
        near: [0.25, 1.05],
        far: [1.0, 1.0],
        nearLeg: [0, 0],
        farLeg: [0, 0],
        tails: [1.1, 1.3],
        hat: { turn: -0.08 },
      }),
      steps: 5,
    },
    // Over a gap as dancers leap, which he has learned for another day.
    "idle leap": {
      pose: stance({
        body: 0.15,
        head: -0.1,
        near: [-1.7, 0.1],
        far: [1.75, 0.1],
        nearLeg: [1.5, 0.15],
        farLeg: [-1.25, 0.35],
        tails: [1, 1.2],
        hat: { y: -6, turn: -0.12 },
      }),
      steps: 6,
    },
    "idle sink": {
      pose: stance({
        body: 0.2,
        head: 0.25,
        near: [-2.3, 0.1],
        far: [2.3, 0.2],
        nearLeg: [0.85, 0.3],
        farLeg: [-0.45, 0.9],
        tails: [2.3, 2.6],
        hat: { y: -20, turn: -0.1 },
      }),
      steps: 9,
    },
    // His hands on his knees, and all of him goes up and down.
    "rest pant": {
      pose: stance({
        y: 60,
        body: 0.95,
        head: 0.35,
        near: [0.35, -0.1],
        far: [0.55, -0.1],
        nearLeg: [0.55, 0.85],
        farLeg: [0.05, 0.55],
        tails: [0.5, 0.75],
        hat: { x: 2, turn: 0.1 },
      }),
      steps: 12,
      next: [
        // Is she there?
        {
          after: 44,
          pose: stance({
            y: 30,
            body: 0.28,
            head: -0.05,
            isTurned: true,
            near: [0.5, 1.9],
            far: [0.3, 0.4],
            nearLeg: [0.35, 0.5],
            farLeg: [0, 0.35],
            tails: [0.1, 0.25],
            hat: { y: -4 },
          }),
          steps: 8,
        },
        {
          after: 64,
          pose: stance({
            y: 60,
            body: 0.85,
            head: 0.4,
            near: [0.4, -0.1],
            far: [0.6, -0.1],
            nearLeg: [0.55, 0.85],
            farLeg: [0.05, 0.55],
            tails: [0.5, 0.75],
            hat: { x: 2, turn: 0.1 },
          }),
          steps: 12,
        },
      ],
    },
    rest: { pose: stance({ y: 30, body: 0.4, head: 0.2 }), steps: 10 },
    "windup boots": {
      pose: stance({
        y: -8,
        body: -0.1,
        head: 0,
        near: [0.8, 1.4],
        far: [0.9, 1.2],
        nearLeg: [0.1, 0.1],
        farLeg: [-0.1, 0.1],
        hat: { y: -10 },
      }),
      steps: 6,
      next: [
        // Deep into his coat, up to the elbow.
        {
          after: 8,
          pose: stance({
            y: 60,
            body: 0.55,
            head: 0.75,
            near: [-0.35, 2.3],
            far: [0.5, 2],
            nearLeg: [0.5, 0.8],
            farLeg: [-0.1, 0.6],
            tails: [0.35, 0.5],
          }),
          steps: 9,
        },
        // And there it is.
        {
          after: 20,
          pose: stance({
            y: 20,
            body: -0.12,
            head: -0.1,
            near: [2.0, 0.2],
            far: [0.9, 0.5],
            nearLeg: [0.3, 0.2],
            farLeg: [-0.2, 0.2],
            tails: [0.2, 0.4],
            holds: -0.4,
          }),
          steps: 7,
          ease: overshoot,
        },
        // On one leg, with the boot as far behind him as it goes.
        {
          after: 32,
          pose: stance({
            x: -14,
            y: 30,
            lean: -0.1,
            body: -0.62,
            head: -0.05,
            near: [4.3, 0.3],
            far: [1.75, 0.05],
            nearLeg: [1.75, 1.35],
            farLeg: [-0.05, 0.3],
            tails: [-0.25, 0.1],
            holds: -0.3,
          }),
          steps: 20,
          ease: easeOut,
        },
        {
          after: 54,
          pose: stance({
            x: -30,
            y: 40,
            lean: -0.16,
            body: -0.85,
            head: 0.05,
            near: [4.75, 0.2],
            far: [1.95, 0],
            nearLeg: [2.05, 1.1],
            farLeg: [0, 0.45],
            tails: [-0.4, 0],
            holds: -0.5,
          }),
          steps: 12,
        },
      ],
    },
    // All of him goes with it, and nearly too far.
    "strike boots": {
      pose: stance({
        x: 20,
        y: 70,
        body: 0.95,
        head: 0.35,
        near: [0.75, 0.05],
        far: [-1.1, 0.2],
        nearLeg: [0.95, 0.75],
        farLeg: [-0.85, 0.25],
        tails: [1.6, 2],
        hat: { x: 4, turn: 0.12 },
      }),
      steps: 4,
    },
    "strike again": {
      pose: stance({
        x: 2,
        y: 50,
        body: -0.4,
        head: 0,
        near: [3.7, 0.5],
        far: [1.5, 0.1],
        nearLeg: [0.9, 0.5],
        farLeg: [-0.3, 0.5],
        tails: [0.2, 0.5],
        holds: -0.3,
      }),
      steps: 6,
    },
    // No more boots. Then it has to be this one.
    "strike slips": {
      pose: stance({
        y: 50,
        body: 0.75,
        head: 0.7,
        near: [0.1, 0],
        far: [0.3, 0.05],
        nearLeg: [1.55, 1.65],
        farLeg: [0.1, 0.45],
        tails: [0.5, 0.75],
      }),
      steps: 9,
    },
    "strike sorry": {
      pose: stance({
        x: -16,
        y: 30,
        lean: -0.08,
        body: -0.6,
        head: 0.1,
        near: [3.9, 0.4],
        far: [1.8, 0.05],
        nearLeg: [1.5, 1.2],
        farLeg: [-0.05, 0.3],
        tails: [-0.2, 0.1],
        holds: -0.4,
      }),
      steps: 9,
    },
    // On one foot, with the cold one in his hands.
    "rest boots": {
      pose: stance({
        x: 22,
        y: 70,
        body: 1.05,
        head: 0.45,
        near: [0.55, 0.05],
        far: [-1.2, 0.2],
        nearLeg: [0.95, 0.7],
        farLeg: [-0.95, 0.3],
        tails: [1.7, 2.1],
      }),
      steps: 5,
      next: [
        {
          after: 12,
          pose: stance({
            body: 0.3,
            head: 0.15,
            near: [-1.5, 0.3],
            far: [0.6, 0.05],
            nearLeg: [1.95, 1.3],
            farLeg: [0.05, 0.2],
            tails: [0.2, 0.36],
          }),
          steps: 8,
        },
      ],
    },
    // He sees the door behind somebody, and lowers his hat like a ram.
    "windup feet": {
      pose: stance({
        y: -12,
        body: -0.18,
        head: -0.05,
        near: [0.7, 0.6],
        far: [0.9, 0.5],
        tails: [0.2, 0.4],
        hat: { y: -14 },
      }),
      steps: 6,
      next: [
        {
          after: 8,
          pose: stance({
            x: -10,
            y: DEEP,
            body: 1.15,
            head: 0.95,
            near: [-1.3, 0.3],
            far: [-0.9, 0.4],
            nearLeg: [0.95, 1.45],
            farLeg: [-0.55, 0.75],
            tails: [1.9, 2.3],
          }),
          steps: 13,
          ease: easeOut,
        },
        {
          after: 28,
          pose: stance({
            x: -34,
            y: DEEP,
            body: 1.3,
            head: 1.1,
            near: [-1.9, 0.2],
            far: [-1.6, 0.3],
            nearLeg: [1.2, 1.95],
            farLeg: [-0.95, 0.55],
            tails: [2.3, 2.75],
          }),
          steps: 24,
          ease: easeOut,
        },
        {
          after: 53,
          pose: stance({
            x: -84,
            y: DEEP,
            tall: -0.12,
            wide: 0.08,
            body: 1.5,
            head: 1.28,
            near: [-2.2, 0.1],
            far: [-1.9, 0.2],
            nearLeg: [1.35, 2.25],
            farLeg: [-1.25, 0.3],
            tails: [2.6, 3.05],
          }),
          steps: 11,
        },
      ],
    },
    "strike feet": {
      pose: stance({
        x: -30,
        y: 30,
        lean: 0.1,
        wide: 0.14,
        tall: -0.06,
        body: 1.25,
        head: 1.12,
        near: [-1.6, 0.1],
        far: [-1.3, 0.15],
        nearLeg: [1.2, 0.4],
        farLeg: [-1.2, 0.1],
        tails: [1.5, 1.75],
      }),
      steps: 3,
      next: [
        {
          after: PUSHES_OFF,
          pose: stance({
            x: -58,
            body: 1.28,
            head: 1.12,
            near: [-1.6, 0.1],
            far: [-1.3, 0.15],
            tails: [1.5, 1.75],
          }),
          steps: 5,
        },
      ],
    },
    // His heels hold, and the rest of him goes on.
    "rest feet": {
      pose: stance({
        x: 4,
        y: DEEP,
        lean: -0.18,
        body: -0.5,
        head: 0.1,
        near: [2.5, 0.3],
        far: [-0.9, 0.3],
        nearLeg: [1.15, 0.2],
        farLeg: [0.85, 0.15],
        tails: [-0.9, -0.5],
        hat: { x: 10, y: -12, turn: 0.35 },
      }),
      steps: 4,
      next: [
        {
          after: 13,
          pose: stance({
            x: 10,
            y: 30,
            body: 0.95,
            head: 0.5,
            near: [1.6, 0.3],
            far: [-1.4, 0.2],
            nearLeg: [0.75, 0.4],
            farLeg: [-0.5, 0.15],
            tails: [1.2, 1.5],
            hat: { x: 4, turn: 0.1 },
          }),
          steps: 9,
        },
        {
          after: 27,
          pose: stance({
            y: 60,
            body: 0.7,
            head: 0.45,
            near: [0.2, 0.1],
            far: [0.4, 0.1],
            nearLeg: [0.45, 0.75],
            farLeg: [0, 0.5],
            tails: [0.3, 0.5],
          }),
          steps: 10,
        },
      ],
    },
    // Somebody at his feet? One has manners. He gets as tall as he can, and twice that.
    "windup bow": {
      pose: stance({
        y: 20,
        body: 0.2,
        head: 0.45,
        far: [1.9, 1.75],
        near: [0.6, 0.6],
        hat: { y: -4 },
      }),
      steps: 9,
      next: [
        {
          after: LIFTS_HAT,
          pose: stance({
            tall: 0.05,
            body: -0.05,
            head: 0.15,
            far: [2.55, 0.05],
            farReach: 0.3,
            near: [-1.0, -0.2],
            nearLeg: [0.12, 0],
            farLeg: [-0.12, 0],
            tails: [0.35, 0.6],
            holds: Math.PI,
          }),
          steps: 18,
          ease: easeOut,
        },
        {
          after: 34,
          pose: stance({
            x: -6,
            tall: 0.12,
            body: -0.14,
            chest: { tall: 0.1 },
            head: 0.2,
            far: [2.75, 0],
            farReach: 0.6,
            near: [-1.6, -0.15],
            nearLeg: [0.2, 0],
            farLeg: [-0.1, 0],
            tails: [0.9, 1.3],
            holds: Math.PI - 0.15,
          }),
          steps: 22,
        },
        {
          after: 58,
          pose: stance({
            x: -14,
            tall: 0.16,
            body: -0.26,
            chest: { tall: 0.16 },
            head: 0.2,
            far: [2.95, 0],
            farReach: 0.75,
            near: [-1.9, -0.1],
            nearLeg: [0.3, 0],
            farLeg: [-0.06, 0],
            tails: [1.1, 1.6],
            holds: Math.PI - 0.4,
          }),
          steps: 12,
        },
      ],
    },
    "strike bow": {
      pose: stance({
        x: -24,
        y: DEEP,
        body: 1.62,
        chest: { tall: 0.1 },
        head: 1.5,
        far: [0.7, 0.1],
        farReach: 0.1,
        near: [-1.45, 0],
        nearLeg: [0.95, 0.1],
        farLeg: [-0.3, 1],
        tails: [1.75, 2.0],
        holds: 1.2,
      }),
      steps: 3,
    },
    // And now his back holds him there.
    "rest bow": {
      pose: stance({
        x: -18,
        y: DEEP,
        body: 1.6,
        chest: { x: 6 },
        head: 1.3,
        far: [0.9, 0.1],
        near: [-1.4, 0],
        nearLeg: [0.9, 0.1],
        farLeg: [-0.3, 1],
        tails: [1.2, 1.35],
        holds: 1.2,
      }),
      steps: 8,
      next: [
        {
          after: 14,
          pose: stance({
            y: 70,
            body: 1.45,
            chest: { x: 6 },
            head: 0.85,
            far: [0.35, 0.2],
            near: [-0.6, -1.6],
            nearLeg: [0.5, 0.6],
            farLeg: [-0.1, 0.55],
            tails: [0.9, 1.1],
            holds: 1.6,
          }),
          steps: 12,
        },
        {
          after: 38,
          pose: stance({
            y: 60,
            body: 0.9,
            head: 0.5,
            far: [1.9, 1.6],
            near: [-0.5, -1.3],
            nearLeg: [0.45, 0.7],
            farLeg: [-0.05, 0.5],
            tails: [0.5, 0.7],
          }),
          steps: 8,
        },
      ],
    },
    // It gives under him, and he rows with both arms. Then he folds up, all but two wings.
    "windup spring": {
      pose: stance({
        y: 10,
        lean: 0.12,
        body: 0.2,
        head: 0,
        near: [-1.7, 0.1],
        far: [1.6, 0.1],
        nearLeg: [0.5, 0.5],
        farLeg: [-0.5, 0.4],
        tails: [0.5, 0.9],
        hat: { y: -8 },
      }),
      steps: 6,
      next: [
        {
          after: 9,
          pose: stance({
            y: 10,
            lean: -0.14,
            body: -0.2,
            head: 0.1,
            near: [1.9, 0.1],
            far: [-1.6, 0.1],
            nearLeg: [0.7, 0.3],
            farLeg: [-0.2, 0.5],
            tails: [-0.3, 0.1],
            hat: { y: -5 },
          }),
          steps: 7,
        },
        {
          after: 18,
          pose: stance({
            y: DEEP + 20,
            body: 0.55,
            head: 0.3,
            near: [-1.4, -0.2],
            far: [1.5, 0.2],
            nearLeg: [1.7, 2.35],
            farLeg: [1.35, 2.2],
            tails: [1.9, 2.3],
          }),
          steps: 15,
        },
        {
          after: 36,
          pose: stance({
            y: DEEP + 30,
            tall: -0.14,
            wide: 0.12,
            body: 0.55,
            head: 0.3,
            near: [-1.85, -0.25],
            reach: 0.15,
            far: [1.9, 0.25],
            farReach: 0.15,
            nearLeg: [1.95, 2.6],
            farLeg: [1.6, 2.5],
            tails: [2.3, 2.7],
            hat: { y: 3 },
          }),
          steps: 16,
        },
        {
          after: 53,
          pose: stance({
            y: DEEP + 30,
            tall: -0.3,
            wide: 0.24,
            body: 0.6,
            head: 0.3,
            near: [-2.25, -0.3],
            reach: 0.3,
            far: [2.25, 0.3],
            farReach: 0.3,
            nearLeg: [2.05, 2.65],
            farLeg: [1.7, 2.6],
            tails: [2.5, 3],
          }),
          steps: 11,
        },
      ],
    },
    // As long as he gets.
    "strike soar": {
      pose: stance({
        lean: 0.28,
        tall: 0.16,
        wide: -0.08,
        body: 0.24,
        head: 0,
        near: [-2.75, 0],
        far: [2.6, 0],
        nearLeg: [-0.3, 0.1],
        farLeg: [-0.6, 0.2],
        tails: [0.45, 0.7],
      }),
      steps: 4,
      next: [
        {
          after: 13,
          pose: stance({
            lean: -0.1,
            body: 0.3,
            head: 0.2,
            near: [-1.8, 0.2],
            far: [2.1, 0.3],
            nearLeg: [1.7, 1.9],
            farLeg: [1.3, 1.8],
            tails: [1.6, 2],
            hat: { y: -10 },
          }),
          steps: 10,
        },
      ],
    },
    // And comes down with both soles first.
    "strike spring": {
      pose: stance({
        lean: -0.3,
        tall: 0.08,
        body: -0.25,
        head: 0.15,
        near: [-2.5, 0.1],
        far: [2.5, 0.1],
        nearLeg: [0.72, 0.05],
        farLeg: [0.42, 0.05],
        tails: [2.35, 2.8],
        hat: { y: -26, turn: -0.15 },
      }),
      steps: 7,
    },
    // His hat comes after him, and over his eyes.
    "rest spring": {
      pose: stance({
        y: DEEP + 20,
        tall: -0.16,
        wide: 0.1,
        body: 0.9,
        head: 0.35,
        near: [1.1, 0.1],
        far: [-0.9, 0.1],
        nearLeg: [1.75, 2],
        farLeg: [-0.1, 1.6],
        tails: [2, 2.5],
        hat: { y: 24 },
      }),
      steps: 3,
      next: [
        {
          after: 6,
          pose: stance({
            y: DEEP,
            body: 0.65,
            head: 0.25,
            near: [1.3, 0.3],
            far: [-1.1, 0.3],
            nearLeg: [1.3, 1.6],
            farLeg: [0.1, 1.3],
            tails: [0.9, 1.1],
            hat: { y: 20 },
          }),
          steps: 9,
          ease: overshoot,
        },
        {
          after: 24,
          pose: stance({
            y: 60,
            body: 0.4,
            head: 0.1,
            near: [-0.3, 0.3],
            far: [1.9, 1.4],
            nearLeg: [0.6, 0.9],
            farLeg: [-0.1, 0.7],
            tails: [0.4, 0.6],
            hat: { y: 4 },
          }),
          steps: 12,
        },
      ],
    },
    // He hauls them past his feet until they lie behind him. `stirs` leads his arms.
    "windup string": {
      pose: stance({
        y: 20,
        body: 0,
        head: 0.5,
        near: [0, 0],
        far: [0, 0.1],
        nearLeg: [0.3, 0.3],
        farLeg: [-0.3, 0.2],
      }),
      steps: 8,
      next: [
        {
          after: 12,
          pose: stance({
            y: DEEP,
            body: 0,
            head: 0.45,
            near: [0, 0],
            far: [0, 0.1],
            nearLeg: [1.1, 1],
            farLeg: [-0.7, 0.35],
            tails: [0.5, 0.8],
          }),
          steps: 24,
          ease: creep,
        },
        {
          after: 40,
          pose: stance({
            y: DEEP,
            body: 0,
            head: 0.35,
            near: [0, 0],
            far: [0, 0.1],
            nearLeg: [1.45, 1.35],
            farLeg: [-1.0, 0.2],
            tails: [0.8, 1.1],
          }),
          steps: 18,
        },
        {
          after: 59,
          pose: stance({
            y: DEEP,
            body: 0,
            head: 0.35,
            near: [0, 0],
            far: [0, 0.1],
            nearLeg: [1.6, 1.6],
            farLeg: [-1.15, 0.15],
            tails: [1, 1.4],
          }),
          steps: 11,
        },
      ],
    },
    "strike string": {
      pose: stance({
        y: 50,
        body: 0,
        head: 0,
        near: [0, 0],
        far: [0, 0.1],
        nearLeg: [0.55, 0.4],
        farLeg: [-0.5, 0.35],
        tails: [0.9, 1.2],
      }),
      steps: 20,
    },
    // The roof goes round by itself now.
    "rest string": {
      pose: stance({
        y: 50,
        body: 0.2,
        head: 0.25,
        near: [-1.2, 0.3],
        far: [-1, 0.4],
        nearLeg: [0.35, 0.5],
        farLeg: [-0.4, 0.3],
        tails: [0.5, 0.8],
        hat: { x: 5, turn: 0.25 },
      }),
      steps: 9,
    },
    "rest tripped": flat(110),
    "rest dropped": flat(110),
    // On his back like a beetle, and so he stays.
    "rest tied": {
      pose: stance({
        lean: -1.0,
        x: 60,
        y: -10,
        body: -0.9,
        head: -0.5,
        near: [0.4, 0.5],
        far: [0.6, 0.5],
        nearLeg: [1.9, 0.5],
        farLeg: [1.8, 0.5],
        tails: [0.8, 1.2],
        hat: { y: -20, turn: -0.4 },
      }),
      steps: 7,
      next: [
        {
          after: 1,
          pose: stance({
            lean: -1.45,
            x: 84,
            y: DEEP,
            body: -1.5,
            head: -1.1,
            near: [-1.45, 0.2],
            far: [-1.7, 0.3],
            nearLeg: [2.35, 0.3],
            farLeg: [2.2, 0.35],
            tails: [-1.85, -1.8],
            hat: { y: -22, x: -6, turn: -0.5 },
          }),
          steps: 6,
          ease: thump,
        },
      ],
    },
    // He sits there, and somebody has thrown his own shoe at him.
    "rest booted": {
      pose: stance({
        lean: -0.3,
        y: -10,
        body: -0.7,
        head: -0.6,
        near: [-1.6, 0.2],
        far: [1.6, 0.2],
        nearLeg: [1.2, 0.3],
        farLeg: [0.9, 0.3],
        tails: [-0.4, 0],
        hat: { y: -24, turn: -0.3 },
      }),
      steps: 4,
      next: [
        {
          after: 1,
          pose: stance({
            y: DEEP,
            body: -0.12,
            head: 0.15,
            near: [-0.6, 0.1],
            far: [0.5, 1.9],
            nearLeg: [1.5, 0.1],
            farLeg: [1.25, 0],
            tails: [1.35, 1.5],
            hat: { y: 10, turn: 0.15 },
          }),
          steps: 9,
          ease: thump,
        },
      ],
    },
  },
  stirs(moment) {
    const { foe, time } = moment
    const { attack, mood, moodSteps, flight } = foe
    // He counts as flying, so how far he has run is told by where he is.
    const run = foe.x * foe.facing
    const act = actOf(foe)
    const does = `${mood} ${act}`
    const more: Record<string, Partial<Record<Moves, number>>> = {}
    const add = (part: string, place: Moves, by: number) => {
      const at = (more[part] ??= {})
      at[place] = (at[place] ?? 0) + by
    }
    const wave = (pace: number, by: number, shift = 0) =>
      Math.sin(time / pace + shift) * by

    // He is never quite still: his flower nods, and his tails are moved by the night.
    add("flower", "turn", wave(30, 0.12))
    add("nearTail", "turn", wave(23, 0.05))
    add("farTail", "turn", wave(19, 0.06, 1))
    const jump = jumpOf(foe)
    add("hat", "y", -30 * jump)
    add("hat", "turn", -0.2 * jump)
    add("farHeld", "turn", 0.35 * jump)
    add("flower", "wide", 0.7 * jump)
    add("flower", "tall", 0.7 * jump)

    if (attack === "bolt" && !flight?.leap) {
      // High knees, and heels that nearly reach his coat.
      const stride = run / 54
      for (const [leg, shift] of [
        ["near", 0],
        ["far", Math.PI],
      ] as const) {
        const phase = stride + shift
        add(`${leg}Thigh`, "turn", -0.4 - Math.sin(phase) * 1.15)
        const folds = Math.max(0, Math.cos(phase - 0.35))
        add(`${leg}Shin`, "turn", 0.25 + folds * 1.75)
      }
      const beat = Math.cos(stride * 2)
      add("all", "y", -8 - beat * 9)
      add("body", "turn", beat * 0.07)
      add("back", "turn", beat * 0.07)
      add("head", "turn", -beat * 0.09)
      if (act === "bolt") add("nearArm", "turn", -Math.sin(stride) * 1.15)
      add("nearTail", "turn", Math.sin(stride * 2) * 0.2)
      add("farTail", "turn", Math.sin(stride * 2 + 0.9) * 0.24)
    }
    if (isRunningAt(foe)) {
      add("wheel", "turn", run / 46)
      const beat = Math.sin(run / 20)
      add("all", "y", beat * 4)
      add("nearTail", "turn", Math.sin(run / 26) * 0.16)
      add("farTail", "turn", Math.sin(run / 26 + 1) * 0.2)
      add("nearArm", "turn", Math.sin(run / 22) * 0.14)
    }
    if (does === "windup feet" && moodSteps > 12) {
      // He scrapes twice, and his hat goes down with it.
      const scrape = Math.max(0, Math.sin((moodSteps - 14) / 2.6))
      const isScraping = moodSteps < 46
      add("farThigh", "turn", isScraping ? scrape * -0.75 : 0)
      add("farShin", "turn", isScraping ? scrape * 0.5 : 0)
      add("body", "turn", isScraping ? scrape * 0.08 : 0)
      add("back", "turn", isScraping ? scrape * 0.08 : 0)
    }
    if (does === "windup bow" || does === "windup boots") {
      // It is hard to stand like that.
      const sways = clamp((moodSteps - 34) / 20, 0, 1)
      add("all", "turn", Math.sin(moodSteps / 4.5) * 0.022 * sways)
      add("nearHand", "turn", Math.sin(moodSteps / 3) * 0.2 * sways)
    }
    if (does === "windup spring") {
      const shakes = clamp((moodSteps - 34) / 26, 0, 1)
      add("nearArm", "turn", Math.sin(moodSteps * 1.3) * 0.07 * shakes)
      add("farArm", "turn", Math.sin(moodSteps * 1.3 + 1) * 0.07 * shakes)
      add("all", "tall", Math.sin(moodSteps / 3) * 0.02)
    }
    if (does === "windup string" || does === "strike string") {
      const way = wayToKettles(foe)
      const holds = handOnString(foe)?.part ?? 0
      const bend = bendOf(foe, way)
      add("all", "x", leadOf(foe))
      for (const part of ["body", "back"]) add(part, "turn", bend)
      for (const arm of ["nearArm", "farArm"])
        add(arm, "turn", -way * holds - bend)
      add("head", "turn", -bend * 0.9)
      if (mood === "strike") {
        const step = Math.sin(run / 20)
        add("nearThigh", "turn", step * 0.3)
        add("farThigh", "turn", -step * 0.3)
      }
    }
    if (does === "rest pant" || (does === "rest feet" && moodSteps > 27)) {
      // All of it comes up from his knees.
      const breath = Math.sin(time / 4.6)
      for (const part of ["body", "back"]) {
        add(part, "turn", breath * 0.1)
        add(part, "tall", breath * 0.06)
      }
      add("head", "turn", -breath * 0.05 + wave(4.6, 0.08, -0.8))
      add("nearArm", "turn", -breath * 0.1)
      add("farArm", "turn", -breath * 0.1)
      add("mouth", "tall", breath * 0.3)
    }
    if (does === "rest boots" && moodSteps > 12) {
      const hop = Math.abs(Math.sin((moodSteps - 12) / 4.1))
      add("all", "y", -24 * hop)
      add("nearShin", "turn", wave(2, 0.12))
      add("nearArm", "turn", wave(5, 0.3))
      add("nearTail", "turn", hop * 0.2)
      add("farTail", "turn", hop * 0.28)
    }
    if (does === "rest bow" && moodSteps > 14) {
      // Up? No.
      const tries = Math.max(0, Math.sin((moodSteps - 16) / 3.6))
      add("body", "turn", -tries * 0.16)
      add("back", "turn", -tries * 0.16)
      add("all", "x", wave(0.8, tries * 1.5))
    }
    if (does === "rest string") {
      const fades = Math.max(0, 1 - moodSteps / 60)
      const round = moodSteps / 6
      add("all", "turn", Math.sin(round) * 0.16 * fades)
      add("body", "turn", Math.sin(round + 0.8) * 0.16 * fades)
      add("back", "turn", Math.sin(round + 0.8) * 0.16 * fades)
      add("head", "turn", Math.sin(round + 1.7) * 0.3 * fades)
      add("nearThigh", "turn", Math.sin(round) * 0.25 * fades)
      add("farThigh", "turn", -Math.sin(round) * 0.25 * fades)
    }
    if (does === "idle crack") add("all", "x", wave(0.5, 2.5))
    if (does === "idle wake" && moodSteps < 38) {
      add("farShin", "turn", wave(9, 0.4))
      add("body", "tall", wave(18, 0.02))
      add("head", "turn", wave(18, 0.03, 0.5))
    }
    if (mood === "rest" && isDown(foe) && !flight?.leap) {
      if (act === "tied") {
        // It only gets tighter.
        const kicks = Math.max(0, Math.sin(moodSteps / 11))
        add("nearThigh", "turn", Math.sin(time / 2.6) * 0.2 * kicks)
        add("farThigh", "turn", Math.sin(time / 2.6) * 0.2 * kicks)
        add("nearShin", "turn", Math.sin(time / 2.6 + 1) * 0.25 * kicks)
        add("farShin", "turn", Math.sin(time / 2.6 + 1) * 0.25 * kicks)
        add("head", "turn", wave(7, 0.12))
      } else if (act === "booted") {
        add("head", "turn", wave(6, 0.16))
        add("body", "turn", wave(9, 0.06))
        add("back", "turn", wave(9, 0.06))
      } else if (moodSteps > 18 && moodSteps < 78) {
        // One foot still runs.
        const runs = Math.max(0, Math.sin(moodSteps / 9))
        add("nearShin", "turn", (0.5 + Math.sin(time / 2.4) * 0.5) * runs)
        add("body", "tall", wave(6, 0.02))
      }
    }
    return more
  },
  splinters: [COAT, LINING, FLOWER, DUSK_LIGHT, FACE],
}
