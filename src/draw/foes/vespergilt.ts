import type { Foe } from "@/src/sim/foes/foe"
import { isBat } from "@/src/sim/foes/vespergilt"
import {
  along,
  alongLines,
  between,
  line,
  ring,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { flipped, limb } from "../glass/shapes"
import { KEEPSAKES } from "../hunter/keepsakes"
import {
  BELLIES,
  bellyOf,
  fullnessOf,
  handsApart,
  LACES,
  lacesOf,
} from "../hunter/purse"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"

const PLUM = "#4d2182"
const PLUM_DEEP = "#140836"
const PLUM_LIGHT = "#a873e6"
const GILT = "#e2a22e"
const GILT_DEEP = "#7a3a3c"
const GILT_LIGHT = "#fff0a0"
const LINING = "#ffc23c"
const IVORY = "#f4e2c2"
const IVORY_DEEP = "#8a6a9e"
const NIGHT = "#170a30"

const SCALE = 0.7

const turned = (strokes: readonly Stroke[]): Stroke[] =>
  strokes.map((stroke) => ({ ...stroke, points: flipped(stroke.points) }))

const gilt = (strokes: readonly Stroke[] = []) => ({
  deep: GILT_DEEP,
  high: GILT_LIGHT,
  round: 7,
  strokes,
})

/**
 * A wing as it hangs folded around the body, from its shoulder at 0, 0. Its hem ends
 * in points, as that of a bat does, and is bound with gilt.
 */
const wingPoints = [
  -34, -12, -8, -20, 22, -12, 44, 14, 56, 54, 56, 96, 44, 132, 34, 122, 22, 156,
  8, 136, -12, 172, -22, 138, -34, 150, -36, 100, -40, 40,
]
const wing = (way: 1 | -1): Glass => {
  const at = (points: readonly number[]) => (way > 0 ? points : flipped(points))
  const brushed: Stroke[] = [
    // The fingers of the wing, over which it is stretched.
    ...between(
      [-18, -8, -26, 60, -24, 134],
      [22, -8, 46, 50, 42, 126],
      4,
      (points) => line(points, 4, { width: [4.4, 3.4, 2.4, 1.6] }),
    ),
    ...between([-10, 0, -14, 60, -12, 130], [20, 8, 34, 56, 30, 118], 3, (p) =>
      wash(p, 9, 0.35, "light"),
    ),
    wash([-34, -4, 0, -10, 36, 6], 22, 0.55),
  ]
  return [
    {
      points: at(wingPoints),
      colors: [PLUM, "#3f1a70"],
      light: 1.3,
      outer: 6,
      inner: 3,
      cut: alongLines(at([6, -24, 14, 60, 8, 180])),
      painted: {
        deep: PLUM_DEEP,
        high: PLUM_LIGHT,
        round: 26,
        hatch: 0.12,
        grain: Math.PI / 2,
        strokes: way > 0 ? brushed : turned(brushed),
      },
    },
    // The gilt hem along the edge where the two wings meet.
    {
      points: at([
        -34, -10, -26, -14, -30, 40, -27, 100, -25, 136, -34, 148, -37, 100,
        -41, 40,
      ]),
      colors: [GILT],
      light: 1.35,
      outer: 3,
      painted: gilt(),
    },
  ]
}

/** What the wings hide: cloth of gold, sewn all over with coins. */
const lining: Glass = [
  {
    points: [
      -30, -58, 30, -58, 88, -72, 150, -92, 166, -40, 162, 26, 130, 14, 116, 74,
      76, 56, 56, 108, 24, 86, 0, 118, -24, 86, -56, 108, -76, 56, -116, 74,
      -130, 14, -162, 26, -166, -40, -150, -92, -88, -72,
    ],
    colors: [LINING, "#f0a42c", "#ffb634"],
    light: 1.5,
    outer: 6,
    inner: 2.8,
    cut: alongLines(
      [-60, -90, -84, 100],
      [-22, -90, -30, 120],
      [22, -90, 30, 120],
      [60, -90, 84, 100],
    ),
    painted: {
      deep: "#b0521e",
      high: "#fff6b8",
      round: 30,
      depth: 0.8,
      strokes: [
        ...[-34, 2, 38].flatMap((y, row) =>
          Array.from({ length: 9 - row }, (_, i) => {
            const x = (i - (8 - row) / 2) * (33 - row * 2)
            return line([x - 13, y - 4, x, y + 11, x + 13, y - 4], 2.6, {
              paint: "#a8481c",
              width: [3.4],
              strength: 0.9,
            })
          }),
        ),
        wash([-150, -70, -80, -56, 0, -48, 80, -56, 150, -70], 18, 0.4),
      ],
    },
  },
]

/** Thin, as gold doesn't fill anybody. */
const waist: Glass = [
  {
    points: [
      -26, -62, 26, -62, 24, -20, 17, 22, 20, 70, 10, 112, 0, 100, -10, 112,
      -20, 70, -17, 22, -24, -20,
    ],
    colors: ["#43206e"],
    light: 1.2,
    outer: 5,
    painted: {
      deep: PLUM_DEEP,
      high: "#a878e0",
      round: 16,
      // Buttons, each of them a coin.
      strokes: [-36, -14, 8, 32].map((y) =>
        spot(round(2, y, 5.5), GILT_LIGHT as `#${string}`),
      ),
    },
  },
]

/** The gathered neck of the purse, which stands up around its chin. */
const ruff: Glass = [
  {
    points: [
      -50, -14, -42, -28, -31, -16, -21, -32, -10, -18, 2, -34, 13, -18, 25,
      -32, 34, -16, 46, -27, 52, -12, 38, 8, 20, 15, 0, 17, -20, 15, -38, 8,
    ],
    colors: [PLUM, "#5c2a94"],
    light: 1.35,
    outer: 5,
    inner: 2.6,
    cut: (x) => Math.floor((x + 52) / 21),
    painted: {
      deep: PLUM_DEEP,
      high: PLUM_LIGHT,
      round: 10,
      strokes: between(
        [-14, 12, -26, -4, -36, -22],
        [16, 12, 28, -4, 42, -20],
        6,
        (points) => line(points, 2.6, { strength: 0.65 }),
      ),
    },
  },
  {
    points: [-32, 5, 0, 11, 32, 5, 34, 14, 0, 21, -34, 14],
    colors: [GILT],
    light: 1.35,
    outer: 3.4,
    painted: gilt(
      along([-30, 10, 0, 16, 30, 10], 9, (x, y) =>
        line([x - 2, y - 5, x + 3, y + 5], 2, { strength: 0.6 }),
      ),
    ),
  },
]

/** The end of the cord that it is shut with. */
const cord: Glass = [
  {
    points: [-2.4, 0, 2.4, 0, 3, 26, -3, 26],
    colors: [GILT],
    light: 1.3,
    outer: 2.6,
    painted: gilt(),
  },
  {
    points: round(0, 34, 9, 10),
    colors: [LINING],
    light: 1.5,
    outer: 3.2,
    painted: gilt([line(ring(0, 34, 5, 5.6), 1.6, { width: [1.4] })]),
  },
]

/** It hears a coin drop three rooms away, and knows which side is up. */
const ear = (way: 1 | -1): Glass => {
  const at = (points: readonly number[]) => (way > 0 ? points : flipped(points))
  return [
    {
      points: at([
        -10, 20, -10, -14, -2, -44, 14, -70, 34, -88, 44, -78, 50, -50, 46, -22,
        34, 4, 16, 24,
      ]),
      colors: [IVORY],
      light: 1.3,
      outer: 5.5,
      painted: {
        deep: IVORY_DEEP,
        high: "#fffbe6",
        round: 9,
        strokes: [wash(at([-8, 14, 16, 12]), 14, 0.5, "#9a6aa8")],
      },
    },
    {
      points: at([
        0, 10, 0, -12, 8, -38, 22, -60, 35, -74, 40, -50, 36, -24, 26, -2, 12,
        14,
      ]),
      colors: [PLUM, "#6a2f92"],
      light: 1.3,
      outer: 3,
      inner: 2.4,
      cut: alongLines(at([10, 20, 18, -30, 36, -80])),
      painted: {
        deep: PLUM_DEEP,
        high: "#ffb0a0",
        round: 10,
        strokes: [
          wash(at([0, 10, 18, 6]), 16, 0.6),
          ...between(
            at([4, 4, 10, -28, 33, -68]),
            at([22, 2, 33, -22, 38, -52]),
            3,
            (points) => line(points, 3, { paint: GILT, width: [3, 2.4, 1.4] }),
          ),
        ],
      },
    },
  ]
}

/** A long pale face, and what is left of its hair, combed back. */
const skull: Glass = [
  {
    points: [
      -44, -26, -30, -50, 0, -60, 30, -52, 45, -28, 44, 0, 32, 24, 20, 44, 7,
      54, -8, 44, -26, 22, -42, 2,
    ],
    colors: [IVORY],
    light: 1.42,
    outer: 6,
    painted: {
      deep: IVORY_DEEP,
      high: "#fffbe6",
      round: 32,
      depth: 0.8,
      strokes: [
        // Hollow cheeks, and a long nose for what others have.
        wash([-36, 6, -22, 24, -8, 40], 11, 0.6, "#8a5aa4"),
        wash([40, 6, 32, 20, 22, 38], 8, 0.45, "#8a5aa4"),
        line([11, -10, 17, 6, 20, 14, 12, 17], 3, { strength: 0.65 }),
        // It has seen prices rise for four hundred years.
        line([-14, -38, 6, -34, 26, -38], 2, { strength: 0.35 }),
        line([-8, -44, 6, -41, 20, -44], 1.8, { strength: 0.3 }),
      ],
    },
  },
  {
    points: [
      -45, -22, -42, -46, -20, -64, 2, -70, 26, -64, 44, -46, 47, -22, 36, -42,
      20, -54, 4, -46, -14, -54, -32, -42,
    ],
    colors: [NIGHT, "#2a145c"],
    light: 1.2,
    outer: 4.5,
    inner: 0,
    cut: (x) => (x < 4 ? 0 : 1),
    painted: {
      deep: "#0c0420",
      high: "#7a5ad0",
      round: 9,
      strokes: between(
        [-38, -36, -24, -52, 0, -62],
        [42, -36, 28, -52, 6, -62],
        2,
        (points) => line(points, 2.2, { paint: "light", strength: 0.4 }),
      ),
    },
  },
]

/** Eyes like two coins at the bottom of a well. */
export const eyesIn = (look: Look, pupil?: string): Glass => {
  const isRed = pupil !== undefined
  const eye = {
    color: isRed ? "#ff4a24" : "#ffc02e",
    high: isRed ? "#ffc070" : "#fff8b8",
    dark: "#3a1a54",
    pupil,
    hasLash: true,
  }
  return [
    ...lampEye({ ...eye, x: -13, y: -10, size: 12.5, inward: 1 }, look),
    ...lampEye({ ...eye, x: 29, y: -10, size: 11.5, inward: -1 }, look),
  ]
}

/** One of its fangs is of gold. It is the one that it is proud of. */
const fang = (x: number, y: number, long: number, color: string): Shape => ({
  points: [x - 4.4, y, x + 4.4, y, x + 0.4, y + long],
  colors: [color],
  isSharp: true,
  light: 1.65,
  outer: 1.6,
})
const smirk: Glass = [
  {
    points: [-12, 21, 4, 27, 22, 25, 34, 17, 32, 24, 22, 32, 4, 34, -8, 28],
    colors: [NIGHT],
    light: 0.5,
    outer: 1.4,
    painted: {},
  },
  fang(0, 26, 12, "#fffbe6"),
  fang(20, 26, 13, "#ffc62e"),
]
const open = (tall: number): Glass => [
  {
    points: round(9, 27 + tall / 3, 16, tall),
    colors: [NIGHT],
    light: 0.5,
    outer: 2.6,
    painted: {},
  },
  fang(0, 28 - tall / 3, 14, "#fffbe6"),
  fang(18, 28 - tall / 3, 15, "#ffc62e"),
]

/** Long fingers, that hold the wings shut and count under them. */
const hand = (way: 1 | -1): Glass =>
  [
    [0, 0, 18, -9, 36, -3],
    [0, 4, 20, 2, 41, 9],
    [0, 8, 18, 12, 36, 22],
  ].map((points) => ({
    points: limb(way > 0 ? points : flipped(points), [10, 7, 3.4]),
    colors: [IVORY],
    light: 1.35,
    outer: 3.4,
    painted: { deep: IVORY_DEEP, high: "#fffbe6", round: 5 },
  }))

/** A wing of the bat, from its shoulder at 0, 0 to the right. */
const sail = (way: 1 | -1): Glass => {
  const at = (points: readonly number[]) => (way > 0 ? points : flipped(points))
  const fingers = [
    [8, -4, 60, -34, 144, -16],
    [8, -2, 60, -30, 112, 24],
    [8, 0, 46, -20, 74, 34],
    [8, 4, 30, -8, 38, 34],
  ]
  const cuts = alongLines(at([58, -60, 74, 50]), at([92, -60, 113, 40]))
  return [
    {
      points: at([
        0, -16, 26, -30, 62, -46, 104, -42, 148, -18, 126, -8, 113, 26, 92, 10,
        74, 38, 56, 16, 38, 37, 24, 16, 2, 26,
      ]),
      // Their tips are of leaf gold, so that one knows this bat from afar.
      colors: [PLUM, "#6a34a8", LINING],
      light: 1.5,
      outer: 6,
      inner: 2.6,
      cut: (x, y) => (way > 0 ? 2 - cuts(x, y) : cuts(x, y)),
      painted: {
        deep: PLUM_DEEP,
        high: PLUM_LIGHT,
        round: 16,
        hatch: 0.1,
        strokes: [
          // Its veins are of leaf gold.
          ...fingers.map((points) =>
            line(at(points), 5, {
              paint: GILT as `#${string}`,
              width: [5, 4, 2.6, 1.4],
              strength: 0.95,
            }),
          ),
          wash(at([2, -8, 4, 20]), 26, 0.6),
        ],
      },
    },
  ]
}

/** What it has on of the ringer that it felled last, or of the one so many before. */
const keptFrom = (before: number) => ({
  looks: KEEPSAKES,
  wears: ({ hoard }: Foe) => hoard?.kept.at(-1 - before)?.hero,
})
/** What it throws is in its hand first, and then not there until it is back. */
const isThrown = ({ attack, mood }: Foe) =>
  attack === "throw" && mood !== "rest"
const onHead = keptFrom(0)
const held: FoeGlass["parts"][string] = {
  ...onHead,
  on: "farHand",
  at: [34, 22],
  wears: (foe) =>
    isThrown(foe) && foe.mood === "windup" ? onHead.wears(foe) : undefined,
}
/** A thing that hangs from its cloak by its top, and swings. */
const trophy = (
  on: string,
  at: readonly [number, number],
  before: number,
): FoeGlass["parts"][string] => ({
  on,
  at,
  late: 0.5,
  hangs: true,
  ...keptFrom(before),
  wears: (foe) =>
    before < (foe.out ?? 0) ? undefined : keptFrom(before).wears(foe),
})
/** How much smaller those are than the one on its head. */
const SMALLER = -0.36
const SMALL = { wide: SMALLER, tall: SMALLER }

const HIDDEN = { wide: -1, tall: -1 }
/** Without what only its own shape has: the parts are there, and very small. */
const AS_BAT = {
  belly: { y: 10, wide: -0.52, tall: -0.62 },
  laces: { y: 10, wide: -0.52, tall: -0.62 },
  ruff: { y: 30, wide: -0.5, tall: -0.5 },
  head: { y: 62, wide: -0.48, tall: -0.48 },
  nearWing: { ...HIDDEN, y: 40 },
  farWing: { ...HIDDEN, y: 40 },
  waist: { y: 8, wide: -0.5, tall: -0.76 },
  lining: HIDDEN,
  nearCord: { y: 28, wide: -0.4, tall: -0.4 },
  farCord: { y: 28, wide: -0.4, tall: -0.4 },
  nearHand: HIDDEN,
  farHand: HIDDEN,
}
const AS_ITSELF = {
  nearSail: { wide: -1, tall: -1 },
  farSail: { wide: -1, tall: -1 },
  lining: { wide: -0.86, tall: -0.3 },
}

/** Its head before it, and all else behind. */
const RUSHES = {
  pose: {
    ...AS_ITSELF,
    all: { turn: 1.34, x: 6, tall: 0.02 },
    head: { turn: -1.14, x: 2, y: 2 },
    nearWing: { turn: -0.2, wide: -0.26 },
    farWing: { turn: 0.2, wide: -0.26 },
    nearEar: { turn: -1 },
    farEar: { turn: -1.5, x: -8 },
    nearHand: { y: -66, x: 10, turn: 1.3 },
    farHand: { y: -70, x: -4, turn: -1.4 },
  },
  steps: 4,
}

/** All shut at once. */
const SNAPS = {
  pose: {
    ...AS_ITSELF,
    all: { wide: 0.06 },
    lining: { wide: -0.3, tall: 0.05 },
    nearWing: { turn: -0.24, x: 8 },
    farWing: { turn: 0.24, x: -8 },
    nearHand: { x: 6, y: -8 },
    farHand: { x: -6, y: -8 },
    head: { y: 10 },
  },
  steps: 9,
  ease: creep,
}

/** A plaster on its brow: nobody has seen it so, but for who drove it off. */
const plaster: Glass = [
  [-26, -44, 10, -20],
  [-22, -18, 6, -46],
].map((points) => ({
  points: limb(points, [13, 13]),
  colors: ["#ffb6a0"],
  isSharp: true,
  light: 1.5,
  outer: 3.6,
  painted: { deep: "#c0605a", high: "#fff0e0", round: 5 },
}))

/** Out of breath, with its tongue out. */
const pants: Glass = [
  ...open(12),
  {
    points: [4, 32, 18, 32, 21, 48, 15, 58, 7, 56, 3, 46],
    colors: ["#ff8a9a"],
    light: 1.4,
    outer: 2.6,
    painted: { deep: "#a03a5a", high: "#ffd0d0", round: 6 },
  },
]

/** How it is as it lets go of the hero: hurt, or tired, or in no hurry at all. */
const goesAs = (foe: Foe): "hurt" | "tired" | null => {
  const goes = isBat(foe) && foe.mood === "idle" ? foe.hunt?.goes : undefined
  if (goes === undefined || goes === "lord" || goes === "lucky") return null
  return goes === "hurt" ? "hurt" : "tired"
}

/** Where its middle is over its feet, whichever shape it has. */
const middleOf = ({ height }: Foe) => -height / 2 / SCALE

/**
 * The hunter: a purse that got tired of waiting to be filled. Its wings are what the
 * purse is made of, and all its gold is on the inside. As a bat it is nearly all wing.
 */
export const vespergilt: FoeGlass = {
  scale: SCALE,
  gives: 0.6,
  guards: ["farWing", "nearWing"],
  parts: {
    farSail: { at: [12, -4], late: 0.1, points: 0, glass: sail(1) },
    nearSail: { at: [-12, -4], late: 0.1, points: Math.PI, glass: sail(-1) },
    lining: { at: [0, 0], glass: lining },
    waist: { glass: waist },
    farWing: { at: [24, -34], late: 0.1, glass: wing(1) },
    nearWing: { at: [-24, -34], late: 0.1, glass: wing(-1) },
    belly: { at: [0, -34], looks: BELLIES, wears: bellyOf },
    laces: { at: [0, -34], looks: LACES, wears: lacesOf },
    // Two at most, one on each side: with four, nobody saw its hands or its purse.
    second: trophy("nearWing", [-36, 78], 1),
    third: trophy("farWing", [38, 74], 2),
    farHand: { at: [0, 40], glass: hand(1) },
    held,
    nearHand: { at: [0, 30], glass: hand(-1) },
    nearCord: {
      at: [-8, -26],
      late: 0.45,
      hangs: true,
      glass: cord,
    },
    farCord: { at: [10, -26], late: 0.55, hangs: true, glass: cord },
    head: { at: [0, -84], late: 0.08 },
    farEar: {
      on: "head",
      at: [36, -22],
      isBehind: true,
      late: 0.14,
      glass: ear(1),
    },
    nearEar: {
      on: "head",
      at: [-34, -22],
      isBehind: true,
      late: 0.14,
      glass: ear(-1),
    },
    skull: { on: "head", glass: skull },
    newest: {
      ...onHead,
      on: "skull",
      at: [1, -36],
      late: 0.1,
      wears: (foe) =>
        isThrown(foe) || foe.out ? undefined : onHead.wears(foe),
    },
    eyes: {
      on: "skull",
      blinks: true,
      looks: {
        idle: eyesIn("sly"),
        "idle stands": eyesIn("calm"),
        windup: eyesIn("angry", "#4a0610"),
        "windup dons": eyesIn("wide"),
        // It looks far too harmless.
        "windup baits": eyesIn("sly"),
        strike: eyesIn("angry", "#4a0610"),
        rest: eyesIn("tired"),
        "rest stung": eyesIn("dazed"),
        "idle hurt": eyesIn("dazed"),
        "idle tired": eyesIn("tired"),
      },
    },
    mouth: {
      on: "skull",
      looks: {
        idle: smirk,
        windup: open(7),
        "windup baits": smirk,
        strike: open(10),
        "rest stung": open(8),
        "idle hurt": open(6),
        "idle tired": pants,
      },
    },
    plaster: {
      on: "skull",
      looks: { idle: plaster },
      wears: (foe) => (foe.hunt?.goes === "hurt" ? "idle" : undefined),
    },
    ruff: { at: [0, -20], late: 0.06, glass: ruff },
  },
  acts: (foe) => goesAs(foe) ?? foe.attack,
  poses: {
    idle: { pose: AS_BAT, steps: 16 },
    // One wing hangs, and the other has to do it all.
    "idle hurt": {
      pose: {
        ...AS_BAT,
        all: { turn: 0.3 },
        head: { ...AS_BAT.head, turn: -0.12, y: 68 },
        nearEar: { turn: -0.7 },
        farEar: { turn: 0.8 },
        farSail: { turn: 0.95, wide: -0.34, tall: -0.1 },
      },
      steps: 16,
    },
    // It hangs in the air like something wet.
    "idle tired": {
      pose: {
        ...AS_BAT,
        head: { ...AS_BAT.head, y: 74, turn: 0.1 },
        nearEar: { turn: -0.9 },
        farEar: { turn: 0.9 },
        farSail: { turn: 0.34 },
        nearSail: { turn: -0.34 },
      },
      steps: 24,
    },
    // Out of the bat it folds up, head first, and stands there in its cloak.
    windup: { pose: AS_ITSELF, steps: 30, ease: creep },
    "windup dons": {
      pose: {
        ...AS_ITSELF,
        lining: { wide: -0.5, tall: -0.1 },
        nearWing: { turn: 0.55 },
        farWing: { turn: -0.55 },
        nearHand: { x: -34, y: -24, turn: 0.6 },
        farHand: { x: 34, y: -24, turn: -0.6 },
      },
      steps: 46,
      ease: overshoot,
    },
    "idle stands": { pose: AS_ITSELF, steps: 12 },
    // Low, with its head before it and the cloak drawn in behind.
    "windup rush": {
      pose: {
        ...AS_ITSELF,
        all: { turn: 1.02, x: -8 },
        head: { turn: -0.86, x: 2, y: 4 },
        nearWing: { turn: -0.12, wide: -0.12 },
        farWing: { turn: 0.12, wide: -0.12 },
        nearEar: { turn: -0.5 },
        farEar: { turn: -0.5 },
      },
      steps: 24,
      ease: creep,
    },
    // It digs its heels in, and its cloak flies on without it.
    "windup turns": {
      pose: {
        ...AS_ITSELF,
        all: { turn: -0.62, x: -10, tall: -0.06 },
        head: { turn: 0.5, x: 6, y: 2 },
        nearWing: { turn: 0.9, x: -6 },
        farWing: { turn: 0.5, x: -4 },
        nearHand: { x: -40, y: -34, turn: 0.7 },
        farHand: { x: 30, y: -52, turn: -0.9 },
        nearEar: { turn: 0.5 },
        farEar: { turn: 0.5 },
      },
      steps: 9,
      ease: overshoot,
    },
    "strike rush": RUSHES,
    "strike turns": RUSHES,
    "windup purse": {
      pose: {
        ...AS_ITSELF,
        lining: {},
        nearWing: { turn: 1.36, x: -20, y: 2, tall: -0.12 },
        farWing: { turn: -1.36, x: 20, y: 2, tall: -0.12 },
        nearHand: { x: -78, y: -42, turn: 0.5 },
        farHand: { x: 78, y: -42, turn: -0.5 },
        head: { y: 4, turn: 0.04 },
        nearEar: { turn: -0.2 },
        farEar: { turn: 0.2 },
      },
      steps: 26,
      ease: easeOut,
    },
    // Its cloak is open, but both hands are before the gold.
    "windup baits": {
      pose: {
        ...AS_ITSELF,
        nearWing: { turn: 1.1, x: -16, y: 2, tall: -0.12 },
        farWing: { turn: -1.1, x: 16, y: 2, tall: -0.12 },
        nearHand: { x: 24, y: -4, turn: -0.5 },
        farHand: { x: -24, y: -12, turn: 0.5 },
        head: { y: 6, turn: 0.16 },
      },
      steps: 16,
      ease: easeOut,
    },
    // Somebody has struck its hands, and it has them by the sleeve.
    "windup bites": {
      pose: {
        ...AS_ITSELF,
        all: { wide: 0.1, tall: -0.08 },
        nearWing: { turn: 1.5, x: -22, y: -4 },
        farWing: { turn: -1.5, x: 22, y: -4 },
        nearHand: { x: -60, y: -70, turn: 0.9 },
        farHand: { x: 60, y: -70, turn: -0.9 },
        head: { y: -4 },
        nearEar: { turn: -0.4 },
        farEar: { turn: 0.4 },
      },
      steps: 8,
      ease: easeOut,
    },
    "strike purse": SNAPS,
    "strike bites": SNAPS,
    // It hangs over whom it is after, as one does who has slept like that all day.
    "windup drop": {
      pose: {
        ...AS_ITSELF,
        all: { turn: Math.PI },
        head: { turn: -0.1 },
        nearWing: { turn: 0.04 },
        farWing: { turn: -0.04 },
      },
      steps: 34,
      ease: easeOut,
    },
    "strike drop": {
      pose: {
        ...AS_ITSELF,
        all: { turn: Math.PI, wide: -0.1, tall: 0.04 },
        nearWing: { turn: -0.1 },
        farWing: { turn: 0.1 },
        nearEar: { turn: -0.3 },
        farEar: { turn: 0.3 },
      },
      steps: 3,
    },
    // It has taken something off itself, and swings it behind its head.
    "windup throw": {
      pose: {
        ...AS_ITSELF,
        all: { turn: -0.2, x: -6 },
        head: { turn: 0.16 },
        nearWing: { turn: 0.16 },
        farWing: { turn: -1.9, x: 8, y: 6, wide: -0.1, tall: -0.1 },
        farHand: { x: 84, y: -148, turn: -0.9 },
        nearHand: { x: -8, y: -10 },
      },
      steps: 22,
      ease: easeOut,
    },
    "strike throw": {
      pose: {
        ...AS_ITSELF,
        all: { turn: 0.3, x: 8 },
        head: { turn: -0.2, x: 4 },
        nearWing: { turn: 0.3 },
        farWing: { turn: -1.1, x: 8, y: 4, tall: -0.06 },
        farHand: { x: 96, y: -34, turn: 0.1 },
      },
      steps: 4,
      ease: overshoot,
    },
    // Upside down over whom it is after, with its seam wide open.
    "windup rain": {
      pose: {
        ...AS_ITSELF,
        all: { turn: Math.PI },
        head: { turn: -0.1 },
        lining: { wide: -0.45, tall: -0.1 },
        nearWing: { turn: 0.5, x: -6 },
        farWing: { turn: -0.5, x: 6 },
      },
      steps: 40,
      ease: easeOut,
    },
    "strike rain": {
      pose: {
        ...AS_ITSELF,
        all: { turn: Math.PI, tall: -0.05 },
        lining: {},
        nearWing: { turn: 1.1, x: -14, tall: -0.1 },
        farWing: { turn: -1.1, x: 14, tall: -0.1 },
        nearHand: { x: -50, y: -30, turn: 0.5 },
        farHand: { x: 50, y: -30, turn: -0.5 },
      },
      steps: 8,
      ease: overshoot,
    },
    strike: { pose: AS_ITSELF, steps: 4 },
    rest: {
      pose: {
        ...AS_ITSELF,
        all: { turn: 0.1 },
        head: { turn: 0.2, y: 8, x: 4 },
        nearWing: { turn: 0.14 },
        farWing: { turn: -0.1 },
        nearEar: { turn: -0.2 },
        farEar: { turn: 0.22 },
        nearHand: { y: 20, turn: -0.5 },
        farHand: { y: 26, turn: 0.6 },
      },
      steps: 20,
      ease: easeOut,
    },
    "rest stung": {
      pose: {
        ...AS_ITSELF,
        all: { turn: -0.2 },
        lining: { wide: -0.62, tall: -0.2 },
        head: { turn: -0.26, y: 6, x: -4 },
        nearWing: { turn: 0.36 },
        farWing: { turn: -0.44 },
        nearEar: { turn: -0.6 },
        farEar: { turn: 0.6 },
        nearHand: { x: -10, y: 10 },
        farHand: { x: 2, y: 16, turn: 0.4 },
      },
      steps: 12,
      ease: overshoot,
    },
    "rest sheds": { pose: AS_BAT, steps: 28, ease: creep },
  },
  stirs({ foe, time }): Record<string, Record<string, number>> {
    const middle = middleOf(foe)
    const worn = {
      second: SMALL,
      third: SMALL,
    }
    const goes = goesAs(foe)
    if (goes) {
      // It sinks, and heaves itself up again with two quick beats.
      const part = (time / (goes === "hurt" ? 34 : 52)) % 1
      const beat = part < 0.5 ? Math.sin(part * Math.PI * 8) : 0
      const sinks = Math.sin(part * Math.PI * 2) * (goes === "hurt" ? 15 : 11)
      const limp = goes === "hurt" ? 0.12 : 1
      return {
        all: {
          y: middle - sinks,
          turn: goes === "hurt" ? beat * 0.09 : 0,
        },
        nearSail: { turn: -beat * 0.6 },
        farSail: { turn: beat * 0.6 * limp },
        ...worn,
      }
    }
    if (isBat(foe) && foe.mood === "idle") {
      const beat = Math.sin(time * 0.2)
      const flap = beat * 0.42 - 0.06
      return {
        all: { y: middle - beat * 5 },
        farSail: { turn: flap, wide: -Math.max(0, beat) * 0.14 },
        nearSail: { turn: -flap, wide: -Math.max(0, beat) * 0.14 },
        ...worn,
      }
    }
    const sway = Math.sin(time * 0.05)
    const isCounting = foe.attack === "stands"
    const opens =
      foe.attack === "purse" && foe.mood === "windup"
        ? Math.sin(time * 0.5) * 0.02
        : 0
    // The more it holds, the wider it is, and the less its wings can be shut over that.
    const full = fullnessOf(foe)
    const apart = handsApart(foe)
    const breath = full * (1 + Math.sin(time * 0.07) * 0.08)
    const parted = { turn: 0.1 * breath, x: 14 * breath, wide: 0.3 * breath }
    return {
      ...worn,
      all: { y: middle + sway * 3 },
      nearWing: {
        x: -parted.x,
        turn: sway * 0.03 + opens + parted.turn,
        wide: parted.wide,
      },
      farWing: {
        x: parted.x,
        turn: -sway * 0.03 - opens - parted.turn,
        wide: parted.wide,
      },
      // It holds its belly from below, as anybody does who has had too much.
      nearHand: {
        x: -apart,
        y: apart * 1.5,
        turn: -apart * 0.013 + (isCounting ? Math.sin(time * 0.34) * 0.16 : 0),
      },
      farHand: {
        x: apart,
        y: apart * 1.2,
        turn: apart * 0.013 + (isCounting ? Math.cos(time * 0.34) * 0.16 : 0),
      },
      lining: { wide: opens * 2 },
    }
  },
  glow: { color: "#8a5ad8", floor: "#ffc04a" },
  scatters: 1.8,
  splinters: [PLUM, GILT, LINING, IVORY, PLUM_LIGHT],
}
