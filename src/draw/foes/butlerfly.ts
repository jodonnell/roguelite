import { hasServed } from "@/src/sim/foes/butlerfly"
import { NAPKIN } from "@/src/sim/foes/butlerflyAttacks"
import { isFull, loadOf, trayOf } from "@/src/sim/foes/butlerflyTray"
import type { Foe } from "@/src/sim/foes/foe"
import { alongLines, line, ring, spot, type Stroke, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { limb, soften } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import { cloche, plate, pudding } from "../shots/dishes"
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

/** One of his two tails. It hangs from his shoulder, and ends in a long tip. */
const tail = (isNear: boolean): Glass => [
  // The hem, as dark as evening, and its long tip
  {
    points: soften([
      -33, 72, 0, 84, 48, 74, 46, 92, 36, 112, 23, 110, 19, 128, 14, 152, 8,
      166, 1, 164, 1, 134, -7, 112, -24, 108, -34, 90,
    ]), // prettier-ignore
    colors: [isNear ? HEM : "#46308a"],
    light: isNear ? 1.35 : 1.1,
    ...LEAD,
    painted: {
      ...plum([], 9),
      strokes: [
        // A row of small lights in it, like candles
        ...(
          [
            [-20, 95],
            [-3, 101],
            [22, 100],
            [37, 90],
          ] as const
        ).map(([x, y]) => spot(ring(x, y, 4.4).slice(0, 24), WING_LIGHT)),
        line([10, 118, 8, 154], 4, { paint: "light" }),
      ],
    },
  },
  {
    points: soften([
      -8, -10, 12, -12, 32, 14, 45, 50, 48, 78, 28, 88, 4, 87, -18, 86, -33, 76,
      -26, 42, -16, 10,
    ]), // prettier-ignore
    colors: isNear ? [WING, WING_LIGHT] : ["#c8b858", "#d4c66a"],
    light: isNear ? 1.12 : 0.95,
    cut: alongLines([-30, 40, 8, 48, 50, 34]),
    inner: 3.4,
    ...LEAD,
    painted: {
      ...wing,
      strokes: [
        // Veins, as of leaves, from where it is hung up.
        line([2, -6, -12, 34, -20, 76], 3, { paint: HEM }),
        line([3, -6, 4, 40, 4, 48], 3, { paint: HEM }),
        line([4, -6, 24, 34, 36, 78], 3, { paint: HEM }),
        // The plate that is painted on it, and looks like an eye.
        spot(ring(8, 66, 15).slice(0, 48), "#fffdf0"),
        line(ring(8, 66, 11), 3.4, { paint: "#3a62e0" }),
        spot(ring(8, 66, 6).slice(0, 48), BOW),
      ],
    },
  },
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

/** A shirtfront as stiff as a board, between two halves of a waistcoat. */
const body: Glass = [
  {
    points: soften([
      -19, 8, -22, -18, -24, -46, -17, -70, 0, -76, 17, -70, 25, -46, 21, -16,
      17, 8,
    ]), // prettier-ignore
    colors: [PLUM],
    light: 1.25,
    ...LEAD,
    painted: plum([line([-17, -56, -18, -24, -15, 2], 4, { paint: "light" })], 12), // prettier-ignore
  },
  {
    points: [-9, -72, 20, -71, 23, -46, 14, -18, 5, -2, -3, -22, -10, -48],
    colors: [LINEN],
    light: 1.3,
    outer: 4.5,
    painted: linen([
      spot(ring(6, -44, 3).slice(0, 24), "#d88a2a"),
      spot(ring(6, -31, 3).slice(0, 24), "#d88a2a"),
      spot(ring(6, -18, 3).slice(0, 24), "#d88a2a"),
    ]),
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
    points: limb([0, 0, 52, -16, 104, 6, 158, -12, 212, 2], [6, 15, 17, 14, 3]),
    colors: ["#ffd8c0", LINEN],
    light: 1.45,
    outer: 5,
    cut: (x) => (x > 128 ? 0 : 1),
    inner: 3,
    painted: {
      ...linen([], 8),
      strokes: [
        line([10, 2, 54, -10, 104, 10, 158, -6, 204, 2], 3, { strength: 0.6 }),
        line([150, -14, 180, -6, 208, 2], 7, { paint: "#ff3a1e" }),
      ],
    },
  },
]

/** Pale, long in the chin, and nothing in it ever moves. */
const head: Glass = [
  {
    points: soften([
      -20, -30, -14, -46, 6, -50, 22, -40, 25, -20, 20, -2, 8, 8, -6, 6, -18,
      -8,
    ]), // prettier-ignore
    colors: [FACE],
    light: 1.3,
    ...LEAD,
    painted: {
      deep: "#8a5cc0",
      high: "#fffdf0",
      round: 14,
      strokes: [
        line([0, 0, 7, 1, 13, -2], 2.6),
        wash([-16, -4, -2, 6, 12, 4], 7, 0.4),
      ],
    },
  },
  // Hair that was parted with a ruler.
  {
    points: soften([
      -25, -16, -26, -42, -11, -60, 10, -59, 27, -46, 26, -39, 10, -46, -6,
      -44, -15, -34, -18, -16,
    ]), // prettier-ignore
    colors: [HEM],
    light: 1.2,
    outer: 5,
    painted: plum(
      [
        line([6, -56, 4, -47], 3, { paint: "light" }),
        line([-20, -36, -8, -50, 2, -52], 3, { paint: "light" }),
      ],
      7,
    ),
  },
]
/** The long tongue of a butterfly. He wears it rolled up, as a moustache. */
const curl: Glass = [-1, 1].map((side) => ({
  points: limb(
    [
      0, 0, side * 8, 4, side * 16, 1, side * 19, -6, side * 13, -9, side * 11,
      -4,
    ], // prettier-ignore
    [3, 3.4, 2.8, 2.4, 2, 1.2],
  ),
  colors: ["#a886f0"],
  light: 1.3,
  outer: 2.4,
  painted: plum([], 4),
}))

const feeler: Glass = [
  {
    points: limb([0, 0, -4, -11, -14, -18, -28, -18], [3.6, 3, 2.8, 2.4]),
    colors: [HEM],
    light: 1.25,
    outer: 3.6,
    painted: plum([], 3),
  },
  {
    points: soften([-26, -25, -36, -25, -40, -18, -33, -12, -25, -14]),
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
        x: side * 10 + 5,
        y: 0,
        size: side < 0 ? 7.8 : 7.2,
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
/** Spread, for everybody to see. */
const OPEN = WINGS(1.75, 0.3)

const isUp = (foe: Foe) => loadOf(foe) > 0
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
  guards: ["nearArm", "nearFore", "dome"],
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
    farFeeler: { at: [10, -206], late: 0.3, glass: feeler },
    head: { at: [2, -182], late: 0.06, glass: head },
    nearFeeler: { on: "head", at: [-4, -40], late: 0.35, glass: feeler },
    curl: { on: "head", at: [8, -7], late: 0.1, glass: curl },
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
        "rest totter": eyesIn("wide"),
        "rest down": eyesIn("dazed"),
        "rest cloth": eyesIn("sly"),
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
    dome: { on: "nearFore", at: [0, 50], glass: smaller(cloche, 0.8, 50) },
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
    "strike cloche": {
      pose: {
        body: { turn: 0.55 },
        nearArm: { x: 30, y: 18, turn: -1.3 },
        farArm: { x: 28, y: 14 },
        head: { x: 40, y: 22 },
        farFeeler: { x: 40, y: 22 },
        ...WINGS(0.5),
        ...LEGS(0.8, -0.5),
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
    "windup round": {
      pose: {
        all: { turn: -0.2 },
        ...NEAR(1.9, 0.5),
        ...WINGS(0.6),
        ...LEGS(0.4, -0.2),
      },
      steps: 16,
      ease: creep,
    },
    "strike round": {
      pose: { all: { turn: 0.2 }, ...NEAR(1.4, 0.1), ...WINGS(0.9) },
      steps: 4,
    },
    rest: { pose: { ...NEAR(0.45, 1.3), ...WINGS(0.2) }, steps: 12 },
    "rest totter": {
      pose: {
        ...NEAR(-2.3, -0.3),
        ...WINGS(0.8, 0.15),
        head: { turn: -0.35 },
      },
      steps: 6,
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
    const { attack, mood } = foe
    const isTottering = attack === "totter"
    const isFlying = attack === "above" && mood === "strike"
    const isWalking = Math.abs(ahead) > 1 && !isFlying
    const stride = walked / (isTottering ? 26 : 34)
    const swing = isWalking ? Math.sin(stride) * (isTottering ? 0.7 : 0.42) : 0
    const beats = isFlying
      ? Math.sin(time * 0.42) * 0.32
      : Math.sin(time / 26) * 0.05
    const isSupper = attack === "supper"
    const isDown = attack === "down" || isSupper
    /** From the plate to his mouth, and no faster than is proper. */
    const spoons = isSupper ? Math.max(0, Math.sin(time / 15)) * 0.9 : 0
    // One hand holds up the tower. With nothing on it, the tray is before him.
    // He has just served, and holds it down: now a blow gets past it.
    const isLow = isDown || (hasServed(foe) && !isUp(foe))
    const holds = isLow ? 0.1 : isUp(foe) ? 2.95 : 0.75
    const hand = isLow ? 0.2 : isUp(foe) ? 0.1 : 1.1
    const sways = isTottering ? Math.sin(time / 7) * 0.13 : 0
    const isPart = (name: string) =>
      attack === name && mood === "windup" ? {} : hides
    return {
      all: {
        y: isWalking ? -Math.abs(Math.sin(stride)) * 5 : 0,
        turn: sways,
      },
      nearLeg: { turn: swing },
      farLeg: { turn: -swing },
      nearTail: { turn: beats },
      farTail: { turn: isFlying ? -beats : beats * 0.6 },
      farArm: { turn: -holds - sways },
      farFore: { turn: -hand },
      head: { turn: isDown ? Math.sin(time / 9) * 0.08 : 0 },
      nearFore: { turn: -spoons },
      curl: { turn: Math.sin(time / 31) * 0.05 },
      napkin: attack === "napkin" && mood === "strike" ? hides : {},
      whip:
        attack === "napkin" && mood === "strike"
          ? { y: trayOf(foe).isUpward ? -NAPKIN.lifted / SCALE : 0 }
          : hides,
      fan: isPart("china"),
      dome: isPart("cloche"),
      treat: isPart("pudding"),
      eyes: { tall: isFull(foe) ? 0.12 : 0 },
    }
  },
  splinters: [WING, PLUM, LINEN, BOW, "#c8d4f8"],
}
