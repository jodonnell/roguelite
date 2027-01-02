import { isDown } from "@/src/sim/foes/bridegoneFalls"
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
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"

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
const SCALE = 0.74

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
const shin = (sock: string): Glass => [
  {
    points: limb([0, 20, 0, 42], [7, 6.5]),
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
  {
    points: soften([
      -12, 38, 2, 35, 14, 40, 28, 45, 40, 38, 47, 30, 49, 40, 42, 51, 30, 54,
      -12, 54,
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

/** One of his two tails, as long as a swallow's, and lined with gold. */
const tail = (isNear: boolean): Glass => [
  {
    points: [
      -15, -8, 13, -9, 20, 18, 19, 42, 9, 92, -4, 66, -18, 80, -23, 44, -20, 16,
    ],
    colors: isNear ? [COAT, LINING] : [LINING],
    light: isNear ? 1.25 : 1,
    cut: alongLines([4, -12, 3, 30, 2, 92]),
    inner: 3.2,
    ...LEAD,
    painted: isNear
      ? { ...coat([line([-9, 2, -12, 30, -13, 62], 3, { strength: 0.5 })]) }
      : lining([line([-6, 4, -8, 34, -8, 60], 3, { strength: 0.6 })]),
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
  {
    points: soften([-9, 32, 9, 32, 15, 43, 12, 55, 5, 62, -4, 62, -12, 53]),
    colors: ["#fff6e0"],
    light: 1.35,
    outer: 5,
    painted: {
      deep: COAT_DEEP,
      high: COAT_HIGH,
      strokes: [line([-3, 60, -2, 50], 2.6), line([5, 60, 5, 50], 2.6)],
    },
  },
]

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

const eyesIn = (look: Look, isHot = false): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 11 + 8,
        y: -2,
        size: side < 0 ? 10 : 9,
        color: isHot ? "#ff4a24" : "#ffc23a",
        high: isHot ? "#ffc070" : "#fff8c0",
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

/** A boot out of his coat. */
const held: Glass = [
  {
    points: soften([-9, -14, 9, -14, 10, 4, 25, 9, 27, 18, -10, 18]),
    colors: ["#ff6a34"],
    light: 1.4,
    outer: 5,
    painted: { deep: "#b0200e", high: "#ffe0a0", round: 7 },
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

const LEGS = (near: number, far: number, nearKnee = 0, farKnee = nearKnee) => ({
  nearThigh: { turn: -near },
  farThigh: { turn: -far },
  nearShin: { turn: nearKnee },
  farShin: { turn: farKnee },
})
const ARMS = (near: number, far: number, nearFore = 0, farFore = nearFore) => ({
  nearArm: { turn: -near },
  farArm: { turn: -far },
  nearFore: { turn: -nearFore },
  farFore: { turn: -farFore },
})
const TAILS = (turn: number) => ({
  nearTail: { turn },
  farTail: { turn: turn + 0.22 },
})

/** On his face, with his middle over the place where he lies. */
const FLAT = { turn: 1.5, x: -84, y: -22 }
/** On his back, and his feet are in the air. */
const OVER = { turn: -1.42, x: 84, y: -26 }
const SITS = { y: 62, turn: -0.12 }

const flat = (pose: FoeGlass["poses"][string]["pose"] = {}) => ({
  pose: {
    all: FLAT,
    ...ARMS(2.7, 2.2, 0.3),
    ...LEGS(-0.15, 0.2, 0.9, 0.3),
    ...TAILS(0.25),
    head: { turn: -0.35 },
    hat: { x: 12, y: -22, turn: 0.55 },
    ...pose,
  },
  steps: 9,
})

/**
 * A bridegroom who has run over the roofs for a hundred years. His kettles and the string
 * are in `src/draw/kettles.ts`, as they have a place of their own.
 */
export const bridegone: FoeGlass = {
  scale: SCALE,
  scatters: 2,
  gives: 0.8,
  glow: { color: "#ffe2b0", floor: "#ffd890" },
  acts: (foe) =>
    foe.attack === "bolt" && foe.flight?.isHugged
      ? "hug"
      : foe.attack === "bolt" && foe.flight?.leap
        ? "leap"
        : foe.attack,
  parts: {
    farTail: {
      isLost: true,
      at: [-12, -98],
      late: 0.5,
      points: Math.PI / 2,
      glass: tail(false),
    },
    farArm: {
      isLost: true,
      at: [6, -146],
      late: 0.1,
      points: Math.PI / 2,
      glass: sleeve,
    },
    farFore: {
      isLost: true,
      on: "farArm",
      at: [0, 40],
      late: 0.14,
      points: Math.PI / 2,
      glass: fore,
    },
    farThigh: {
      isLost: true,
      at: [4, -100],
      points: Math.PI / 2,
      glass: thigh,
    },
    farShin: {
      isLost: true,
      on: "farThigh",
      at: [0, 48],
      points: Math.PI / 2,
      glass: shin(FLOWER),
    },
    nearThigh: {
      isLost: true,
      at: [-4, -100],
      points: Math.PI / 2,
      glass: thigh,
    },
    nearShin: {
      isLost: true,
      on: "nearThigh",
      at: [0, 48],
      points: Math.PI / 2,
      glass: shin("#9a6ae0"),
    },
    bonds: { isLost: true, on: "nearThigh", at: [5, 40], glass: bonds },
    nearTail: {
      isLost: true,
      at: [-14, -100],
      late: 0.55,
      points: Math.PI / 2,
      glass: tail(true),
    },
    body: { isLost: true, at: [0, -96], glass: body },
    flower: {
      isLost: true,
      on: "body",
      at: [13, -46],
      hops: 0.2,
      glass: flower,
    },
    head: { isLost: true, on: "body", at: [3, -74], late: 0.08, glass: head },
    whiskers: {
      isLost: true,
      on: "head",
      at: [17, -4],
      looks: {
        idle: WHISKERS.sad,
        "idle crack": WHISKERS.fright,
        "idle leap": WHISKERS.fright,
        "idle hug": WHISKERS.stiff,
        windup: WHISKERS.stiff,
        strike: WHISKERS.proud,
        rest: WHISKERS.sad,
        "rest booted": WHISKERS.fright,
      },
    },
    eyes: {
      isLost: true,
      on: "head",
      at: [3, -21],
      blinks: true,
      looks: {
        idle: eyesIn("wide"),
        "idle wake": eyesIn("tired"),
        "idle hug": eyesIn("angry"),
        windup: eyesIn("angry", true),
        "windup spring": eyesIn("wide", true),
        strike: eyesIn("angry", true),
        rest: eyesIn("tired"),
        "rest boots": eyesIn("sly"),
        "rest spring": eyesIn("shut"),
        "rest string": eyesIn("dazed"),
        "rest tripped": eyesIn("dazed"),
        "rest dropped": eyesIn("shut"),
        "rest bow": eyesIn("shut"),
        "rest tied": eyesIn("wide"),
        "rest booted": eyesIn("wide"),
      },
    },
    hat: {
      isLost: true,
      on: "head",
      at: [-3, -40],
      hops: 0.45,
      glass: hat,
    },
    nearArm: {
      isLost: true,
      at: [-5, -146],
      late: 0.1,
      points: Math.PI / 2,
      glass: sleeve,
    },
    nearFore: {
      isLost: true,
      on: "nearArm",
      at: [0, 40],
      late: 0.14,
      points: Math.PI / 2,
      glass: fore,
    },
    boot: { isLost: true, on: "nearFore", at: [4, 58], glass: held },
  },
  poses: {
    idle: { pose: { ...ARMS(0.2, 0.1, 0.3), ...TAILS(0.2) }, steps: 10 },
    // He sits on the roof, with his chin in his hand, and looks at the moon.
    "idle wake": {
      pose: {
        all: { ...SITS, turn: -0.1 },
        ...LEGS(1.75, 1.5, 1.5, 1.35),
        ...ARMS(0.75, 0.35, 2.25, 0.3),
        ...TAILS(1),
        head: { turn: -0.22 },
      },
    },
    "idle crack": {
      pose: {
        ...ARMS(2.7, 2.4, 0.4),
        ...LEGS(0.2, -0.2, 0.2),
        ...TAILS(0.5),
        hat: { y: -6, turn: -0.2 },
      },
      steps: 5,
    },
    "idle bolt": {
      pose: {
        all: { turn: 0.24 },
        ...ARMS(-0.9, -0.5, 1.5),
        ...TAILS(0.85),
        head: { turn: -0.16 },
        hat: { turn: -0.16 },
      },
      steps: 5,
    },
    "idle hug": {
      pose: {
        all: { turn: 0.2 },
        ...ARMS(0.55, 0.8, 1.5, 1.3),
        ...TAILS(0.8),
        head: { turn: -0.1 },
        hat: { turn: -0.14 },
      },
      steps: 5,
    },
    "idle leap": {
      pose: {
        all: { turn: 0.16 },
        ...ARMS(1.9, -1.3, 0.3),
        ...LEGS(1.45, -0.9, 0.35, 0.5),
        ...TAILS(1.5),
        hat: { y: -9, turn: -0.2 },
      },
      steps: 5,
    },
    // His hands on his knees, and all of him goes up and down.
    "rest pant": {
      pose: {
        body: { turn: 0.5 },
        nearArm: { x: 32, y: 10, turn: 0.05 },
        farArm: { x: 32, y: 10, turn: -0.3 },
        nearFore: { turn: 0.25 },
        farFore: { turn: 0.25 },
        ...LEGS(0.5, 0.15, 0.75, 0.5),
        ...TAILS(0.05),
        head: { turn: -0.3 },
        all: { y: 9 },
      },
      steps: 10,
      ease: easeOut,
    },
    rest: {
      pose: {
        body: { turn: 0.25 },
        ...ARMS(0.3, 0.1, 0.4),
        ...LEGS(0.3, 0, 0.4),
        ...TAILS(0.1),
      },
      steps: 10,
    },
    "windup boots": {
      pose: {
        all: { turn: -0.14 },
        ...ARMS(3.73, 1.2, -0.7, 0.3),
        ...LEGS(0.55, -0.2, 0.3),
        ...TAILS(0.3),
      },
      steps: 18,
      ease: creep,
    },
    "strike boots": {
      pose: {
        all: { turn: 0.16 },
        ...ARMS(1.5, -0.7, 0.2, 0.3),
        ...LEGS(0.5, -0.4, 0.2),
        ...TAILS(0.9),
      },
      steps: 4,
    },
    // He lowers his hat like a bull, and scrapes.
    "windup feet": {
      pose: {
        body: { turn: 0.72 },
        nearArm: { x: 44, y: 20, turn: 0.9 },
        farArm: { x: 44, y: 20, turn: 0.6 },
        nearFore: { turn: -0.7 },
        farFore: { turn: -0.7 },
        ...LEGS(0.9, 0.1, 1.25, 0.5),
        ...TAILS(1.5),
        head: { turn: 0.15 },
        all: { y: 12, x: -14 },
      },
      steps: 20,
      ease: creep,
    },
    "strike feet": {
      pose: {
        body: { turn: 0.66 },
        nearArm: { x: 42, y: 18, turn: 1.3 },
        farArm: { x: 42, y: 18, turn: 1 },
        ...TAILS(1.6),
        head: { turn: 0.1 },
        all: { x: -3 },
      },
      steps: 4,
    },
    // He draws himself up, with his hat as high as he gets it: then it comes down.
    "windup bow": {
      pose: {
        all: { turn: -0.2 },
        body: { turn: -0.3 },
        ...ARMS(2.95, -0.9, -0.1, 0.2),
        ...LEGS(0.5, -0.25, 0.1),
        ...TAILS(0.1),
        head: { turn: -0.2 },
        hat: { y: -46, x: 22, turn: 0.35 },
      },
      steps: 30,
      ease: creep,
    },
    "strike bow": {
      pose: {
        all: { y: 10 },
        body: { turn: 1.75, x: 10 },
        nearArm: { x: 74, y: 62, turn: -1.35 },
        farArm: { x: 60, y: 62, turn: 1.2 },
        ...LEGS(0.5, -0.5, 0.1),
        ...TAILS(1.7),
        hat: { y: -30, turn: 0.3 },
      },
      steps: 4,
    },
    "rest bow": {
      pose: {
        all: { y: 6 },
        body: { turn: 1.45, x: 6 },
        nearArm: { x: 62, y: 46, turn: -0.5 },
        farArm: { x: 52, y: 46, turn: 0.3 },
        ...LEGS(0.4, -0.3, 0.2),
        ...TAILS(1.1),
        hat: { y: -14, turn: 0.3 },
      },
      steps: 8,
    },
    // Up there he goes down as far as his knees give, with his arms out like a bather.
    "windup spring": {
      pose: {
        all: { y: 62 },
        body: { turn: 0.5 },
        ...ARMS(-1.5, -1.9, -0.4),
        ...LEGS(1.75, 1.45, 2.3, 2.1),
        ...TAILS(0.9),
        head: { turn: -0.25 },
      },
      steps: 40,
      ease: creep,
    },
    // And comes down with both feet first.
    "strike spring": {
      pose: {
        all: { turn: -0.35 },
        ...ARMS(2.7, 2.2, 0.3),
        ...LEGS(0.95, 0.65, 0.15, 0.1),
        ...TAILS(2.1),
        hat: { y: -14, turn: -0.15 },
      },
      steps: 6,
    },
    "rest spring": {
      pose: {
        all: { y: 44 },
        body: { turn: 0.75 },
        ...ARMS(0.9, 0.6, 0.2),
        ...LEGS(1.5, 1.15, 2, 1.7),
        ...TAILS(0.5),
        hat: { y: 12 },
      },
      steps: 4,
    },
    "windup string": {
      pose: {
        all: { turn: -0.1 },
        ...ARMS(2.9, 0.9, 0.1, 0.4),
        ...LEGS(0.5, -0.4, 0.3, 0.1),
        ...TAILS(0.5),
      },
      steps: 20,
      ease: creep,
    },
    "strike string": {
      pose: {
        ...ARMS(3, 1.3, 0, 0.2),
        ...LEGS(0.55, -0.5, 0.25, 0.1),
        ...TAILS(0.9),
      },
      steps: 5,
    },
    "rest tripped": flat(),
    "rest dropped": flat({ head: { turn: 0.1 } }),
    "rest tied": {
      pose: {
        all: OVER,
        ...ARMS(-1.6, -1.9, -0.3),
        ...LEGS(0.55, 0.5, 0.15, 0.15),
        ...TAILS(0.1),
        hat: { y: -24, x: -6, turn: -0.5 },
      },
      steps: 8,
    },
    "rest booted": {
      pose: {
        all: { ...SITS, turn: -0.2 },
        ...LEGS(1.5, 1.3, 0.1, 0),
        ...ARMS(-0.5, -0.8, -0.2),
        ...TAILS(0.9),
        hat: { y: 14, turn: 0.1 },
      },
      steps: 6,
    },
  },
  stirs({ foe, time, walked }) {
    const { attack, mood, moodSteps } = foe
    const isRunning =
      (attack === "bolt" && !foe.flight?.leap) ||
      (attack === "feet" && mood === "strike")
    const stride = walked / 52
    const legs = (phase: number) => {
      const swing = Math.sin(stride + phase)
      return {
        thigh: { turn: isRunning ? -0.45 - swing * 1.05 : 0 },
        shin: {
          turn: isRunning ? 0.95 + Math.cos(stride + phase) * 0.75 : 0,
        },
      }
    }
    const near = legs(0)
    const far = legs(Math.PI)
    const pants = attack === "pant" ? Math.sin(time / 5) : 0
    const isFlat = mood === "rest" && isDown(foe)
    const kicks = isFlat ? Math.sin(time / 4) * 0.25 : 0
    const scrapes =
      attack === "feet" && mood === "windup" ? Math.sin(moodSteps / 3) * 0.5 : 0
    // He trembles before he lets go.
    const trembles =
      attack === "spring" && mood === "windup" && moodSteps > 30
        ? Math.sin(time * 1.7) * 2.5
        : 0
    const shivers = attack === "crack" ? Math.sin(time * 2) * 3 : 0
    const hasBoot = attack === "boots" && mood === "windup"
    return {
      all: {
        y: isRunning ? -Math.abs(Math.sin(stride)) * 9 : 0,
        x: shivers + trembles,
      },
      nearThigh: { turn: near.thigh.turn + scrapes },
      nearShin: { turn: near.shin.turn + kicks },
      farThigh: far.thigh,
      farShin: { turn: far.shin.turn - kicks },
      body: { tall: pants * 0.05, turn: pants * 0.05 },
      head: { turn: pants * 0.06 },
      flower: { turn: Math.sin(time / 30) * 0.12 },
      boot: hasBoot ? {} : { wide: -1, tall: -1 },
      bonds: attack === "tied" ? {} : { wide: -1, tall: -1 },
    }
  },
  splinters: [COAT, LINING, FLOWER, DUSK_LIGHT, FACE],
}
