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
import type { Glass, Shape } from "../glass/paintPart"
import { clamp } from "@/src/sim/between"
import type { Foe } from "@/src/sim/foes/foe"
import { FLINGS_AT, OPEN_AT, TELLS_AT } from "@/src/sim/foes/skylurk"
import { isDown } from "@/src/sim/foes/liesOn"
import { isWinded } from "@/src/sim/foes/outOfBreath"
import { easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { type Flinch, flinchOf, HURT, SPRINGY, toss, winceOf } from "./flinch"
import { disc, NO_LEAD } from "./pieces"
import { together } from "./together"

const PAINT = "#2f52b4"
const PAINT_LIGHT = "#a4e0ff"
const PAINT_DEEP = "#1c1058"
/** What its shutters are like on their inner side, which the moon shines on. */
const LINING = "#5a44c4"
const LINING_LIGHT = "#c4b8ff"
const LINING_DEEP = "#1e0f60"
const COPPER = "#d9803a"
const COPPER_LIGHT = "#ffd98a"
const COPPER_DEEP = "#6a2446"
const SKY = "#24409c"
const MOON = "#bfe8ff"
const MOON_LIGHT = "#ffffff"
const NIGHT = "#130d30"
const CLOUD = "#5a5cd0"
const GOLD = "#ffcf4a"
const ROPE = "#e8d09c"

/** It swings from here, as from its two eyelets, and its middle is so far below. */
const HANG = -202
const MIDDLE = 86
const RIM = 102
const INSIDE = 84
const MOON_SIZE = 60
/** As long as one of its cords takes to reach for its next hold, on its way. */
export const STRIDE = 96

/** Somebody has had a finger in it. */
const winced: readonly Stroke[] = [
  line([-46, -22, -8, -2, 40, 2], 10),
  line([-46, 26, -8, 6, 40, 2], 10),
  line([-52, -34, -24, -26, 0, -28], 5, { strength: 0.6 }),
]
/** Most of it lies in the dark, as it does when it is on the wane. */
const waned: readonly Stroke[] = [
  spot(
    [
      -20, -58, 6, -40, 18, -14, 18, 14, 6, 40, -20, 58, -44, 42, -60, 12, -60,
      -12, -44, -42,
    ],
    "#4a58b8",
    { strength: 0.62, soft: 9 },
  ),
]

/** It has the moon for an eye. */
const moon = (light: number, strokes: readonly Stroke[] = []): Glass => [
  disc(0, 0, MOON_SIZE, MOON_SIZE, MOON, {
    light,
    outer: 5,
    painted: {
      deep: "#5a7ad8",
      high: MOON_LIGHT,
      round: 26,
      strokes: [
        spot(ring(-30, -22, 10, 8), "shade", { strength: 0.35 }),
        line(ring(-30, -22, 10, 8, 0.4, 2.8), 2, { strength: 0.3 }),
        spot(ring(31, 26, 8, 7), "shade", { strength: 0.35 }),
        spot(ring(34, -16, 5, 5), "shade", { strength: 0.3 }),
        spot(ring(-14, 40, 6, 4), "shade", { strength: 0.3 }),
        ...strokes,
      ],
    },
  }),
]

/** A hole in the moon, with the night behind it, and one star far in there. */
const pupil: Glass = [
  disc(0, 0, 21, 24, "#4468d0", { light: 1.1, outer: 2.5, painted: {} }),
  disc(0, 0, 15, 18, NIGHT, {
    light: 0.4,
    outer: 0,
    painted: { strokes: [spot(ring(5, -7, 3.6), MOON_LIGHT)] },
  }),
]

/** A bank of clouds that comes down over half of the moon, or up, from its edge at 0, 0. */
const lid = (way: 1 | -1): Glass => {
  const turned = (points: readonly number[]) =>
    points.map((value, i) => (i % 2 ? value * way : value))
  return [
    {
      points: turned([
        -50, 8, -28, -4, 0, -7, 28, -4, 50, 8, 62, 30, 58, 46, 42, 48, 32, 60,
        12, 62, 2, 54, -14, 64, -32, 58, -40, 46, -58, 46, -62, 28,
      ]),
      colors: [CLOUD],
      light: 1.1,
      outer: 4.5,
      painted: {
        deep: "#3a2a98",
        high: "#dfe4ff",
        round: 13,
        strokes: [
          line(turned([-56, 36, -44, 40, -36, 34]), 5, {
            paint: "light",
            strength: 0.6,
          }),
          line(turned([-28, 50, -14, 56, -2, 46]), 5, {
            paint: "light",
            strength: 0.6,
          }),
          line(turned([12, 54, 28, 52, 36, 42]), 5, {
            paint: "light",
            strength: 0.6,
          }),
        ],
      },
    },
  ]
}

const star = (x: number, y: number, size: number): Shape => ({
  points: [
    [0, -1],
    [0.28, -0.28],
    [1, 0],
    [0.28, 0.28],
    [0, 1],
    [-0.28, 0.28],
    [-1, 0],
    [-0.28, -0.28],
  ].flatMap(([a, b]) => [x + a * size, y + b * size]),
  colors: ["#fff2b0"],
  isSharp: true,
  light: 1.5,
  outer: 0,
})

/** So far a shutter reaches from its hinge, which is at 0, 0. */
const REACH = 91
const curveOf = (from: number, to: number, count: number, r: number) =>
  Array.from({ length: count + 1 }, (_, i) => {
    const turn = from + ((to - from) * i) / count
    return [REACH - Math.cos(turn) * r, Math.sin(turn) * r]
  })
const flat = (way: 1 | -1, points: readonly (readonly number[])[]) =>
  points.flatMap(([x, y]) => [x * way, y])
/** Every so far down its edge there is a tooth, and the other's are in between. */
const APART = 30
const FANGS = [58, 28, -2, -32, -62]
const LONG = 15
const edgeOf = (way: 1 | -1) =>
  FANGS.flatMap((y) => [
    [REACH + way * LONG, y + APART / 2],
    [REACH - way * LONG, y],
  ])

/** What its shutters bite with: each tooth is shod with brass. */
const fangs = (way: 1 | -1, gleams: boolean): Glass =>
  FANGS.map((y) => {
    const tip = way > 0 ? y + APART / 2 : y
    return {
      points: flat(way, [
        [REACH - LONG + 1, tip - 11],
        [REACH + LONG + 3, tip],
        [REACH - LONG + 1, tip + 11],
      ]),
      colors: [gleams ? "#fff0b0" : "#f0a848"],
      isSharp: true,
      light: gleams ? 1.7 : 1.3,
      outer: 4,
      painted: {
        deep: gleams ? "#ffc050" : "#a8503a",
        high: "#fff6c8",
        round: 5,
      },
    }
  })

/** The left one, or the right one. The hole in it is a part of its own. */
const shutter = (way: 1 | -1, isLining: boolean, gleams = false): Glass => {
  const outer = curveOf(-Math.PI / 2, Math.PI / 2, 14, 87)
  const halfAt = (y: number) => Math.sqrt(Math.max(0, 80 ** 2 - y ** 2))
  const slats = [-62, -50, 32, 44, 56, 68].map((y, i) =>
    line(
      [(REACH - halfAt(y)) * way, y, (REACH - 14) * way, y],
      i % 2 ? 2.4 : 3.2,
      { strength: 0.6 },
    ),
  )
  // Ribs, as in the wing of a moth.
  const ribs = [-74, -50, -25, 25, 50, 74].map((y, i) =>
    line([10 * way, y * 0.1, 44 * way, y * 0.62, 78 * way, y], 4, {
      strength: i % 2 ? 0.45 : 0.6,
    }),
  )
  const glows = [-62, -37, 0, 37, 62].map((y) =>
    line([34 * way, y * 0.5, 72 * way, y * 0.98], 7, {
      paint: "light",
      strength: 0.4,
      soft: 4,
    }),
  )
  return [
    {
      points: flat(way, [...outer, ...edgeOf(way)]),
      colors: [isLining ? LINING : PAINT],
      isSharp: true,
      light: 1.1,
      outer: 5.5,
      inner: 3,
      cut: isLining
        ? undefined
        : alongLines([way > 0 ? -5 : -110, -42, way > 0 ? 110 : 5, -42]),
      painted: {
        deep: isLining ? LINING_DEEP : PAINT_DEEP,
        high: isLining ? LINING_LIGHT : PAINT_LIGHT,
        round: 20,
        relief: 0.8,
        hatch: isLining ? 0 : 0.1,
        grain: 0,
        strokes: [
          ...(isLining ? [...glows, ...ribs] : slats),
          // Where its paint has come off.
          ...(isLining ? [] : [wash([20 * way, -20, 24 * way, 24], 9, 0.35)]),
          // Somebody once painted stars on it.
          ...[
            [68, -62],
            [26, 42],
            [64, 52],
          ].map(([x, y]) =>
            spot(ring(x * way, y, 3.6), "#ffe08a", { strength: 0.95 }),
          ),
        ],
      },
    },
    ...fangs(way, gleams),
  ]
}

type Hole = "calm" | "round" | "tight" | "tired"
/** The hole in a shutter is a moon, and somebody looks out of that. */
const holes: Readonly<Record<Hole, readonly number[]>> = {
  calm: [
    11, -28, -5, -22, -14, -6, -12, 12, 0, 26, 15, 28, 4, 16, 0, 0, 3, -16,
  ],
  round: [0, -23, 15, -17, 21, 0, 15, 18, 0, 25, -15, 18, -21, 0, -15, -17],
  tight: [-19, 8, -11, -5, 0, -10, 11, -5, 19, 8, 9, 4, 0, 1, -9, 4],
  tired: [-21, -5, -10, -2, 0, -1, 10, -2, 21, -5, 15, 9, 0, 15, -15, 9],
}
const hole = (way: 1 | -1, look: Hole): Glass => [
  {
    points: holes[look].map((value, i) => (i % 2 ? value : value * way)),
    colors: [GOLD],
    light: look === "tired" ? 1.2 : 1.55,
    outer: 4,
    painted: {
      deep: "#d8702a",
      high: "#fff8c0",
      round: 6,
      relief: 0.5,
      strokes:
        look === "round" ? [spot(round(4 * way, 4, 6.5, 8), "ink")] : undefined,
    },
  },
]
const holeIn = (way: 1 | -1) =>
  ({
    at: [47 * way, -8],
    looks: {
      idle: hole(way, "calm"),
      round: hole(way, "round"),
      tight: hole(way, "tight"),
      tired: hole(way, "tired"),
    },
    wears: (foe: Foe) => lookOut(foe),
  }) as const

/** It is hit while it rests, which it will go on with. */
const DOWN = "down"
/** It has been chased until it fell down, and lies there for longer than it else rests. */
const SPENT = "spent"
const MENDS = "mends"
/** It pulls itself together again so long before it goes up, or from this step of its rest. */
const MENDS_IN = 18
const MENDS_AT = 78
const isMending = (foe: Foe) =>
  isWinded(foe) ? foe.dazedSteps <= MENDS_IN : foe.moodSteps >= MENDS_AT
/** It starts, and then it presses them shut. */
const STARTS = 9
const lookOut = (foe: Foe): string => {
  const { mood, moodSteps, attack } = foe
  if (attack === DOWN) return "tight"
  if (attack === HURT) return "round"
  if (attack === "poked") return "tight"
  if (mood === "rest") return isMending(foe) ? "idle" : "tired"
  if (mood === "strike") return "tight"
  if (mood !== "windup") return "idle"
  // Open, they are what some moths have on their wings.
  return moodSteps < STARTS || moodSteps > FLINGS_AT ? "round" : "tight"
}
/** Past half of its way a shutter shows its other side. */
const TURNS_OVER = 3
/** And so long it takes to shut. */
const CLAPS = 2
/** Which side of its shutters one sees, and whether their teeth gleam, as it is about to. */
const sideOf = ({ mood, moodSteps, attack }: Foe): string => {
  if (attack === "poked") return "idle"
  if (mood === "strike") return moodSteps < CLAPS ? "gleams" : "idle"
  if (mood !== "windup" || moodSteps <= FLINGS_AT + TURNS_OVER) return "idle"
  return moodSteps < TELLS_AT ? "lining" : "gleams"
}

/** The latch between them, which would be a nose, and is a tongue when they are open. */
const latch: Glass = [
  {
    points: [-9, -8, 9, -8, 11, 14, 5, 34, -5, 34, -11, 14],
    colors: [COPPER],
    light: 1.2,
    outer: 4.5,
    painted: {
      deep: COPPER_DEEP,
      high: COPPER_LIGHT,
      round: 9,
      strokes: [spot(ring(0, 18, 3.5, 5), "ink")],
    },
  },
]

/** An eyelet that a cord goes through. */
const eyelet = (x: number): Shape =>
  disc(x, 2, 12, 14, COPPER, {
    outer: 4.5,
    light: 1.15,
    painted: {
      deep: COPPER_DEEP,
      high: COPPER_LIGHT,
      round: 5,
      strokes: [spot(ring(x, 0, 4.5, 5.5), "ink")],
    },
  })

/** The loose end of a cord, with a knot in it: it has two, as a moth has feelers. */
const FEELER: Glass = [
  {
    points: [14, -3, 21, -6, 28, -7, 30, 0, 28, 7, 21, 6, 14, 3],
    colors: [ROPE],
    light: 1.15,
    outer: 3.5,
    painted: { deep: "#a8604a", high: "#fff4d0", round: 5 },
  },
  {
    points: [0, -3, 15, -3, 15, 3, 0, 3],
    colors: [ROPE],
    isSharp: true,
    light: 1.1,
    outer: 3.5,
    painted: { deep: "#a87848", high: "#fff4d0", round: 4 },
  },
  disc(15, 0, 5, 5, COPPER, {
    outer: 3,
    light: 1.2,
    painted: { deep: COPPER_DEEP, high: COPPER_LIGHT, round: 4 },
  }),
]

/** It points this way, drawn so, as it is too short to bend. */
const feeler = (way: number): Glass =>
  FEELER.map((shape) => ({
    ...shape,
    points: Array.from({ length: shape.points.length / 2 }, (_, i) => {
      const [x, y] = shape.points.slice(i * 2, i * 2 + 2)
      return [
        x * Math.cos(way) - y * Math.sin(way),
        x * Math.sin(way) + y * Math.cos(way),
      ]
    }).flat(),
  }))

/** What its shutters leave behind them as they clap: two sweeps, from up there to the middle. */
const sweep = (from: number, to: number, wide: number): Glass =>
  ([-1, 1] as const).flatMap((way): Glass => {
    const steps = Array.from({ length: 7 }, (_, i) => i / 6)
    /** It comes down in a bow, and gets wider on its way. */
    const at = (part: number, side: number) => [
      from + (to - from) * part,
      -105 * (1 - part) ** 1.7 + side * wide * part ** 0.8,
    ]
    const front = [0.66, 0.33, 0, -0.33, -0.66].flatMap((side) => [
      [to - 20, (side + 0.16) * wide],
      [to + 4, side * wide],
    ])
    return [
      {
        points: flat(way, [
          ...steps.map((part) => at(part, -1)),
          ...front.toReversed(),
          ...steps.toReversed().map((part) => at(part, 1)),
        ]),
        colors: [LINING],
        light: 0.72,
        isSharp: true,
        outer: NO_LEAD,
        painted: {
          deep: LINING_DEEP,
          high: PAINT_LIGHT,
          round: 12,
          relief: 0.6,
          strokes: [0.5, 0, -0.5].map((side) =>
            line(
              flat(
                way,
                steps.map((part) => at(part, side)),
              ),
              9,
              { paint: "#ffe9a0", strength: 0.8, soft: 4 },
            ),
          ),
        },
      },
    ]
  })

/** How far its clouds are down over the moon, and up. */
const lids = (top: number, low = 0) => ({
  lidTop: { tall: top * 2 - 1 },
  lidLow: { tall: low * 2 - 1 },
})
/** Both shutters alike. At -1 one sees their edges, and at -2 they are wide open. */
const both = (wide: number, turn = 0, y = 0) => ({
  left: { wide, turn, y },
  right: { wide, turn: -turn, y },
})
const grown = (by: number) => ({ wide: by, tall: by })
/** Its feelers go up by so much from where they droop. */
const feelers = (up: number) => ({
  feelerLeft: { turn: up },
  feelerRight: { turn: -up },
})

const SHUT = { ...both(-0.02), ...lids(0.3) }

/** So far a habit has gone, from 0 to 1 and back again, within these steps of its round. */
const during = (time: number, from: number, to: number) => {
  const part = (time - from) / (to - from)
  return part <= 0 || part >= 1
    ? 0
    : Math.min(1, Math.sin(part * Math.PI) * 1.6)
}
const ROUND = 460
type Moment = Parameters<NonNullable<FoeGlass["stirs"]>>[0]
type Stirred = ReturnType<NonNullable<FoeGlass["stirs"]>>

/** It lies within the frame, so the glow behind it would never be seen. */
const WITHIN = { light: MOON, shine: 0 } as const

/** One of them has come off its upper hinge. */
const HANGS = {
  pose: {
    frame: { turn: 0.1 },
    left: { wide: -0.3, turn: 0.06 },
    right: { wide: -0.42, turn: -0.3, y: 6 },
    ...lids(0.36, 0),
    ...feelers(-0.9),
    pupil: grown(0.1),
    latch: { y: 76, x: -8 },
  },
  steps: 12,
  ease: overshoot,
  next: [
    {
      after: 34,
      pose: {
        frame: { turn: 0.05, tall: 0.03 },
        left: { wide: -0.4, turn: 0.04 },
        right: { wide: -0.5, turn: -0.34, y: 8 },
        ...lids(0.6, 0.08),
        ...feelers(-1),
        pupil: { ...grown(-0.1), y: 14 },
        latch: { y: 78, x: -6 },
      },
      steps: 26,
    },
  ],
}
/** It heaves the loose one back onto its hinge. */
const HEAVES = {
  pose: {
    frame: { turn: -0.05, y: -6 },
    ...both(-0.08),
    ...lids(0.2),
    ...feelers(0.3),
    latch: { y: -4 },
  },
  steps: 12,
  ease: overshoot,
}

/** All of it that moves by itself. */
const stirring = ({ foe, time, ahead }: Moment): Stirred => {
  const { mood, moodSteps, attack } = foe
  const sway = Math.sin(time * 0.045)
  if (mood === "windup") {
    if (moodSteps < STARTS) return {}
    if (moodSteps < FLINGS_AT) {
      // It can hardly keep them shut.
      const strains = (moodSteps - STARTS) / (FLINGS_AT - STARTS)
      const shakes = Math.sin(time * 2.1) * strains
      return {
        frame: { turn: shakes * 0.03 },
        left: { wide: -Math.abs(shakes) * 0.07 },
        right: { wide: -Math.abs(shakes) * 0.07 },
      }
    }
    if (moodSteps < TELLS_AT) {
      // They beat slowly, as those of a moth at a lamp.
      const beat = Math.sin((moodSteps - FLINGS_AT) * 0.19)
      return {
        frame: { turn: sway * 0.02, y: -beat * 3 },
        left: { turn: beat * 0.06, wide: beat * 0.1 },
        right: { turn: -beat * 0.06, wide: beat * 0.1 },
        eye: grown(Math.sin(moodSteps * 0.3) * 0.015),
      }
    }
    const shakes = Math.sin(time * 2.4)
    return {
      frame: { x: shakes * 2 },
      left: { turn: shakes * 0.02 },
      right: { turn: shakes * 0.02 },
    }
  }
  if (mood === "strike") {
    // It chews on what it has caught, or on nothing.
    const chews = moodSteps < 4 ? 0 : Math.abs(Math.sin((moodSteps - 4) * 0.8))
    return {
      // From one cheek into the other, as a cow does.
      frame: {
        x: moodSteps < 4 ? 0 : Math.sin((moodSteps - 4) * 0.8) * 7,
        tall: chews * 0.11,
        wide: -chews * 0.07,
      },
      left: { wide: -chews * 0.3 },
      right: { wide: -chews * 0.3 },
      latch: { y: chews * 9 },
    }
  }
  if (mood === "rest") {
    // It swings out, and everything in there goes round.
    const left = Math.exp(-moodSteps / 42)
    const swings = Math.sin(moodSteps * 0.12) * left
    const pants = Math.sin(moodSteps * 0.2)
    const isPoked = attack === "poked"
    // It rubs its eye with both of them.
    const rubs =
      isPoked && moodSteps > 14
        ? Math.max(0, Math.sin(moodSteps * 0.42)) * left * 0.9
        : 0
    const dizzy = isPoked ? 0 : 16 * Math.exp(-moodSteps / 26)
    return {
      frame: { turn: swings * (isPoked ? 0.14 : 0.2) },
      left: { wide: rubs + pants * 0.04 },
      right: { wide: rubs + pants * 0.04, turn: swings * 0.2 },
      pupil: {
        x: Math.cos(moodSteps * 0.3) * dizzy,
        y: Math.sin(moodSteps * 0.3) * dizzy,
      },
      // While it can't do anything else, it pants, and its clouds come and go.
      lidTop: { tall: isMending(foe) ? 0 : pants * 0.12 },
      latch: { tall: isMending(foe) ? 0 : pants * 0.14 },
    }
  }
  // It pulls itself along, hand over hand: a heave to one side, and one to the other.
  const walks = clamp(Math.abs(ahead) / 1.6, 0, 1)
  const pull = Math.sin((foe.x / STRIDE) * Math.PI * 2)
  const heave = Math.abs(pull) * walks
  // And when it has nothing to do, it peeps out, wiggles its nose, and yawns.
  if (isDown(foe)) return {}
  const at = time % ROUND
  const still = 1 - walks
  const peeps = during(at, 20, 115) * still
  const other = during(at, 140, 225) * still
  const sniffs = during(at, 252, 296) * Math.sin(at * 0.9)
  // It yawns, and its clouds come down. Then it shuts with a click.
  const yawns = during(at, 318, 408) * still
  const clicks =
    at > 406 && at < 420 ? Math.sin(((at - 406) / 14) * Math.PI) : 0
  const breath = (Math.sin(time * 0.06) + 1) / 2
  const ajar = -breath * 0.07 - heave * 0.06 - yawns * 0.66
  return {
    frame: {
      turn:
        sway * 0.07 * still +
        (other - peeps) * 0.05 +
        pull * 0.16 * walks * foe.facing,
      y: -heave * 13 + yawns * 6 + clicks * 5,
      x: (other - peeps) * 5,
      tall: heave * 0.03 + yawns * 0.07 + breath * 0.015 - clicks * 0.05,
      wide: -yawns * 0.04 - breath * 0.01 + clicks * 0.05,
    },
    left: { wide: ajar - peeps * 0.66 },
    right: { wide: ajar - other * 0.66 },
    lidTop: { tall: yawns * 0.32 },
    lidLow: { tall: yawns * 0.55 },
    pupil: { x: (other - peeps) * 24, y: yawns * 6 },
    feelerLeft: { turn: peeps * 0.5 + yawns * 0.9 },
    feelerRight: { turn: -other * 0.5 - yawns * 0.9 },
    latch: {
      turn: -sway * 0.2,
      y: sniffs * 5 + yawns * 40 - clicks * 8,
      x: (peeps - other) * 5,
    },
  }
}

/** As it gathers itself for a blow, nothing is seen of the last one. */
const FLINCHES = { ...SPRINGY, inAttack: { windup: 0, strike: 0 } }

/** Its shutters fly open and clatter, and it swings on its cords. */
const flinches = (flinch: Flinch): Stirred => {
  const thrown = flinch.much
  const open = toss(flinch, 24) * (0.6 + 0.4 * Math.cos(flinch.age * 0.9))
  return {
    frame: { turn: thrown * flinch.away * 0.16 },
    left: { wide: -open * 0.75, turn: thrown * 0.1 },
    right: { wide: -open * 0.75, turn: -thrown * 0.1 },
    pupil: {
      ...grown(-0.3 * toss(flinch, 24)),
      x: Math.cos(flinch.age * 0.5) * thrown * 18,
      y: Math.sin(flinch.age * 0.5) * thrown * 18,
    },
    latch: { y: -toss(flinch, 16) * 30, turn: thrown },
    ...feelers(thrown * 0.9),
  }
}

/** The window of an attic that hangs about elsewhere, and has brought its own sky. */
export const skylurk: FoeGlass = {
  scale: 1.06,
  gives: 0.6,
  tells: true,
  parts: {
    frame: {
      at: [0, HANG],
      glass: [
        eyelet(-58),
        eyelet(58),
        disc(0, MIDDLE, RIM, RIM, COPPER, {
          light: 1.1,
          outer: 6,
          painted: {
            deep: COPPER_DEEP,
            high: COPPER_LIGHT,
            round: 12,
            hatch: 0.12,
            strokes: between([0], [Math.PI * 2], 13, ([turn]) => {
              const [a, b] = [Math.cos(turn), Math.sin(turn)]
              return spot(
                ring(a * 93, MIDDLE + b * 93, 2.8, 2.8),
                turn > 3.4 ? "light" : "ink",
                { strength: 0.8 },
              )
            }),
          },
        }),
        // Its sky stays in it when it falls, and only the moon goes up.
        disc(0, MIDDLE, INSIDE, INSIDE, SKY, {
          light: 1.1,
          outer: 5,
          painted: {
            deep: NIGHT,
            high: "#6a8af0",
            round: 24,
            relief: 0.5,
            strokes: [
              wash(ring(0, MIDDLE, 74, 74, 3.4, 6), 12, 0.4),
              line(ring(0, MIDDLE, 70, 70, 0.4, 1.3), 3, {
                paint: "light",
                strength: 0.4,
              }),
            ],
          },
        }),
        star(-60, MIDDLE - 42, 11),
        star(62, MIDDLE - 38, 8),
        star(-58, MIDDLE + 46, 8),
        star(56, MIDDLE + 50, 10),
      ],
    },
    feelerLeft: {
      on: "frame",
      at: [-66, MIDDLE - 70],
      isBehind: true,
      late: 0.6,
      isLost: true,
      points: -2.85,
      glass: feeler(-2.85),
    },
    feelerRight: {
      on: "frame",
      at: [66, MIDDLE - 70],
      isBehind: true,
      late: 0.6,
      isLost: true,
      points: -0.29,
      glass: feeler(-0.29),
    },
    eye: {
      on: "frame",
      at: [0, MIDDLE],
      gazes: 9,
      ...WITHIN,
      looks: {
        idle: moon(1.4),
        windup: moon(1.5),
        rest: moon(1.05, waned),
        "idle down": moon(1.05, waned),
        "rest poked": moon(1.2, winced),
        "windup poked": moon(1.2, winced),
        "idle poked": moon(1.2, winced),
        "idle hurt": moon(1.2, winced),
      },
    },
    pupil: {
      on: "eye",
      isLost: true,
      ...WITHIN,
      gazes: 15,
      looks: { idle: pupil },
    },
    lidTop: { on: "eye", at: [0, -62], isLost: true, ...WITHIN, glass: lid(1) },
    lidLow: { on: "eye", at: [0, 62], isLost: true, ...WITHIN, glass: lid(-1) },
    left: {
      on: "frame",
      at: [-REACH, MIDDLE],
      looks: {
        idle: shutter(1, false),
        lining: shutter(1, true),
        gleams: shutter(1, true, true),
      },
      wears: sideOf,
    },
    holeLeft: { on: "left", isLost: true, ...WITHIN, ...holeIn(1) },
    right: {
      on: "frame",
      at: [REACH, MIDDLE],
      looks: {
        idle: shutter(-1, false),
        lining: shutter(-1, true),
        gleams: shutter(-1, true, true),
      },
      wears: sideOf,
    },
    holeRight: { on: "right", isLost: true, ...WITHIN, ...holeIn(-1) },
    latch: {
      on: "frame",
      at: [0, MIDDLE - 4],
      late: 0.5,
      hangs: true,
      glass: latch,
    },
    smear: {
      on: "frame",
      at: [0, MIDDLE],
      isLost: true,
      light: MOON,
      shine: 0.4,
      looks: { idle: sweep(104, 20, 44), wide: sweep(200, 66, 62) },
      wears: ({ mood, moodSteps }) =>
        mood !== "strike" || moodSteps > 3
          ? undefined
          : moodSteps < CLAPS
            ? "wide"
            : "idle",
    },
  },
  acts(foe) {
    if (isWinded(foe) && foe.mood === "rest")
      return isMending(foe) ? MENDS : SPENT
    if (foe.mood !== "idle" || foe.attack === "poked") return foe.attack
    if (isDown(foe)) return DOWN
    return winceOf(foe) ? HURT : foe.attack
  },
  poses: {
    idle: { pose: { ...SHUT, ...feelers(0) } },
    windup: {
      // Somebody is down there! It starts, and all of it is up.
      pose: {
        frame: { y: -8, tall: 0.07, wide: -0.04 },
        ...both(-0.2),
        ...lids(0),
        ...feelers(0.55),
        pupil: grown(-0.3),
        latch: { y: -22 },
      },
      steps: 5,
      next: [
        // It presses them shut, with all that it has, like a mouth and two eyes.
        {
          after: STARTS,
          pose: {
            frame: { y: 6, wide: -0.32, tall: -0.06 },
            ...both(0.05),
            ...lids(0),
            ...feelers(-0.6),
            latch: { y: 6, tall: -0.35, wide: 0.3 },
          },
          steps: FLINGS_AT - STARTS - 3,
          ease: easeOut,
        },
        // Wide open: two wings, and a moon that swells.
        {
          after: FLINGS_AT,
          pose: {
            frame: { y: -4, wide: 0.05, tall: 0.03 },
            ...both(-1.96, -0.04),
            ...lids(0),
            ...feelers(0.5),
            eye: grown(0.2),
            pupil: grown(0.35),
            latch: { y: 78, tall: -0.15 },
          },
          steps: 12,
          ease: overshoot,
        },
        // It draws, and its wings rise and rise.
        {
          after: OPEN_AT,
          pose: {
            frame: { y: -8, wide: 0.05, tall: 0.04 },
            ...both(-2.04, 0.3),
            ...lids(0),
            ...feelers(0.55),
            eye: grown(0.3),
            pupil: grown(0.5),
            latch: { y: 78, tall: -0.15 },
          },
          steps: TELLS_AT - OPEN_AT,
          ease: (part) => part,
        },
        // It cocks them back, and its eye is a slit. Now!
        {
          after: TELLS_AT,
          pose: {
            frame: { y: -18, wide: -0.06, tall: 0.1 },
            ...both(-2.2, 0.46),
            ...lids(0.2, 0.16),
            ...feelers(0.9),
            eye: grown(0.08),
            pupil: { wide: -0.68, tall: 0.5 },
            latch: { y: 66, tall: 0.1 },
          },
          steps: 6,
          ease: overshoot,
        },
      ],
    },
    strike: {
      pose: {
        frame: { y: 10, wide: -0.2, tall: 0.08 },
        ...both(0.06),
        ...lids(0.3),
        ...feelers(-0.5),
        latch: { y: 2 },
      },
      steps: 3,
      ease: easeIn,
      next: [
        {
          after: 5,
          pose: {
            frame: { y: 4, wide: 0.1, tall: -0.09 },
            ...both(-0.14),
            ...lids(0.3),
            latch: { y: -12 },
          },
          steps: 4,
        },
      ],
    },
    rest: {
      ...HANGS,
      next: [...HANGS.next, { after: MENDS_AT, ...HEAVES }],
    },
    "rest spent": HANGS,
    "rest mends": HEAVES,
    "rest poked": {
      pose: {
        frame: { turn: -0.16, wide: -0.08, y: -6 },
        ...both(0.03),
        ...lids(0.7, 0.4),
        ...feelers(0.7),
        pupil: grown(-1),
        latch: { y: 0 },
      },
      steps: 5,
      next: [
        {
          after: 14,
          pose: {
            frame: { turn: -0.06 },
            left: { wide: -0.6, turn: 0.1 },
            right: { wide: -0.66, turn: -0.3, y: 6 },
            ...lids(0.34, 0.2),
            ...feelers(-0.9),
            pupil: grown(-1),
            latch: { y: 76, x: 10 },
          },
          steps: 16,
          ease: overshoot,
        },
        {
          after: 120,
          pose: { ...SHUT, frame: { turn: 0.04, y: -6 }, pupil: grown(-1) },
          steps: 14,
          ease: overshoot,
        },
      ],
    },
    "idle down": {
      pose: {
        frame: { turn: -0.08, wide: -0.06 },
        left: { wide: -0.22, turn: 0.04 },
        right: { wide: -0.4, turn: -0.5, y: 4 },
        ...lids(0.5, 0.3),
        ...feelers(0.6),
        pupil: grown(-0.35),
        latch: { y: 70, tall: 0.2 },
      },
      steps: 3,
    },
    "idle poked": {
      pose: {
        frame: { turn: -0.16 },
        ...both(0.03),
        ...lids(0.7, 0.4),
        pupil: grown(-1),
      },
      steps: 4,
    },
  },
  stirs(moment) {
    const flinch = flinchOf(moment.foe, moment.time, FLINCHES)
    return flinch
      ? together(stirring(moment), flinches(flinch))
      : stirring(moment)
  },
  glow: { color: "#5a86d8", floor: "#a8d0ff" },
  splinters: [PAINT, COPPER, MOON, SKY, COPPER_LIGHT],
}
