import {
  along,
  alongLines,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import type { Foe } from "@/src/sim/foes/foe"
import { CAUGHT_STEPS, isCaught } from "@/src/sim/foes/stenotaphMind"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { limb, soften } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { drop, ideaPoses, signs, signsOf } from "./stenotaphIdeas"

const STONE = "#a9c6bd"
const STONE_LIGHT = "#c2dbcd"
const STONE_DEEP = "#38406e"
const STONE_HIGH = "#f2fff2"
const MOSS = "#7fae4c"
const BRASS = "#e2a53c"
const NIGHT = "#170d30"
const INKY = "#3d4fc4"
const FEATHER = "#fff1d6"
const LEAD = { outer: 7 }
/** Its parts are drawn larger than he is. */
const SCALE = 1

const stony = (strokes: readonly Stroke[] = [], round = 14) => ({
  deep: STONE_DEEP,
  high: STONE_HIGH,
  round,
  hatch: 0.12,
  strokes,
})

/** Four strokes and one across them: so he counts whatever is left to count. */
const tally = (x: number, y: number, size = 1): Stroke[] => [
  ...[0, 1, 2, 3].map((i) => {
    const at = x + i * 7 * size
    return line([at, y, at + 1, y + 20 * size], 3, { strength: 0.75 })
  }),
  line([x - 6 * size, y + 17 * size, x + 28 * size, y + 4 * size], 3, {
    strength: 0.75,
  }),
]

/** Glass that is made wider and higher, with all that is painted on it. */
const sized = (glass: Glass, wide: number, tall: number): Glass => {
  const placed = (points: readonly number[]) =>
    points.map((value, i) => value * (i % 2 ? tall : wide))
  return glass.map((shape) => ({
    ...shape,
    points: placed(shape.points),
    painted: shape.painted && {
      ...shape.painted,
      strokes: shape.painted.strokes?.map((stroke) => ({
        ...stroke,
        points: placed(stroke.points),
      })),
    },
  }))
}

/** Wings such as old stones have beside a face. His have never been anywhere. */
const wingOf = (side: -1 | 1): Shape[] =>
  [3, 2, 1, 0].map((i) => ({
    points: limb(
      [
        side * 48, -176 + i * 12,
        side * 74, -181 + i * 14,
        side * (97 - i * 3), -170 + i * 16,
      ], // prettier-ignore
      [9, 9.5, 3],
    ),
    colors: [STONE_LIGHT],
    light: 1.25,
    outer: 3.6,
    painted: stony(
      [
        line(
          [
            side * 60, -177 + i * 13, side * 78, -178 + i * 14,
            side * (92 - i * 3), -170 + i * 16,
          ], // prettier-ignore
          2.4,
          { strength: 0.5 },
        ),
      ],
      6,
    ),
  }))

/** One great stone with shoulders, that somebody ordered and nobody claimed. */
const slab: Glass = [
  {
    points: [
      -92, -40, -94, -90, -91, -140, -92, -166, -97, -180, -88, -190, -72, -193,
      -63, -208, -46, -229, -22, -240, 0, -243, 22, -240, 46, -229, 63, -208,
      72, -193, 88, -190, 97, -180, 92, -166, 91, -140, 94, -90, 92, -40, 0,
      -36,
    ],
    colors: [STONE],
    light: 1.16,
    ...LEAD,
    painted: stony(
      [
        line([-56, -208, -36, -226, -8, -233], 6, { paint: "light" }),
        line([-84, -176, -81, -140, -84, -84], 3.4, { strength: 0.45 }),
        line([84, -176, 81, -140, 84, -84], 3.4, { strength: 0.45 }),
        wash([-84, -76, 0, -72, 84, -76], 14, 0.4),
      ],
      30,
    ),
  },
  ...wingOf(-1),
  ...wingOf(1),
  // A hood was cut into him, for a face. What looks out of it now came by itself.
  {
    points: soften([
      -50, -144, -57, -176, -45, -207, -16, -224, 24, -224, 52, -207, 64, -176,
      58, -144, 32, -150, 4, -154, -24, -150,
    ]),
    colors: [STONE_LIGHT],
    light: 1.3,
    outer: 5,
    painted: stony([], 7),
  },
  {
    points: soften([
      -42, -155, -46, -178, -35, -201, -12, -213, 20, -213, 42, -201, 53, -178,
      49, -155, 28, -160, 4, -163, -20, -160,
    ]),
    colors: ["#2c2a78"],
    light: 0.75,
    outer: 4,
    painted: { deep: NIGHT, high: "#5a58c0", round: 12, depth: 0.8 },
  },
  // What he stands on, and where he counts
  {
    points: [
      -100, -64, -94, -74, 94, -74, 100, -64, 103, -34, 98, -25, 0, -23, -98,
      -25, -103, -34,
    ],
    colors: ["#7f9cc8"],
    light: 1.16,
    ...LEAD,
    painted: stony(
      [
        line([-88, -66, 0, -64, 88, -66], 4, { paint: "light" }),
        ...[-85, -47, -9, 29, 67].flatMap((x) => tally(x, -55, 0.95)),
      ],
      10,
    ),
  },
]

/** The plate where a name belongs, in a good frame. There has never been one. */
const plate: Glass = [
  {
    points: [
      -52, -17, -43, -25, 43, -25, 52, -17, 52, 17, 43, 25, -43, 25, -52, 17,
    ],
    colors: [BRASS],
    light: 1.25,
    outer: 5,
    isSharp: true,
    painted: { deep: "#8a2f4c", high: "#fff0a0", round: 5 },
  },
  {
    points: [
      -44, -13, -38, -18, 38, -18, 44, -13, 44, 13, 38, 18, -38, 18, -44, 13,
    ],
    colors: ["#f2f4e0"],
    light: 1.35,
    outer: 3.4,
    isSharp: true,
    painted: {
      deep: "#9aa6c0",
      high: "#fffff0",
      round: 6,
      strokes: [
        line([-30, 7, 30, 7], 2, { width: [1.8], strength: 0.4 }),
        line([-30, -5, 30, -5], 2, { width: [1.8], strength: 0.4 }),
      ],
    },
  },
]

/** Nobody has weeded him for a long time. */
const moss: Glass = [
  {
    points: [
      -52, 12, -56, 0, -46, -9, -34, -8, -24, -17, -10, -14, 2, -20, 14, -14,
      24, -15, 30, -5, 24, 3, 12, 0, 6, 9, -6, 3, -14, 12, -26, 7, -34, 19, -42,
      10,
    ],
    colors: [MOSS],
    light: 1.12,
    outer: 5,
    painted: {
      deep: "#2f5a52",
      high: "#dcf08a",
      round: 9,
      strokes: along([-46, 0, -20, -8, 20, -8], 8, (x, y) =>
        line([x, y, x + 2, y - 7], 2.4, { strength: 0.6 }),
      ),
    },
  },
]
/** And one flower came by itself. He hasn't noticed. */
export const daisy: Glass = [
  {
    points: limb([0, 0, 2, -8, 0, -15], [2.6, 2.4, 2]),
    colors: ["#8cc05a"],
    outer: 3,
    painted: {},
  },
  ...Array.from({ length: 7 }, (_, i): Shape => {
    const turn = (i / 7) * Math.PI * 2 + 0.2
    const [x, y] = [Math.cos(turn) * 9, Math.sin(turn) * 9 - 21]
    return {
      points: round(x, y, 6, 6),
      colors: ["#fff8ee"],
      light: 1.25,
      outer: 2.6,
      painted: {},
    }
  }),
  {
    points: round(0, -21, 5.4),
    colors: ["#ffc93a"],
    light: 1.5,
    outer: 2.6,
    painted: {},
  },
]

/** Ink has run in all the time, and shines out of him wherever he breaks. */
const crackOf = (points: readonly number[]): Glass => [
  {
    points: limb(points, [2, 5.5, 4, 6, 1.5]),
    colors: ["#8fb4ff"],
    light: 1.7,
    outer: 3,
    isSharp: true,
    painted: { deep: "#6a78ff", high: "#f0f8ff", relief: 0.4 },
  },
]

const foot: Glass = [
  {
    points: [-22, -14, 14, -14, 20, 4, 34, 14, 35, 26, -26, 26, -27, 8],
    colors: ["#8ba9ae"],
    ...LEAD,
    painted: stony([wash([-18, 20, 26, 20], 6, 0.4)], 9),
  },
]

/** His arms are short, so that nothing of them is far from where he can be hit. */
const SHORT = 0.76

/** Black sleeves, as clerks wear them, over arms of stone. */
const arm: Glass = sized(
  [
    {
      points: limb([0, -4, 2, 24, 0, 54], [17, 14, 12]),
      colors: [STONE],
      ...LEAD,
      painted: stony([line([-9, 12, 0, 15, 10, 12], 2.4)]),
    },
  ],
  1,
  SHORT,
)
const fore: Glass = sized(
  [
    {
      points: limb([0, -3, 0, 22, 0, 42], [15, 16, 13]),
      colors: ["#5561b4"],
      light: 1.05,
      ...LEAD,
      painted: {
        deep: "#20185c",
        high: "#a8b8ff",
        round: 9,
        strokes: [
          line([-13, 6, 0, 9, 13, 6], 3),
          line([-13, 35, 0, 38, 13, 35], 3),
          line([-6, 14, -7, 26], 3, { paint: "light" }),
        ],
      },
    },
    {
      points: [
        -13, 42, -16, 54, -12, 65, 0, 70, 12, 66, 17, 55, 14, 42, 5, 38, -6, 38,
      ],
      colors: [STONE_LIGHT],
      light: 1.12,
      ...LEAD,
      painted: stony(
        [
          line([-5, 67, -4, 58, -5, 52], 2.6),
          line([5, 67, 5, 58, 4, 52], 2.6),
          spot(round(-10, 60, 4, 5), INKY as `#${string}`, {
            strength: 0.8,
          }),
        ],
        9,
      ),
    },
  ],
  1,
  SHORT,
)

/** A goose gave it to him long ago. The nib is at its left end, where it writes. */
const PEN = 0.56
const quill: Glass = (
  [
    {
      points: [
        8, 4, 40, 15, 78, 27, 116, 25, 150, 5, 176, -26, 142, -21, 118, -32, 92,
        -25, 70, -30, 42, -15, 12, -5,
      ],
      colors: [FEATHER, "#ffe2b4"],
      cut: alongLines([0, 0, 53, -1, 116, -18]),
      light: 1.2,
      inner: 3,
      outer: 6,
      painted: {
        deep: "#c890b0",
        high: "#fffdf0",
        round: 10,
        strokes: [
          ...along([16, -1, 53, -3, 99, -11], 9, (x, y, _, i) =>
            line([x, y, x + 10, y + (i % 2 ? 13 : -11)], 2.4, {
              strength: 0.5,
            }),
          ),
        ],
      },
    },
    {
      points: limb([-34, 2, -12, 2, 14, 0], [2, 5, 5]),
      colors: [BRASS],
      light: 1.3,
      outer: 4.5,
      painted: { deep: "#8a2f4c", high: "#fff0a0" },
    },
    {
      points: round(-36, 2, 5),
      colors: [INKY],
      light: 1.5,
      outer: 3,
      painted: { high: "#c8d8ff" },
    },
  ] satisfies Glass
).map((shape: Shape) => ({
  ...shape,
  points: shape.points.map((value) => value * PEN),
}))

/** What he has written, and it is never enough. */
const sheet: Glass = [
  {
    points: [-27, -8, 0, -12, 27, -7, 29, 34, 20, 42, -2, 38, -28, 42],
    colors: ["#fff1d6"],
    light: 1.3,
    outer: 5,
    isSharp: true,
    painted: {
      deep: "#c8a890",
      high: "#fffdf0",
      round: 6,
      strokes: [0, 9, 18, 27].map((y, i) =>
        line([-19, y, -4, y - 2, i === 3 ? 6 : 19, y], 3.2, { strength: 0.8 }),
      ),
    },
  },
]

const eyesIn = (look: Look, isHot = false): Glass =>
  ([-1, 1] as const).flatMap((side) =>
    lampEye(
      {
        x: side * 25,
        y: 0,
        size: 14.5,
        color: isHot ? "#ff4a24" : "#ffbf3a",
        high: isHot ? "#ffc070" : "#fff6b8",
        inward: side < 0 ? 1 : -1,
        dark: NIGHT,
      },
      look,
    ),
  )

/** Spectacles without glasses: what is behind them shines through. */
const RIM = 23
const specs: Glass = [
  ...[-25, 25].map((x): Shape => {
    const outside = ring(x, 0, RIM, RIM, -1.4, -1.4 + Math.PI * 2 - 0.02)
    const inside = ring(x, 0, RIM - 5.5, RIM - 5.5, -1.42 + Math.PI * 2, -1.4)
    return {
      points: [...outside, ...inside],
      colors: [BRASS],
      isSharp: true,
      light: 1.25,
      outer: 3.4,
      painted: { deep: "#8a2f4c", high: "#fff0a0", round: 4 },
    }
  }),
  {
    points: limb([-5, -2, 0, -6, 5, -2], [3, 3, 3]),
    colors: [BRASS],
    light: 1.25,
    outer: 3.4,
    painted: {},
  },
]

/** Cut into the stone, and by nobody who had ever seen one smile. */
const cut = (points: readonly number[], wide: number): Shape => ({
  points: limb(points, [wide * 0.4, wide, wide, wide * 0.4]),
  colors: [NIGHT],
  light: 0.5,
  outer: 0,
  painted: {},
})
const mouths = {
  /** He is listening, or he is bored. It has always been hard to tell. */
  flat: [cut([-20, 2, -6, 0, 8, 1, 20, 4], 2.6)],
  grit: [
    cut([-23, 2, -8, -2, 8, -2, 23, 2], 3.2),
    cut([-8, -6, -8, 0, -8, 3, -8, 6], 1.8),
    cut([8, -6, 8, 0, 8, 3, 8, 6], 1.8),
  ],
  /** He has had to look up how it is done. */
  glad: [cut([-19, -4, -7, 4, 7, 4, 19, -4], 2.8)],
  round: [{ ...cut([], 0), points: round(0, 1, 8, 9) }],
} satisfies Readonly<Record<string, Glass>>

/**
 * How his arms are: how far each is raised before him, or away from him, from 0 where it
 * hangs down to -3 over his head: they go up before his chest, and never far from him. Then the way that his pen points: 0 is ahead.
 */
const arms = (
  [near, nearHand]: readonly [number, number],
  [far, farHand]: readonly [number, number],
  pen: number,
) => ({
  nearArm: { turn: -near },
  nearFore: { turn: near - nearHand },
  farArm: { turn: far },
  farFore: { turn: farHand - far },
  quill: { turn: pen + nearHand },
})
const UP = -1.6
/** Level, with its feather behind it. */
const LEVEL = -Math.PI
const OVERHEAD = [-3.48, -2.98] as const
/** The pen is raised, and the other hand is at his side. */
const READY = arms([0, -3.68], [0.25, -0.5], UP)

/** He tips over onto one corner, as old gravestones do, and only just doesn't fall. */
const LEANS_BY = 0.29
const LEANS_IN = 9
/** Before he is upright again he pulls himself up: that tells that it is over. */
const GETS_UP_IN = 20

/** How far he leans back from the way that he looks. */
const leanOf = (foe: Foe) => {
  if (!isCaught(foe)) return 0
  const { moodSteps } = foe
  const falls = easeOut(Math.min(1, moodSteps / LEANS_IN))
  const left = CAUGHT_STEPS - moodSteps
  const isUp = Math.max(0, 1 - Math.max(0, left) / GETS_UP_IN)
  const sways = Math.sin(moodSteps * 0.13) * 0.025
  return -(LEANS_BY + sways) * falls * (1 - isUp ** 2)
}

/**
 * A gravestone that is a clerk. He was carved for somebody who then didn't need him,
 * stood about with an empty plate, and began to write down what others said.
 */
export const stenotaph: FoeGlass = {
  scale: SCALE,
  scatters: 2.4,
  gives: 0.6,
  glow: { color: "#ffd890", floor: "#a8c8ff" },
  parts: {
    farArm: {
      isLost: true,
      at: [-62, -138],
      points: Math.PI / 2,
      glass: arm,
    },
    farFore: {
      isLost: true,
      on: "farArm",
      at: [0, 38],
      points: Math.PI / 2,
      glass: fore,
    },
    farFoot: { isLost: true, at: [-40, -27], glass: foot },
    nearFoot: { isLost: true, at: [40, -27], glass: foot },
    slab: { isLost: true, glass: slab },
    plate: { isLost: true, on: "slab", at: [2, -103], glass: plate },
    ...signs,
    firstCrack: {
      isLost: true,
      on: "slab",
      glass: crackOf([-44, -222, -50, -200, -36, -190, -58, -168, -54, -146]),
    },
    secondCrack: {
      isLost: true,
      on: "slab",
      glass: crackOf([76, -118, 58, -112, 60, -96, 50, -66, 60, -44]),
    },
    mouth: {
      isLost: true,
      on: "slab",
      at: [6, -140],
      looks: {
        idle: mouths.flat,
        "idle crack": mouths.grit,
        "idle home": mouths.glad,
        windup: mouths.grit,
        strike: mouths.grit,
        "windup reads": mouths.glad,
        "strike reads": mouths.round,
        "rest tired": mouths.round,
        rest: mouths.flat,
        "rest caught": mouths.round,
        "rest flop": mouths.round,
      },
    },
    eyes: {
      isLost: true,
      on: "slab",
      at: [4, -184],
      blinks: true,
      looks: {
        idle: eyesIn("calm"),
        "idle wake": eyesIn("tired"),
        "idle crack": eyesIn("angry"),
        "windup reads": eyesIn("calm"),
        "strike reads": eyesIn("calm"),
        windup: eyesIn("angry", true),
        strike: eyesIn("angry", true),
        rest: eyesIn("tired"),
        "rest caught": eyesIn("dazed"),
        "rest flop": eyesIn("dazed"),
      },
    },
    specs: {
      isLost: true,
      on: "slab",
      at: [4, -184],
      hops: 0.6,
      glass: specs,
    },
    moss: { isLost: true, on: "slab", at: [-6, -232], glass: moss },
    daisy: {
      isLost: true,
      on: "slab",
      at: [-24, -226],
      late: 0.6,
      glass: daisy,
    },
    nearArm: {
      isLost: true,
      at: [62, -138],
      points: Math.PI / 2,
      glass: arm,
    },
    nearFore: {
      isLost: true,
      on: "nearArm",
      at: [0, 38],
      points: Math.PI / 2,
      glass: fore,
    },
    quill: {
      isLost: true,
      on: "nearFore",
      at: [2, 44],
      isBehind: true,
      glass: quill,
    },
    drop,
    sheet: {
      isLost: true,
      on: "farFore",
      at: [2, 46],
      glass: sheet,
    },
  },
  // Nothing of him flies about: `furniture/lastPage.ts` shows what becomes of him.
  poses: {
    idle: { pose: READY, steps: 14 },
    // He leans over his work, and doesn't look up from it.
    "idle wake": {
      pose: { ...arms([-0.1, -3.7], [0.2, -0.9], UP), all: { turn: 0.04 } },
      steps: 16,
    },
    // He turns the page with both hands.
    "idle crack": {
      pose: {
        ...arms(OVERHEAD, OVERHEAD, LEVEL),
        all: { tall: 0.04 },
        specs: { y: -3 },
      },
      steps: 9,
    },
    // He lets go of his pen, for the first time.
    "idle home": {
      pose: { ...arms([0.05, 0.15], [0.05, 0.1], UP), quill: { wide: -1 } },
      steps: 14,
    },
    "windup stamp": {
      pose: {
        ...arms([-0.4, -1.2], [-0.3, -0.6], LEVEL),
        all: { tall: -0.22, wide: 0.08 },
      },
      steps: 20,
      ease: creep,
    },
    "strike stamp": {
      pose: {
        ...arms([-3.58, -3.2], [-3.58, -3.2], LEVEL),
        all: { tall: 0.01 },
        nearFoot: { y: 6 },
        farFoot: { y: 6 },
      },
      steps: 6,
    },
    // He leans back as far as a stone can, and a little farther.
    "windup flop": {
      pose: {
        ...arms([-2.9, -2.6], [-2.9, -2.6], LEVEL),
        all: { turn: -0.42, tall: 0.05 },
      },
      steps: 26,
      ease: creep,
    },
    "strike flop": {
      pose: {
        ...arms(OVERHEAD, OVERHEAD, LEVEL),
        all: { turn: Math.PI / 2, y: -92 },
      },
      steps: 5,
    },
    "rest flop": {
      pose: {
        ...arms([-1.4, -1.2], [-1.4, -1.2], LEVEL),
        all: { turn: Math.PI / 2, y: -92 },
      },
      steps: 8,
    },
    "windup cross": {
      pose: {
        ...arms([-3.6, -2.98], [0.3, -0.6], LEVEL),
        all: { turn: -0.13 },
      },
      steps: 18,
      ease: creep,
    },
    "strike cross": {
      pose: { ...arms([0, 0.2], [0.2, 0.3], UP), all: { turn: 0.11 } },
      steps: 5,
    },
    // He bends over his sheet, and his pen flies.
    "idle notes": {
      pose: {
        ...arms([-0.3, -2.5], [-0.25, -1.75], UP),
        all: { turn: 0.07, tall: -0.03 },
        specs: { y: 4 },
      },
      steps: 9,
    },
    // He holds it far away from him, as he needs better spectacles.
    "windup reads": {
      pose: {
        ...arms([0.35, -0.5], [-1.1, -2.5], UP),
        all: { turn: -0.09, tall: 0.05 },
      },
      steps: 16,
      ease: creep,
    },
    "strike reads": {
      pose: {
        ...arms([0.5, -2.6], [-1.1, -2.5], UP),
        all: { turn: -0.05, tall: 0.05 },
      },
      steps: 7,
    },
    "rest tired": {
      pose: {
        ...arms([0.25, 0.1], [0.25, 0.05], UP),
        all: { tall: -0.1, wide: 0.03, turn: 0.07 },
        specs: { y: 4 },
      },
      steps: 16,
      ease: easeOut,
    },
    ...ideaPoses,
    "windup rule": {
      pose: {
        ...arms(OVERHEAD, OVERHEAD, LEVEL),
        all: { tall: -0.08, wide: 0.03 },
      },
      steps: 18,
      ease: creep,
    },
    "strike rule": {
      pose: { ...arms([0.5, 0.2], [0.5, 0.2], LEVEL), all: { tall: 0.03 } },
      steps: 5,
    },
    rest: {
      pose: { ...arms([0.1, 0.25], [0.1, 0.2], UP), all: { tall: -0.05 } },
      steps: 14,
      ease: easeOut,
    },
    "rest caught": {
      pose: {
        ...arms([0.2, -3.08], [0.2, -3.08], UP),
        specs: { y: 5, turn: 0.16 },
      },
      steps: 5,
    },
  },
  stirs({ foe, time }) {
    const { attack, mood, cracks } = foe
    const breath = Math.sin(time / 26)
    const isBusy = attack === "notes"
    const isWriting =
      attack === "wake" || (mood === "idle" && attack !== "crack")
    const hasSheet = isBusy || attack === "reads"
    // He pants, or drones on with his whole body.
    const heaves =
      attack === "tired"
        ? Math.sin(time * 0.24) * 0.022
        : attack === "reads" && mood === "strike"
          ? Math.sin(time * 0.5) * 0.014
          : 0
    const lean = leanOf(foe)
    return {
      all: { turn: lean, tall: heaves },
      slab: { tall: breath * 0.006 },
      sheet: { wide: hasSheet ? 0 : -1 },
      // As he leans he hasn't got his pen: it has flown out of his hand.
      quill: isWriting
        ? {
            turn:
              Math.sin(time * (isBusy ? 1.3 : 0.55)) * (isBusy ? 0.22 : 0.12),
          }
        : { wide: isCaught(foe) ? -1 : 0 },
      nearFore: isWriting
        ? { turn: Math.sin(time * (isBusy ? 0.9 : 0.31)) * 0.1 }
        : {},
      nearFoot: { turn: lean * 1.4 },
      firstCrack: { wide: cracks > 0 ? 0 : -1 },
      ...signsOf(foe),
      secondCrack: { wide: cracks > 1 ? 0 : -1 },
    }
  },
  splinters: [STONE, STONE_LIGHT, BRASS, FEATHER, "#8fb4ff"],
}
