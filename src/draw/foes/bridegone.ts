import { isDown } from "@/src/sim/foes/bridegoneFalls"
import { alongLines, line, ring, spot, type Stroke, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { limb, soften } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"

/** A morning coat that has seen a hundred years of rain, and was white once. */
const COAT = "#f0e2c4"
const COAT_DEEP = "#8a5cb8"
const COAT_HIGH = "#fffbe4"
const LINING = "#e0a83c"
const LINING_DEEP = "#8a3c7a"
const LINING_HIGH = "#fff0b0"
const FACE = "#e6d2e4"
const FLOWER = "#ffb02e"
const NIGHT = "#1a0a2c"
const LEAD = { outer: 6 }
const SCALE = 0.74

const coat = (strokes: readonly Stroke[] = [], round = 10) => ({
  deep: COAT_DEEP,
  high: COAT_HIGH,
  round,
  hatch: 0.1,
  strokes,
})
const lining = (strokes: readonly Stroke[] = [], round = 7) => ({
  deep: LINING_DEEP,
  high: LINING_HIGH,
  round,
  strokes,
})

/** Trousers with a crease that has held for a hundred years. */
const thigh: Glass = [
  {
    points: limb([0, -3, 1, 24, 0, 50], [13, 11, 8.5]),
    colors: [LINING],
    light: 1.2,
    ...LEAD,
    painted: lining([line([2, 2, 3, 26, 2, 48], 3, { paint: "light" })]),
  },
]
/** They are too short by now, and so one sees his socks, which are no pair. */
const shin = (sock: string): Glass => [
  {
    points: limb([0, 24, 0, 42], [6, 5.5]),
    colors: [sock],
    light: 1.25,
    outer: 4.5,
    painted: { deep: COAT_DEEP, high: COAT_HIGH },
  },
  {
    points: [-9, -3, 9, -3, 9, 28, -10, 28],
    colors: [LINING],
    light: 1.2,
    ...LEAD,
    painted: lining([line([2, 0, 3, 24], 3, { paint: "light" })]),
  },
  {
    points: soften([-9, 38, 6, 37, 20, 43, 34, 42, 37, 49, 30, 53, -9, 53]),
    colors: ["#6a4aa8"],
    light: 1.25,
    outer: 5,
    painted: {
      deep: "#2a1060",
      high: "#dcc4ff",
      round: 7,
      strokes: [line([-6, 49, 10, 50, 32, 49], 3), spot(ring(8, 43, 3), "ink")],
    },
  },
]

/** As narrow as a candle, and bent from looking back. */
const body: Glass = [
  {
    points: soften([
      -17, 8, -21, -16, -20, -42, -13, -62, 4, -68, 19, -60, 22, -40, 18, -14,
      15, 8,
    ]),
    colors: [COAT, "#fff6dc", LINING],
    light: 1.2,
    cut: alongLines([-24, -10, 2, -30, 12, -70], [0, 12, 8, -24, 22, -62]),
    inner: 3.4,
    ...LEAD,
    painted: coat(
      [
        spot(ring(-5, -12, 3.2).slice(0, 24), FLOWER),
        spot(ring(-3, -27, 3.2).slice(0, 24), FLOWER),
        wash([-16, 2, 0, 5, 14, 2], 7, 0.35),
      ],
      14,
    ),
  },
]

/** One of his two tails. It goes out behind him, and has been through many thorns. */
const tail = (isNear: boolean): Glass => [
  {
    points: soften([
      -11, -6, 11, -7, 14, 22, 10, 50, 4, 78, -2, 66, -7, 82, -12, 58, -15, 24,
    ]),
    colors: isNear ? [COAT, LINING] : ["#d4bcd6"],
    light: isNear ? 1.2 : 0.95,
    cut: alongLines([6, -10, 6, 24, 1, 84]),
    inner: 3.2,
    ...LEAD,
    painted: coat([
      line([-7, 4, -8, 30, -8, 60], 2.6, { strength: 0.6 }),
      line([-14, 38, -6, 36], 2.4),
    ]),
  },
]

const sleeve: Glass = [
  {
    points: limb([0, -2, 1, 20, 0, 42], [11, 9, 9]),
    colors: [COAT],
    light: 1.36,
    ...LEAD,
    painted: coat([line([-7, 32, 1, 35, 8, 32], 2.6)], 7),
  },
]
const fore: Glass = [
  {
    points: [-8, -4, 8, -4, 11, 26, -11, 27],
    colors: [COAT],
    light: 1.36,
    ...LEAD,
    painted: coat([], 7),
  },
  {
    points: [-11, 24, 11, 23, 12, 33, -12, 34],
    colors: [LINING],
    light: 1.3,
    outer: 4.5,
    painted: lining([spot(ring(7, 28, 2.6).slice(0, 24), FLOWER)], 4),
  },
  {
    points: soften([-8, 33, 8, 33, 13, 42, 10, 54, 4, 60, -3, 60, -10, 51]),
    colors: ["#fff6e0"],
    light: 1.3,
    outer: 5,
    painted: {
      deep: COAT_DEEP,
      high: COAT_HIGH,
      strokes: [line([-2, 58, -2, 49], 2.6), line([4, 58, 4, 49], 2.6)],
    },
  },
]

/** A long face with a long nose, which has always come round the corner first. */
const head: Glass = [
  {
    points: soften([
      -15, -34, 14, -36, 21, -26, 34, -18, 32, -12, 20, -11, 17, 4, 7, 13, -6,
      11, -15, -4, -19, -20,
    ]),
    colors: [FACE],
    light: 1.25,
    ...LEAD,
    painted: {
      deep: "#7a5cc0",
      high: "#fffbe8",
      round: 11,
      strokes: [
        line([21, -12, 26, -14, 31, -13], 2.6),
        line([-15, -18, -11, -22, -9, -16, -13, -12], 2.6),
        line([-2, 4, 4, 6, 9, 3], 2.4, { strength: 0.5 }),
      ],
    },
  },
  // His collar, which he can't get off any more.
  {
    points: [-15, 4, 0, 11, 13, 4, 16, 17, 2, 20, -15, 18],
    colors: ["#fff6e0"],
    light: 1.3,
    outer: 5,
    painted: coat([line([0, 10, 1, 19], 3)], 5),
  },
  {
    points: [-10, 12, 0, 17, 0, 23, -11, 27],
    colors: [LINING],
    light: 1.3,
    outer: 4,
    painted: lining([], 4),
  },
  {
    points: [14, 12, 3, 17, 3, 23, 15, 27],
    colors: [LINING],
    light: 1.3,
    outer: 4,
    painted: lining([], 4),
  },
]

/** A hat that was a stovepipe in earnest: it has a seam, a bend, and it smokes. */
const hat: Glass = [
  {
    points: [-18, 2, -19, -28, -25, -62, 9, -68, 15, -32, 17, 2],
    colors: ["#5a78c8", "#7c9ae6", FLOWER],
    light: 1.15,
    cut: (_, y) => (y > -11 ? 2 : y > -37 ? 0 : 1),
    inner: 4,
    ...LEAD,
    painted: {
      deep: "#24126a",
      high: "#dcecff",
      round: 13,
      strokes: [
        line([-10, -14, -11, -30, -16, -58], 3, { paint: "light" }),
        ...[-20, -30, -44, -55].map((y) =>
          spot(ring(6 + (y + 20) * 0.12, y, 2.6).slice(0, 24), "ink"),
        ),
      ],
    },
  },
  {
    points: soften([
      -33, -2, -20, -6, 18, -6, 33, -3, 31, 6, 16, 4, -18, 5, -31, 7,
    ]),
    colors: ["#5a78c8"],
    light: 1.2,
    outer: 5.5,
    painted: { deep: "#24126a", high: "#dcecff", round: 5 },
  },
]

const eyesIn = (look: Look, isHot = false): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 9 + 6,
        y: 0,
        size: side < 0 ? 7.4 : 6.6,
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
        [2, 0, -8, from, -19, tip, -25, tip - curl, -22, tip - curl * 1.7],
        [4.6, 5, 3.4, 2.4, 1.2],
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
        [2, 0, 12, from, 21, tip, 27, tip - curl, 24, tip - curl * 1.7],
        [4.6, 5, 3.4, 2.4, 1.2],
      ),
    ],
    colors: ["#8a5ac8"],
    light: 1.2,
    outer: 3.6,
    painted: { deep: "#3a1a80", high: "#e8d0ff", round: 4 },
  },
]
const WHISKERS = {
  sad: whiskers(3, 13),
  proud: whiskers(2, 0, 8),
  stiff: whiskers(-1, -2),
  fright: whiskers(-5, -15),
}

const flower: Glass = [
  ...Array.from({ length: 5 }, (_, i) => {
    const turn = (i / 5) * Math.PI * 2 - 1.3
    return {
      points: ring(Math.cos(turn) * 7, Math.sin(turn) * 7, 6.4).slice(0, 24),
      colors: [FLOWER],
      light: 1.45,
      outer: 3.6,
      painted: { deep: "#c0601e", high: "#fff6b0", round: 5 },
    }
  }),
  {
    points: ring(0, 0, 4).slice(0, 24),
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
  restingLight: 0.95,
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
      at: [14, -5],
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
        "windup pots": eyesIn("wide"),
        strike: eyesIn("angry", true),
        rest: eyesIn("tired"),
        "rest boots": eyesIn("sly"),
        "rest pots": eyesIn("wide"),
        "rest string": eyesIn("dazed"),
        "rest tripped": eyesIn("dazed"),
        "rest reels": eyesIn("dazed"),
        "rest dropped": eyesIn("shut"),
        "rest smoked": eyesIn("dazed"),
        "rest tied": eyesIn("wide"),
        "rest booted": eyesIn("wide"),
      },
    },
    hat: {
      isLost: true,
      on: "head",
      at: [-3, -33],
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
      },
      steps: 4,
    },
    // Nobody sees him in there.
    "windup pots": {
      pose: { all: { wide: -1, tall: -1, y: 60 } },
      steps: 4,
    },
    "strike pots": {
      pose: {
        ...ARMS(2.9, 2.7, 0.1),
        ...LEGS(0.1, -0.1, 0),
        ...TAILS(0.1),
        all: { tall: 0.12 },
        hat: { y: -26 },
      },
      steps: 3,
    },
    // He has got stuck at the waist.
    "rest pots": {
      pose: {
        ...ARMS(1.15, -1.15, -0.5, 0.5),
        ...LEGS(0.1, -0.1, 0),
        all: { y: 66 },
        hat: { turn: 0.15 },
      },
      steps: 9,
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
    "rest reels": {
      pose: {
        all: { turn: -0.16 },
        ...ARMS(-0.5, 1.9, 0.5),
        ...LEGS(0.9, -0.3, 0.2, 0.3),
        ...TAILS(0.8),
        head: { turn: -0.25 },
        hat: { y: -16, turn: -0.4 },
      },
      steps: 4,
    },
    "rest dropped": flat({ head: { turn: 0.1 } }),
    "rest smoked": {
      pose: {
        all: OVER,
        ...ARMS(-1.7, -2, -0.2),
        ...LEGS(0.9, 0.5, 0.7, 0.4),
        ...TAILS(0.1),
        hat: { y: -22, x: -6, turn: -0.5 },
      },
      steps: 8,
    },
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
    const sticks =
      attack === "pots" && mood === "rest" ? Math.sin(time / 3) * 0.09 : 0
    const shivers = attack === "crack" ? Math.sin(time * 2) * 3 : 0
    const hasBoot = attack === "boots" && mood === "windup"
    return {
      all: {
        y: isRunning ? -Math.abs(Math.sin(stride)) * 9 : 0,
        x: shivers,
        turn: sticks,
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
  splinters: [COAT, LINING, FLOWER, "#7c9ae6", FACE],
}
