import type { Foe } from "@/src/sim/foes/foe"
import { SEAM_STEPS, WAKE_STEPS } from "@/src/sim/foes/eiderdowager"
import { HONK_STEPS } from "@/src/sim/foes/eiderdowagerAttacks"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const PATCHES = [
  "#ff8ac4",
  "#ffc94a",
  "#3fd0b8",
  "#a878ff",
  "#ffeccb",
  "#ffa45e",
  "#7ac8ff",
]
const DOWN = ["#fff6dc", "#fff0e6", "#ffeec4"]
const GOLD = ["#ffcf4a", "#ffe08a", "#ffb93a"]
const LILAC = ["#c79aff", "#b184f4", "#dcbcff"]
const ORANGE = ["#ffa030", "#ff8c28"]
const LEAD = { outer: 6.5 }

/** Her head is painted larger than all else, as it is the largest thing about her. */
const grand = (glass: Glass): Glass =>
  glass.map((shape) => ({
    ...shape,
    points: shape.points.map((value) => value * 1.18),
  }))

/** Diamonds, as in any patchwork. */
const patchwork =
  (size: number, from = 0) =>
  (x: number, y: number) =>
    Math.floor((x + y) / size) * 37 + Math.floor((x - y) / size) + from

const button = (x: number, y: number, r = 6): Shape =>
  disc(x, y, r, r, "#ffe08a", { light: 1.4, outer: 2.6 })

/** Scallops in a row, for hems and frills. */
const frill = (
  points: readonly (readonly [number, number])[],
  r: number,
  colors: readonly string[],
): Glass =>
  points.map(([x, y], i) => ({
    points: ellipse(x, y, r, r, 14),
    colors: [colors[i % colors.length]],
    outer: 5,
  }))

const body: Glass = [
  {
    points: [
      -134, -26, -118, -62, -64, -80, 0, -84, 62, -78, 110, -54, 128, -6, 114,
      34, 66, 58, 0, 68, -66, 60, -116, 40, -138, 12,
    ],
    colors: PATCHES,
    cut: patchwork(56, 11),
    inner: 3.6,
    outer: 7.5,
    light: 1,
  },
  ...[
    [-56, -56],
    [0, -56],
    [56, -56],
    [-84, -28],
    [-28, -28],
    [28, -28],
    [84, -28],
    [-56, 0],
    [0, 0],
    [56, 0],
    [-84, 28],
    [-28, 28],
    [28, 28],
    [84, 28],
  ].map(([x, y]) => button(x, y, 4.5)),
]

/** The lace that hangs out under her. */
const lace = frill(
  [-104, -74, -44, -14, 16, 46, 76, 102].map(
    (x) => [x, 56 - (x / 118) ** 2 * 26] as const,
  ),
  16,
  [DOWN[0], "#ffd0e6"],
)

/** Down that swells out of a seam that has burst. */
const tear = (x: number, y: number, size: number): Glass => [
  {
    points: [
      -1.1, 0.1, -0.5, -0.5, 0.1, -0.35, 0.6, -0.6, 1.1, 0, 0.5, 0.45, 0, 0.3,
      -0.6, 0.55,
    ].map((value, i) => value * size + (i % 2 ? y : x)),
    colors: [NIGHT],
    light: 0.4,
    outer: 4,
  },
  ...(
    [
      [-0.5, 0, 0.42],
      [0.45, -0.05, 0.4],
      [0, -0.2, 0.46],
    ] as const
  ).map(([right, down, r]) =>
    disc(x + right * size, y + down * size, r * size, r * size, DOWN[0], {
      light: 1.35,
      outer: 3,
    }),
  ),
]

/** A wing: a corner of the quilt, with her feathers under it. It points back. */
const wing = (light: number): Glass => [
  ...[0, 1, 2, 3, 4].map((i): Shape => {
    const way = 0.5 - i * 0.2
    const long = 152 - Math.abs(i - 3) * 9
    const [right, down] = [-Math.cos(way), Math.sin(way)]
    const from = [-34 - i * 4, 30 - i * 9]
    const tip = [from[0] + right * long * 0.86, from[1] + down * long * 0.86]
    return {
      points: limb(
        [
          from[0],
          from[1],
          from[0] + right * long * 0.5,
          from[1] + down * long * 0.5,
          tip[0],
          tip[1],
        ],
        [15, 18, 11],
      ),
      colors: [DOWN[i % 3]],
      light: light * 1.25,
      outer: 5,
    }
  }),
  {
    points: [
      18, -4, 6, -30, -30, -44, -78, -42, -112, -28, -104, -6, -108, 14, -74,
      24, -40, 42, 0, 30,
    ],
    colors: PATCHES,
    cut: patchwork(38, 5),
    light,
    inner: 3.2,
    ...LEAD,
  },
  ...[
    [-38, -19],
    [-76, -19],
    [-57, 0],
    [-19, 0],
  ].map(([x, y]) => button(x, y, 4)),
]

/** The corner that she sits on, with its tassel. */
const tail: Glass = [
  {
    points: [14, 24, -20, 22, -44, -8, -50, -34, -20, -26, 16, -18],
    colors: PATCHES,
    cut: patchwork(34, 2),
    ...LEAD,
  },
]
const tassel: Glass = [
  ...[-10, 0, 10].map((x): Shape => ({
    points: limb([x * 0.4, 6, x, 26, x * 1.3, 44], [5, 7, 4]),
    colors: [GOLD[x === 0 ? 1 : 0]],
    outer: 3.4,
  })),
  disc(0, 4, 10, 10, GOLD[2], { light: 1.1, outer: 4 }),
]

const foot: Glass = [
  {
    points: [
      -6, -14, 6, -14, 8, -2, 26, 10, 10, 14, 0, 11, -10, 15, -16, 4, -8, -2,
    ],
    colors: ORANGE,
    cut: (x) => (x < 3 ? 0 : 1),
    outer: 4.5,
  },
]

const neck: Glass = [
  {
    points: limb([-4, 20, 0, -14, 0, -44], [36, 29, 25]),
    colors: DOWN,
    cut: (x, y) => Math.floor((y + x * 0.3 + 60) / 24),
    light: 1.25,
    ...LEAD,
  },
]
const throat: Glass = [
  {
    points: limb([0, 14, 2, -16, 4, -42], [25, 23, 25]),
    colors: DOWN,
    cut: (x, y) => Math.floor((y - x * 0.3 + 60) / 24) + 9,
    light: 1.25,
    ...LEAD,
  },
]
/** Three rows, as she wears all she has. */
const pearls: Glass = [
  ...[-32, -20, -7, 7, 20, 32].map((x) =>
    disc(x, 12 - (x / 32) ** 2 * 12, 9, 9, "#fff6e0", {
      light: 1.5,
      outer: 3.4,
    }),
  ),
  disc(0, 27, 10, 12, "#5ad8d0", { light: 1.4, outer: 3.6 }),
]

const head: Glass = [
  {
    points: [
      -50, 6, -44, -30, -14, -52, 24, -50, 52, -26, 58, 8, 44, 36, 10, 48, -28,
      42,
    ],
    colors: DOWN,
    cut: (x, y) => (x < -12 ? 0 : x < 26 ? 1 : 2) + (y < 14 ? 0 : 3),
    light: 1.3,
    outer: 7,
  },
  disc(-20, 24, 12, 9, "#ffa8cc", { light: 1.1, outer: 2 }),
]

const upperBeak: Glass = [
  {
    points: [-6, 8, -4, -16, 18, -20, 44, -8, 62, 2, 58, 12, 34, 10, 12, 12],
    colors: ORANGE,
    cut: (x) => (x < 26 ? 0 : 1),
    light: 1.1,
    outer: 6,
  },
  disc(20, -8, 3.4, 2.6, NIGHT, { light: 0.4, outer: 0 }),
]
const lowerBeak: Glass = [
  {
    points: [-8, -6, 14, -4, 36, -2, 50, 4, 32, 13, 6, 13, -8, 6],
    colors: ["#ff8c28"],
    outer: 5.5,
  },
]
const tongue: Glass = [
  {
    points: [-6, -8, 20, -12, 40, -4, 26, 5, 0, 5],
    colors: ["#ff9ab8"],
    outer: 3,
  },
]

const EYES = {
  at: [
    [-10, -8],
    [30, -8],
  ],
  size: 16,
} as const

const FACE = {
  at: EYES.at.map(([x, y]) => [x * 1.18, y * 1.18] as const),
  size: EYES.size * 1.18,
}

/** What she looks down on everybody through. */
const lorgnette: Glass = [
  ...EYES.at.map(([x, y]): Shape => ({
    points: [
      ...ellipse(x, y, 24, 24, 24),
      x + 24,
      y,
      ...ellipse(x, y, 18, -18, 24),
      x + 18,
      y,
    ],
    colors: GOLD,
    isSharp: true,
    cut: (right, down) => (right - x + down - y > 0 ? 1 : 0),
    light: 1.25,
    outer: 3.4,
  })),
  {
    points: limb([-30, 6, -42, 34, -50, 58], [4.5, 4.5, 6]),
    colors: GOLD,
    cut: (_, y) => Math.floor(y / 18),
    light: 1.2,
    outer: 3.4,
  },
]

/** A cap for the night, as she is a quilt. */
const cap: Glass = [
  {
    points: [
      -48, 4, -58, -24, -36, -48, 0, -56, 34, -46, 52, -22, 46, 4, 0, -4,
    ],
    colors: LILAC,
    cut: (x, y) => Math.floor((x + y * 0.2 + 70) / 26),
    ...LEAD,
  },
  ...frill(
    [-50, -26, 0, 26, 48].map((x) => [x, 4 - (1 - (x / 50) ** 2) * 8] as const),
    15,
    [DOWN[0], "#ffd0e6"],
  ),
]
const crown: Glass = [
  {
    points: [-22, 8, -28, -20, -13, -7, 0, -30, 13, -7, 28, -20, 22, 8],
    colors: GOLD,
    isSharp: true,
    light: 1.3,
    cut: (x) => Math.floor((x + 30) / 15),
    outer: 5,
  },
  disc(0, 0, 5, 5, "#5ad8d0", { light: 1.6, outer: 2.4 }),
]

const FEET = { near: [18, -26], far: [-32, -28] } as const

/** Flat on the floor, with nothing left in her. */
const FLAT = {
  farWing: { x: -20, y: 96, turn: 0.1, tall: -0.45 },
  nearWing: { x: -10, y: 108, turn: 0.1, tall: -0.45 },
  tail: { y: 70, turn: -0.5 },
  neck: { x: 13, y: 88, turn: 1.4 },
  throat: { turn: 0.15 },
  head: { turn: -1.4 },
  farFoot: { y: 10, x: -60 },
  nearFoot: { y: 10, x: 80 },
} as const

/**
 * The best quilt of the castle, which has remembered that it was four hundred geese
 * once, and is far too grand for a bed now.
 */
export const eiderdowager: FoeGlass = {
  scale: 0.62,
  scatters: 2.6,
  trick: ["cap"],
  parts: {
    farWing: {
      isLost: true,
      at: [22, -146],
      late: 0.12,
      points: Math.PI,
      glass: wing(0.72),
    },
    tail: { at: [-128, -118], late: 0.3, points: -2.4, glass: tail },
    tassel: {
      on: "tail",
      at: [-44, -28],
      late: 0.7,
      hangs: true,
      glass: tassel,
    },
    farFoot: {
      isLost: true,
      at: FEET.far,
      late: 0.5,
      points: Math.PI / 2,
      glass: foot,
    },
    nearFoot: {
      isLost: true,
      at: FEET.near,
      late: 0.5,
      points: Math.PI / 2,
      glass: foot,
    },
    body: { at: [-10, -100], hops: 0.15 },
    lace: { isLost: true, on: "body", glass: lace },
    quilt: { isLost: true, on: "body", glass: body },
    backTear: {
      isLost: true,
      on: "body",
      at: [-66, 10],
      glass: tear(0, 0, 50),
    },
    frontTear: {
      isLost: true,
      on: "body",
      at: [66, 16],
      glass: tear(0, 0, 44),
    },
    nearWing: {
      isLost: true,
      at: [12, -140],
      late: 0.12,
      points: Math.PI,
      glass: wing(1.05),
    },
    neck: { isLost: true, at: [78, -128], late: 0.08, glass: neck },
    pearls: { on: "neck", at: [2, -6], late: 0.25, hangs: true, glass: pearls },
    throat: { isLost: true, on: "neck", at: [0, -34], glass: throat },
    head: { on: "throat", at: [8, -52], late: 0.12 },
    lowerBeak: {
      isLost: true,
      on: "head",
      at: [57, 26],
      glass: grand(lowerBeak),
    },
    tongue: {
      isLost: true,
      on: "lowerBeak",
      at: [4, -2],
      glass: grand(tongue),
    },
    skull: { isLost: true, on: "head", glass: grand(head) },
    upperBeak: {
      isLost: true,
      on: "head",
      at: [57, 9],
      glass: grand(upperBeak),
    },
    eyes: {
      isLost: true,
      on: "head",
      blinks: true,
      looks: {
        idle: eyes(FACE, "calm"),
        "idle wake": eyes(FACE, "shut"),
        "idle seam": eyes({ ...FACE, isHarmless: true }, "wide"),
        windup: eyes(FACE, "angry"),
        "windup leak": eyes(FACE, "wide"),
        "windup recoil": eyes(FACE, "wide"),
        "strike recoil": eyes(FACE, "wide"),
        "rest recoil": eyes(FACE, "dazed"),
        "rest unstrung": eyes(FACE, "dazed"),
        strike: eyes(FACE, "angry"),
        "strike leak": eyes(FACE, "wide"),
        rest: eyes(FACE, "tired"),
        "rest swoop": eyes(FACE, "dazed"),
        "rest hem": eyes(FACE, "dazed"),
        "rest leak": eyes(FACE, "dazed"),
        "rest batted": eyes(FACE, "dazed"),
        "rest snapped": eyes(FACE, "wide"),
        "rest stuffed": eyes(FACE, "wide"),
        "rest tangled": eyes(FACE, "shut"),
      },
    },
    lorgnette: { on: "head", hops: 0.12, glass: grand(lorgnette) },
    cap: { on: "head", at: [-7, -42], hops: 0.2, glass: grand(cap) },
    crown: {
      on: "cap",
      at: [5, -59],
      hops: 0.5,
      late: 0.2,
      glass: grand(crown),
    },
  },
  poses: {
    idle: { pose: { neck: { turn: 0.1 }, throat: { turn: -0.1 } }, steps: 16 },
    // She rises up with her wings held high, and looks down at where she will go.
    "windup swoop": {
      pose: {
        all: { turn: -0.12 },
        neck: { turn: -0.35 },
        throat: { turn: 0.5 },
        head: { turn: 0.3 },
        nearWing: { turn: 0.75 },
        farWing: { turn: 0.6 },
      },
      steps: 40,
      ease: creep,
    },
    "strike swoop": {
      pose: {
        body: { tall: -0.32, y: 28, wide: 0.02 },
        neck: { turn: 1.32, x: -14, y: 74 },
        throat: { turn: 0.12 },
        head: { turn: -1.3 },
        nearWing: { turn: 0.02, y: 44 },
        farWing: { turn: -0.02, y: 52 },
        tail: { x: 10, y: 22 },
        nearFoot: { turn: 1.2, y: -4, x: -40 },
        farFoot: { turn: 1.2, y: -4, x: -40 },
      },
      steps: 6,
    },
    "rest swoop": {
      pose: {
        tail: { x: 16 },
        body: { x: 8, y: 24, tall: -0.12, wide: 0.02 },
        neck: { turn: 0.7, x: 5, y: 34 },
        throat: { turn: 0.3 },
        head: { turn: -0.6 },
        nearWing: { turn: -0.35, x: 14, y: 38 },
        farWing: { turn: -0.3, x: 12, y: 30 },
        nearFoot: { turn: -0.6, x: 40, y: 12 },
        farFoot: { turn: -0.6, x: 90, y: 12 },
      },
      steps: 10,
      ease: easeOut,
    },
    // Her elastic is tight: she claws at the air, and gets no farther.
    "windup recoil": {
      pose: {
        all: { turn: 0.1 },
        body: { wide: 0.12, tall: -0.1, y: 10 },
        neck: { turn: 0.75, x: 12, y: 8 },
        throat: { turn: 0.25 },
        head: { turn: -0.75 },
        lowerBeak: { turn: 0.35 },
        nearWing: { turn: 0.9, y: 6 },
        farWing: { turn: -0.7, y: 8 },
        tail: { x: -22, y: 6, turn: 0.5 },
        nearFoot: { turn: 0.7, x: -20 },
        farFoot: { turn: 0.9, x: -16 },
      },
      steps: 20,
      ease: creep,
    },
    // Off she goes, behind first, and all the rest comes after.
    "strike recoil": {
      pose: {
        body: { tall: -0.3, y: 28, wide: 0.06 },
        neck: { turn: 1.45, x: -6, y: 72 },
        throat: { turn: 0.05 },
        head: { turn: -1.4 },
        lowerBeak: { turn: 0.6 },
        nearWing: { turn: 2.6, x: 10, y: 40 },
        farWing: { turn: 2.4, x: 10, y: 50 },
        tail: { x: -24, y: 22, turn: 0.5 },
        nearFoot: { turn: -0.9, y: -4, x: 50 },
        farFoot: { turn: -0.9, y: -4, x: 70 },
      },
      steps: 4,
    },
    "rest recoil": {
      pose: {
        body: { y: 24, tall: -0.14, wide: 0.04 },
        neck: { turn: 0.5, x: 5, y: 34 },
        throat: { turn: 0.5 },
        head: { turn: -0.3 },
        nearWing: { turn: 0.4, x: 6, y: 38 },
        farWing: { turn: 0.3, y: 30 },
        nearFoot: { turn: -0.9, x: 50, y: 10 },
        farFoot: { turn: -0.7, x: 80, y: 12 },
      },
      steps: 12,
      ease: easeOut,
    },
    "rest unstrung": {
      pose: {
        ...FLAT,
        neck: { x: 8, y: 92, turn: 1.4 },
        body: { y: 66, tall: -0.62, wide: 0.3 },
      },
      steps: 6,
      ease: overshoot,
    },
    "windup quills": {
      pose: {
        all: { turn: -0.08 },
        neck: { turn: -0.2 },
        throat: { turn: 0.2 },
        nearWing: { turn: 0.95, wide: 0.05 },
        farWing: { turn: 0.8, wide: 0.05 },
        lowerBeak: { turn: 0.1 },
      },
      steps: 36,
      ease: creep,
    },
    "strike quills": {
      pose: {
        all: { turn: 0.1 },
        neck: { turn: 0.5 },
        nearWing: { turn: -0.75 },
        farWing: { turn: -0.6 },
        lowerBeak: { turn: 0.4 },
      },
      steps: 4,
      ease: overshoot,
    },
    "rest quills": {
      pose: {
        body: { y: 6 },
        neck: { turn: 0.55, y: 6 },
        throat: { turn: 0.4 },
        head: { turn: -0.5 },
        nearWing: { turn: -0.75, y: 6 },
        farWing: { turn: -0.65 },
      },
      steps: 18,
      ease: easeOut,
    },
    // She breathes in until every seam is tight.
    "windup tuck": {
      pose: {
        tail: { x: 8 },
        body: { wide: 0.08, tall: 0.12, y: -4 },
        neck: { turn: 0.5, x: 11, y: -9 },
        throat: { turn: 0.5 },
        head: { turn: -0.2 },
        nearWing: { turn: 0.42, x: 3, y: -9 },
        farWing: { turn: 0.5 },
      },
      steps: 44,
      ease: creep,
    },
    "strike tuck": {
      pose: { ...FLAT, body: { y: 58, tall: -0.5, wide: 0.45 } },
      steps: 6,
    },
    "rest tuck": {
      pose: { ...FLAT, body: { y: 62, tall: -0.52, wide: 0.46 } },
      steps: 8,
      ease: overshoot,
    },
    "windup pillows": {
      pose: {
        body: { wide: 0.08, tall: 0.1 },
        neck: { turn: 0.35, x: 7, y: -4 },
        throat: { turn: 0.55 },
        head: { turn: 0.15 },
        nearWing: { turn: 0.5, x: 2, y: -4 },
        farWing: { turn: 0.4 },
      },
      steps: 34,
      ease: creep,
    },
    "strike pillows": {
      pose: {
        neck: { turn: 0.35 },
        throat: { turn: 0.6 },
        head: { turn: 0.1 },
      },
      steps: 6,
    },
    "rest pillows": {
      pose: {
        body: { tall: -0.2, y: 14 },
        neck: { turn: 0.2, y: 31 },
        head: { turn: -0.2 },
        nearWing: { turn: 0.55, y: 22 },
        farWing: { turn: 0.5, y: 14 },
      },
      steps: 20,
      ease: easeOut,
    },
    "windup hem": {
      pose: {
        all: { turn: -0.1 },
        body: { wide: -0.16 },
        neck: { turn: -0.3, x: -30 },
        throat: { turn: 0.3 },
        nearWing: { turn: 0.4, x: -4, wide: -0.1 },
        farWing: { turn: 0.3, wide: -0.1 },
      },
      steps: 34,
      ease: creep,
    },
    "strike hem": {
      pose: {
        body: { tall: -0.24, wide: -0.24, y: 20 },
        neck: { turn: 1.25, x: -54, y: 62 },
        throat: { turn: 0.1 },
        head: { turn: -1.25 },
        nearWing: { turn: 0, x: -5, y: 36, wide: -0.15 },
        farWing: { turn: -0.05, wide: -0.15, y: 44 },
        tail: { x: 34, y: 20 },
        nearFoot: { turn: 1.2, x: -30 },
        farFoot: { turn: 1.2, x: -10 },
      },
      steps: 6,
    },
    "rest hem": {
      pose: {
        body: { y: 24, tall: -0.12, wide: 0.05 },
        neck: { turn: -0.35, x: 5, y: 34 },
        throat: { turn: -0.3 },
        head: { turn: 0.4 },
        nearWing: { turn: -0.3, x: 1, y: 38 },
        farWing: { turn: 0.2, y: 30 },
        nearFoot: { turn: -0.9, x: 50, y: 10 },
        farFoot: { turn: 0.5, x: 10, y: 12 },
      },
      steps: 12,
      ease: easeOut,
    },
    "windup honk": {
      pose: {
        body: { y: 16, wide: 0.08, tall: 0.02 },
        neck: { turn: -0.75, x: 7, y: 15 },
        throat: { turn: 0.1 },
        head: { turn: 0.45 },
        nearWing: { turn: 0.45, x: 2, y: 15 },
        farWing: { turn: 0.35 },
        nearFoot: { y: 12 },
        farFoot: { y: 14, x: 10 },
      },
      steps: 44,
      ease: creep,
    },
    "strike honk": {
      pose: {
        body: { y: 18 },
        neck: { turn: 0.55, y: 22 },
        throat: { turn: 0.3 },
        head: { turn: -0.75 },
        nearFoot: { y: 12 },
        farFoot: { y: 14, x: 10 },
        nearWing: { y: 18 },
      },
      steps: 5,
    },
    "rest honk": {
      pose: {
        body: { y: 22, tall: -0.08 },
        neck: { turn: 0.75, y: 32 },
        throat: { turn: 0.55 },
        head: { turn: -0.4 },
        nearWing: { turn: -0.3, y: 31 },
        farWing: { turn: -0.2, y: 20 },
        nearFoot: { y: 12 },
        farFoot: { y: 14, x: 10 },
      },
      steps: 14,
      ease: easeOut,
    },
    "windup moult": {
      pose: {
        body: { wide: 0.06, tall: 0.1 },
        neck: { turn: -0.4, x: 6, y: -4 },
        throat: { turn: -0.2 },
        head: { turn: 0.5 },
        nearWing: { turn: 0.7, x: 16, y: -4 },
        farWing: { turn: 0.6, x: 16 },
        tail: { x: 16 },
      },
      steps: 38,
      ease: creep,
    },
    "strike moult": {
      pose: {
        neck: { turn: 0.35, x: 12 },
        throat: { turn: 0.1 },
        head: { turn: -0.3 },
        nearWing: { turn: 0.2 },
        farWing: { turn: 0.2 },
      },
      steps: 6,
    },
    "rest moult": {
      pose: {
        body: { y: 20, wide: -0.06, tall: -0.04 },
        neck: { turn: -0.2, x: -19, y: 46 },
        throat: { turn: 0.1, y: 16 },
        nearWing: { turn: -0.25, x: 27, y: 27 },
        farWing: { turn: -0.2, x: 20, y: 20 },
        nearFoot: { y: 12 },
        farFoot: { y: 14, x: 10 },
      },
      steps: 16,
      ease: easeOut,
    },
    // She swells, and holds her breath, but not for long.
    "windup leak": {
      pose: {
        body: { wide: 0.16, tall: 0.2, y: -6 },
        neck: { turn: -0.15, x: 15, y: -6 },
        throat: { turn: 0, y: 14 },
        head: { turn: 0.1 },
        nearWing: { turn: 0.2, x: 4, y: -14, wide: -0.2 },
        farWing: { turn: 0.2, wide: -0.2 },
      },
      steps: 60,
      ease: creep,
    },
    "strike leak": {
      pose: {
        body: { tall: -0.24, wide: -0.36, y: 22, x: -6 },
        neck: { turn: 1.1, x: -70, y: 58 },
        throat: { turn: 0.2, y: 14 },
        head: { turn: -1.1 },
        lowerBeak: { turn: 0.5 },
        nearWing: { turn: 0.05, x: -14, y: 32, wide: -0.3 },
        farWing: { turn: 0, wide: -0.4, y: 40 },
        tail: { x: 52, y: 20 },
        nearFoot: { turn: 0.9, x: -14 },
        farFoot: { turn: 1.3, x: 14 },
      },
      steps: 5,
    },
    "rest leak": {
      pose: {
        ...FLAT,
        neck: { x: 8, y: 92, turn: 1.4 },
        body: { y: 66, tall: -0.62, wide: 0.3 },
      },
      steps: 12,
      ease: easeOut,
    },
    // Under a sheet, where hardly any of her is to be seen.
    "rest tangled": {
      pose: { all: { wide: -0.42, tall: -0.42 }, neck: { turn: 1.2 } },
      steps: 4,
    },
    // Knocked flat, with all her feet in the air.
    "rest batted": {
      pose: {
        ...FLAT,
        neck: { x: 8, y: 92, turn: 1.4 },
        body: { y: 66, tall: -0.62, wide: 0.3 },
      },
      steps: 6,
      ease: overshoot,
    },
    // One pillow too many: she is as round as a ball, and can't get it down.
    "rest stuffed": {
      pose: {
        body: { wide: 0.12, tall: 0.12, y: 6 },
        neck: { turn: -0.2, y: 8 },
        throat: { turn: 0.1 },
        head: { turn: 0.35 },
        lowerBeak: { turn: 0.7 },
        nearWing: { turn: 0.5, x: 4 },
        farWing: { turn: 0.5 },
      },
      steps: 5,
      ease: overshoot,
    },
    // Her thread is gone, and so is what she held on to.
    "rest snapped": {
      pose: {
        body: { y: 24, tall: -0.12, wide: 0.05 },
        neck: { turn: 0.7, x: 5, y: 34 },
        throat: { turn: 0.3 },
        head: { turn: -0.6 },
        nearWing: { turn: 0.5, x: 1, y: 38 },
        farWing: { turn: 0.4, y: 30 },
        nearFoot: { turn: -0.9, x: 50, y: 10 },
        farFoot: { turn: 0.5, x: 10, y: 12 },
      },
      steps: 8,
      ease: overshoot,
    },
    windup: { pose: { nearWing: { turn: 0.6 }, farWing: { turn: 0.5 } } },
    strike: { pose: {} },
    rest: { pose: { neck: { turn: 0.6 }, head: { turn: -0.4 } }, steps: 16 },
  },
  stirs({ foe, time, ahead, down }) {
    const { mood, attack, moodSteps, cracks } = foe
    const isWaking = attack === "wake" || attack === ""
    const breath = Math.sin(time * 0.06)
    /** How hard she has to beat her wings now, and how fast. */
    const beat = beatOf(foe)
    const flap = Math.sin(time * beat.speed) * beat.far
    const bob = Math.cos(time * beat.speed) * beat.far * 6
    /** Folded up at first, on the floor. */
    const folded = isWaking
      ? 1 - Math.min(1, Math.max(0, (moodSteps - 36) / 44))
      : 0
    const asleep = folded * folded * (3 - 2 * folded)
    const calling = honking(foe)
    const reel = mood === "rest" ? Math.sin(time * 0.13) * 0.12 : 0
    const shiver =
      (attack === "moult" && mood !== "idle") ||
      (attack === "leak" && mood === "windup")
        ? Math.sin(time * 1.9)
        : 0
    const isFree = mood === "idle" && !isWaking
    /** She straightens up little by little as she winds up. */
    const leans = isFree
      ? 1
      : mood === "windup"
        ? Math.max(0, 1 - (moodSteps + 1) / LEANS_ON)
        : 0
    const lean = Math.max(-0.16, Math.min(0.16, ahead * 0.008)) * leans
    return {
      all: { turn: lean, y: isFree ? bob : 0 },
      body: {
        tall: breath * 0.02 - cracks * 0.05 - asleep * 0.42,
        wide: -breath * 0.015 - cracks * 0.05 + asleep * 0.12,
        y: asleep * 56,
        x: shiver * 3,
      },
      backTear: {
        wide: cracks > 0 ? breath * 0.06 : -1,
        tall: cracks > 0 ? 0 : -1,
      },
      frontTear: {
        wide: cracks > 1 ? -breath * 0.06 : -1,
        tall: cracks > 1 ? 0 : -1,
      },
      nearWing: {
        turn: flap - asleep * 0.4,
        y: asleep * 22,
        tall: -asleep * 0.2,
      },
      farWing: {
        turn: flap * 0.9 - asleep * 0.3,
        y: asleep * 64,
        tall: -asleep * 0.4,
      },
      neck: {
        turn: breath * 0.03 + asleep * 1.3 + (isFree ? -down * 0.012 : 0),
        y: asleep * 92,
        x: asleep * -12,
      },
      throat: { turn: asleep * 0.25 + reel * 0.4 },
      head: {
        turn: reel + shiver * 0.05 - asleep * 1.5 - calling * 0.25 - lean * 0.6,
      },
      lowerBeak: { turn: calling * 0.75 },
      tongue: { turn: calling * -0.1 },
      // Her cap slips with the first seam, and her crown is off with the second.
      cap: { turn: cracks * -0.16, x: cracks * -3 },
      crown: {
        turn: shiver * 0.08 - cracks * 0.12,
        wide: cracks > 1 ? -1 : 0,
        tall: cracks > 1 ? -1 : 0,
      },
      tail: { turn: Math.sin(time * 0.09) * 0.12, y: asleep * 40 },
      nearFoot: { turn: Math.sin(time * 0.1) * 0.12, y: asleep * 8 },
      farFoot: { turn: Math.sin(time * 0.1 + 1) * 0.12, y: asleep * 8 },
    }
  },
  splinters: ["#ff8ac4", "#ffc94a", "#3fd0b8", "#a878ff", "#fffaf0", "#ffa45e"],
}

/** For so long into a wind-up she still leans the way she flew. */
const LEANS_ON = 12

/** How her wings beat, in each thing she does. */
function beatOf({ mood, attack, cracks, isGrounded, moodSteps }: Foe) {
  if (attack === "wake" && moodSteps < WAKE_STEPS / 2)
    return { speed: 0.1, far: 0 }
  if (mood === "rest" && (isGrounded || attack !== "pillows")) {
    return { speed: 0.12, far: 0.06 }
  }
  if (attack === "seam" && moodSteps < SEAM_STEPS)
    return { speed: 0.6, far: 0.5 }
  if (mood === "strike" && attack === "moult") return { speed: 0.9, far: 0.5 }
  if (mood === "strike" && attack === "pillows")
    return { speed: 0.34, far: 0.45 }
  if (mood === "strike") return { speed: 0.5, far: 0.08 }
  if (mood === "windup") return { speed: 0.3, far: 0.12 }
  return { speed: 0.2 + cracks * 0.07, far: 0.45 }
}

/** How far her beak is open for a honk, from 0 to 1. */
function honking({ mood, attack, moodSteps }: Foe): number {
  const since =
    attack === "wake" && moodSteps >= 104
      ? moodSteps - 104
      : attack === "seam"
        ? moodSteps
        : attack === "honk" && mood === "strike"
          ? moodSteps % HONK_STEPS
          : 99
  return since < 26 ? Math.sin(((since + 4) * Math.PI) / 30) : 0
}
