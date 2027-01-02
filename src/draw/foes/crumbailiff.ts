import { WINDUP_STEPS } from "@/src/sim/foes/crumbailiff"
import type { Foe } from "@/src/sim/foes/foe"
import {
  along,
  alongLines,
  between,
  line,
  round,
  spot,
  wash,
} from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, mouthAt, NIGHT, NO_LEAD } from "./pieces"

const CRUST = "#ea9c36"
const CRUST_LIGHT = "#ffe08a"
const CRUST_DEEP = "#8e3420"
const BAIZE = "#1f9a86"
const BAIZE_LIGHT = "#7af0c0"
const BAIZE_DEEP = "#123a6a"
const GOLD = "#f0b83a"
const WOOD = "#b86a3a"
const WHISKERS = "#6a2c30"
const CREAM = "#ffe9b8"
const BUTTER = "#ffd884"

/** A short leg in a stocking, and the shoe of an office. */
const leg: Glass = [
  {
    points: [-9, -40, 9, -40, 10, -8, -10, -8],
    colors: [CREAM],
    outer: 4.5,
    painted: {
      high: "#fffbe0",
      deep: "#8a5a88",
      round: 7,
      strokes: between([-9, -32, 9, -30], [-9, -17, 9, -15], 3, (points) =>
        line(points, 3, { paint: BAIZE, width: [3], strength: 0.9 }),
      ),
    },
  },
  {
    points: [-14, 1, -15, -13, -4, -17, 9, -14, 20, -9, 27, -3, 26, 1],
    colors: ["#6a3048"],
    painted: { high: "#e09a8a", deep: "#2a1040", round: 7 },
  },
  disc(8, -12, 5.5, 4.5, GOLD, { outer: 3, light: 1.3 }),
]

/** It is held near its lower end, and points ahead. */
const pinAcross: Glass = [
  {
    points: [
      -44, -5, -28, -6, 70, -6, 84, -5, 86, 0, 84, 5, 70, 6, -28, 6, -44, 5,
    ],
    colors: ["#7a3a3a"],
    outer: 4.5,
    painted: { high: "#e09a62" },
  },
  {
    points: [
      -25, -14, 20, -16, 65, -14, 69, 0, 65, 14, 20, 16, -25, 14, -29, 0,
    ],
    colors: [WOOD],
    light: 1.12,
    painted: {
      high: "#ffdfa6",
      deep: "#5a2040",
      grain: 0,
      round: 12,
      strokes: between(
        [-21, -8, 20, -10, 61, -7],
        [-21, 9, 20, 7, 61, 10],
        4,
        (points) => line(points, 1.8, { strength: 0.45 }),
      ),
    },
  },
]

const sleeve: Glass = [
  {
    points: limb([-5, 0, 14, 0, 32, 0], [11, 11, 9]),
    colors: [CRUST],
    outer: 5,
    painted: { high: CRUST_LIGHT, deep: CRUST_DEEP, round: 8 },
  },
]

/** The rest of an arm, in an oven glove with a cuff. */
const glove: Glass = [
  {
    points: limb([-3, 0, 10, 0, 20, 0], [9, 9, 9]),
    colors: [CRUST],
    outer: 5,
    painted: { high: CRUST_LIGHT, deep: CRUST_DEEP, round: 8 },
  },
  {
    // Its thumb is up.
    points: [
      18, -12, 27, -14, 26, -24, 34, -27, 39, -15, 50, -11, 54, 0, 49, 11, 34,
      14, 18, 12,
    ],
    colors: [BAIZE],
    light: 1.12,
    outer: 5,
    painted: {
      high: BAIZE_LIGHT,
      deep: BAIZE_DEEP,
      round: 9,
      strokes: [
        line([33, -9, 37, 0, 35, 8], 2, { strength: 0.5 }),
        line([42, -7, 45, 0, 43, 7], 1.8, { strength: 0.4 }),
      ],
    },
  },
  {
    points: [12, -12, 21, -14, 22, 14, 12, 12],
    colors: [GOLD],
    light: 1.15,
    outer: 4,
    painted: { high: "#fff4b0", deep: "#a0501a", round: 5 },
  },
]

const body: Glass = [
  {
    points: [
      -56, -74, -68, -44, -60, -12, -38, 4, 0, 9, 38, 4, 60, -12, 68, -44, 56,
      -74, 30, -68, 0, -66, -30, -68,
    ],
    colors: [CRUST],
    light: 1.04,
    painted: {
      deep: CRUST_DEEP,
      high: CRUST_LIGHT,
      round: 40,
      hatch: 0.12,
      strokes: [
        // The lid throws its shadow on the wall.
        wash([-54, -60, 0, -54, 54, -60], 14, 0.5, "#5a1a3a"),
        // It was pressed by hand, and has browned most where it bulges.
        ...between(
          [-44, -56, -42, -28, -32, 0],
          [50, -56, 47, -28, 36, 0],
          7,
          (points) => line(points, 2, { strength: 0.3 }),
        ),
        wash([-36, -4, 0, 2, 34, -4], 9, 0.4, "#a03a2a"),
      ],
    },
  },
]

/** What it is full of: pork, and half an egg that glows like a lamp. */
const filling: Glass = [
  {
    points: [
      -54, -64, -50, -82, -34, -90, -18, -85, -4, -92, 16, -92, 32, -86, 46,
      -86, 54, -64, 0, -58,
    ],
    colors: ["#d8607a"],
    light: 1.15,
    painted: {
      deep: "#7a1f5a",
      high: "#ffc09a",
      round: 9,
      strokes: [
        spot(round(-34, -76, 6, 4), BUTTER, { strength: 0.8 }),
        spot(round(40, -77, 5, 4), BUTTER, { strength: 0.8 }),
      ],
    },
  },
  {
    points: [-20, -66, -18, -88, 4, -100, 28, -88, 30, -66],
    colors: ["#fff4d0"],
    light: 1.3,
    outer: 4,
    painted: { deep: "#d08a5a", high: "#ffffff", round: 9 },
  },
  disc(5, -80, 13, 12, "#ffb020", {
    light: 1.6,
    outer: 3,
    painted: { high: "#fff6a0", deep: "#f07010", round: 9 },
  }),
]

/** Hinged at the back. Its crimps are teeth, once it is open. */
const lid: Glass = [
  {
    points: [
      -13, -4, -3, -18, 26, -21, 57, -22, 87, -21, 115, -18, 126, -4, 118, 8,
      106, 2, 93, 10, 80, 3, 68, 11, 56, 4, 43, 11, 31, 3, 18, 10, 6, 2, -5, 8,
    ],
    colors: [CRUST],
    light: 1.14,
    painted: {
      deep: "#a04a2c",
      high: "#fff0b0",
      round: 13,
      strokes: along([-2, -8, 56, -12, 114, -8], 9, (x, y) =>
        line([x - 2, y - 7, x + 1, y + 2, x - 1, y + 12], 3, {
          strength: 0.6,
        }),
      ),
    },
  },
]

const hat: Glass = [
  {
    points: [
      -50, 4, -70, -21, -36, -21, -22, -48, 18, -50, 34, -23, 68, -26, 50, 4, 0,
      9,
    ],
    colors: [BAIZE],
    light: 1.06,
    cut: alongLines([-70, -18, -32, -14, 34, -16, 70, -21]),
    painted: {
      deep: BAIZE_DEEP,
      high: BAIZE_LIGHT,
      round: 15,
      strokes: [
        wash([-32, -18, 0, -15, 32, -19], 8, 0.5),
        ...between([-18, -44, -26, -24], [16, -46, 26, -24], 4, (points) =>
          line(points, 1.8, { strength: 0.4 }),
        ),
      ],
    },
  },
  {
    points: round(4, -14, 14),
    colors: [GOLD],
    light: 1.35,
    outer: 3.6,
    painted: {
      high: "#fff4b0",
      deep: "#a0501a",
      strokes: [
        // The crumb itself is its coat of arms.
        spot([-1, -16, 4, -20, 10, -15, 8, -9, 1, -8], "ink", {
          strength: 0.75,
        }),
      ],
    },
  },
]

const EYES = {
  at: [
    [2, -42],
    [35, -42],
  ],
  size: 11.5,
  color: "#ffc23a",
  high: "#fff8c0",
} as const

const mouth = mouthAt(20, -8)
const TONGUE = "#f0705a"

/** Wide open, with teeth above and a tongue below. */
const roar: Glass = [
  {
    points: [-6, -14, 20, -17, 46, -14, 45, 0, 36, 11, 20, 15, 4, 11, -5, 0],
    colors: [NIGHT],
    light: 0.5,
    outer: 4,
    painted: {
      deep: "#0e0620",
      high: "#3a1440",
      relief: 0.3,
      strokes: [
        spot([2, 8, 9, 1, 20, 2, 31, 0, 38, 8, 20, 14], TONGUE),
        spot([-1, -13, 20, -15, 41, -13, 38, -7, 20, -9, 2, -7], CREAM),
      ],
    },
  },
]
/** It bites its teeth together. */
const grit: Glass = [
  ...mouth(17, 8),
  {
    points: [7, -13, 20, -14, 33, -13, 32, -4, 20, -2, 8, -4],
    colors: [CREAM],
    light: 1.2,
    outer: 0,
    painted: {
      high: "#ffffff",
      deep: "#b0789a",
      round: 3,
      strokes: [
        line([7, -8.5, 33, -8.5], 1.8, { width: [1.8] }),
        ...[14, 20, 26].map((x) =>
          line([x, -14, x, -2], 1.6, { width: [1.6] }),
        ),
      ],
    },
  },
]
const panting: Glass = [
  ...mouth(11, 8),
  {
    points: [13, -6, 27, -6, 29, 5, 21, 11, 14, 5],
    colors: [TONGUE],
    outer: 2.6,
    painted: {
      high: "#ffc0b0",
      deep: "#8a2a5a",
      round: 5,
      strokes: [line([21, -4, 21, 5], 2, { strength: 0.5 })],
    },
  },
]

/** One half of what is worth more to it than the hat. It grows from 0, 0. */
const whisker: Glass = [
  {
    points: [
      -5, -4, 6, -11, 18, -7, 28, -3, 37, -6, 42, -16, 47, -6, 42, 7, 28, 13,
      10, 9, -4, 6,
    ],
    colors: [WHISKERS],
    outer: 3.8,
    painted: {
      high: "#f09a62",
      deep: "#2a0c34",
      round: 7,
      strokes: between(
        [2, -3, 18, -3, 30, 0, 42, -9],
        [2, 4, 16, 7, 30, 9, 43, -2],
        3,
        (points) => line(points, 1.8, { strength: 0.6 }),
      ),
    },
  },
]
const mirrored = (glass: Glass): Glass =>
  glass.map(({ points, painted, ...shape }) => ({
    ...shape,
    points: points.map((value, i) => (i % 2 ? value : -value)),
    painted: {
      ...painted,
      strokes: painted?.strokes?.map((stroke) => ({
        ...stroke,
        points: stroke.points.map((value, i) => (i % 2 ? value : -value)),
      })),
    },
  }))

const brow: Glass = [
  {
    points: [-15, 3, -12, -5, 0, -8, 13, -5, 16, 3, 0, 1],
    colors: [WHISKERS],
    outer: 3.4,
    painted: { high: "#f09a62", deep: "#2a0c34", round: 5 },
  },
]

const puff: Glass = [
  {
    points: [-13, 4, -15, -5, -6, -14, 5, -13, 14, -6, 12, 5, 0, 10],
    colors: ["#ffe8c0"],
    light: 1.3,
    outer: NO_LEAD,
    painted: { deep: "#d89a8a", high: "#ffffff", round: 9 },
  },
]

/** The way of its pin, as a ribbon of its own wood: from so far to so far round. */
const smearOf = (from: number, to: number, thick: number): Glass => {
  const edge = (out: number) =>
    Array.from({ length: 11 }, (_, i) => {
      const part = i / 10
      const way = from + (to - from) * part
      const wide = thick * part * out
      return [
        -26 + Math.cos(way) * (122 + wide),
        -64 + Math.sin(way) * (42 + wide * 0.9),
      ]
    })
  return [
    {
      points: [...edge(1), ...edge(-1).toReversed()].flat(),
      colors: [BUTTER],
      light: 1.45,
      outer: NO_LEAD,
      painted: {
        deep: WOOD,
        high: "#fffbe0",
        round: 8,
        strokes: [0.5, -0.1, -0.6].map((out) =>
          line(edge(out).flat(), 3, { paint: WOOD, strength: 0.7 }),
        ),
      },
    },
  ]
}

/** So long before the pin comes, always, its lid slams shut. */
const LAST_SIGN = 11
const NOTICES_FOR = 9
/** What it does alone takes longer than what it does for others: see `skittles.ts`. */
const SHORT_WINDUP = 48
const slamsAt = ({ attack }: Foe) =>
  (attack === "roll" ? WINDUP_STEPS : SHORT_WINDUP) - LAST_SIGN
const LETS_GO = 9
const GASPS = 9

/** What its face says now. */
const faceOf = (foe: Foe) => {
  const { mood, attack, moodSteps, isAsleep } = foe
  if (isAsleep) return "asleep"
  if (attack === "lost") return "lost"
  switch (mood) {
    case "idle":
      return "idle"
    case "windup":
      if (moodSteps < NOTICES_FOR) return "startled"
      return moodSteps < slamsAt(foe) ? "roars" : "grits"
    case "strike":
      return moodSteps < LETS_GO ? "grits" : "watches"
    case "rest":
      return moodSteps < GASPS ? "struck" : "pants"
  }
}

const isPinAway = ({ mood, attack }: Foe) =>
  mood === "strike" || attack === "lost"

/** How far its lid is open, and its light comes out. */
const isOpen = (foe: Foe) =>
  foe.mood === "windup" &&
  foe.moodSteps > NOTICES_FOR &&
  foe.moodSteps < slamsAt(foe) + 3

/** Once round: so the pin goes back over its head, and not through the floor. */
const ROUND = Math.PI * 2

const AT_EASE = {
  nearArm: { turn: 2.5 },
  nearHand: { turn: -2.45 },
  pin: { turn: ROUND - 1.62 },
  farArm: { turn: 0.5 },
  farHand: { turn: 1.9 },
}

/** On the floor, with its pin in its lap and its soles to the hero. */
const SITS = {
  pie: { turn: 0.04, x: -6, y: 17, tall: -0.13, wide: 0.1 },
  lid: { turn: -0.13 },
  hat: { turn: 0.2, x: 12, y: 3 },
  nearArm: { turn: 1.42 },
  nearHand: { turn: -1.1 },
  pin: { turn: ROUND - 0.3, x: 2, y: 9 },
  farArm: { turn: 1.25 },
  farHand: { turn: 1.65 },
  farFoot: { x: 56, y: -15, turn: -0.95 },
  nearFoot: { x: 32, y: -15, turn: -1.15 },
  nearBrow: { y: 2, turn: -0.35 },
  farBrow: { y: 2, turn: 0.35 },
  nearWhisker: { turn: -0.5 },
  farWhisker: { turn: 0.5 },
}

/** How each of them faced last, and when that changed. */
const turns = new WeakMap<Foe, { facing: number; at: number }>()
const TURNS_FOR = 13
/** How much of a turn is left: 1 as it begins, and 0 once it is over. */
const turnLeft = (foe: Foe, time: number) => {
  const known = turns.get(foe) ?? { facing: foe.facing, at: -TURNS_FOR }
  const isNew = known.facing !== foe.facing
  const last = isNew ? { facing: foe.facing, at: time } : known
  if (last !== turns.get(foe)) turns.set(foe, last)
  return Math.max(0, 1 - (time - last.at) / TURNS_FOR)
}

/**
 * It bowls: back with the pin, and the lid goes up with its temper. Its other hand goes up
 * past its shoulder, and not out ahead: that is why it turns so far.
 */
const winding = (steps: number): FoeGlass["poses"][string] => {
  const slams = steps - LAST_SIGN
  const back = {
    pie: { turn: -0.2, x: -14, y: -8, tall: 0.07, wide: -0.02 },
    lid: { turn: -0.58, y: -4 },
    hat: { turn: -0.12, y: -6 },
    filling: { y: -10 },
    nearArm: { turn: 3.3 },
    nearHand: { turn: 0.1 },
    pin: { turn: 0.15 },
    farArm: { turn: -0.75 },
    farHand: { turn: 5.9 },
    farFoot: { x: -12 },
    nearFoot: { x: 20, y: -14, turn: -0.42 },
    nearBrow: { turn: 0.4, y: -2 },
    farBrow: { turn: -0.4, y: -2 },
    nearWhisker: { turn: 0.5, y: -5 },
    farWhisker: { turn: -0.5, y: -5 },
  }
  return {
    // "Who is that?" All of it jumps.
    pose: {
      ...AT_EASE,
      pie: { y: -15, tall: 0.1, wide: -0.06, turn: -0.05 },
      lid: { y: -7, turn: -0.08 },
      hat: { y: -17, turn: 0.1 },
      nearBrow: { y: -9 },
      farBrow: { y: -9 },
      nearWhisker: { turn: -0.6 },
      farWhisker: { turn: 0.6 },
      farArm: { turn: -0.4 },
      farHand: { turn: 5 },
    },
    steps: 6,
    ease: easeOut,
    next: [
      {
        // Down first, to have something to rise from.
        after: NOTICES_FOR,
        pose: {
          ...AT_EASE,
          pie: { y: 10, tall: -0.14, wide: 0.1, turn: 0.07, x: 0 },
          lid: { turn: 0.02 },
          hat: { y: 4, turn: 0.1 },
          nearArm: { turn: 1.9 },
          nearHand: { turn: -1.2 },
          pin: { turn: ROUND - 1 },
          farArm: { turn: -0.7 },
          farHand: { turn: 4.3 },
          nearBrow: { turn: 0.4, y: 4 },
          farBrow: { turn: -0.4, y: 4 },
        },
        steps: 7,
        ease: easeOut,
      },
      { after: 17, pose: back, steps: 15, ease: overshoot },
      {
        // It holds its breath, and is drawn further and further.
        after: 32,
        pose: {
          ...back,
          pie: { turn: -0.3, x: -20, y: -16, tall: 0.18, wide: -0.03 },
          lid: { turn: -0.86, y: -8 },
          hat: { turn: -0.2, y: -12 },
          filling: { y: -26 },
          nearArm: { turn: 3.7 },
          pin: { turn: 0.35 },
          farArm: { turn: -0.9 },
          farHand: { turn: 5.95 },
          nearFoot: { x: 26, y: -36, turn: -0.62 },
        },
        steps: slams - 32,
        ease: (part) => part,
      },
      {
        // Clap. Now. It throws the hat into the air.
        after: slams,
        pose: {
          ...back,
          pie: { turn: -0.13, x: -20, y: 14, tall: -0.23, wide: 0.17 },
          lid: { turn: 0.03 },
          hat: { turn: -0.22, x: -6, y: -52 },
          filling: {},
          nearArm: { turn: 3.85 },
          nearHand: { turn: 0.4 },
          pin: { turn: 0.5 },
          nearFoot: { x: 24, y: 0 },
          nearWhisker: { turn: 0.25, y: -3 },
          farWhisker: { turn: -0.25, y: -3 },
        },
        steps: 5,
        ease: overshoot,
      },
    ],
  }
}

/** Where a part of a wave is: 0 but for one piece of each round of it. */
const pulse = (time: number, every: number, from: number, long: number) => {
  const at = (((time % every) + every) % every) - from
  return at > 0 && at < long ? Math.sin((at / long) * Math.PI) : 0
}

const PUFF_STEPS = 34
/** A puff that rises from its lid, and is gone. */
const puffAt = (at: number, aside: number) => {
  const part = at / PUFF_STEPS
  const size = Math.sin(part * Math.PI)
  return {
    x: aside * part,
    y: -part * 46,
    wide: size - 1,
    tall: size - 1,
  }
}
const NO_PUFF = { wide: -1, tall: -1 }

/** A pork pie in the hat of an office that nobody gave it. */
export const crumbailiff: FoeGlass = {
  tells: true,
  scale: 1.08,
  parts: {
    smear: {
      light: BUTTER,
      shine: 0.8,
      looks: {
        idle: smearOf(3.7, 3.2, 1),
        first: smearOf(4.3, 1.3, 18),
        second: smearOf(3, 0.42, 20),
        third: smearOf(1.7, 0.3, 10),
      },
      wears: ({ mood, attack, moodSteps }) =>
        mood === "strike" && attack !== "lost"
          ? ["first", "first", "second", "second", "third"][moodSteps]
          : undefined,
    },
    farFoot: { at: [-28, 0], glass: leg },
    nearFoot: { at: [20, 0], glass: leg },
    pie: { at: [0, -19], hops: 0.3, glass: body },
    oven: {
      on: "pie",
      at: [4, -84],
      isBehind: true,
      light: "#ffb040",
      shine: 1,
      looks: {
        idle: [disc(0, 0, 30, 12, "#ffd060", { light: 1.6, outer: NO_LEAD })],
      },
      wears: (foe) => (isOpen(foe) ? "idle" : undefined),
    },
    filling: { on: "pie", isBehind: true, glass: filling },
    puffA: {
      on: "pie",
      at: [44, -84],
      isBehind: true,
      light: CREAM,
      shine: 0.2,
      glass: puff,
    },
    puffB: {
      on: "pie",
      at: [20, -88],
      isBehind: true,
      light: CREAM,
      shine: 0.2,
      glass: puff,
    },
    mouth: {
      on: "pie",
      looks: {
        idle: mouth(6, 3),
        startled: mouth(7, 8),
        roars: roar,
        grits: grit,
        watches: mouth(8, 6),
        struck: mouth(13, 9),
        pants: panting,
        hurt: roar,
        asleep: mouth(6, 4),
        lost: roar,
      },
      wears: faceOf,
    },
    eyes: {
      on: "pie",
      blinks: true,
      looks: {
        idle: lamps(EYES, "calm"),
        startled: lamps(EYES, "wide"),
        roars: lamps(EYES, "angry"),
        grits: lamps(EYES, "angry"),
        watches: lamps(EYES, "wide"),
        struck: lamps(EYES, "shut"),
        hurt: lamps(EYES, "shut"),
        pants: lamps(EYES, "tired"),
        asleep: lamps(EYES, "tired"),
        lost: lamps(EYES, "wide"),
      },
      wears: faceOf,
    },
    nearWhisker: {
      on: "pie",
      at: [14, -24],
      late: 0.3,
      points: Math.PI,
      glass: mirrored(whisker),
    },
    farWhisker: {
      on: "pie",
      at: [24, -24],
      late: 0.3,
      points: 0,
      glass: whisker,
    },
    nearBrow: { on: "pie", at: [0, -59], glass: brow },
    farBrow: { on: "pie", at: [36, -59], glass: brow },
    lid: { on: "pie", at: [-56, -72], hops: 0.25, glass: lid },
    hat: { on: "lid", at: [58, -13], late: 0.3, hops: 0.5, glass: hat },
    farArm: { on: "pie", at: [52, -37], glass: sleeve },
    farHand: { on: "farArm", at: [28, 0], glass: glove },
    nearArm: { on: "pie", at: [-58, -40], glass: sleeve },
    nearHand: { on: "nearArm", at: [28, 0], glass: glove },
    pin: {
      on: "nearHand",
      at: [34, 0],
      isBehind: true,
      looks: { idle: pinAcross },
      wears: (foe) => (isPinAway(foe) ? undefined : "idle"),
    },
  },
  poses: {
    // The pin is upright beside it, as a guard has a pike, and a hand is on its hip.
    idle: { pose: AT_EASE, steps: 16 },
    windup: winding(SHORT_WINDUP),
    "windup roll": winding(WINDUP_STEPS),
    strike: {
      pose: {
        pie: { turn: 0.17, x: 2, y: 9, tall: -0.12, wide: 0.08 },
        lid: { turn: -0.06 },
        hat: { turn: 0.05 },
        nearArm: { turn: 0.6 },
        nearHand: { turn: -0.15 },
        pin: { turn: ROUND - 1 },
        farArm: { turn: -1.6 },
        farHand: { turn: 5.9 },
        farFoot: { x: -58, y: -12, turn: 0.95 },
        nearFoot: { x: 24 },
        nearBrow: { turn: 0.4, y: 4 },
        farBrow: { turn: -0.4, y: 4 },
        nearWhisker: { turn: 0.5 },
        farWhisker: { turn: 0.3 },
      },
      steps: 4,
      ease: easeOut,
      next: [
        {
          // Both hands are empty now, and it can't take its eyes off its pin.
          after: 13,
          pose: {
            pie: { turn: 0.11, x: 2, y: 2 },
            hat: { turn: 0.06 },
            nearArm: { turn: 1.9 },
            nearHand: { turn: -1.3 },
            pin: { turn: ROUND - 1 },
            farArm: { turn: -0.85 },
            farHand: { turn: 4.75 },
            farFoot: { x: -14 },
            nearFoot: { x: 16 },
            nearBrow: { y: -7, turn: -0.2 },
            farBrow: { y: -7, turn: 0.2 },
            nearWhisker: { turn: -0.25 },
            farWhisker: { turn: 0.25 },
          },
          steps: 14,
          ease: overshoot,
        },
      ],
    },
    rest: {
      // Its own pin knocks the wind out of it.
      pose: {
        pie: { turn: -0.1, x: -2, y: 2, wide: 0.08, tall: -0.07 },
        lid: { turn: -0.16 },
        hat: { turn: -0.1, y: -7 },
        nearArm: { turn: 1.1 },
        nearHand: { turn: -0.9 },
        pin: { turn: ROUND - 0.2, x: 4 },
        farArm: { turn: 1.2 },
        farHand: { turn: 1.4 },
        farFoot: { x: -8 },
        nearFoot: { x: 14, y: -12, turn: -0.5 },
        nearBrow: { y: -8, turn: -0.3 },
        farBrow: { y: -8, turn: 0.3 },
        nearWhisker: { turn: -0.7 },
        farWhisker: { turn: 0.7 },
      },
      steps: 4,
      ease: easeOut,
      next: [
        { after: GASPS, pose: SITS, steps: 11, ease: overshoot },
        {
          // It wipes its brow, and pulls itself together.
          after: 36,
          pose: {
            ...SITS,
            pie: { turn: -0.06, x: -4, y: 14, tall: -0.07, wide: 0.07 },
            lid: { turn: -0.05 },
            hat: { turn: -0.16, x: -2, y: -3 },
            farArm: { turn: -0.75 },
            farHand: { turn: 4.45 },
            nearBrow: { y: -3, turn: -0.3 },
            farBrow: { y: -3, turn: 0.3 },
          },
          steps: 13,
          ease: easeOut,
        },
      ],
    },
    // Both arms in the air, and off it runs.
    "rest lost": {
      pose: {
        pie: { turn: 0.16, tall: 0.06, y: -6 },
        lid: { turn: -0.35 },
        hat: { y: -10, turn: -0.2 },
        nearArm: { turn: -2 },
        nearHand: { turn: 0.5 },
        farArm: { turn: -1.3 },
        farHand: { turn: 0.3 },
        nearBrow: { y: -8, turn: -0.4 },
        farBrow: { y: -8, turn: 0.4 },
        nearWhisker: { turn: -0.5 },
        farWhisker: { turn: 0.5 },
      },
      steps: 5,
    },
  },
  // The blow goes through its crust, and comes out at the top: lid, hat and egg.
  winces: ({ much, away }) => ({
    pie: { turn: away * much * 0.16, tall: -much * 0.12, wide: much * 0.1 },
    lid: { turn: -much * 0.5, y: -much * 7 },
    hat: { y: -much * 34, x: away * much * 8, turn: away * much * 0.5 },
    filling: { y: -much * 13 },
    nearWhisker: { turn: away * much * 0.9 },
    farWhisker: { turn: away * much * 0.9 },
    nearBrow: { y: -much * 8, turn: -much * 0.5 },
    farBrow: { y: -much * 8, turn: much * 0.5 },
    farArm: { turn: -much * 1.9 },
    farHand: { turn: -much * 1.2 },
    nearArm: { turn: much * 0.35 },
    nearFoot: { y: -much * 9, x: much * 6, turn: -much * 0.45 },
  }),
  stirs(moment) {
    const { foe, time, walked, ahead } = moment
    const { mood, attack, moodSteps } = foe
    const isLost = attack === "lost"
    const isCalm = mood === "idle" && !foe.isAsleep
    const going = isCalm || isLost ? Math.min(1, Math.abs(ahead) / 1.4) : 0
    // It marches: each knee goes up, and all of it rolls from one foot to the other.
    const march = walked / (isLost ? 13 : 15)
    const lift = (phase: number) => Math.max(0, Math.sin(march + phase)) * going
    const roll = Math.cos(march) * going
    const wail = isLost ? Math.sin(moodSteps * 0.5) : 0

    /** It stands at ease only once it has stood for a while. */
    const isSettled = isCalm ? Math.min(1, moodSteps / 50) : 0
    const still = isSettled * (1 - going)
    /** It knocks on the floor with its pin, twice. */
    const knocks = (pulse(time, 210, 20, 15) + pulse(time, 210, 38, 15)) * still
    /** It sets its hat straight, and its moustache curls with pride. */
    const sets = Math.min(1, pulse(time, 210, 88, 64) * 1.8) * still
    const wiggles = sets * Math.sin(time * 0.36)
    /** It clears its throat, and its lid lifts. */
    const huffs = pulse(time, 210, 168, 22) * isSettled
    const sway = Math.sin(time * 0.06) * still

    /** It swells more and more, until its lid can't be held. */
    const slams = slamsAt(foe)
    const strains =
      mood === "windup" && moodSteps > 30 && moodSteps < slams
        ? (moodSteps - 30) / (slams - 30)
        : 0
    const rattle = Math.sin(moodSteps * 1.7) * strains

    /** It shifts from foot to foot while the pin is out, and reaches for it. */
    const waits =
      mood === "strike" && moodSteps > 20 ? Math.sin(moodSteps * 0.34) : 0
    const far = Math.abs(foe.aimX - foe.x)
    const reaches =
      mood === "strike" && moodSteps > 20 ? Math.max(0, 1 - far / 260) : 0

    /** It turns with a hop, and its hat comes after. */
    const turning = turnLeft(foe, time)
    const hop = Math.sin(turning * Math.PI)

    const isSpent = mood === "rest" && !isLost && moodSteps > GASPS
    const pant = isSpent ? Math.sin(moodSteps * 0.32) : 0
    const isSteaming = isSpent || strains > 0 || huffs > 0.2
    const puffs = (offset: number, aside: number) =>
      isSteaming ? puffAt((time + offset) % PUFF_STEPS, aside) : NO_PUFF

    return {
      farFoot: {
        y: -lift(0) * 20 - Math.max(0, waits) * 7 - hop * 11,
        x: Math.cos(march) * 12 * going,
        turn: -lift(0) * 0.5,
      },
      nearFoot: {
        y: -lift(Math.PI) * 20 - Math.max(0, -waits) * 7 - hop * 11,
        x: -Math.cos(march) * 12 * going,
        turn: -lift(Math.PI) * 0.5,
      },
      pie: {
        turn:
          sway * 0.045 +
          roll * 0.085 +
          turning * 0.03 +
          wail * 0.07 +
          huffs * -0.07 +
          waits * 0.03 +
          rattle * 0.012,
        x: rattle * 1.2,
        y:
          -Math.abs(Math.sin(march)) * 7 * going -
          hop * 5 +
          knocks * 4 -
          huffs * 3,
        tall:
          (isCalm ? Math.sin(time * 0.085) * 0.022 : 0) +
          strains * 0.03 +
          pant * 0.05 +
          huffs * 0.05 +
          sets * 0.05,
        wide: pant * -0.03 - sets * 0.03 - turning ** 2 * 0.3,
      },
      lid: {
        turn:
          huffs * -0.1 * (1 + Math.sin(time * 1.3) * 0.3) +
          rattle * 0.05 +
          wail * 0.16 -
          Math.max(0, pant) * 0.1,
        y: -lift(0) * 2 - lift(Math.PI) * 2,
      },
      hat: {
        y: (isCalm ? -Math.sin(time * 0.085 - 0.6) * 1.6 : 0) + rattle * 2,
        turn: roll * -0.05 + wiggles * 0.11 - turning * 0.1,
      },
      filling: { y: rattle * 2 },
      nearArm: { turn: knocks * 0.28 + wail * 0.4 - reaches * 0.3 },
      nearHand: { turn: knocks * -0.42 + pant * 0.04 },
      pin: { turn: knocks * 0.14 + roll * 0.07 + rattle * 0.03 },
      farArm: {
        turn:
          sets * -1.3 + roll * 0.25 - wail * 0.4 - reaches * 0.2 + waits * 0.1,
      },
      farHand: { turn: sets * 2.9 + wiggles * 0.12 + reaches * 0.3 },
      nearBrow: { y: sets * -3 - knocks * 3 },
      farBrow: { y: sets * -6 - knocks * 3 },
      nearWhisker: {
        turn: sway * 0.07 + sets * 0.35 + huffs * Math.sin(time * 1.1) * 0.3,
      },
      farWhisker: {
        turn:
          sway * -0.07 - sets * 0.35 + huffs * Math.sin(time * 1.1 + 1) * 0.3,
      },
      mouth: { tall: huffs * 1.2 },
      oven: { wide: strains * 0.5, tall: strains * 0.8 },
      puffA: puffs(0, 18),
      puffB: puffs(PUFF_STEPS / 2, -6),
    }
  },
  glow: { color: "#c8801e", floor: "#ffb84a" },
  splinters: [CRUST, CRUST_LIGHT, BAIZE, GOLD, WHISKERS],
}
