import type { Foe } from "@/src/sim/foes/foe"
import { isHung, RIM as RIM_UP, spineOf } from "@/src/sim/foes/hatboa"
import {
  BACK_BY,
  DOWN_STEPS,
  LAST_SIGN,
  REEL_STEPS,
  REST_STEPS,
  STARTS,
  UP_BY,
  WINDUP_STEPS,
} from "@/src/sim/foes/hatboaSpine"
import { isDown, restedFor } from "@/src/sim/foes/liesOn"
import { clamp } from "@/src/sim/between"
import {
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
import { NO_LEAD } from "./pieces"
import type { FoeGlass } from "./figure"
import { type Flinch, flinchOf, SPRINGY, toss, winceOf } from "./flinch"

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>

const DOWN = "#d23c86"
const DOWN_LIGHT = "#ffc4b4"
const DOWN_DEEP = "#4a1278"
const PLUM = "#9a2a86"
const PLUM_LIGHT = "#ff9ac0"
const PLUM_DEEP = "#2c0c5c"
const CREAM = "#f0c084"
const CREAM_LIGHT = "#fff4d0"
const CREAM_DEEP = "#8a3a6a"
const RIBBON = "#ffb23a"
const RIBBON_LIGHT = "#fff0a8"
const RIBBON_DEEP = "#8a3a4a"
const NIGHT = "#150a28"
const AMBER = "#ffd23a"

const SCALE = 0.96
/** The rim of the box, from which its neck comes. */
const RIM = -RIM_UP / SCALE
const MIDDLE_AT = -84
const BOX_AT = -82
/** How many tufts its neck is made of. */
const TUFTS = 8
/** How far apart they are painted. They are stretched as the neck is. */
const APART = 46

const TURN = Math.PI * 2

/** Feathers all around, each combed back a little: long ones and short ones by turns. */
const plumage = (
  [a, b]: readonly [number, number],
  count: number,
  long: number,
  lean = 0.16,
): number[] =>
  Array.from({ length: count }, (_, i) => {
    const turn = (i / count) * TURN
    const out = 1 + long * (i % 3 === 0 ? 1 : i % 3 === 1 ? 0.62 : 0.82)
    const tip = turn + lean
    return [
      Math.cos(turn - TURN / count / 2.6) * a * 0.86,
      Math.sin(turn - TURN / count / 2.6) * b * 0.86,
      Math.cos(tip) * a * out,
      Math.sin(tip) * b * out,
    ]
  }).flat()

/** The quills of these. */
const quills = (
  [a, b]: readonly [number, number],
  count: number,
  from: number,
  to: number,
): Stroke[] =>
  Array.from({ length: count }, (_, i) => {
    const turn = (i / count) * TURN
    const at = (far: number, by: number) => [
      Math.cos(turn + by) * a * far,
      Math.sin(turn + by) * b * far,
    ]
    return line(
      [...at(from, -0.1), ...at((from + to) / 2, 0), ...at(to, 0.14)],
      3.2,
      i % 2 ? { strength: 0.5 } : { paint: "light", strength: 0.6 },
    )
  })

/** A piece of its neck, which goes to the right: two rows of feathers, combed back. */
const tuft = (half: number, isHot = false): Glass => {
  const long = APART * 0.86
  const tips = [
    [0.66, -1],
    [0.06, -1.2],
    [-0.34, -1.04],
    [-0.72, -1.2],
    [-0.94, -0.7],
    [-1.14, -0.3],
    [-0.96, 0.02],
    [-1.14, 0.36],
    [-0.94, 0.74],
    [-0.72, 1.2],
    [-0.34, 1.04],
    [0.06, 1.2],
    [0.66, 1],
  ]
  const points = tips.flatMap(([x, y], i) => {
    const [nx, ny] = tips[Math.min(i + 1, tips.length - 1)]
    const tip = [x * long, y * half]
    if (i === tips.length - 1) return tip
    return [...tip, ((x + nx) / 2 + 0.24) * long, ((y + ny) / 2) * half * 0.86]
  })
  return [
    {
      points: [
        ...points,
        long * 0.95,
        half * 0.6,
        long * 1.06,
        0,
        long * 0.95,
        -half * 0.6,
      ],
      colors: [isHot ? "#f0509a" : DOWN],
      light: isHot ? 1.5 : 1.16,
      outer: 4.6,
      painted: {
        deep: isHot ? "#9a2090" : DOWN_DEEP,
        high: isHot ? "#ffe8b0" : DOWN_LIGHT,
        round: half * 0.75,
        hatch: 0.08,
        strokes: [
          // Where each row comes out from under the one before.
          ...[0.9, 0].map((x) =>
            wash(
              [long * (x - 0.1), -half, long * x, 0, long * (x - 0.1), half],
              8,
              0.5,
            ),
          ),
          ...[0.72, -0.16].flatMap((x) =>
            between(
              [x, -0.28, x - 0.36, -0.6, x - 0.66, -1].map((value, i) =>
                i % 2 ? value * half : value * long,
              ),
              [x, 0.28, x - 0.36, 0.6, x - 0.66, 1].map((value, i) =>
                i % 2 ? value * half : value * long,
              ),
              5,
              (at, i) =>
                line(
                  at,
                  3,
                  i % 2
                    ? { strength: 0.5 }
                    : { paint: "light", strength: 0.65 },
                ),
            ),
          ),
        ],
      },
    },
  ]
}

const plumageGlass = (
  size: readonly [number, number],
  count: number,
  long: number,
  more: Partial<Shape>,
): Shape => ({
  points: plumage(size, count, long),
  colors: [DOWN],
  light: 1.16,
  outer: 5,
  ...more,
})

/** The collar behind its face, that it can spread like a fan. */
const ruff = (isHot: boolean): Glass => [
  plumageGlass([50, 50], 17, 0.42, {
    colors: [isHot ? "#e04a8a" : PLUM],
    light: isHot ? 1.4 : 1.1,
    painted: {
      deep: PLUM_DEEP,
      high: isHot ? "#ffd89a" : PLUM_LIGHT,
      round: 20,
      hatch: 0.08,
      strokes: [
        spot(round(0, 0, 34), "shade", { strength: 0.4, soft: 20 }),
        ...quills([50, 50], 17, 0.72, 1.22),
      ],
    },
  }),
]

const skull: Glass = [
  {
    points: [
      -46, 2, -58, -8, -44, -14, -52, -28, -36, -28, -36, -44, -20, -38, -12,
      -52, 2, -40, 16, -48, 24, -36, 42, -34, 54, -18, 62, 0, 58, 13, 40, 18,
      16, 20, -6, 27, -22, 36, -24, 24, -42, 26, -36, 12, -52, 12,
    ],
    colors: ["#f0609c"],
    light: 1.38,
    outer: 5,
    painted: {
      deep: "#9a2a92",
      high: "#ffe0c0",
      round: 17,
      relief: 0.8,
      depth: 0.5,
      strokes: [
        // The bridge of a long and rather fine nose.
        line([20, -6, 38, -4, 54, 0], 3, { strength: 0.45 }),
        spot(round(54, -3, 2.8, 2), "ink", { strength: 0.9 }),
        line([-44, -8, -32, -16, -24, -24], 3, { strength: 0.5 }),
        line([-38, 8, -28, 2, -20, -4], 3, { paint: "light", strength: 0.6 }),
        line([-32, 22, -22, 14, -14, 8], 3, { strength: 0.5 }),
        line([-14, -44, -10, -36, -4, -30], 3, { strength: 0.5 }),
        // It has rouge on.
        spot(round(12, 8, 11, 6), "#ff8a8a", { strength: 0.5, soft: 7 }),
      ],
    },
  },
]

/** Its lower jaw hangs from its cheek: shut it is hardly seen. */
const jaw: Glass = [
  {
    points: [
      -16, -8, 8, -8, 34, -10, 52, -12, 56, -4, 48, 7, 34, 10, 26, 19, 16, 13,
      6, 22, -4, 13, -14, 18, -18, 6,
    ],
    colors: [DOWN],
    light: 1.1,
    outer: 4.6,
    painted: {
      deep: DOWN_DEEP,
      high: DOWN_LIGHT,
      round: 12,
      strokes: [
        line([0, 2, 10, 8, 22, 8], 2.8, { strength: 0.5 }),
        line([24, -2, 36, 2, 48, -4], 2.8, { paint: "light", strength: 0.6 }),
      ],
    },
  },
]

const maw: Glass = [
  {
    points: [
      -16, -10, 20, -12, 54, -10, 54, 2, 46, 24, 30, 46, 10, 44, -6, 30, -16,
      10,
    ],
    colors: [NIGHT],
    light: 0.6,
    outer: 4,
    painted: {
      deep: "#0a0418",
      high: "#7a1a6a",
      round: 9,
      strokes: [
        spot(ring(8, 18, 16, 18), "#c0307a", { strength: 0.8, soft: 9 }),
        line([30, -8, 27, 14, 20, 38], 3, { paint: "#8a2070", strength: 0.7 }),
        line([42, -8, 39, 8, 32, 26], 3, { paint: "#8a2070", strength: 0.6 }),
      ],
    },
  },
]

/** What it has for a tongue is a ribbon, with its ends cut as a shop does. */
const tongue: Glass = [
  {
    points: [0, -5, 20, -6, 40, -5, 60, -9, 52, 0, 60, 9, 40, 6, 20, 6, 0, 5],
    colors: [RIBBON],
    isSharp: true,
    light: 1.4,
    outer: 3.6,
    painted: {
      deep: RIBBON_DEEP,
      high: RIBBON_LIGHT,
      round: 4,
      strokes: [line([2, 0, 24, 1, 48, 0], 2.2, { strength: 0.5 })],
    },
  },
]

/** The light that swells deep in its throat. */
const ember: Glass = [
  {
    points: round(8, 10, 15, 14),
    colors: ["#ff5aa0"],
    light: 1.45,
    outer: NO_LEAD,
    painted: {
      deep: "#c0307a",
      high: "#ffc890",
      round: 14,
      strokes: [spot(round(6, 9, 6, 6), "#ffe0a0", { soft: 5 })],
    },
  },
]

const EYES = [
  { x: -2, y: -14, size: 15, inward: 1 },
  { x: 34, y: -16, size: 11.5, inward: -1 },
] as const
const eyes = (look: Look, isHot = false): Glass =>
  EYES.flatMap((eye) =>
    lampEye(
      {
        ...eye,
        color: isHot ? "#ff9a2e" : AMBER,
        high: "#fff8c0",
        dark: NIGHT,
        hasLash: true,
      },
      look,
    ),
  )

/** Lids of feathers, with the lashes that it is so proud of. */
const brow = (size: number): Glass => [
  {
    points: [
      -1.5, 0.25, -2.1, -0.4, -1.45, -0.4, -1.75, -1.1, -1, -0.85, -0.8, -1.5,
      -0.1, -1.05, 0.7, -1.1, 1.5, -0.5, 1.6, 0.05, 0.6, 0, -0.5, 0,
    ].map((value) => value * size),
    colors: [PLUM],
    light: 1.16,
    outer: 3.8,
    painted: {
      deep: PLUM_DEEP,
      high: PLUM_LIGHT,
      round: size * 0.5,
      strokes: [
        line(
          [-1.2, -0.2, 0, -0.6, 1.2, -0.3].map((value) => value * size),
          2.4,
          {
            paint: "light",
            strength: 0.6,
          },
        ),
      ],
    },
  },
]

/** What its head leaves behind in the air: barbs of its own down, torn out long. */
const wake = (color: string, high: string, by: number): Shape => ({
  points: [
    [0, -14],
    [-36, -34],
    [-80, -40],
    [-130, -36],
    [-74, -30],
    [-176, -18],
    [-84, -10],
    [-210, 2],
    [-84, 12],
    [-168, 22],
    [-72, 30],
    [-122, 38],
    [-76, 38],
    [-36, 30],
    [0, 14],
  ].flatMap(([x, y]) => [x * by, y * by]),
  colors: [color],
  light: 1.25,
  outer: NO_LEAD,
  painted: {
    deep: DOWN,
    high,
    round: 12,
    strokes: between(
      [-10, -38, -60, -36, -110, -32],
      [-10, 38, -60, 36, -110, 32],
      6,
      (at) => line(at, 4, { paint: "light", strength: 0.5 }),
    ),
  },
})

const bow = (way: 1 | -1): Shape => ({
  points: [0, -2, way * 16, -20, way * 38, -18, way * 36, 6, way * 14, 8],
  colors: [RIBBON],
  light: 1.25,
  outer: 4.5,
  painted: {
    deep: RIBBON_DEEP,
    high: RIBBON_LIGHT,
    round: 9,
    strokes: [line([way * 5, -3, way * 18, -8, way * 28, -8], 3.4)],
  },
})

/** Round, as a hat is: what is nearest to us hangs lowest. Its lid stands out a little. */
const hatbox = (
  half: number,
  top: number,
  bottom: number,
  isStriped: boolean,
): Shape[] => {
  const colors = isStriped ? [PLUM, CREAM] : [CREAM]
  const [deep, high] = isStriped
    ? [PLUM_DEEP, PLUM_LIGHT]
    : [CREAM_DEEP, CREAM_LIGHT]
  const curve = (y: number, wide = half) => [
    [-wide, y - 9],
    [-wide * 0.5, y - 2],
    [0, y],
    [wide * 0.5, y - 2],
    [wide, y - 9],
  ]
  return [
    {
      points: [...curve(top), ...curve(bottom, half - 3).toReversed()].flat(),
      colors,
      isSharp: true,
      light: 1.1,
      outer: 6,
      inner: 3,
      cut: isStriped
        ? alongLines(
            ...[-0.6, -0.2, 0.2, 0.6].map((part) => [
              part * half,
              top - 30,
              part * half,
              bottom + 20,
            ]),
          )
        : undefined,
      painted: {
        deep,
        high,
        round: 30,
        hatch: 0.12,
        grain: Math.PI / 2,
        strokes: [
          wash([-half, top + 8, 0, top + 18, half, top + 8], 12, 0.5),
          wash([half - 9, top, half - 9, bottom - 12], 14, 0.4),
        ],
      },
    },
    // The rim of its lid.
    {
      points: [
        ...curve(top + 2, half + 6),
        ...curve(top + 18, half + 6).toReversed(),
      ].flat(),
      colors: [isStriped ? RIBBON : PLUM],
      isSharp: true,
      light: 1.2,
      outer: 5,
      painted: {
        deep: isStriped ? RIBBON_DEEP : PLUM_DEEP,
        high: isStriped ? RIBBON_LIGHT : PLUM_LIGHT,
        round: 8,
      },
    },
  ]
}

/** It stands in the middle of its bottom, so that it can sit askew on a head. */
const lidGlass: Glass = [
  {
    points: [
      -78, 0, -72, -30, -38, -40, 0, -42, 38, -40, 72, -30, 78, 0, 42, 6, 0, 8,
      -42, 6,
    ],
    colors: [PLUM],
    light: 1.14,
    outer: 6,
    painted: {
      deep: PLUM_DEEP,
      high: PLUM_LIGHT,
      round: 18,
      hatch: 0.1,
      strokes: [
        line([-72, -10, 0, -4, 72, -10], 3.4, { strength: 0.7 }),
        wash([0, -40, -2, -16, 0, 4], 12, 0.4),
      ],
    },
  },
  {
    points: [-8, -43, 8, -43, 9, 8, -9, 8],
    colors: [RIBBON],
    isSharp: true,
    light: 1.2,
    outer: 4,
    painted: { deep: RIBBON_DEEP, high: RIBBON_LIGHT, round: 6 },
  },
]

/** The dark in its box, and the far side of it. */
const inside: Glass = [
  {
    points: [
      -69, -6, -58, -17, -30, -22, 0, -23, 30, -22, 58, -17, 69, -6, 66, 26, 0,
      30, -66, 26,
    ],
    colors: [NIGHT],
    light: 0.45,
    outer: 5,
    painted: {
      deep: "#0a0418",
      high: PLUM_DEEP,
      round: 10,
      strokes: [
        line([-56, -11, 0, -17, 56, -11], 4, { paint: "light", strength: 0.5 }),
      ],
    },
  },
]

/** Made once, as they are asked for in every step. */
const LABELS = new Map<string, string[]>()
const labelsOf = (name: string, count: number) => {
  const known = LABELS.get(name)
  if (known) return known
  const made = Array.from({ length: count }, (_, i) => `${name}${i}`)
  LABELS.set(name, made)
  return made
}

const names = <Value>(
  count: number,
  name: string,
  make: (i: number) => Value,
) => {
  const all: Record<string, Value> = {}
  labelsOf(name, count).forEach((label, i) => {
    all[label] = make(i)
  })
  return all
}

const TAIL = 4
const TAIL_LINK = 21
const neckTufts = { idle: tuft(31), strike: tuft(31, true) }
const tailTuft = tuft(15)
const LOOKS = {
  idle: eyes("sly"),
  wide: eyes("wide"),
  glare: eyes("angry", true),
  dazed: eyes("dazed"),
  tired: eyes("tired"),
}
const BROWS = EYES.map(({ x, y, size }) => [x, y - size * 0.62] as const)

type Follower = { at: number; speed: number }
const follow = (one: Follower, to: number, stiff: number, damp: number) => {
  one.speed = (one.speed + (to - one.at) * stiff) * damp
  one.at += one.speed
  return one.at
}
const still = (at = 0): Follower => ({ at, speed: 0 })

const FEELS = [
  "hood",
  "jaw",
  "tongue",
  "lick",
  "glow",
  "brow",
  "frown",
  "nod",
  "crush",
  "leanLow",
  "leanMiddle",
  "leanHigh",
  "hatX",
  "hatY",
  "hatTurn",
  "bristle",
  "worn",
  "lift",
  "swell",
] as const
type Feels = Record<(typeof FEELS)[number], number>

/** All of it that goes on moving by itself, and never stops all at once. */
type Body = {
  time: number
  facing: number
  mood: string
  neck: (readonly [Follower, Follower])[]
  tail: Follower[]
  feels: Record<keyof Feels, Follower>
  pose: Pose
}
const bodies = new WeakMap<Foe, Body>()

const at = (steps: number, from: number, to: number) =>
  clamp((steps - from) / (to - from), 0, 1)
/** Up and down again, once, between two moments. */
const swell = (steps: number, from: number, to: number) =>
  Math.sin(at(steps, from, to) * Math.PI)

const CALM: Feels = {
  hood: 0.72,
  jaw: 0,
  tongue: 0,
  lick: 0,
  glow: 0,
  brow: 5,
  frown: 0.1,
  nod: 0,
  crush: 0,
  leanLow: 0,
  leanMiddle: 0,
  leanHigh: 0,
  hatX: 0,
  hatY: -34,
  hatTurn: 0,
  bristle: 1,
  worn: 1,
  lift: 0,
  swell: 0,
}
const leaning = (by: number) => ({
  leanLow: by * 0.3,
  leanMiddle: by * 0.34,
  leanHigh: by * 0.36,
})

/** Slowly up from a moment on, trembling, and down again all at once. */
const heave = (steps: number, from: number) => {
  const up = at(steps, from, from + 15)
  const falls = at(steps, from + 15, from + 19)
  return up === 0 ? 0 : (up + Math.sin(steps * 2) * 0.06) * (1 - falls ** 2)
}

/** Its little ways while it waits, in steps: a look around, and then its bow. */
const HABITS = 400
const PEEKS = [20, 140] as const
const PRIMPS = [225, 335] as const
/** There isn't much room in there: it turns over, and all of its boxes feel that. */
const TURNS = [
  [152, 212],
  [346, 394],
] as const
const PEEKS_UP = 24
/** Its lid flies up even as it strikes. */
const FLINCHES = { ...SPRINGY, inAttack: { windup: 1, strike: 1 } }
/** So long after a blow it is still up there, looking who that was. */
const STARTLED = 24
/** Its lid never quite shuts: one has to see out. */
const AJAR = 23

type Act = Readonly<{
  foe: Foe
  time: number
  walked: number
  ahead: number
  flinch: Flinch | null
}>

const feelsOf = ({ foe, time, walked, ahead, flinch }: Act): Feels => {
  const { mood, moodSteps: steps } = foe
  const up = Math.abs(foe.aimY)
  const out = foe.aimX * foe.facing
  const way = -Math.atan2(up, Math.max(out, 0.05))
  if (isDown(foe)) {
    const rested = restedFor(foe)
    const left = REST_STEPS - rested
    const pant = Math.sin(rested * 0.24)
    const strains = heave(rested, 38) + heave(rested, 66)
    const isHome = left < REEL_STEPS
    return {
      ...CALM,
      hood: isHome ? 0.7 : 0.84 + pant * 0.05,
      jaw: isHome ? 0.1 : 0.5 + pant * 0.24 - strains * 0.4,
      tongue: isHome ? 0 : 0.72,
      lick: 0.34 + pant * 0.08,
      brow: isHome ? 2 : 7 + pant * 1.5,
      frown: -0.32,
      nod: isHome
        ? -0.35
        : rested < DOWN_STEPS
          ? 0.55
          : -0.03 + pant * 0.04 - strains * 0.16,
      crush: isHome ? -0.05 : 0.035 + pant * 0.014,
      // It is being pulled over by its own head, and holds against it.
      ...leaning(
        isHome
          ? -0.05 * Math.sin(left * 0.7)
          : 0.07 + pant * 0.006 - strains * 0.03,
      ),
      worn: left < 9 ? 0 : 1,
      hatX: isHome ? 0 : -19,
      hatY: isHome ? -34 : -33 + pant * 2,
      hatTurn: isHome ? 0 : -0.3 + pant * 0.03,
      bristle: 0.9,
    }
  }
  if (mood === "windup") {
    const isAsIfHung = isHung(foe)
    if (steps <= STARTS) {
      return {
        ...CALM,
        hood: 0.9,
        brow: -9,
        frown: -0.1,
        crush: 0.13,
        hatY: -42,
      }
    }
    if (steps <= UP_BY) {
      return {
        ...CALM,
        hood: 1,
        brow: -9,
        frown: -0.15,
        tongue: swell(steps, 15, UP_BY) * 0.8,
        lick: Math.sin(steps * 1.3) * 0.2,
        nod: 0.16,
        crush: -0.06,
        ...leaning(0.03),
        bristle: 1.5,
      }
    }
    const back = at(steps, UP_BY, BACK_BY)
    const strain = at(steps, BACK_BY, WINDUP_STEPS - LAST_SIGN)
    const isLast =
      steps > WINDUP_STEPS - LAST_SIGN || (isAsIfHung && steps > 34)
    const quiver = Math.sin(steps * 2.1) * (0.01 + strain * 0.014)
    return {
      ...CALM,
      hood: (isLast ? 1.3 : 1 + back * 0.2 + strain * 0.1) + quiver,
      jaw: isLast ? 1.3 : back * 0.12 + strain * 0.24,
      swell: isLast ? 0.15 : strain * 0.04,
      tongue: isLast ? 0.45 : 0,
      lick: -0.35,
      glow: isLast ? 1 : back * 0.2 + strain * 0.4,
      brow: isLast ? -3 : 2,
      frown: isLast ? 0.5 : 0.36,
      nod: way * 0.85 + (isLast ? -0.3 : 0.2 * out) + quiver,
      crush: isLast ? 0.1 : 0.02 + strain * 0.03,
      ...leaning(-(isLast ? 0.085 : 0.06) * out),
      hatX: -8,
      hatY: isLast ? -43 : -36,
      hatTurn: isLast ? -0.24 : -0.08,
      bristle: 1.6 + strain * 0.2,
    }
  }
  if (mood === "strike") {
    return {
      ...CALM,
      hood: steps < 9 ? 0.8 : 1.05,
      jaw: steps < 9 ? 1.15 : 0.9 - swell(steps, 9, 15) * 0.7,
      tongue: 0.8,
      lick: 0.1,
      glow: 0.75,
      brow: -2,
      frown: 0.5,
      nod: way,
      crush: steps < 6 ? -0.07 : 0.02,
      ...leaning(0.085 * out),
      hatX: -20,
      hatY: -40,
      hatTurn: -0.3,
      bristle: 1.1,
    }
  }
  // It waddles on the edge of its lowest box, and the top one comes after.
  const isWalking = ahead !== 0
  const waddle = Math.sin(walked * 0.085)
  const habit = time % HABITS
  const peek = isWalking ? 0 : Math.min(1, swell(habit, ...PEEKS) * 1.8)
  const primp = isWalking ? 0 : swell(habit, ...PRIMPS)
  const turns = isWalking
    ? 0
    : Math.max(...TURNS.map(([from, to]) => swell(habit, from, to)))
  const bumps = Math.sin(habit * 0.27) * turns
  if (flinch && flinch.age < STARTLED) {
    // Its lid flies up, and there it is, with round eyes.
    const up = toss(flinch, STARTLED)
    return {
      ...CALM,
      brow: -9,
      frown: -0.2,
      // Its boxes are pressed down by that.
      crush: up * 0.13,
      worn: 0,
      lift: up * 40,
      hatTurn: up * 0.3,
      bristle: 1.5,
    }
  }
  return {
    ...CALM,
    brow: 6 - peek * 6,
    frown: 0.16,
    crush: isWalking
      ? Math.abs(waddle) * -0.035 + 0.02
      : peek * 0.1 + Math.sin(time * 0.047) * 0.022,
    ...(isWalking
      ? {
          leanLow: waddle * 0.07,
          leanMiddle: -waddle * 0.045,
          leanHigh: -waddle * 0.06,
        }
      : {
          leanLow: Math.sin(time * 0.031) * 0.014 + bumps * 0.03,
          leanMiddle: Math.sin(time * 0.031 - 0.7) * 0.032 - bumps * 0.12,
          leanHigh: Math.sin(time * 0.031 - 1.4) * 0.03 + bumps * 0.1,
        }),
    worn: 0,
    lift:
      peek * PEEKS_UP +
      Math.abs(bumps) * 10 +
      (isWalking ? Math.abs(waddle) * 9 : 0),
    hatTurn:
      peek * -0.1 * Math.sign(Math.sin(habit * 0.052)) +
      primp * 0.03 -
      bumps * 0.14,
  }
}

/** Where each link of the end of it points that there was no room for. */
const tailOf = ({ foe, time, ahead, flinch }: Act, i: number): number => {
  const hangs =
    1.9 - i * 0.16 + Math.sin(time * 0.05 - i * 0.7) * (0.12 + i * 0.1)
  if (isDown(foe)) return 1.75 - i * 0.05
  // It stands on end, as that of a cat does.
  if ((foe.mood === "windup" && foe.moodSteps > 4) || flinch)
    return 3.3 + i * 0.24 + Math.sin(time * 1.7 + i) * 0.05
  if (foe.mood === "strike") return 2.9 - i * 0.05
  const primp = ahead === 0 ? swell(time % HABITS, ...PRIMPS) : 0
  const part = Math.min(1, primp * 1.6)
  // Up over the edge, and a few pats at its bow.
  const pats = 4.3 + i * 0.44 + Math.sin(time * 0.42) * 0.12 * part
  return hangs + (pats - hangs) * part
}

const turned = (x: number, y: number, by: number) => [
  x * Math.cos(by) - y * Math.sin(by),
  x * Math.sin(by) + y * Math.cos(by),
]

const startBody = (
  facing: number,
  spine: readonly (readonly number[])[],
): Body => ({
  time: -1,
  facing,
  mood: "",
  neck: spine.map(([x, y]) => [still(x / SCALE), still(y / SCALE)]),
  tail: Array.from({ length: TAIL }, () => still(1.8)),
  feels: Object.fromEntries(
    FEELS.map((name) => [name, still(CALM[name])]),
  ) as Body["feels"],
  pose: {},
})

/** How stiff each of these is, and how soon it is still again. */
const springs = (
  foe: Foe,
): Readonly<Record<string, readonly [number, number]>> => {
  const isSudden =
    foe.mood === "strike" ||
    (foe.mood === "windup" && foe.moodSteps > WINDUP_STEPS - LAST_SIGN)
  const quick = isSudden ? [0.62, 0.56] : [0.26, 0.72]
  return {
    face: quick as [number, number],
    leanLow: [0.34, 0.66],
    leanMiddle: [0.22, 0.76],
    leanHigh: [0.15, 0.82],
    crush: isSudden ? [0.5, 0.66] : [0.3, 0.68],
    hat: isSudden ? [0.4, 0.66] : [0.2, 0.74],
  }
}

const stepNeck = (
  body: Body,
  foe: Foe,
  spine: readonly (readonly number[])[],
) => {
  const isLoose = isDown(foe)
  const rested = restedFor(foe)
  spine.forEach(([x, y], i) => {
    const [across, down] = body.neck[i]
    const [toX, toY] = [x / SCALE, y / SCALE]
    if (foe.mood === "strike" || (isLoose && rested <= DOWN_STEPS)) {
      for (const [one, to] of [
        [across, toX],
        [down, toY],
      ] as const) {
        one.speed = to - one.at
        one.at = to
      }
      // Its chin is on the floor, and it bounces: the head first, and then the rest.
      if (rested === DOWN_STEPS && isLoose) {
        across.speed = 7 * (i / TUFTS)
        down.speed = -13 * (i / TUFTS) ** 2 - (i % 2) * 2
      }
      return
    }
    // Its head leads, and the rest of it comes after.
    const lag = 1 - i / (TUFTS - 1)
    const isReeled = isLoose && rested > REST_STEPS - REEL_STEPS
    const stiff = isLoose && !isReeled ? 0.16 : 0.42 - lag * 0.16
    const damp = isLoose && !isReeled ? 0.76 : 0.6 + lag * 0.08
    follow(across, toX, stiff, damp)
    follow(down, toY, stiff, damp)
  })
}

/** Every second box of its tower goes the other way, and each comes back by itself. */
const knockOut = (body: Body, { away, hard }: Flinch, foe: Foe) => {
  const { leanLow, leanMiddle, leanHigh, nod, jaw } = body.feels
  leanLow.speed += away * hard * 0.07
  leanMiddle.speed -= away * hard * 0.17
  leanHigh.speed += away * hard * 0.16
  if (!isDown(foe)) return
  nod.speed -= hard * 0.35
  jaw.speed -= hard * 0.4
}

const poseOf = (body: Body, act: Act): Pose => {
  const { foe, time } = act
  const { mood, moodSteps: steps } = foe
  const now = (name: keyof Feels) => body.feels[name].at
  const isIn = isInside(foe)
  const tall = 1 - now("crush")
  const [low, middle, high] = [
    now("leanLow"),
    now("leanMiddle"),
    now("leanHigh"),
  ]
  // Where its rim is, as all of its boxes lean.
  const on = [
    turned(0, MIDDLE_AT * tall, low),
    turned(0, BOX_AT * tall, low + middle),
    turned(0, (RIM - MIDDLE_AT - BOX_AT) * tall, low + middle + high),
  ]
  const rimX = on.reduce((sum, [x]) => sum + x, 0)
  const rimY = on.reduce((sum, [, y]) => sum + y, 0) - RIM
  const lean = low + middle + high
  const home = 1 - now("worn")
  const peek = home * clamp(now("lift") / PEEKS_UP, 0, 1)

  const neck = body.neck.map(([x, y], i) => {
    const held = isIn ? 1 : Math.max(0, 1 - (i / TUFTS) * 2.2)
    return [x.at + rimX * held, y.at + rimY * held]
  })
  const tufts = names(TUFTS - 1, "neck", (i) => {
    const [x, y] = neck[i]
    const [nextX, nextY] = neck[i + 1]
    const long = Math.hypot(nextX - x, nextY - y)
    const wide = clamp(long / APART, 0.72, 1.9)
    // What is stretched gets thin, and what is pressed together is fluffy.
    const thick = clamp(1.16 - (wide - 0.8) * 0.3, 0.8, 1.2)
    const pumps =
      1 + Math.sin(steps * 0.35 - i * 1.1) * (mood === "windup" ? 0.1 : 0.04)
    return {
      x: (x + nextX) / 2,
      y: (y + nextY) / 2,
      turn: Math.atan2(nextY - y, nextX - x),
      wide: wide - 1,
      tall: thick * pumps - 1,
    }
  })
  const [lastX, lastY] = neck[TUFTS - 1]
  // It tries to get up, twice, and its head is too heavy.
  const rested = isDown(foe) ? restedFor(foe) : 0
  const lifts = (heave(rested, 38) + heave(rested, 66)) * 21
  const glance = Math.sin((time % HABITS) * 0.052) * 11 * peek
  const x = lastX + glance
  const y = lastY - home * (16 + 20 * peek) - lifts
  const nod = now("nod") + home * lean
  const jaw = Math.max(0, now("jaw"))
  const hood = now("hood")
  const swells = now("swell")
  // From the rim of its box onto its head, and back again.
  const onHead = turned(now("hatX"), now("hatY") * (1 + swells), nod)
  const hatX = (x + onHead[0]) * (1 - home) + rimX * home
  // Whatever it does, it has its head under that lid.
  const hatY = Math.min(
    (y + onHead[1]) * (1 - home) + (rimY - AJAR - now("lift")) * home,
    y - 24 + (1 - home) * 20,
  )
  const worn = -0.14 * (1 - home) + swells * 0.5
  const glow = now("glow")
  const [, headDown] = body.neck[TUFTS - 1]
  const [headAcross] = body.neck[TUFTS - 1]
  const speed = Math.hypot(headAcross.speed, headDown.speed)
  const isFast = mood === "strike" && steps > 0 && steps < 11 && speed > 14

  let [tailX, tailY] = [-58, 0].map((by, i) => by + [rimX, rimY + 8][i])
  const tail = names(TAIL, "tail", (i) => {
    const turn = body.tail[i].at
    const [ahead, down] = turned(TAIL_LINK * (i ? 1 : 0.5), 0, turn)
    tailX += ahead
    tailY += down
    const size = now("bristle") * (1 - i * 0.07)
    return {
      x: tailX,
      y: tailY,
      turn: turn + Math.PI,
      wide: 0.72 * size - 1,
      tall: size - 1,
    }
  })

  return {
    base: { turn: low, tall: tall - 1, wide: (1 - tall) * 0.5 },
    middle: { turn: middle },
    box: { turn: high },
    inside: { x: rimX, y: rimY, turn: lean },
    ...tufts,
    ...tail,
    smear: isFast
      ? {
          x,
          y,
          turn: Math.atan2(headDown.speed, headAcross.speed),
          wide: clamp(speed / 52, 0.3, 0.9) - 1 - (steps > 7 ? 0.25 : 0),
          tall: steps > 7 ? -0.35 : 0.1,
        }
      : { wide: -1, tall: -1 },
    head: {
      x,
      y,
      turn: nod,
      // It is drawn out long while it flies.
      wide: swells + (isFast ? 0.18 : 0),
      tall: swells - (isFast ? 0.1 : 0),
    },
    ruff: {
      wide: hood - 1,
      tall: hood - 1,
      turn: Math.sin(time * 0.09) * 0.03,
    },
    jaw: { turn: jaw * 0.82, y: jaw * 15, x: -jaw * 2 },
    maw: { tall: clamp(jaw * 1.35, 0.02, 1.6) - 1 },
    ember: { wide: glow - 1, tall: glow * Math.min(1, jaw * 1.4) - 1 },
    tongue: {
      wide: now("tongue") - 1,
      tall: Math.min(1, now("tongue") * 2) - 1,
      turn: now("lick") + jaw * 0.25,
    },
    browNear: { y: now("brow"), turn: now("frown") },
    browFar: { y: now("brow"), turn: -now("frown") },
    lid: {
      x: hatX,
      y: hatY,
      turn: lean * home + nod * (1 - home) + now("hatTurn"),
      wide: worn,
      tall: worn,
    },
    bow: { tall: now("bristle") * 0.2 - 0.3 - home * 0.3 },
  }
}

/*
 * What can't be seen isn't drawn: its neck while all of it is in its box, and what is in
 * its mouth while that is shut.
 */
const isInside = (foe: Foe) => foe.mood === "idle" && !isDown(foe)
const whenOpen = (foe: Foe) =>
  isInside(foe) || (foe.mood === "windup" && foe.moodSteps <= UP_BY)
    ? undefined
    : "idle"

/** A boa that has moved into the top of a tower of hatboxes, to be taller than anybody. */
export const hatboa: FoeGlass = {
  scale: SCALE,
  gives: 0.3,
  tells: true,
  grimaces: true,
  parts: {
    inside: { at: [0, RIM], glass: inside },
    smear: {
      at: [0, RIM],
      light: DOWN,
      shine: 0.3,
      isLost: true,
      looks: {
        idle: [wake(DOWN, PLUM_LIGHT, 1.25), wake("#f0609c", DOWN_LIGHT, 0.85)],
      },
      wears: ({ mood }) => (mood === "strike" ? "idle" : undefined),
    },
    ...names(TUFTS - 1, "neck", () => ({
      at: [0, RIM] as const,
      looks: neckTufts,
      wears: (foe) =>
        isInside(foe) ? undefined : foe.mood === "strike" ? "strike" : "idle",
    })),
    head: { at: [0, RIM], glass: skull },
    ruff: {
      on: "head",
      at: [-12, -2],
      isBehind: true,
      looks: { idle: ruff(false), strike: ruff(true) },
      wears: ({ mood, moodSteps }) =>
        mood === "strike" ||
        (mood === "windup" && moodSteps > WINDUP_STEPS - LAST_SIGN)
          ? "strike"
          : "idle",
    },
    maw: {
      on: "head",
      at: [-6, 16],
      isBehind: true,
      isLost: true,
      looks: { idle: maw },
      wears: whenOpen,
    },
    ember: {
      on: "head",
      at: [0, 14],
      isBehind: true,
      light: "#ffb0c0",
      shine: 0.45,
      isLost: true,
      looks: { idle: ember },
      wears: whenOpen,
    },
    tongue: { on: "head", at: [22, 22], isBehind: true, glass: tongue },
    jaw: { on: "head", at: [-8, 17], isBehind: true, glass: jaw },
    eyes: {
      on: "head",
      blinks: true,
      gazes: 2.5,
      looks: LOOKS,
      wears: (foe) => {
        if (isDown(foe))
          return REST_STEPS - restedFor(foe) < REEL_STEPS ? "tired" : "dazed"
        if (foe.mood === "strike") return "glare"
        if (winceOf(foe)) return "wide"
        if (foe.mood !== "windup") return "idle"
        if (foe.moodSteps <= UP_BY) return "wide"
        return foe.moodSteps > WINDUP_STEPS - LAST_SIGN ? "glare" : "idle"
      },
    },
    browNear: { on: "head", at: BROWS[0], glass: brow(15) },
    browFar: { on: "head", at: BROWS[1], glass: brow(11.5) },
    base: { glass: hatbox(75, -92, 0, true) },
    middle: {
      on: "base",
      at: [0, MIDDLE_AT],
      glass: hatbox(60, -89, -6, false),
    },
    box: {
      on: "middle",
      at: [0, BOX_AT],
      glass: hatbox(69, RIM - MIDDLE_AT - BOX_AT + 3, -5, true),
    },
    lid: { at: [0, RIM], glass: lidGlass },
    bow: {
      on: "lid",
      at: [0, -42],
      hops: 0.1,
      glass: [
        bow(-1),
        bow(1),
        {
          points: round(0, -3, 8),
          colors: [RIBBON],
          light: 1.3,
          outer: 4,
          painted: { deep: RIBBON_DEEP, high: RIBBON_LIGHT, round: 5 },
        },
      ],
    },
    // The end of it that there was no room for.
    ...names(TAIL, "tail", () => ({ at: [0, RIM] as const, glass: tailTuft })),
  },
  // It is never in a pose: see `poseOf`.
  poses: {
    idle: { pose: {} },
    windup: { pose: {} },
    strike: { pose: {} },
    rest: { pose: {} },
  },
  stirs(moment) {
    const { foe, time } = moment
    const spine = spineOf(foe, TUFTS)
    const body = bodies.get(foe) ?? startBody(foe.facing, spine)
    bodies.set(foe, body)
    if (body.time === time) return body.pose
    body.time = time
    if (body.facing !== foe.facing) {
      // Its feet are round already, and its top comes after.
      body.facing = foe.facing
      for (const name of ["leanMiddle", "leanHigh", "hatTurn"] as const)
        body.feels[name].speed -= 0.05
    }
    stepNeck(body, foe, spine)
    const flinch = flinchOf(foe, time, FLINCHES)
    const act = { ...moment, flinch }
    if (flinch?.age === 1 && foe.mood !== "strike") knockOut(body, flinch, foe)
    const feels = feelsOf(act)
    const all = springs(foe)
    for (const name of FEELS) {
      const [stiff, damp] =
        all[name] ?? (name.startsWith("hat") ? all.hat : all.face)
      follow(body.feels[name], feels[name], stiff, damp)
    }
    body.tail.forEach((link, i) =>
      follow(link, tailOf(act, i), 0.24 - i * 0.03, 0.76),
    )
    body.pose = poseOf(body, act)
    return body.pose
  },
  splinters: [DOWN, PLUM, CREAM, RIBBON, DOWN_LIGHT],
}
