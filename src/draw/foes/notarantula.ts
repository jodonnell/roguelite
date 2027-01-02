import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import { pensOf } from "@/src/sim/foes/notarantulaPens"
import { willOf } from "@/src/sim/foes/notarantulaWill"
import { line, ring, spot, type Stroke, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { limb, soften } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"

/** Sealing wax, of which she is made, the vellum that she wears, and brass. */
const WAX = "#b0409c"
const WAX_LIT = "#d062b4"
const WAX_DEEP = "#3c1068"
const WAX_HIGH = "#ffc4ec"
const VELLUM = "#fbeccb"
const VELLUM_DEEP = "#9a6a9c"
const VELLUM_HIGH = "#fffdf0"
const BRASS = "#f0b23c"
const BRASS_DEEP = "#9a4a3c"
const BRASS_HIGH = "#fff6c0"
const NIGHT = "#1a0a2c"
const INK = "#4a5cd8"

const wax = (strokes: readonly Stroke[] = [], round = 12) => ({
  deep: WAX_DEEP,
  high: WAX_HIGH,
  round,
  strokes,
})
const vellum = (strokes: readonly Stroke[] = [], round = 7) => ({
  deep: VELLUM_DEEP,
  high: VELLUM_HIGH,
  round,
  strokes,
})

const disc = (x: number, y: number, a: number, b = a) =>
  ring(x, y, a, b).slice(0, 24)

/** Her eyes from below: the two that she reads with, and six that look out for clients. */
const PAIRS = [
  { y: -25, aside: 17, size: 14.5 },
  { y: -47, aside: 30, size: 6.6 },
  { y: -52, aside: 11, size: 7.8 },
  { y: -66, aside: 21, size: 5 },
]

/**
 * What she is the notary with: a ball of sealing wax, as large as herself, with her own
 * seal pressed into it, as nobody else has ever asked for that.
 */
const belly: Glass = [
  {
    points: soften([
      -8, -78, 34, -72, 64, -44, 74, -4, 64, 34, 42, 54, 34, 78, 23, 60, 4, 66,
      -8, 88, -20, 64, -48, 52, -70, 20, -74, -22, -50, -62,
    ]),
    colors: [WAX],
    light: 1.25,
    outer: 7,
    painted: wax(
      [
        line([-56, -34, -36, -58, -6, -66], 9, { paint: "light" }),
        line([-64, -8, -62, -20], 6, { paint: "light" }),
        line([-8, 70, -8, 80], 4, { paint: "light" }),
        wash([-50, 42, 0, 56, 48, 40], 13, 0.4),
      ],
      34,
    ),
  },
  // The seal, and her own face in it, with all that looks out of it
  {
    points: disc(-20, -4, 43, 42),
    colors: [WAX_LIT],
    light: 1.35,
    outer: 4.5,
    painted: wax(
      [line(ring(-20, -4, 34, 33), 3, { strength: 0.6, width: [3] })],
      9,
    ),
  },
  ...PAIRS.flatMap(({ y, aside, size }) =>
    ([-1, 1] as const).map((side): Shape => ({
      points: disc(-20 + side * aside * 0.62, y * 0.6 + 19, size * 0.5),
      colors: [WAX_DEEP],
      light: 0.9,
      outer: 0,
      painted: {},
    })),
  ),
  {
    points: limb([-29, 17, -20, 14, -11, 17], [1.4, 2.6, 1.4]),
    colors: [WAX_DEEP],
    light: 0.9,
    outer: 0,
    painted: {},
  },
]

/** The bodice in which all of her legs meet. */
const chest: Glass = [
  {
    points: soften([
      -30, -34, 0, -42, 28, -32, 36, -4, 26, 26, 2, 36, -26, 24, -36, -4,
    ]),
    colors: [WAX],
    light: 1.06,
    outer: 6,
    painted: wax(
      [-10, 4, 18].map((y) => spot(disc(3, y, 3.6), BRASS)),
      15,
    ),
  },
]

/** The bands that all of her trade wear, and no one else. */
const bands: Glass = [
  {
    points: [-20, -6, 0, -11, 20, -6, 16, 7, 0, 3, -16, 7],
    colors: [VELLUM],
    light: 1.3,
    outer: 4.4,
    painted: vellum(),
  },
  ...([-1, 1] as const).map((side) => ({
    points: [side * 2, 2, side * 13, 4, side * 19, 41, side * 4, 42],
    colors: [VELLUM],
    light: 1.3,
    outer: 4.4,
    isSharp: true,
    painted: vellum([
      line([side * 8, 10, side * 10, 34], 2.2, { strength: 0.5 }),
    ]),
  })),
]

/** One roll of her wig, seen from its end. */
const rollOf = (x: number, y: number, size: number): Shape => ({
  points: disc(x, y, size * 1.25, size),
  colors: [VELLUM],
  light: 1.3,
  outer: 4,
  painted: vellum(
    [
      line(
        Array.from({ length: 11 }, (_, i) => i * 0.8).flatMap((turn) => [
          x + Math.cos(turn) * size * (0.12 + turn * 0.08) * 1.2,
          y + Math.sin(turn) * size * (0.12 + turn * 0.08),
        ]),
        2.6,
        { strength: 0.7 },
      ),
    ],
    7,
  ),
})

/** A wig such as the law wears, and under it a small face that has read everything. */
const head: Glass = [
  {
    points: soften([
      -46, 8, -56, -22, -50, -54, -38, -82, -16, -99, 16, -99, 38, -82, 50, -54,
      56, -22, 46, 8, 20, 14, -20, 14,
    ]),
    colors: [VELLUM],
    light: 1.25,
    outer: 6,
    painted: vellum(
      ([-1, 1] as const).flatMap((side) => [
        line([side * 6, -97, side * 14, -88, side * 30, -72], 3),
        line([side * 20, -95, side * 36, -74, side * 42, -56], 3, {
          strength: 0.6,
        }),
      ]),
      14,
    ),
  },
  {
    points: soften([
      -38, -30, -36, -58, -20, -76, 0, -68, 20, -76, 36, -58, 38, -30, 28, -2,
      12, 15, -12, 15, -28, -2,
    ]),
    colors: ["#e6a8dc"],
    light: 1.2,
    outer: 5,
    painted: {
      deep: "#6a2c9c",
      high: "#ffe6f4",
      round: 12,
      strokes: [
        // She has never said yes at once.
        line([-9, 4, 0, 0, 9, 4], 4),
        line([-4, 9, 5, 9], 2.4, { strength: 0.6 }),
      ],
    },
  },
]

/** The front of that wig. It slips with each blow, and then she sees nothing any more. */
const curls: Glass = [
  {
    points: soften([
      -47, -52, -40, -84, -17, -102, 17, -102, 40, -84, 47, -52, 28, -66, 0,
      -76, -28, -66,
    ]),
    colors: [VELLUM],
    light: 1.3,
    outer: 5,
    painted: vellum(
      ([-1, 1] as const).flatMap((side) => [
        line([side * 5, -98, side * 8, -86, side * 9, -77], 3),
        line([side * 18, -96, side * 28, -82, side * 30, -69], 3, {
          strength: 0.6,
        }),
      ]),
      10,
    ),
  },
  ...([-1, 1] as const).flatMap((side) => [
    rollOf(side * 45, -49, 11),
    rollOf(side * 51, -25, 13),
    rollOf(side * 48, 1, 14),
  ]),
]

/** A knot, with the pens in it that she can't find. */
const knot: Glass = [
  ...[
    { from: [-4, 4], to: [-34, -22], way: -1 },
    { from: [4, 4], to: [36, -16], way: 1 },
  ].map(({ from, to, way }): Shape => ({
    points: limb(
      [...from, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - 3 * way, ...to],
      [2.4, 7, 1.6],
    ),
    colors: [INK],
    light: 1.25,
    outer: 4,
    painted: {
      deep: "#1a1470",
      high: "#dce6ff",
      round: 4,
      strokes: [line([...from, ...to], 1.8)],
    },
  })),
  {
    points: disc(0, 0, 17, 14),
    colors: [VELLUM],
    light: 1.2,
    outer: 5,
    painted: vellum([line([-10, 4, -2, -8, 9, -4, 6, 5, -2, 3], 2.6)]),
  },
]

const eyesIn = (looks: readonly Look[], isHot = false): Glass => [
  {
    points: limb([-8, -27, 0, -31, 8, -27], [2.6, 3, 2.6]),
    colors: [BRASS],
    light: 1.3,
    outer: 2.6,
    painted: { deep: BRASS_DEEP, high: BRASS_HIGH, round: 2 },
  },
  ...PAIRS.flatMap(({ y, aside, size }, i) =>
    ([-1, 1] as const).flatMap((side): Shape[] => [
      // Only the two that she reads with have spectacles.
      {
        points: disc(side * aside, y, size * (i === 0 ? 1.34 : 1.3)),
        colors: [i === 0 ? BRASS : NIGHT],
        light: i === 0 ? 1.35 : 0.6,
        outer: i === 0 ? 3 : 0,
        painted:
          i === 0 ? { deep: BRASS_DEEP, high: BRASS_HIGH, round: 3 } : {},
      },
      {
        points: disc(side * aside, y, size * 1.1),
        colors: [NIGHT],
        light: 0.6,
        outer: 0,
        painted: {},
      },
      ...lampEye(
        {
          x: side * aside,
          y,
          size: size * 0.92,
          color: isHot ? "#ff4a24" : "#8fe070",
          high: isHot ? "#ffc070" : "#f6ffd0",
          inward: side < 0 ? 1 : -1,
        },
        looks[i % looks.length],
      ),
    ]),
  ),
]

const LOOKS = {
  calm: eyesIn(["calm"]),
  sly: eyesIn(["calm", "sly"]),
  asleep: eyesIn(["shut", "shut", "tired", "shut"]),
  reads: eyesIn(["angry", "angry", "sly"], true),
  wide: eyesIn(["wide"]),
  tired: eyesIn(["tired"]),
  dazed: eyesIn(["dazed", "wide"]),
}

/** From her hip to her knee: wax, as thick as it runs, with a ball of brass at its end. */
const thighOf = (long: number, isNear: boolean): Glass => [
  {
    points: limb(
      [-3, 0, long * 0.3, -2, long * 0.7, -1, long, 0],
      [9, 13, 9, 6],
    ),
    colors: isNear ? [WAX_LIT] : [WAX],
    light: isNear ? 1.3 : 0.9,
    outer: 5,
    painted: wax(
      [line([long * 0.12, -5, long * 0.75, -4], 3.6, { paint: "light" })],
      8,
    ),
  },
]
/** From her knee to the floor: the pen itself, and its nib, which is never dry. */
const penOf = (long: number, isNear: boolean): Glass => [
  {
    points: limb(
      [-4, 0, long * 0.2, 0, long * 0.5, 0, long - 36, 0],
      [7, 10.5, 8.5, 6],
    ),
    colors: isNear ? [INK] : ["#3c3ca0"],
    light: isNear ? 1.4 : 0.95,
    outer: 5,
    painted: {
      deep: "#1a1470",
      high: "#dce6ff",
      round: 7,
      strokes: [line([4, -3, long * 0.55, -2], 3.4, { paint: "light" })],
    },
  },
  {
    points: disc(0, 0, 9.5),
    colors: [BRASS],
    light: isNear ? 1.35 : 0.95,
    outer: 4.4,
    painted: { deep: BRASS_DEEP, high: BRASS_HIGH, round: 6 },
  },
  {
    points: [
      long - 40, -8, long - 35, -8, long - 24, -9.5, long - 1, 0, long - 24,
      9.5, long - 35, 8, long - 40, 8,
    ], // prettier-ignore
    colors: [BRASS],
    light: isNear ? 1.4 : 0.95,
    outer: 4.4,
    isSharp: true,
    painted: {
      deep: BRASS_DEEP,
      high: BRASS_HIGH,
      round: 5,
      strokes: [
        line([long - 35, -8, long - 35, 8], 2.4, { width: [2.4] }),
        line([long - 23, 0, long - 3, 0], 2.2),
        spot(disc(long - 24, 0, 2.6), "ink"),
      ],
    },
  },
]

/** The pen that she writes with, a whole feather. */
const quill: Glass = [
  {
    points: [
      0, 3, 14, -20, 18, -46, 34, -72, 52, -86, 50, -62, 40, -38, 24, -18, 4, 5,
    ], // prettier-ignore
    colors: [INK, "#7c90f4"],
    light: 1.3,
    outer: 4.6,
    cut: (x, y) => (x * 0.9 + y > -24 ? 0 : 1),
    inner: 2,
    painted: {
      deep: "#1a1470",
      high: "#e6ecff",
      round: 9,
      strokes: [
        line([2, 3, 22, -30, 50, -82], 2.6, { paint: "light" }),
        line([30, -40, 41, -42], 2),
        line([24, -26, 34, -28], 2),
      ],
    },
  },
]

/*
 * Her legs: where each begins, where its knee is and where it stands, all from the
 * middle of her feet. What she hits with isn't among them, as she hits nobody.
 */
const STANDS = [
  { name: "farA", hip: [-16, -104], knee: [-92, -158], foot: [-126, -4] },
  { name: "farB", hip: [18, -104], knee: [88, -156], foot: [112, -4] },
  { name: "farC", hip: [22, -100], knee: [122, -128], foot: [158, -4] },
  { name: "nearA", hip: [-18, -92], knee: [-118, -138], foot: [-162, 0] },
  { name: "nearB", hip: [-10, -84], knee: [-62, -122], foot: [-76, 0] },
  { name: "nearC", hip: [14, -84], knee: [62, -126], foot: [66, 0] },
] as const

const legsIn = (isNear: boolean) =>
  Object.fromEntries(
    STANDS.filter(({ name }) => name.startsWith("near") === isNear).flatMap(
      ({ name, hip, knee, foot }) => {
        const [x, y] = [knee[0] - hip[0], knee[1] - hip[1]]
        const [right, down] = [foot[0] - knee[0], foot[1] - knee[1]]
        const turn = Math.atan2(y, x)
        return [
          [
            `${name}Hip`,
            {
              isLost: true,
              at: hip,
              points: turn,
              glass: turnedBy(thighOf(Math.hypot(x, y), isNear), turn),
            },
          ],
          [
            `${name}Pen`,
            {
              isLost: true,
              on: `${name}Hip`,
              at: [x, y] as const,
              points: Math.PI / 2,
              glass: turnedBy(
                penOf(Math.hypot(right, down), isNear),
                Math.atan2(down, right),
              ),
            },
          ],
        ] as const
      },
    ),
  )

/** The same glass, turned about its 0, 0, with all that is painted on it. */
const turnedBy = (glass: Glass, turn: number): Glass => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)]
  const turned = (points: readonly number[]) => {
    const found: number[] = []
    for (let i = 0; i < points.length; i += 2) {
      const [x, y] = [points[i], points[i + 1]]
      found.push(x * c - y * s, x * s + y * c)
    }
    return found
  }
  return glass.map((shape) => ({
    ...shape,
    points: turned(shape.points),
    painted: {
      ...shape.painted,
      strokes: shape.painted?.strokes?.map((stroke) => ({
        ...stroke,
        points: turned(stroke.points),
      })),
    },
  }))
}

const ARM = { upper: 52, fore: 50 }
const upperArm = turnedBy(thighOf(ARM.upper, true), Math.PI / 2)
const foreArm = turnedBy(penOf(ARM.fore, true), Math.PI / 2)
const gone = { wide: -1, tall: -1 }

/** Both of her hands: how far each is lifted ahead, and how far its elbow is bent. */
const hands = (
  near: number,
  far: number,
  nearFore = 0,
  farFore = nearFore,
) => ({
  nearArm: { turn: -near },
  farArm: { turn: -far },
  nearFore: { turn: -nearFore },
  farFore: { turn: -farFore },
})

/** The legs that she has ahead of her: two of them she stabs with. */
const AHEAD: readonly string[] = ["farC", "nearC"]
/** How far a leg is lifted from its hip, and how far it is stretched, by what she does. */
const legsNow = (foe: Foe, name: string) => {
  const { attack, mood, moodSteps, y, homeY } = foe
  const isUp = clamp((homeY - y) / 120, 0, 1)
  // On her thread she draws them all in.
  if (isUp > 0) return { hip: 0.55 * isUp, pen: 0.5 * isUp }
  const isStab = attack === "stab" || attack === "sign"
  if (!isStab || !AHEAD.includes(name)) return { hip: 0, pen: 0 }
  if (mood === "windup") {
    const part = clamp(moodSteps / 26, 0, 1)
    return { hip: 0.5 * part, pen: 1.25 * part }
  }
  if (mood !== "strike") return { hip: 0, pen: 0 }
  // As she signs, they go up again between two strokes.
  const isHigh = attack === "sign" && !pensOf(foe).length
  return isHigh ? { hip: 0.35, pen: 1 } : { hip: -0.35, pen: 0.5 }
}

/**
 * The notary of the family, a spider whose legs are pens. What she hands out and what she
 * was left is in `src/draw/furniture/testament.ts`.
 */
export const notarantula: FoeGlass = {
  scale: 1,
  scatters: 2,
  gives: 0.6,
  glow: { color: "#ffd0f0", floor: "#e8a0e0" },
  parts: {
    ...legsIn(false),
    farArm: {
      isLost: true,
      at: [8, -118],
      late: 0.12,
      points: Math.PI / 2,
      glass: upperArm,
    },
    farFore: {
      isLost: true,
      on: "farArm",
      at: [0, ARM.upper],
      late: 0.16,
      points: Math.PI / 2,
      glass: foreArm,
    },
    belly: { isLost: true, at: [-46, -98], late: 0.12, glass: belly },
    ...legsIn(true),
    chest: { isLost: true, at: [16, -100], glass: chest },
    head: { isLost: true, on: "chest", at: [6, -32], late: 0.1, glass: head },
    bands: {
      isLost: true,
      on: "chest",
      at: [6, -16],
      late: 0.2,
      points: Math.PI / 2,
      glass: bands,
    },
    eyes: {
      isLost: true,
      on: "head",
      at: [1, 0],
      blinks: true,
      looks: {
        idle: LOOKS.calm,
        "idle wake": LOOKS.asleep,
        "idle crack": LOOKS.dazed,
        windup: LOOKS.reads,
        strike: LOOKS.reads,
        rest: LOOKS.sly,
        "rest tired": LOOKS.tired,
        "rest reels": LOOKS.dazed,
        "rest touched": LOOKS.wide,
      },
    },
    curls: { isLost: true, on: "head", at: [1, 0], late: 0.14, glass: curls },
    knot: { isLost: true, on: "curls", at: [0, -98], hops: 0.05, glass: knot },
    nearArm: {
      isLost: true,
      at: [34, -116],
      late: 0.1,
      points: Math.PI / 2,
      glass: upperArm,
    },
    nearFore: {
      isLost: true,
      on: "nearArm",
      at: [0, ARM.upper],
      late: 0.14,
      points: Math.PI / 2,
      glass: foreArm,
    },
    quill: {
      isLost: true,
      on: "nearFore",
      at: [0, ARM.fore - 8],
      glass: quill,
    },
  },
  poses: {
    idle: { pose: hands(0.7, 0.5, 1.2), steps: 10 },
    // She has fallen asleep over her papers, as nobody has come for so long.
    "idle wake": {
      pose: {
        chest: { turn: 0.3, y: 10 },
        head: { turn: 0.25, y: 6 },
        belly: { y: 8 },
        ...hands(0.35, 0.2, 0.9),
      },
    },
    "idle crack": {
      pose: {
        ...hands(2.5, 2.2, 0.5),
        head: { turn: -0.25, y: 4 },
        knot: { y: -2, turn: 0.4 },
      },
      steps: 5,
    },
    // She lifts her pen, and reads it out.
    windup: {
      pose: {
        ...hands(1.9, 1.1, 0.25, 1),
        chest: { turn: -0.1, y: -6 },
        head: { turn: -0.08 },
      },
      steps: 20,
      ease: creep,
    },
    // Up on her hind legs, with both pens over her head.
    "windup stab": {
      pose: {
        ...hands(1.95, 1.7, 0.1, 0.3),
        all: { x: -16 },
        chest: { turn: -0.34, y: -18 },
        head: { turn: 0.16 },
        belly: { y: 10, turn: -0.2 },
      },
      steps: 26,
      ease: creep,
    },
    "windup sign": {
      pose: {
        ...hands(1.95, 1.5, 0.1, 1),
        all: { x: -16 },
        chest: { turn: -0.34, y: -18 },
        head: { turn: 0.16 },
        belly: { y: 10, turn: -0.2 },
      },
      steps: 26,
      ease: creep,
    },
    // She crouches, and then it is the seal that looks down.
    "windup stamp": {
      pose: {
        ...hands(2.3, 2.3, 0.3),
        chest: { turn: 0.1, y: 6 },
        belly: { x: 30, y: 22, wide: 0.12, tall: 0.12 },
        head: { turn: 0.24 },
      },
      steps: 22,
      ease: easeOut,
    },
    // That is how it is to be.
    strike: {
      pose: {
        ...hands(1.35, 0.9, 0.1, 0.4),
        chest: { turn: 0.16, y: 4 },
        head: { turn: 0.06 },
      },
      steps: 4,
    },
    rest: {
      pose: { ...hands(0.5, 0.3, 0.8), head: { turn: 0.05 } },
      steps: 10,
    },
    "strike stab": {
      pose: {
        ...hands(1, 0.85, 0.1),
        all: { x: 30 },
        chest: { turn: 0.5, y: 22 },
        head: { turn: -0.1 },
      },
      steps: 3,
    },
    "strike sign": {
      pose: {
        ...hands(1, 0.85, 0.1),
        all: { x: 24 },
        chest: { turn: 0.5, y: 22 },
        head: { turn: -0.1 },
      },
      steps: 3,
    },
    "strike stamp": {
      pose: {
        ...hands(2.3, 2.3, 0.3),
        chest: { y: 16 },
        belly: { x: 40, y: 32, wide: 0.24, tall: 0.1 },
      },
      steps: 4,
    },
    // That stuck. She is a ball of wax, after all.
    "rest stamp": {
      pose: {
        ...hands(1.2, 1, 0.6),
        chest: { y: 26 },
        belly: { x: 30, y: 40, wide: 0.26, tall: -0.18 },
        head: { turn: 0.1 },
      },
      steps: 8,
      ease: easeOut,
    },
    // Her pens stick in the floor for a moment.
    "rest stab": {
      pose: {
        ...hands(0.6, 0.45, 0.4),
        chest: { turn: 0.22, y: 16 },
        head: { turn: 0.05, y: 4 },
      },
      steps: 9,
      ease: easeOut,
    },
    "rest sign": {
      pose: {
        ...hands(0.6, 0.45, 0.4),
        chest: { turn: 0.22, y: 16 },
        head: { turn: 0.05, y: 4 },
      },
      steps: 9,
      ease: easeOut,
    },
    "rest tired": {
      pose: {
        ...hands(0.3, 0.15, 0.5, 0.3),
        head: { turn: 0.3, y: 8 },
        chest: { turn: 0.2, y: 24 },
        belly: { y: 20 },
      },
      steps: 12,
      ease: easeOut,
    },
    // Both hands feel for a wig that is over her eyes.
    "rest reels": {
      pose: {
        ...hands(1.7, 1.5, 0.9),
        chest: { turn: -0.12, y: 20 },
        belly: { y: 16 },
        head: { turn: -0.12 },
      },
      steps: 6,
      ease: easeOut,
    },
    // With both arms around it. Nobody had told her what one does with a present.
    "rest touched": {
      pose: {
        ...hands(1.15, 1.05, 1.5),
        chest: { turn: 0.06, y: 14 },
        belly: { y: 14 },
        head: { turn: 0.2 },
      },
      steps: 7,
      ease: easeOut,
    },
  },
  stirs({ foe, time, walked }) {
    const { attack, mood } = foe
    const isWalking = Math.abs(foe.vx) > 1
    const legs = Object.fromEntries(
      STANDS.flatMap(({ name, hip, knee }, i) => {
        const phase = walked / 26 + (i % 2) * Math.PI + i * 0.5
        const lifts = isWalking ? Math.max(0, Math.sin(phase)) * 0.3 : 0
        const way = knee[0] < hip[0] ? 1 : -1
        const swings = isWalking ? Math.cos(phase) * 0.14 : 0
        const own = legsNow(foe, name)
        return [
          [`${name}Hip`, { turn: way * lifts + own.hip * way }],
          [`${name}Pen`, { turn: swings - way * lifts + own.pen * way }],
        ]
      }),
    )
    const isHeld = attack === "touched"
    const isReeling = attack === "reels"
    const { slipped } = willOf(foe)
    // Her wig slips by what she has felt, and shakes at the next blow.
    const wig = isReeling ? 50 : slipped * 20
    const breathes = Math.sin(time / (attack === "wake" ? 34 : 22))
    const rocks = isHeld
      ? Math.sin(time / 13) * 0.07
      : isReeling
        ? Math.sin(time / 9) * 0.12
        : 0
    const pants = attack === "tired" ? Math.sin(time / 7) * 3 : 0
    const isShaken = attack === "crack" ? Math.sin(time * 2) * 3 : 0
    const reads = mood === "windup" ? Math.sin(time / 4) * 0.03 : 0
    return {
      ...legs,
      all: { x: isShaken, y: pants },
      curls: { y: wig, turn: slipped * 0.14 + (isReeling ? 0.1 : 0) },
      belly: { tall: breathes * 0.025, wide: -breathes * 0.015, turn: rocks },
      chest: { turn: rocks },
      head: { turn: reads - rocks * 0.5, y: breathes * 1.5 },
      quill: isHeld ? gone : {},
    }
  },
  splinters: [WAX, VELLUM, BRASS, INK],
}
