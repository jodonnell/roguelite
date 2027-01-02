import { line, type Painted, spot, type Stroke, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { disc, NIGHT, NO_LEAD } from "./pieces"

/*
 * What Dame Treble is cut from: three tubes of tin that slide into each other, as those
 * of a spyglass do. The topmost is her head, and tips back where a pipe has its mouth.
 */

export const TIN = "#a4c8e8"
export const GOLD = "#ffc640"
export const VIOLET = "#8460ee"
const SILK = "#b06cf0"
const IRON = "#6a84c6"
const WINE = "#8a2464"

const ofTin: Painted = {
  deep: "#3c2c8c",
  high: "#fff8dc",
  round: 24,
  grain: Math.PI / 2,
}
const ofGold: Painted = { deep: "#a8452e", high: "#fff6c0", round: 7 }
const ofSilk: Painted = { deep: "#28127a", high: "#f0b8ff", round: 9 }

type Tube = Readonly<{
  half: number
  from: number
  to: number
  x?: number
  strokes?: readonly Stroke[]
}>
/** A sheet of tin that was rolled up and soldered, and has been polished since. */
const tube = ({ half, from, to, x = 0, strokes = [] }: Tube): Glass[number] => {
  const [left, right] = [x - half, x + half]
  return {
    points: [left, from, right, from, right, to, left, to],
    isSharp: true,
    colors: [TIN],
    cut: (at) => (at < x - half * 0.45 ? 0 : 1),
    outer: 6,
    inner: 2.6,
    painted: {
      ...ofTin,
      hatch: 0.12,
      strokes: [
        wash(
          [
            right - 15,
            from + 8,
            right - 14,
            (from + to) / 2,
            right - 15,
            to - 8,
          ],
          7,
          0.7,
          "light",
        ),
        wash([left + 11, from, left + 11, to], 14, 0.4),
        ...strokes,
      ],
    },
  }
}

const band = (y: number, half: number, x = 0): Glass[number] => ({
  points: limb([x - half, y, x, y + 5, x + half, y], [6, 7.5, 6]),
  colors: [GOLD],
  light: 1.05,
  outer: 4.5,
  painted: {
    ...ofGold,
    round: 5,
    strokes: [
      line([x - half, y + 1, x, y + 6, x + half, y + 1], 2, { strength: 0.5 }),
    ],
  },
})

const lozenge = (x: number, y: number): Glass[number] => ({
  points: [x, y - 13, x + 9, y, x, y + 13, x - 9, y],
  isSharp: true,
  colors: [GOLD],
  light: 1.2,
  outer: 3,
  painted: { ...ofGold, round: 4 },
})

export const SKIRT_TOP = -124
/** The foot of a pipe is a cone, and the wind goes in at its point. */
export const skirt: Glass = [
  {
    points: [-43, -62, 43, -62, 41, -42, 12, 1, -12, 1, -41, -42],
    isSharp: true,
    colors: [TIN],
    outer: 5.5,
    inner: 2.6,
    painted: {
      ...ofTin,
      strokes: [
        line([-20, -46, -10, -20, -4, 0], 2.6, { strength: 0.6 }),
        line([14, -46, 8, -22, 3, 0], 2.6, { strength: 0.5 }),
        wash([-34, -52, -9, 0], 9, 0.4),
      ],
    },
  },
  tube({
    half: 42,
    from: SKIRT_TOP,
    to: -60,
    strokes: [wash([-42, -120, 0, -116, 42, -120], 12, 0.6)],
  }),
  lozenge(-22, -95),
  lozenge(0, -84),
  lozenge(22, -95),
  band(-61, 45),
]

/** What is seen of her as she pulls herself out: lacquer, with a ring for each note. */
export const sleeve: Glass = [
  {
    points: [-34, -84, 34, -84, 35, 10, -35, 10],
    isSharp: true,
    colors: [VIOLET],
    outer: 5.5,
    painted: {
      ...ofSilk,
      round: 20,
      strokes: [wash([20, -80, 20, 6], 7, 0.7, "light")],
    },
  },
  ...[-64, -42, -20].map((y) => band(y, 35)),
]

export const BODY_TOP = -98
/** The lower lip of her mouth, pressed flat into the tin, is her chin. */
const chin: Glass[number] = {
  points: [-22, -88, 38, -88, 27, -66, 8, -48, -11, -66],
  colors: [GOLD],
  light: 1.05,
  outer: 4,
  painted: {
    ...ofGold,
    round: 9,
    strokes: [line([-4, -66, 8, -57, 20, -66], 2.2, { strength: 0.5 })],
  },
}
export const belly: Glass = [
  {
    // It is dark inside of her, as seen over the rim.
    points: ellipse(0, BODY_TOP - 4, 45, 7),
    colors: ["#3a2a70"],
    light: 0.55,
    outer: 5,
  },
  tube({
    half: 45,
    from: BODY_TOP + 2,
    to: 4,
    strokes: [
      // A curl is engraved on either side of her, as on old pipes.
      line([-32, -14, -22, -34, -33, -44, -38, -34, -30, -30], 2.4, {
        strength: 0.7,
      }),
      line([33, -14, 24, -34, 34, -44, 39, -34, 32, -30], 2.4, {
        strength: 0.6,
      }),
    ],
  }),
  chin,
  lozenge(8, -26),
  band(2, 47),
  band(BODY_TOP + 3, 46),
]

/** Her head hangs at its back, and so all that is on it is to the right of that. */
export const HEAD_X = 42
export const HEAD_HIGH = 106
export const head: Glass = [
  {
    points: ellipse(HEAD_X, -HEAD_HIGH, 46, 9),
    colors: ["#3a2a70"],
    light: 0.55,
    outer: 5,
  },
  tube({
    half: 47,
    x: HEAD_X,
    from: -HEAD_HIGH,
    to: 0,
    strokes: [
      // Rouge, as she is to be looked at.
      spot([2, -42, 13, -48, 23, -40, 13, -31], "#ff8ab0", {
        strength: 0.55,
        soft: 5,
      }),
      spot([72, -42, 82, -47, 87, -38, 76, -31], "#ff8ab0", {
        strength: 0.55,
        soft: 5,
      }),
    ],
  }),
  band(-HEAD_HIGH + 4, 48, HEAD_X),
]

/** The upper lip of a pipe goes up to a point, and is her nose. */
export const lip: Glass = [
  {
    points: [0, -62, 11, -38, 29, 0, 0, 6, -29, 0, -11, -38],
    isSharp: true,
    colors: [GOLD],
    light: 1.12,
    outer: 4.5,
    painted: {
      ...ofGold,
      round: 11,
      strokes: [
        line([0, -54, 2, -26, 0, 3], 2.6, { strength: 0.5 }),
        wash([-22, -3, 0, 1, 22, -3], 5, 0.45),
      ],
    },
  },
]

/** All that is seen in her as she tips her head back. It is as long as her jaw. */
const THROAT = 85
const wedge = (reach: number, from: number, to: number) => [
  0,
  0,
  ...Array.from({ length: 9 }, (_, i) => from + ((to - from) * i) / 8).flatMap(
    (turn) => [Math.cos(turn) * reach, Math.sin(turn) * reach],
  ),
]
export const throat: Glass = [
  {
    points: wedge(THROAT, -0.01, -1.15),
    isSharp: true,
    colors: [WINE],
    light: 0.72,
    outer: 2,
    painted: {
      deep: "#1c0630",
      high: "#ff7ab0",
      round: 22,
      strokes: [
        wash([0, 0, 30, -8, 62, -6], 20, 0.8),
        spot([8, 2, 66, 2, 62, -14, 40, -22, 20, -14], "#e0508c", {
          strength: 0.9,
          soft: 3,
        }),
        line([40, -19, 42, -8, 42, 0], 2.6, { strength: 0.5 }),
      ],
    },
  },
]
/** Her voice, as it comes up in her. */
export const voice: Glass = [
  disc(0, 0, 30, 22, "#ffd45a", { light: 1.5, outer: NO_LEAD }),
  disc(0, 0, 17, 12, "#fff6c8", { light: 1.9, outer: NO_LEAD }),
]

const lips = (points: readonly number[], inside = NIGHT): Glass => [
  {
    points,
    colors: [inside],
    light: 0.5,
    outer: 4.5,
    painted: {},
  },
]
/** As long as it is shut. To sing she opens all of her. */
export const mouths = {
  idle: lips([-17, -3, -4, 1, 8, 0, 19, -5, 12, 7, -2, 9, -11, 5]),
  round: lips(ellipse(1, 5, 10, 11, 12)),
  grit: lips([-20, 6, -12, -3, 2, -5, 16, -3, 22, 6, 12, 3, 0, 2, -12, 4]),
  wide: lips([-24, -4, 0, -7, 24, -4, 20, 16, 1, 27, -19, 16], WINE),
} as const satisfies Record<string, Glass>

const LAMP = { color: "#ffc23a", high: "#fff8c0", dark: NIGHT } as const
const eyesAs = (look: Look, size = 15.5, color: string = LAMP.color): Glass =>
  ([1, -1] as const).flatMap((inward) =>
    lampEye(
      {
        ...LAMP,
        color,
        x: inward > 0 ? -21 : 22,
        y: 0,
        size,
        inward,
        hasLash: true,
      },
      look,
    ),
  )
/** They are never red. What is hot in them is her own gold. */
export const eyes = {
  idle: eyesAs("calm"),
  sly: eyesAs("sly"),
  tired: eyesAs("tired"),
  angry: eyesAs("angry"),
  hot: eyesAs("angry", 16.5, "#ffe47a"),
  wide: eyesAs("wide", 16.5),
  dazed: eyesAs("dazed"),
  shut: eyesAs("shut"),
  hurt: eyesAs("shut"),
} as const satisfies Record<string, Glass>

/** Painted on, far higher than where it would grow. */
export const brow: Glass = [
  {
    points: limb([-17, 5, -7, -4, 6, -5, 17, 2], [2, 4.5, 4.5, 2]),
    colors: ["#5a2cc0"],
    light: 0.9,
    outer: 2.5,
    painted: ofSilk,
  },
]

export const ELBOW = 48
export const WRIST = 44
/** Long gloves of silk, as they are worn to the opera. */
export const upperArm: Glass = [
  {
    points: limb([0, -3, 2, 22, 0, ELBOW + 2], [11.5, 9.5, 10.5]),
    colors: [SILK],
    light: 1.05,
    outer: 5,
    painted: {
      ...ofSilk,
      strokes: [
        line([-6, 32, 0, 36, 7, 31], 2.2, { strength: 0.6 }),
        line([-6, 41, 0, 44, 7, 40], 2.2, { strength: 0.6 }),
      ],
    },
  },
  {
    points: limb([-12, 11, 0, 15, 12, 11], [5.5, 6, 5.5]),
    colors: [GOLD],
    light: 1.1,
    outer: 3.5,
    painted: { ...ofGold, round: 4 },
  },
]
export const foreArm: Glass = [
  {
    points: limb([0, -3, 1, 20, 0, WRIST + 2], [10.5, 10, 7.5]),
    colors: [SILK],
    light: 1.12,
    outer: 5,
    painted: {
      ...ofSilk,
      strokes: [
        line([-7, 6, 0, 9, 7, 5], 2.2, { strength: 0.6 }),
        wash([4, 4, 4, 38], 4, 0.7, "light"),
      ],
    },
  },
]

/** They speak for her, so they are larger than they should be. */
const LARGE = 1.28
/** A hand with its fingers this way: each is its tip, and how thick it is. */
const handOf = (
  fingers: readonly (readonly [number, number, number])[],
): Glass => [
  ...fingers
    .map((finger) => finger.map((value) => value * LARGE))
    .map(([x, y, thick]): Glass[number] => ({
      points: limb(
        [x * 0.25, 7, x * 0.72, y * 0.66, x, y],
        [thick + 0.6, thick, thick * 0.8],
      ),
      colors: [SILK],
      light: 1.2,
      outer: 4,
      painted: { ...ofSilk, round: 4 },
    })),
  {
    points: ellipse(0, 9, 12, 13, 12),
    colors: [SILK],
    light: 1.2,
    outer: 4,
    painted: ofSilk,
  },
]
export const hands = {
  /** Her hand hangs from her wrist, as if it were too good for anything. */
  idle: handOf([
    [-8, 27, 4],
    [-1, 30, 4.2],
    [7, 27, 4],
  ]),
  open: handOf([
    [-21, 15, 4],
    [-14, 30, 4.2],
    [-1, 35, 4.4],
    [13, 31, 4.2],
    [22, 16, 4],
  ]),
  point: handOf([
    [-8, 17, 4.6],
    [8, 17, 4.6],
    [0, 42, 4.8],
  ]),
  fist: handOf([
    [-7, 15, 5.5],
    [0, 17, 6],
    [7, 15, 5.5],
  ]),
} as const satisfies Record<string, Glass>

/** From her hip, in her skirt, to the floor. */
export const LEG = 56
/** Her leg gets longer as she goes up on her toes. */
export const leg: Glass = [
  {
    points: limb([0, 0, 0, 22, 0, LEG - 12], [7, 7, 6]),
    colors: ["#f0b0d8"],
    light: 0.95,
    outer: 4.5,
    painted: {
      deep: "#6a3aa0",
      high: "#fff0e0",
      round: 6,
      strokes: [line([-6, 26, 0, 28, 6, 26], 2.4, { strength: 0.5 })],
    },
  },
  {
    points: [
      -9, 34, 7, 34, 10, 47, 27, 52, 25, 58, 5, 57, -3, 53, -5, 58, -10, 58,
    ].map((value, i) => (i % 2 ? value - 2 : value)),
    colors: [VIOLET],
    light: 1.1,
    outer: 4.5,
    painted: {
      ...ofSilk,
      strokes: [line([-8, 43, 0, 46, 9, 44], 2.4, { strength: 0.7 })],
    },
  },
]

const STOLE = 124
/** Silk that she has over her shoulder, and throws back. It lies along the x axis. */
export const stole: Glass = [
  {
    points: [
      0,
      -9,
      34,
      -13,
      72,
      -15,
      108,
      -19,
      STOLE,
      -17,
      STOLE,
      17,
      108,
      19,
      72,
      14,
      34,
      11,
      0,
      9,
    ],
    colors: ["#e070c8", "#c054d8"],
    cut: (_, y) => (y < 0 ? 0 : 1),
    light: 1.02,
    outer: 5,
    inner: 2.4,
    painted: {
      deep: "#5a1a9a",
      high: "#ffd8f0",
      round: 9,
      strokes: [
        line([6, -3, 50, -6, 104, -9], 2.4, { strength: 0.5 }),
        line([14, 5, 56, 7, 104, 11], 2.4, { strength: 0.45 }),
      ],
    },
  },
  {
    points: limb([105, -19, 107, 0, 105, 19], [4.5, 5, 4.5]),
    colors: [GOLD],
    light: 1.1,
    outer: 3,
    painted: { ...ofGold, round: 4 },
  },
]

export const tiara: Glass = [
  {
    points: [-36, 6, -43, -18, -21, -5, 0, -26, 21, -5, 43, -18, 36, 6, 0, 12],
    isSharp: true,
    colors: [GOLD],
    light: 1.2,
    outer: 4.5,
    painted: ofGold,
  },
  disc(0, -8, 6.5, 8, "#aef8ea", { light: 1.4, outer: 2 }),
]
/** The stone in it flashes, always as long before she lets go. */
export const flash: Glass = [
  {
    points: [0, -46, 5, -6, 40, 0, 5, 6, 0, 46, -5, 6, -40, 0, -5, -6],
    isSharp: true,
    colors: ["#d8fff6"],
    light: 1.9,
    outer: NO_LEAD,
  },
]

/** All that she kept of him. */
export const weight: Glass = [
  {
    points: [-9, -18, -12, -28, 0, -34, 12, -28, 9, -18, 5, -24, -5, -24],
    colors: [GOLD],
    outer: 4,
    painted: { ...ofGold, round: 5 },
  },
  {
    points: [-34, 4, -22, -22, 22, -22, 34, 4],
    isSharp: true,
    colors: [IRON],
    outer: 5.5,
    inner: 2.6,
    painted: { deep: "#2c2470", high: "#dff0ff", round: 9, hatch: 0.1 },
  },
]

/** What she leaves in the air as she falls over: the way that her tin has come. */
const SWEEP = 300
const sweepOf = (from: number, to: number, inner: number, outer: number) => {
  const turns = Array.from({ length: 11 }, (_, i) => i / 10)
  const at = (part: number, reach: number) => {
    const turn = from + (to - from) * part
    return [Math.cos(turn) * reach, Math.sin(turn) * reach]
  }
  return [
    ...turns.flatMap((part) => at(part, outer - part * 26)),
    ...turns
      .toReversed()
      .flatMap((part) => at(part, inner + part * (outer - inner) * 0.72)),
  ]
}
const UP = -Math.PI / 2
export const sweep: Glass = [
  {
    points: sweepOf(UP, UP - 0.62, 120, SWEEP),
    isSharp: true,
    colors: [TIN],
    light: 1.15,
    outer: NO_LEAD,
  },
  {
    points: sweepOf(UP, UP - 0.44, 262, SWEEP + 4),
    isSharp: true,
    colors: [GOLD],
    light: 1.5,
    outer: NO_LEAD,
  },
]
/** And as she comes down on her point, or goes up: from her crown, or her feet. */
export const streaks: Glass = [-46, -24, 0, 24, 46].map((x, i) => {
  const long = [110, 170, 130, 190, 120][i]
  return {
    points: [x - 6, 0, x + 6, 0, x + 1, -long, x - 1, -long],
    isSharp: true,
    colors: [i % 2 ? GOLD : TIN],
    light: 1.4,
    outer: NO_LEAD,
  }
})
