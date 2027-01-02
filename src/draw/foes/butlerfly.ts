import { leanOf, trayOf } from "@/src/sim/foes/butlerflyTray"
import type { Foe } from "@/src/sim/foes/foe"
import {
  along,
  alongLines,
  line,
  ring,
  round,
  spot,
  type Stroke,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { limb, soften } from "../glass/shapes"
import { CELL } from "@/src/sim/grid"
import { creep, easeOut, overshoot } from "../pose"
import { broth, cloche, plate, pudding, trayGlass } from "../shots/dishes"
import type { FoeGlass } from "./figure"

/** His tails are those of a swallowtail: pale, with a dark hem, and a plate on each. */
const WING = "#f0d23c"
const WING_LIGHT = "#ffe884"
const HEM = "#5a3ca8"
const PLUM = "#6a48b4"
const PLUM_DEEP = "#241058"
const PLUM_HIGH = "#d8c4ff"
const LINEN = "#fff6e4"
const BOW = "#f08a78"
const FACE = "#ffe0c4"
const NIGHT = "#1a0a2c"
const LEAD = { outer: 6 }
const SCALE = 0.84

const wing = {
  deep: "#b0662c",
  high: "#fff6b8",
  round: 12,
  hatch: 0.08,
}
const plum = (strokes: readonly Stroke[] = [], round = 8) => ({
  deep: PLUM_DEEP,
  high: PLUM_HIGH,
  round,
  strokes,
})
const linen = (strokes: readonly Stroke[] = [], round = 7) => ({
  deep: "#8a6ac0",
  high: "#ffffff",
  round,
  strokes,
})

/**
 * One of his two tails: a whole wing, that he wears folded. It hangs from his shoulder, and
 * ends in a long tip.
 */
const tail = (isNear: boolean): Glass => [
  // The hem, as dark as evening, with a row of small lights in it, like candles
  {
    points: soften([
      -10, -12, 14, -14, 38, 12, 54, 46, 59, 76, 50, 97, 39, 95, 32, 112, 22,
      111, 19, 130, 15, 152, 8, 167, 0, 165, 0, 136, -8, 113, -19, 115, -27,
      101, -37, 99, -43, 75, -35, 42, -20, 10,
    ]),
    colors: [isNear ? HEM : "#4a3494"],
    light: isNear ? 1.4 : 1.1,
    ...LEAD,
    painted: {
      ...plum([], 7),
      strokes: [
        ...along([-36, 86, -16, 99, 10, 103, 34, 98, 51, 84], 6, (x, y) =>
          spot(round(x, y, 4.2), WING_LIGHT),
        ),
        line([9, 118, 8, 154], 5, { paint: "light" }),
      ],
    },
  },
  // Four panes, with the lead for veins
  {
    points: soften([
      -6, -6, 12, -8, 30, 16, 44, 48, 47, 74, 31, 86, 8, 90, -17, 87, -33, 73,
      -26, 42, -13, 12,
    ]),
    colors: isNear
      ? ["#ffdf62", WING, "#f2a62c", "#ffe884"]
      : ["#d4b23c", "#c8a438"],
    light: isNear ? 1.25 : 0.95,
    cut: alongLines(
      [-1, -14, -8, 34, -17, 94],
      [2, -14, 7, 34, 7, 94],
      [5, -14, 23, 34, 33, 94],
    ),
    inner: 3.2,
    outer: 3.6,
    painted: wing,
  },
  // The plate that is painted on it, and looks like an eye.
  ...(
    [
      [18, "#fffdf0"],
      [12.5, "#3a7af0"],
      [5.5, "#241058"],
    ] as const
  ).map(([size, color], i) => ({
    points: round(6, 61, size),
    colors: [color],
    light: isNear ? 1.35 : 1,
    outer: i === 0 ? 3.6 : 0,
    painted: { round: 5 },
  })),
]

const leg: Glass = [
  {
    points: limb([0, -4, 1, 42, 0, 90], [11, 9, 7]),
    colors: [PLUM],
    light: 1.25,
    ...LEAD,
    painted: plum([line([3, 2, 4, 44, 2, 84], 3, { paint: "light" })], 7),
  },
  {
    points: soften([-8, 84, 6, 83, 20, 90, 30, 91, 32, 100, -8, 100]),
    colors: ["#3a2a80"],
    light: 1.3,
    outer: 5,
    painted: plum([line([8, 90, 24, 94], 3, { paint: "light" })], 5),
  },
]

/** A chest like a pigeon's, and a shirtfront on it as stiff as a board. */
const body: Glass = [
  {
    points: soften([
      -17, 11, -22, -14, -27, -42, -23, -66, -4, -77, 18, -74, 32, -56, 32, -34,
      22, -10, 16, 11,
    ]),
    colors: [PLUM],
    light: 1.3,
    ...LEAD,
    painted: plum(
      [line([-19, -56, -20, -28, -13, 2], 5, { paint: "light" })],
      12,
    ),
  },
  {
    points: [
      -9, -73, 20, -72, 31, -52, 29, -34, 18, -12, 7, 3, 0, -20, -9, -48,
    ],
    colors: [LINEN],
    light: 1.4,
    outer: 4.5,
    painted: linen(
      [-44, -30, -16].map((y) => spot(round(11, y, 3.2), "#d88a2a")),
      9,
    ),
  },
]
const bow: Glass = [
  ...[-1, 1].map((side) => ({
    points: soften([0, -3, side * 15, -11, side * 17, 9, 0, 4]),
    colors: [BOW],
    light: 1.3,
    outer: 4,
    painted: { deep: "#8a2f6a", high: "#ffe8c8", round: 6 },
  })),
  {
    points: ring(0, 0, 5).slice(0, 24),
    colors: [BOW],
    light: 1.4,
    outer: 3.4,
    painted: { deep: "#8a2f6a", high: "#ffe8c8", round: 4 },
  },
]

const sleeve: Glass = [
  {
    points: limb([0, -2, 1, 20, 0, 40], [11, 9, 8]),
    colors: [PLUM],
    light: 1.35,
    ...LEAD,
    painted: plum([line([3, 2, 4, 20, 3, 36], 3, { paint: "light" })], 7),
  },
]
/** A cuff, and a white glove. */
const fore: Glass = [
  {
    points: [-7, -4, 7, -4, 8, 22, -8, 23],
    colors: [PLUM],
    light: 1.35,
    ...LEAD,
    painted: plum([], 6),
  },
  {
    points: soften([-10, 19, 10, 18, 9, 29, 13, 38, 9, 48, 0, 52, -8, 47, -9, 30]), // prettier-ignore
    colors: [LINEN],
    light: 1.4,
    outer: 5,
    painted: linen([
      line([-9, 27, 9, 26], 2.6),
      line([-1, 50, 0, 40], 2.4),
      line([5, 49, 5, 40], 2.4),
    ]),
  },
]
/** The napkin over his arm. */
const napkin: Glass = [
  {
    points: soften([-12, -4, 12, -5, 15, 20, 11, 44, 3, 36, -5, 46, -14, 38]),
    colors: [LINEN],
    light: 1.35,
    outer: 4.5,
    painted: linen([
      line([-5, 0, -6, 40], 2.6, { strength: 0.6 }),
      line([5, 0, 6, 34], 2.6, { strength: 0.6 }),
    ]),
  },
]
/** The same, as it cracks. It points ahead. */
const whip: Glass = [
  {
    points: soften([
      18, -140, 92, -138, 162, -104, 204, -44, 210, 4, 186, 56, 130, 90, 44, 98,
      104, 62, 140, 14, 134, -40, 92, -94,
    ]), // prettier-ignore
    colors: ["#ffd8c0", LINEN],
    light: 1.45,
    outer: 6,
    painted: {
      ...linen([], 12),
      strokes: [
        line([60, -128, 130, -100, 172, -40, 172, 20, 120, 78], 4, { strength: 0.6 }),
        line([150, -108, 196, -44, 200, 4, 176, 52], 8, { paint: "#ff3a1e" }),
      ], // prettier-ignore
    },
  },
]

/** Pale, with his nose held high, and nothing in it ever moves. */
const head: Glass = [
  {
    points: soften([
      -24, -32, -16, -54, 6, -59, 25, -48, 29, -31, 41, -27, 44, -18, 31, -13,
      27, 0, 15, 11, -4, 10, -20, -6,
    ]),
    colors: [FACE],
    light: 1.35,
    ...LEAD,
    painted: {
      deep: "#b47a9c",
      high: "#fffdf0",
      round: 11,
      depth: 0.4,
      strokes: [
        line([4, 4, 11, 5, 17, 2], 2.8),
        line([30, -16, 36, -18, 40, -17], 2.6),
      ],
    },
  },
  // Hair that was parted with a ruler.
  {
    points: soften([
      -28, -10, -32, -42, -18, -63, 2, -67, 9, -61, 18, -64, 32, -54, 31, -42,
      22, -50, 9, -56, -5, -50, -14, -38, -18, -12, -23, -4,
    ]),
    colors: [HEM],
    light: 1.35,
    outer: 5,
    painted: plum(
      [
        line([9, -60, 8, -55], 3.4),
        line([-23, -38, -14, -56, 0, -64], 4, { paint: "light" }),
      ],
      8,
    ),
  },
]
/** The long tongue of a butterfly. He wears it rolled up, as a moustache. */
const curl: Glass = [-1, 1].map((side) => ({
  points: limb(
    [
      0, 0, side * 10, 5, side * 21, 2, side * 26, -7, side * 19, -13, side * 14,
      -7,
    ], // prettier-ignore
    [4, 5, 4.2, 3.4, 2.6, 1.6],
  ),
  colors: ["#a886f0"],
  light: 1.45,
  outer: 3,
  painted: plum([], 4),
}))

const feeler: Glass = [
  {
    points: limb([0, 0, -3, -11, -12, -18, -27, -19], [4, 3.6, 3.2, 3]),
    colors: [HEM],
    light: 1.25,
    outer: 3.6,
    painted: plum([], 3),
  },
  {
    points: round(-32, -18, 9, 7.5),
    colors: ["#ffc85a"],
    light: 1.45,
    outer: 3.6,
    painted: { deep: "#b0602a", high: "#fff6c0", round: 5 },
  },
]

const eyesIn = (gaze: Look, isHot = false): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 12 + 7,
        y: -2,
        size: side < 0 ? 9.6 : 8.8,
        color: isHot ? "#ff4a24" : "#ffc23a",
        high: isHot ? "#ffc070" : "#fff8c0",
        inward: side < 0 ? 1 : -1,
        dark: NIGHT,
      },
      gaze,
    ),
  )

/** Three plates in his hand, spread like cards. */
const fan: Glass = [-1, 0, 1].flatMap((i) =>
  plate.map((shape) => ({
    ...shape,
    points: shape.points.map((value, at) =>
      at % 2 ? value * 0.62 + 20 + Math.abs(i) * -3 : value * 0.62 + i * 25,
    ),
    painted: { ...shape.painted, strokes: [] },
  })),
)
const smaller = (glass: Glass, size: number, down: number): Glass =>
  glass.map((shape) => ({
    ...shape,
    points: shape.points.map((value, at) =>
      at % 2 ? value * size + down : value * size,
    ),
    painted: { ...shape.painted, strokes: [] },
  }))

const LEGS = (near: number, far: number) => ({
  nearLeg: { turn: -near },
  farLeg: { turn: -far },
})
const NEAR = (arm: number, hand = 0) => ({
  nearArm: { turn: -arm },
  nearFore: { turn: -hand },
})
const WINGS = (turn: number, wide = 0, tall = 0) => ({
  nearTail: { turn, wide, tall },
  farTail: { turn: turn < 0.9 ? turn * 0.45 : -turn, wide, tall },
})
/** Whoever waits for what comes back to him. */
const READY = {
  all: { turn: 0.06, y: 8 },
  ...NEAR(-1.2, 0.6),
  ...WINGS(0.7, 0.1),
  ...LEGS(0.5, -0.5),
}
/** Spread, for everybody to see. */
const OPEN = WINGS(1.75, 0.3)

const isUp = (foe: Foe) => trayOf(foe).dishes.length > 0
const hides = { wide: -1, tall: -1 }

/**
 * A butler with the tails of a butterfly. His tray, and all that is on it, is in
 * `src/draw/tray.ts`, as the rules say how high that is.
 */
export const butlerfly: FoeGlass = {
  scale: SCALE,
  scatters: 2,
  gives: 0.7,
  glow: { color: "#fff0b8", floor: "#ffe890" },
  acts: (foe) => foe.attack,
  parts: {
    farTail: {
      at: [6, -158],
      late: 0.35,
      points: Math.PI / 2,
      glass: tail(false),
    },
    farLeg: { at: [6, -100], points: Math.PI / 2, glass: leg },
    nearLeg: { at: [-5, -100], points: Math.PI / 2, glass: leg },
    nearTail: {
      at: [-8, -158],
      late: 0.4,
      points: Math.PI / 2,
      glass: tail(true),
    },
    farArm: { at: [12, -158], points: Math.PI / 2, glass: sleeve },
    farFore: {
      on: "farArm",
      at: [0, 38],
      points: Math.PI / 2,
      glass: fore,
    },
    body: { at: [0, -98], glass: body },
    farFeeler: { at: [5, -200], late: 0.3, glass: feeler },
    head: { at: [2, -178], late: 0.06, glass: head },
    nearFeeler: { on: "head", at: [-12, -35], late: 0.35, glass: feeler },
    curl: { on: "head", at: [12, -6], late: 0.1, glass: curl },
    eyes: {
      on: "head",
      at: [2, -24],
      blinks: true,
      looks: {
        idle: eyesIn("tired"),
        "idle crack": eyesIn("wide"),
        "idle wake": eyesIn("shut"),
        windup: eyesIn("angry", true),
        strike: eyesIn("angry", true),
        rest: eyesIn("calm"),
        "rest breath": eyesIn("tired"),
        "rest tray": eyesIn("wide"),
        "rest pudding": eyesIn("wide"),
        "rest down": eyesIn("dazed"),
        "rest cloth": eyesIn("sly"),
        "rest lid": eyesIn("sly"),
        "rest supper": eyesIn("shut"),
      },
    },
    bow: { on: "body", at: [6, -62], hops: 0.15, glass: bow },
    nearArm: { at: [-12, -158], points: Math.PI / 2, glass: sleeve },
    nearFore: {
      on: "nearArm",
      at: [0, 38],
      points: Math.PI / 2,
      glass: fore,
    },
    napkin: {
      on: "nearFore",
      at: [0, 6],
      late: 0.6,
      hangs: true,
      points: Math.PI / 2,
      glass: napkin,
    },
    fan: { on: "nearFore", at: [0, 48], glass: fan },
    dome: { at: [88, 0], glass: smaller(cloche, 1.15, 0) },
    disc: { on: "nearFore", at: [0, 56], glass: smaller(trayGlass, 0.8, 0) },
    bowl: { on: "nearFore", at: [0, 50], glass: smaller(broth, 1.1, 0) },
    treat: { on: "nearFore", at: [0, 46], glass: smaller(pudding, 0.72, 10) },
    whip: { at: [20, -132], points: 0, glass: whip },
  },
  poses: {
    idle: { pose: { ...NEAR(0.5, 1.15), ...WINGS(0.22) }, steps: 12 },
    // He has dozed off standing, as butlers do.
    "idle wake": {
      pose: {
        ...NEAR(0.35, 1.3),
        ...WINGS(0.1),
        head: { turn: 0.28, y: 4 },
      },
    },
    // A seam gives, and there they are. Nobody is more astonished than he is.
    "idle crack": {
      pose: {
        ...NEAR(-0.9, 0.3),
        ...OPEN,
        ...LEGS(0.15, -0.15),
        head: { turn: -0.22 },
      },
      steps: 9,
      ease: overshoot,
    },
    "windup china": {
      pose: {
        all: { turn: 0 },
        ...NEAR(-2.1, -0.3),
        ...WINGS(0.45),
        ...LEGS(0.35, -0.15),
        head: { turn: -0.08 },
      },
      steps: 20,
      ease: creep,
    },
    "strike china": {
      pose: {
        all: { turn: 0.08 },
        ...NEAR(1.6, 0.1),
        ...WINGS(0.55),
        ...LEGS(0.4, -0.3),
      },
      steps: 4,
    },
    "windup cloche": {
      pose: {
        body: { turn: 0.5 },
        nearArm: { x: 26, y: 18, turn: -0.15 },
        farArm: { x: 26, y: 14 },
        head: { x: 36, y: 22, turn: 0.2 },
        farFeeler: { x: 36, y: 22 },
        nearFore: { turn: 0.1 },
        ...WINGS(0.45),
        ...LEGS(0.5, -0.35),
        all: { y: 8, x: -12 },
      },
      steps: 18,
      ease: creep,
    },
    // He puts all of himself behind it, and his tails fly.
    "strike cloche": {
      pose: {
        body: { turn: 0.62 },
        nearArm: { x: 32, y: 20, turn: -0.75 },
        farArm: { x: 30, y: 16 },
        head: { x: 44, y: 26, turn: 0.1 },
        farFeeler: { x: 44, y: 26 },
        ...WINGS(1.1, 0.1),
        ...LEGS(0.9, -0.6),
        all: { y: 8 },
      },
      steps: 4,
    },
    // High over his head with both hands, until it comes down on somebody.
    "windup lid": {
      pose: {
        all: { turn: -0.1, y: -4 },
        ...NEAR(2.75, 0.1),
        head: { turn: 0.16, y: 2 },
        ...WINGS(0.95, 0.15),
        ...LEGS(0.35, -0.3),
        dome: { x: -58, y: -262, turn: -0.12, wide: 0.5, tall: 0.5 },
      },
      steps: 24,
      ease: creep,
    },
    "strike lid": {
      pose: {
        body: { turn: 0.72 },
        nearArm: { x: 38, y: 24, turn: -0.5 },
        farArm: { x: 36, y: 20 },
        head: { x: 50, y: 34, turn: 0.35 },
        farFeeler: { x: 50, y: 34 },
        ...WINGS(1.5, 0.25),
        ...LEGS(0.6, -0.5),
        all: { y: 10 },
        dome: { x: 6, wide: 0.9, tall: 1.1 },
      },
      steps: 3,
    },
    // And what has he got there?
    "rest lid": {
      pose: {
        body: { turn: 0.6 },
        nearArm: { x: 32, y: 22, turn: -0.6 },
        farArm: { x: 30, y: 18 },
        head: { x: 44, y: 40, turn: 0.75 },
        farFeeler: { x: 44, y: 40 },
        ...WINGS(0.5),
        ...LEGS(0.5, -0.4),
        all: { y: 10 },
        dome: { x: 6, y: -40, turn: -0.3, wide: 0.9, tall: 1.1 },
      },
      steps: 9,
    },
    // As far back as it goes, like one who serves at tennis.
    "windup tray": {
      pose: {
        all: { turn: -0.2 },
        ...NEAR(-2.5, -0.5),
        ...WINGS(0.5),
        ...LEGS(0.55, -0.2),
        head: { turn: 0.12 },
      },
      steps: 22,
      ease: creep,
    },
    "strike tray": {
      pose: {
        all: { turn: 0.2 },
        ...NEAR(1.7, 0.1),
        ...WINGS(0.9),
        ...LEGS(0.65, -0.45),
      },
      steps: 3,
    },
    // On his toes, until it comes back.
    "rest tray": { pose: READY, steps: 10 },
    "rest pudding": { pose: READY, steps: 10 },
    "windup soup": {
      pose: {
        bowl: { turn: 1.85 },
        all: { turn: -0.1, y: 6 },
        ...NEAR(1.35, 0.5),
        ...WINGS(0.9, 0.15),
        ...LEGS(0.3, -0.3),
        head: { turn: 0.2 },
      },
      steps: 20,
      ease: creep,
    },
    "strike soup": {
      pose: {
        all: { turn: -0.16 },
        ...NEAR(2.7, 0.1),
        ...WINGS(1.3, 0.2),
        ...LEGS(0.3, -0.2),
        head: { turn: -0.25 },
      },
      steps: 4,
    },
    "windup napkin": {
      pose: {
        all: { turn: -0.14 },
        ...NEAR(-2.2, 0.4),
        ...WINGS(0.3),
        ...LEGS(0.4, -0.1),
      },
      steps: 14,
      ease: creep,
    },
    "strike napkin": {
      pose: {
        all: { turn: 0.12 },
        ...NEAR(1.55, 0),
        ...WINGS(0.6),
        ...LEGS(0.55, -0.35),
      },
      steps: 3,
    },
    "windup above": {
      pose: {
        ...NEAR(0.4, 1.2),
        ...OPEN,
        ...LEGS(0.3, 0.15),
        all: { y: 10 },
        head: { turn: -0.2 },
      },
      steps: 22,
      ease: creep,
    },
    "strike above": {
      pose: {
        ...NEAR(0.9, 0.5),
        ...OPEN,
        ...LEGS(-0.25, -0.45),
        head: { turn: 0.15 },
      },
      steps: 6,
    },
    "windup cloth": {
      pose: {
        all: { turn: -0.2 },
        ...NEAR(1.45, 0),
        ...WINGS(0.35),
        ...LEGS(0.55, -0.05),
      },
      steps: 20,
      ease: creep,
    },
    "strike cloth": {
      pose: {
        all: { turn: -0.34 },
        ...NEAR(-1.6, -0.2),
        ...WINGS(0.8),
        ...LEGS(0.7, 0.05),
      },
      steps: 3,
    },
    // It worked. He bows, a little.
    "rest cloth": {
      pose: { ...NEAR(0.3, 1.9), ...WINGS(0.5), head: { turn: 0.2, y: 3 } },
      steps: 9,
    },
    "windup pudding": {
      pose: {
        treat: { turn: 1.6, y: -6 },
        all: { turn: -0.06 },
        ...NEAR(1.25, 0.35),
        ...WINGS(0.6, 0.1),
        ...LEGS(0.25, -0.2),
      },
      steps: 24,
      ease: creep,
    },
    "strike pudding": {
      pose: {
        all: { turn: 0.16 },
        ...NEAR(1.3, 0),
        ...WINGS(0.8, 0.1),
        ...LEGS(0.6, -0.4),
      },
      steps: 4,
    },
    rest: { pose: { ...NEAR(0.45, 1.3), ...WINGS(0.2) }, steps: 12 },
    // Bent over, with a hand on his knee.
    "rest breath": {
      pose: {
        body: { turn: 0.6 },
        nearArm: { x: 32, y: 22, turn: 0.15 },
        farArm: { x: 30, y: 18 },
        nearFore: { turn: 0.1 },
        head: { x: 44, y: 34, turn: 0.62 },
        farFeeler: { x: 44, y: 34 },
        ...WINGS(0.04),
        ...LEGS(0.5, -0.3),
        all: { y: 14, x: -10 },
      },
      steps: 9,
      ease: easeOut,
    },
    // He sits in what is left of it.
    "rest down": {
      pose: {
        all: { y: 84, turn: -0.06 },
        ...LEGS(1.5, 1.32),
        ...NEAR(0.25, 0.2),
        ...WINGS(1.15, 0.2),
        head: { turn: 0.3, y: 4 },
        curl: { turn: 0.3 },
      },
      steps: 7,
      ease: easeOut,
    },
    // His own supper, at last.
    "rest supper": {
      pose: {
        all: { y: 84, turn: 0.04 },
        ...LEGS(1.5, 1.32),
        ...NEAR(1.1, 0.9),
        ...WINGS(1.0, 0.2),
        head: { turn: 0.12 },
      },
      steps: 20,
    },
  },
  stirs({ foe, time, walked, ahead }) {
    const { attack, mood, cracks } = foe
    const isSupper = attack === "supper"
    const isDown = attack === "down" || isSupper
    const isPanting = attack === "breath"
    // In the second part of the fight his feet are off the floor, until he is out of breath.
    const isFlying =
      (attack === "above" && mood === "strike") ||
      (cracks === 1 && !isDown && !isPanting && attack !== "cloche" && attack !== "cloth") // prettier-ignore
    const isWalking = Math.abs(ahead) > 1 && !isFlying
    const stride = walked / 34
    const swing = isWalking ? Math.sin(stride) * 0.42 : 0
    const beats = isFlying
      ? Math.sin(time * 0.42) * 0.32
      : Math.sin(time / 26) * 0.05
    /** From the plate to his mouth, and no faster than is proper. */
    const spoons = isSupper ? Math.max(0, Math.sin(time / 15)) * 0.9 : 0
    const lean = leanOf(foe)
    // One hand holds up the tower, if there is one.
    const holds = isUp(foe) ? 2.95 : isDown ? 0.1 : 0.75
    const sways = Math.sin(time / (24 - 15 * lean)) * 0.16 * lean
    const pants = isPanting ? Math.sin(time / 6) * 0.07 : 0
    const isPart = (name: string, also = false) =>
      attack === name && (mood === "windup" || also) ? {} : hides
    const isFlicking = attack === "napkin" && mood === "strike"
    return {
      all: {
        y: isWalking ? -Math.abs(Math.sin(stride)) * 5 : 0,
        turn: sways,
      },
      body: { turn: pants },
      nearLeg: { turn: swing + (isFlying ? 0.25 : 0) },
      farLeg: { turn: -swing + (isFlying ? 0.5 : 0) },
      nearTail: { turn: beats, ...(isFlying && { wide: 0.25 }) },
      farTail: { turn: isFlying ? -beats : beats * 0.6 },
      farArm: { turn: -holds - sways },
      farFore: { turn: isUp(foe) ? -0.1 : -1.1 },
      head: { turn: isDown ? Math.sin(time / 9) * 0.08 : pants },
      nearFore: { turn: -spoons },
      curl: { turn: Math.sin(time / 31) * 0.05 },
      napkin: isFlicking ? hides : {},
      whip: isFlicking
        ? { y: trayOf(foe).isUpward ? -CELL / SCALE : 0 }
        : hides,
      fan: isPart("china"),
      dome: attack === "lid" ? {} : isPart("cloche", mood === "strike"),
      disc: isPart("tray"),
      bowl: isPart("soup"),
      treat: isPart("pudding"),
      eyes: { tall: lean * 0.12 },
    }
  },
  splinters: [WING, PLUM, LINEN, BOW, "#c8d4f8"],
}
