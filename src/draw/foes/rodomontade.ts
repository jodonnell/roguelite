import {
  COMES_LOOSE_AT,
  DROPS_AT,
  DUCKED_AT,
  FALLS_AT,
  GETS_UP_STEPS,
  HEARS_STEPS,
  LAST_STEPS,
  LIFTS_AT,
  PEEKS_AT,
  pointsAt,
  SET_STEPS,
  STARTLED_STEPS,
  STRUCK_STEPS,
  STUCK_AT,
  WINDUP_STEPS,
} from "@/src/sim/foes/rodomontade"
import { clamp } from "@/src/sim/between"
import type { Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import {
  along,
  alongLines,
  between,
  line,
  round,
  spot,
  type Stroke,
  wash,
} from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { flipped, limb, type Points, soften } from "../glass/shapes"
import { creep, easeIn, easeOut, overshoot, thump } from "../pose"
import type { FoeGlass } from "./figure"
import { feel, rattle, recoil, winces } from "./flinch"
import { lamps } from "./lamps"
import { NO_LEAD } from "./pieces"

const GREEN = "#34b89a"
const GREEN_DARK = "#1f8a92"
const GREEN_DEEP = "#173a7c"
const GREEN_HIGH = "#d0ffd0"
const BRASS = "#f0a03a"
const BRASS_DEEP = "#7a2a4c"
const BRASS_HIGH = "#fff0a8"
const SOOTY = "#7a6aa0"
const NIGHT = "#150c30"
const TONGUE = "#d8688a"

const green = { deep: GREEN_DEEP, high: GREEN_HIGH }
const brass = { deep: BRASS_DEEP, high: BRASS_HIGH }

/*
 * All numbers here are half as large as it is painted: `fine` doubles them, so that
 * something this tall is as sharp as all others.
 */
const FINE = 2
const SCALE = 0.7

/** How far it is from one joint of its neck to the next. */
const PIECE = 50
const HIPS = -58
/** The parts of its arms, from joint to joint. */
const UPPER = 24
const SHOULDER_Y = -54

/**
 * One piece of its neck, from 0, 0 upwards, with a cup at its upper end for the next. Its
 * lower end is no longer than it has to be, as all of them have to fit into its gown.
 */
const piece = (half: number, foot: number, isHot = false): Glass => {
  const [color, paint] = isHot
    ? ["#fff0a8", { deep: BRASS, high: "#ffffff" }]
    : [GREEN, green]
  const rope = (y: number): Stroke =>
    line([-half, y + 4, 0, y, half, y - 5], 2.2, { strength: 0.55 })
  return [
    {
      points: [-half, foot, -half, -PIECE, half, -PIECE, half, foot],
      colors: [color],
      isSharp: true,
      light: isHot ? 1.5 : 1.08,
      outer: 3.4,
      painted: {
        ...paint,
        round: half * 0.9,
        grain: Math.PI / 2,
        strokes: [
          // Twisted, as such rods are.
          ...[-18, -28, -38].map(rope),
          wash([-half, -PIECE + 9, half, -PIECE + 9], 7, 0.6),
        ],
      },
    },
    {
      points: [
        -half - 2,
        -PIECE + 9,
        -half - 6,
        -PIECE - 3,
        0,
        -PIECE - 6,
        half + 6,
        -PIECE - 3,
        half + 2,
        -PIECE + 9,
        0,
        -PIECE + 12,
      ],
      colors: [isHot ? "#ffffff" : BRASS],
      light: 1.2,
      outer: 3.2,
      painted: {
        ...brass,
        round: 6,
        strokes: [
          line([-half - 4, -PIECE + 1, 0, -PIECE + 4, half + 4, -PIECE + 1], 2),
        ],
      },
    },
  ]
}

const GOWN: Points = [
  -54, -7, -47, -17, -34, -31, -26, -43, -28, -56, -16, -66, 16, -66, 28, -56,
  26, -43, 34, -31, 47, -17, 54, -7, 36, -10, 18, -4, 0, -9, -18, -4, -36, -10,
]
const HEM = [-51, -11, -36, -14, -18, -8, 0, -13, 18, -8, 36, -14, 51, -11]
/** The sheet of copper that it is fixed to the ridge with, or its gown, and its ruff. */
const gown: Glass = [
  {
    points: GOWN,
    colors: [GREEN, GREEN_DARK, GREEN, GREEN_DARK, GREEN],
    light: 1.04,
    outer: 3.4,
    inner: 2,
    cut: alongLines(
      [-12, -70, -15, -40, -30, 4],
      [-4, -70, -5, -40, -10, 4],
      [5, -70, 6, -40, 12, 4],
      [13, -70, 16, -40, 31, 4],
    ),
    painted: {
      ...green,
      round: 20,
      hatch: 0.1,
      grain: Math.PI / 2,
      strokes: [
        ...between(
          [-18, -56, -26, -34, -42, -12],
          [18, -56, 26, -34, 42, -12],
          6,
          (points) => line(points, 1.8, { strength: 0.5 }),
        ),
        wash([-24, -54, 0, -48, 24, -54], 13, 0.7),
      ],
    },
  },
  {
    points: limb(HEM, [3, 4.4, 4.6, 4.6, 4.6, 4.4, 3]),
    colors: [BRASS],
    light: 1.15,
    outer: 2.6,
    painted: {
      ...brass,
      round: 4,
      strokes: along(HEM, 9, (x, y) => spot(round(x, y, 1.5), "ink")),
    },
  },
]

const PLEATS = 9
const RUFF = [
  -31,
  -4,
  -20,
  -9,
  0,
  -11,
  20,
  -9,
  31,
  -4,
  ...Array.from({ length: PLEATS * 2 + 1 }, (_, i) => {
    const x = 1 - i / PLEATS
    const drop = Math.sqrt(Math.max(0, 1 - x * x)) * 9
    return [x * 36, drop + (i % 2 ? 5 : 0)]
  }).flat(),
]
/** Pleated brass, as captains wear. It lies on its shoulders, before its neck. */
const ruff: Glass = [
  {
    points: RUFF,
    colors: [BRASS],
    isSharp: true,
    light: 1.25,
    outer: 3.2,
    painted: {
      ...brass,
      round: 7,
      strokes: [
        ...Array.from({ length: PLEATS + 1 }, (_, i) => {
          const x = 1 - (i * 2) / PLEATS
          const drop = Math.sqrt(Math.max(0, 1 - x * x)) * 9
          return line([x * 15, -5, x * 27, drop * 0.3, x * 35, drop + 1], 2.4, {
            strength: 0.85,
          })
        }),
        wash([-16, -7, 0, -5, 16, -7], 7, 0.7),
      ],
    },
  },
]

/** The seat of its spike, and its head, a ball, which is as high as anybody gets. */
const ball = (color: string, deep: string, high: string): Glass => [
  {
    points: round(0, 0, 33, 31),
    colors: [color],
    light: 1.15,
    outer: 3.6,
    painted: {
      deep,
      high,
      round: 24,
      strokes: [
        // The seam where its two halves meet, and a dent that it doesn't talk about.
        line([-31, 2, -16, 12, 0, 15], 1.6, { strength: 0.4 }),
        line([-22, -15, -17, -20, -12, -20], 2, { strength: 0.5 }),
        spot(round(15, -20, 7, 4), "#ffffff", { strength: 0.8 }),
      ],
    },
  },
]
/** It can be folded down, as with any spike that has to go through a door. */
const spike: Glass = [
  {
    points: [-3.5, 2, -3, -10, 0, -33, 3, -10, 3.5, 2],
    colors: [BRASS],
    light: 1.35,
    outer: 3,
    painted: { ...brass, round: 4 },
  },
  {
    points: [-9, 6, -8, -2, 0, -5, 8, -2, 9, 6],
    colors: [GREEN],
    light: 1.1,
    outer: 3,
    painted: { ...green, round: 4 },
  },
]

const EYES = {
  at: [
    [-6, -6],
    [18, -6],
  ],
  size: [10.5, 9.5],
  color: "#d8fff0",
  high: "#ffffff",
  dark: NIGHT,
} as const

const dark = (points: readonly number[]): Shape => ({
  points,
  colors: [NIGHT],
  light: 0.5,
  outer: NO_LEAD,
  painted: {},
})
/** Its middle is at its 0, 0. */
const smirk = dark([-10, -1, -1, 1, 10, -4, 8, 1, 0, 6, -9, 3])
const gasp = dark(round(0, 0, 7.5, 7.5))
/** Teeth that are held together. */
const grit: Glass = [
  {
    points: [-13, -3, 0, -2, 12, -5, 10, 4, 0, 7, -11, 5],
    colors: ["#fff4d8"],
    outer: 2.2,
    painted: {
      strokes: [
        line([-13, 1, 0, 2.5, 11, -0.5], 1.8, { width: [1.6] }),
        ...[-8, -3, 2, 7].map((x) =>
          line([x, -4, x, 7], 1.4, { width: [1.3] }),
        ),
      ],
    },
  },
]
const lolling: Glass = [
  dark(round(0, -3, 9, 6)),
  {
    points: [-5, -3, 5, -3, 7, 7, 2, 13, -3, 8],
    colors: [TONGUE],
    outer: 2,
    painted: { strokes: [line([1, -1, 2, 8], 1.5)] },
  },
]

const CURL = soften([
  0, -4, 11, -5, 22, 1, 31, -1, 33, -8, 27, -10, 29, -14, 37, -13, 40, -4, 34,
  6, 21, 9, 8, 6,
])
const curl = (points: Points): Glass => [
  {
    points,
    colors: [GREEN_DARK],
    light: 1.1,
    outer: 2.6,
    painted: { ...green, round: 4 },
  },
]

/** A puffed sleeve, and what comes out of it, hanging down. */
const upperArm: Glass = [
  {
    points: limb([0, 0, 0, UPPER], [6.5, 6.5]),
    colors: [BRASS],
    light: 1.1,
    outer: 3,
    painted: { ...brass, round: 5 },
  },
  {
    points: [-6, -6, 0, -8, 6, -6, 10, 2, 9, 10, 6, 15, -6, 15, -9, 10, -10, 2],
    colors: [GREEN_DARK],
    outer: 3,
    painted: {
      ...green,
      round: 6,
      // Slashed, so that the lining is seen.
      strokes: [-4.5, 0, 4.5].map((x) =>
        line([x * 0.6, -4, x * 1.3, 4, x, 12], 2.6, {
          paint: BRASS,
          strength: 0.9,
        }),
      ),
    },
  },
]
const foreArm: Glass = [
  {
    points: [-6, -5, 6, -5, 7.5, 8, 6, 19, -6, 19, -7.5, 8],
    colors: [BRASS],
    light: 1.1,
    outer: 3,
    painted: { ...brass, round: 5 },
  },
]
const cuff: Shape = {
  points: [-7, 15, 7, 15, 10, 22, 0, 25, -10, 22],
  colors: [GREEN],
  outer: 2.8,
  painted: { ...green, round: 4 },
}
const skin = { colors: [BRASS], light: 1.22, outer: 2.8 } as const
const finger = (points: readonly number[], wide: number): Shape => ({
  ...skin,
  points: limb(points, [wide, wide, wide * 0.8]),
  painted: { ...brass, round: 3 },
})
const fist: Glass = [
  ...foreArm,
  {
    ...skin,
    points: round(0, 30, 10.5, 9.5),
    painted: {
      ...brass,
      round: 7,
      strokes: [-4, 0, 4].map((x) => line([x, 31, x, 38], 1.6)),
    },
  },
  cuff,
]
const open: Glass = [
  ...foreArm,
  finger([-4, 30, -12, 36, -15, 43], 3.4),
  finger([-2, 32, -4, 42, -5, 50], 3.4),
  finger([2, 32, 4, 42, 5, 50], 3.4),
  finger([4, 30, 12, 36, 15, 43], 3.4),
  {
    ...skin,
    points: round(0, 30, 9.5, 8.5),
    painted: { ...brass, round: 7 },
  },
  cuff,
]
/** One finger, as long as its arm. */
const point: Glass = [
  ...foreArm,
  finger([-3, 30, -9, 24, -14, 21], 3.6),
  finger([1, 30, 1, 42, 0, 53], 4.4),
  {
    ...skin,
    points: round(0, 30, 10, 9),
    painted: {
      ...brass,
      round: 7,
      strokes: [line([4, 28, 9, 31], 1.6), line([3, 33, 8, 35], 1.6)],
    },
  },
  cuff,
]

const foot: Glass = [
  {
    points: [-9, -12, 6, -12, 15, -6, 17, 0, -11, 0],
    colors: [BRASS],
    light: 1.05,
    outer: 3,
    painted: {
      ...brass,
      round: 5,
      strokes: [line([7, -6, 9, 0], 1.6), line([12, -5, 14, 0], 1.6)],
    },
  },
]

/** How far into its wind-up it is set on somebody, and how far it has shut its lid. */
const SET_AT = WINDUP_STEPS - SET_STEPS
const SHUTS_AT = WINDUP_STEPS - LAST_STEPS
/** It is seen to slide in a little sooner than it can be missed there. */
const SLIDES_AT = HEARS_STEPS - 2
const LIES_AT = FALLS_AT + 12
const STARTS_AT = WINDUP_STEPS - STARTLED_STEPS

/** What its face and its hands are up to. */
type Act =
  | "proud"
  | "hears"
  | "points"
  | "shut"
  | "startled"
  | "cringes"
  | "struck"
  | "dazed"
  | "peeks"
  | "tugs"
const actOf = ({ mood, attack, moodSteps }: Foe): Act => {
  const isOwn = attack !== ""
  switch (mood) {
    case "idle":
      return "proud"
    case "windup":
      if (moodSteps >= SHUTS_AT) return isOwn ? "cringes" : "shut"
      if (isOwn) return "startled"
      return moodSteps < DUCKED_AT - 2 ? "hears" : "points"
    case "strike":
      return isOwn ? "struck" : "shut"
    case "rest":
      if (isOwn) return "dazed"
      if (moodSteps < STUCK_AT + 6) return "peeks"
      return moodSteps < COMES_LOOSE_AT ? "tugs" : "proud"
  }
}
/** The face that it has as a blow hurts it. */
const wincesAs = (foe: Foe): Act | undefined => {
  const winced = winces(foe)
  return winced && (winced === "shut" ? "tugs" : "peeks")
}
const by =
  (looks: Partial<Record<Act, string>>) =>
  (foe: Foe): string =>
    looks[wincesAs(foe) ?? actOf(foe)] ?? "idle"

type Pose = FoeGlass["poses"][string]["pose"]

const join = (...poses: readonly Pose[]): Pose => {
  const all: Record<string, Pose[string]> = {}
  for (const pose of poses) {
    for (const [name, place] of Object.entries(pose)) {
      all[name] = { ...all[name], ...place }
    }
  }
  return all
}

/** Both arms: how its shoulder and its elbow are turned, for the one ahead and the other. */
const arms = (
  ahead: readonly [number, number],
  behind: readonly [number, number],
): Pose => ({
  farArm: { turn: ahead[0] },
  farHand: { turn: ahead[1] },
  nearArm: { turn: behind[0] },
  nearHand: { turn: behind[1] },
})
/** Elbows out, and hands on hips. */
const AKIMBO = arms([-1.05, 2.05], [1.05, -2.05])
/** One hand over its own head. The other is for somebody else. */
const COVERS = join(arms([0, 0], [2.3, 1.75]), {
  farHand: { wide: 0.3, tall: 0.18 },
})

const curls = (turn: number): Pose => ({
  farCurl: { turn: -turn },
  nearCurl: { turn },
})

/** Its neck has slid in, so much of each piece of it, and its head sits so deep. */
const slid = (c: number, b: number, a: number, head: number): Pose => ({
  neckC: { y: (PIECE - 2) * c },
  neckB: { y: (PIECE - 2) * b },
  neckA: { y: 54 * a },
  head: { y: head },
})
const FLAT = { wide: 0.3, tall: -0.36 }
const flat = (more = 0): Pose => ({
  gown: { wide: FLAT.wide + more, tall: FLAT.tall - more },
  ruff: { y: 25 + 66 * more, wide: 0.12 },
  farArm: { y: 13 },
  nearArm: { y: 13 },
  nearFoot: { x: -12 },
  farFoot: { x: 12 },
})
const PROUD = join(AKIMBO, curls(0), {
  head: { turn: -0.06 },
  neckA: { turn: -0.02 },
})
const DUCKED = join(slid(1, 1, 1, 1), COVERS, curls(0.3), flat(), {
  // Folded down, and held there.
  spike: { turn: -1.9, y: 5 },
})
const SHUT = join(DUCKED, flat(0.07), {
  head: { y: 24, tall: -0.5, wide: -0.2 },
  nearArm: { turn: 2.2 },
  nearHand: { turn: 2.25 },
})

/** How long ago each of them turned round: nothing in the rules tells. */
const turned = new WeakMap<Foe, { facing: Direction; at: number }>()
const TURN_STEPS = 16
/** From 1, just as it has turned round, to 0. */
const turningOf = (foe: Foe, time: number) => {
  const known = turned.get(foe)
  if (known?.facing !== foe.facing) {
    turned.set(foe, { facing: foe.facing, at: known ? time : time - 999 })
  }
  const since = time - (turned.get(foe)?.at ?? time)
  return clamp(1 - since / TURN_STEPS, 0, 1)
}

/** Comes and goes within these steps, softly. */
const during = (at: number, from: number, to: number, soft = 10) =>
  clamp((at - from) / soft, 0, 1) * clamp((to - at) / soft, 0, 1)

/** So far it goes with both feet. */
const STRIDE = 92
/** It boasts, and grows by a notch, once in so many steps. */
const HABITS = 400

/** What it does of its own accord while nobody thunders. */
const preens = (time: number): Pose => {
  const at = time % HABITS
  // So high it is. No: so high.
  const boasts = during(at, 60, 190, 14)
  const higher = during(at, 125, 190, 8)
  const talks = boasts * (0.5 + 0.5 * Math.sin(at * 0.55))
  // And it could be higher still.
  const grows = during(at, 270, 350, 16)
  // So long a neck is never quite still: each piece of it comes after the one below.
  const sways = (late: number) => Math.sin(time * 0.05 - late)
  // It takes a breath before it says how high, and stretches with its hand.
  const dips = during(at, 46, 64, 8) + during(at, 256, 276, 9)
  const stretch = boasts * 0.004 + higher * 0.006 + grows * 0.004 - dips * 0.07
  return {
    farArm: { turn: boasts * (-1.35 - higher * 0.45) },
    farHand: { turn: boasts * (-1.75 - 0.2 * Math.sin(at * 0.3)) },
    mouth: { tall: talks * 0.7, wide: -talks * 0.15 },
    head: {
      turn:
        -boasts * 0.1 -
        higher * 0.1 -
        grows * 0.24 +
        sways(3.2) * 0.07 +
        dips * 0.16,
      y: -grows * 3,
      // Only its neck gets longer.
      tall: 1 / (1 + stretch) ** 3 - 1,
    },
    neckA: { turn: sways(0) * 0.022, tall: stretch },
    neckB: { turn: sways(0.9) * 0.04, y: -grows * 3, tall: stretch },
    neckC: { turn: sways(1.8) * 0.06, y: -grows * 4, tall: stretch },
    gown: {
      wide: -grows * 0.06 + dips * 0.07,
      tall: grows * 0.05 - dips * 0.07,
    },
    ruff: { y: -grows * 3 + dips * 5 },
    nearCurl: { turn: grows * 0.3 },
    farCurl: { turn: -grows * 0.3 },
  }
}

/** It is as if somebody walked a ladder across the room: from corner to corner. */
const walks = (walked: number): Pose => {
  const phase = (walked / STRIDE) * Math.PI * 2
  const rock = Math.sin(phase)
  const after = (late: number) => Math.sin(phase - late)
  const lift = (way: number) => Math.max(0, way * rock) * 7
  return {
    all: { turn: rock * 0.035, y: -Math.abs(rock) * 2.5 },
    gown: { turn: -rock * 0.05 },
    ruff: { turn: rock * 0.05 },
    nearFoot: { x: -Math.cos(phase) * 9, y: -lift(1) },
    farFoot: { x: Math.cos(phase) * 9, y: -lift(-1) },
    neckA: { turn: -after(0.5) * 0.045 },
    neckB: { turn: -after(1.2) * 0.05 },
    neckC: { turn: -after(1.9) * 0.06 },
    head: { turn: after(2.4) * 0.1 },
    nearHand: { turn: after(1) * 0.08 },
    farHand: { turn: after(1) * 0.08 },
  }
}

/** The arm that points, as an angle from where it hangs down. */
const aims = (foe: Foe, time: number): Pose => {
  const way = pointsAt(foe)
  if (way === null) return {}
  const { mood, moodSteps } = foe
  const isSet = mood === "strike" || moodSteps >= SET_AT
  const turn =
    Math.atan2(Math.sin(way), Math.cos(way) * foe.facing) - Math.PI / 2
  // That one! That one! And then it only points.
  const jab = isSet
    ? 0
    : Math.max(0, Math.sin((moodSteps - DUCKED_AT - 6) * 0.45)) ** 2
  const strain = isSet ? Math.sin(time * 1.9) * 0.02 : 0
  return {
    farArm: { turn: turn + jab * 0.3 + strain },
    farHand: { turn: -jab * 0.7 },
  }
}

const winds = (foe: Foe, time: number): Pose => {
  const { moodSteps, attack } = foe
  if (attack !== "") {
    const since = moodSteps - STARTS_AT
    const whip = Math.exp(-since / 13) * Math.sin(since * 0.75)
    const wave = moodSteps < SHUTS_AT ? Math.sin(since * 0.7) * 0.28 : 0
    return {
      neckA: { turn: whip * 0.1 },
      neckB: { turn: -whip * 0.2 },
      neckC: { turn: whip * 0.3 },
      head: { x: Math.sin(time * 1.7) * 1.2 },
      nearArm: { turn: wave },
      farArm: { turn: wave },
    }
  }
  // The arm that is going to point goes up as it slides in.
  if (moodSteps < DUCKED_AT && pointsAt(foe) === null) {
    const up = clamp((moodSteps - SLIDES_AT) / 6, 0, 1)
    return moodSteps < SLIDES_AT ? {} : { farArm: { turn: -1 - up } }
  }
  // Its eyes look over its ruff, and it shivers so that the copper rings.
  const fear = clamp((moodSteps - DUCKED_AT) / (SHUTS_AT - DUCKED_AT), 0, 1)
  const shiver = Math.sin(time * 1.6) * (0.5 + fear)
  const peep = moodSteps < SHUTS_AT ? Math.sin(moodSteps * 0.24) * 1.5 : 0
  return join(aims(foe, time), {
    head: { x: shiver * 0.8, y: peep },
    gown: { wide: fear * 0.07 + shiver * 0.008, tall: -fear * 0.13 },
    ruff: { y: fear * 8, x: -shiver * 0.7 },
  })
}

const isHeaving = (moodSteps: number) =>
  during(moodSteps, STUCK_AT + 4, COMES_LOOSE_AT, 5)
const rests = (foe: Foe, time: number): Pose => {
  const { moodSteps, attack } = foe
  if (attack !== "") {
    const swings = clamp((moodSteps - LIES_AT) / 8, 0, 1)
    const left = Math.exp(-moodSteps / 70)
    const swing = Math.sin(moodSteps * 0.13) * swings
    return {
      neckB: { turn: swing * 0.05 },
      neckC: { turn: swing * (0.06 + 0.16 * left) },
      head: { turn: swing * (0.1 + 0.25 * left) },
      nearHand: { turn: swing * 0.15 },
      farHand: { turn: swing * 0.15 },
    }
  }
  if (moodSteps < COMES_LOOSE_AT) {
    // Three tugs at its own chin, and each is harder.
    const heaves = isHeaving(moodSteps)
    const tug = Math.max(0, Math.sin((moodSteps - STUCK_AT) * 0.47)) ** 0.7
    const hard = 0.6 + (moodSteps - STUCK_AT) * 0.02
    const looks = during(moodSteps, PEEKS_AT, STUCK_AT + 6, 4)
    return {
      head: {
        y: -tug * 7 * heaves * hard,
        turn: looks * Math.sin(moodSteps * 0.42) * 0.3 - tug * heaves * 0.12,
        x: looks * Math.sin(moodSteps * 0.42) * 4,
      },
      neckA: { tall: tug * 0.06 * heaves * hard, turn: 0.05 * heaves },
      gown: { tall: tug * 0.07 * heaves, wide: -tug * 0.05 * heaves },
      ruff: { y: -tug * 4 * heaves },
      nearArm: { turn: tug * 0.16 * heaves },
      farArm: { turn: -tug * 0.16 * heaves },
    }
  }
  // It dusts itself off, and pants while nobody looks.
  const pant = Math.sin(time * 0.42)
  const dusts = during(moodSteps, COMES_LOOSE_AT + 10, 88, 5)
  return {
    nearHand: { turn: dusts * Math.sin(moodSteps * 0.9) * 0.45 },
    gown: { wide: pant * 0.025, tall: -pant * 0.015 },
    ruff: { y: pant },
  }
}

const shudders = ({ attack, moodSteps }: Foe): Pose => {
  if (attack === "") return {}
  // It is shaped like what has struck it, now one way and now the other.
  const way = Math.floor(moodSteps / 3) % 2 ? 1 : -1
  return {
    neckA: { turn: way * 0.3 },
    neckB: { turn: -way * 0.75 },
    neckC: { turn: way * 0.85 },
    head: { turn: -way * 0.4 },
    nearArm: { turn: way * 0.3 },
    farArm: { turn: way * 0.3 },
  }
}

/** Each blow knocks a bit of its neck in, and that springs up again, too far. */
const isHurt = (foe: Foe): Pose => {
  const hurt = feel(foe)
  const back = recoil(foe, hurt)
  const rings = rattle(foe, hurt, 1.7)
  // Little of it is left to be knocked in while it lies there, or is stuck.
  const isShort = foe.mood !== "idle"
  const shuts = isShort ? back * 0.15 : back
  return {
    gown: { wide: back * 0.06, tall: -back * 0.05 },
    neckA: { turn: -back * 0.05 + rings * 0.03 },
    neckB: { y: shuts * 24, turn: -rings * 0.05 },
    neckC: { y: shuts * 34, turn: rings * 0.08 },
    head: { turn: -back * 0.2 },
    spike: { turn: rings * 0.6 },
    nearCurl: { turn: -back * 1.1 },
    farCurl: { turn: back * 1.1 },
    nearArm: { turn: shuts * 0.55 },
    farArm: { turn: -shuts * 0.55 },
  }
}

const moves = (foe: Foe, time: number, walked: number): Pose[] => {
  switch (foe.mood) {
    case "idle":
      return [walks(walked), preens(time)]
    case "windup":
      return [winds(foe, time)]
    case "strike":
      return [shudders(foe), aims(foe, time)]
    case "rest":
      return [rests(foe, time)]
  }
}

const sum = (poses: readonly Pose[]): Pose => {
  const all: Record<string, Record<string, number>> = {}
  for (const pose of poses) {
    for (const [name, place] of Object.entries(pose)) {
      const own = (all[name] ??= {})
      for (const [key, value] of Object.entries(place)) {
        own[key] = (own[key] ?? 0) + value
      }
    }
  }
  return all
}

const ARM = { late: 0.12, points: Math.PI / 2 }
const hands = {
  looks: { idle: fist, open, point },
}

/** A lightning rod: all neck, with its nose up where the weather is. */
const figure: FoeGlass = {
  scale: SCALE,
  tells: true,
  trick: ["neckC"],
  // Of metal, from top to toe.
  gives: 0.35,
  parts: {
    nearFoot: { at: [-20, 0], glass: foot },
    farFoot: { at: [18, 0], glass: foot },
    neckA: {
      at: [0, HIPS],
      late: 0.03,
      looks: { idle: piece(14, -10), "strike struck": piece(14, -10, true) },
    },
    neckB: {
      on: "neckA",
      at: [0, -PIECE],
      isBehind: true,
      late: 0.07,
      looks: { idle: piece(11, 1), "strike struck": piece(11, 1, true) },
    },
    neckC: {
      on: "neckB",
      at: [0, -PIECE],
      isBehind: true,
      late: 0.1,
      looks: { idle: piece(8, 2), "strike struck": piece(8, 2, true) },
    },
    head: {
      nods: 0.08,
      on: "neckC",
      at: [0, -PIECE],
      late: 0.08,
      looks: {
        idle: ball(BRASS, BRASS_DEEP, BRASS_HIGH),
        "strike struck": ball("#fff0a8", BRASS, "#ffffff"),
        "rest struck": ball(SOOTY, "#2c1a5a", "#e0c8f0"),
      },
    },
    spike: { on: "head", at: [0, -30], late: 0.25, glass: spike },
    eyes: {
      on: "head",
      blinks: true,
      gazes: 8,
      wears: by({
        hears: "wide",
        points: "wide",
        shut: "shut",
        startled: "wide",
        cringes: "shut",
        struck: "wide",
        dazed: "dazed",
        peeks: "wide",
        tugs: "shut",
      }),
      looks: {
        idle: lamps(EYES, "sly"),
        wide: lamps(EYES, "wide"),
        shut: lamps(EYES, "shut"),
        dazed: lamps(EYES, "dazed"),
      },
    },
    mouth: {
      on: "head",
      at: [8, 21],
      wears: by({
        hears: "gasp",
        points: "gasp",
        shut: "grit",
        startled: "gasp",
        cringes: "grit",
        struck: "grit",
        dazed: "lolling",
        peeks: "gasp",
        tugs: "grit",
      }),
      looks: { idle: [smirk], gasp: [gasp], grit, lolling },
    },
    nearCurl: {
      on: "head",
      at: [5, 13],
      late: 0.3,
      points: Math.PI,
      glass: curl(flipped(CURL)),
    },
    farCurl: {
      on: "head",
      at: [9, 13],
      late: 0.3,
      points: 0,
      glass: curl(CURL),
    },
    gown: { glass: gown },
    ruff: { at: [0, -65], glass: ruff },
    farArm: { at: [25, SHOULDER_Y], ...ARM, glass: upperArm },
    farHand: {
      on: "farArm",
      at: [0, UPPER],
      ...ARM,
      ...hands,
      wears: (foe) => {
        const act = actOf(foe)
        if (act === "points" || (act === "shut" && foe.mood === "windup"))
          return "point"
        return by({
          hears: "open",
          shut: "point",
          startled: "open",
          cringes: "open",
          struck: "open",
          dazed: "open",
          tugs: "open",
          peeks: "open",
        })(foe)
      },
    },
    nearArm: { at: [-25, SHOULDER_Y], ...ARM, glass: upperArm },
    nearHand: {
      on: "nearArm",
      at: [0, UPPER],
      ...ARM,
      ...hands,
      wears: by({
        hears: "open",
        shut: "open",
        startled: "open",
        cringes: "open",
        struck: "open",
        dazed: "open",
        tugs: "open",
        peeks: "open",
      }),
    },
  },
  poses: {
    // It looks down on all others.
    idle: { pose: PROUD, steps: 16, ease: overshoot },
    windup: {
      // What was that? It stands on its toes, and its arms are stiff.
      pose: join(PROUD, arms([-0.9, -0.05], [0.9, 0.05]), curls(-0.5), {
        neckB: { y: -4 },
        neckC: { y: -5 },
        head: { turn: -0.3, y: -3 },
        gown: { wide: -0.1, tall: 0.07 },
        ruff: { y: -5 },
      }),
      steps: 5,
      ease: easeOut,
      next: [
        // It shuts like a telescope: one, two, three.
        {
          after: SLIDES_AT,
          pose: join(slid(1, 0, 0, 4), arms([0, -1.2], [1.2, 1.2])),
          steps: 4,
          ease: easeIn,
        },
        {
          after: SLIDES_AT + 4,
          pose: join(slid(1, 1, 0, 8), arms([0, -1], [1.9, 1.2])),
          steps: 4,
          ease: easeIn,
        },
        {
          after: SLIDES_AT + 8,
          pose: join(DUCKED, flat(0.1)),
          steps: 5,
          ease: easeIn,
        },
        {
          after: SLIDES_AT + 13,
          pose: join(DUCKED, { all: { turn: -0.03 } }),
          steps: 9,
          ease: overshoot,
        },
        // It has found one, and leans away from it as far as it can.
        {
          after: SET_AT,
          pose: join(DUCKED, flat(0.02), {
            all: { turn: -0.1, x: -4 },
          }),
          steps: 7,
          ease: overshoot,
        },
        { after: SHUTS_AT, pose: SHUT, steps: 4, ease: thump },
      ],
    },
    "windup startled": {
      pose: join(PROUD, arms([-2.3, -0.4], [2.3, 0.4]), curls(-0.9), {
        neckB: { y: 2, tall: 0.07 },
        neckC: { y: 1, tall: 0.1 },
        head: { turn: -0.2, y: -2 },
        gown: { wide: -0.14, tall: 0.08 },
        ruff: { y: -5 },
      }),
      steps: 9,
      ease: overshoot,
      next: [
        {
          after: SHUTS_AT,
          pose: join(PROUD, arms([-2.75, -1.6], [2.75, 1.6]), curls(0.15), {
            neckB: { y: 5 },
            neckC: { y: 8 },
            head: { turn: 0.2, y: 6 },
            gown: { wide: 0.1, tall: -0.1 },
            ruff: { y: 5 },
          }),
          steps: 4,
          ease: thump,
        },
      ],
    },
    strike: {
      pose: join(SHUT, flat(0.12)),
      steps: 2,
      next: [
        // The thunder throws it into the air, as flat as it is.
        {
          after: 3,
          pose: join(SHUT, {
            all: { y: -19, turn: 0.07 },
            nearFoot: { y: 9, turn: 0.5 },
            farFoot: { y: 6, turn: 0.7 },
            gown: { wide: 0.16, tall: -0.2 },
          }),
          steps: 4,
          ease: easeOut,
        },
        { after: 8, pose: join(SHUT, flat(0.05)), steps: 5, ease: thump },
      ],
    },
    "strike struck": {
      pose: join(PROUD, arms([-2.0, -0.5], [2.0, 0.5]), curls(-1), {
        head: { wide: 0.08, tall: 0.05 },
      }),
      steps: 2,
    },
    rest: {
      pose: join(SHUT, { farArm: { turn: -1.3 }, farHand: { turn: 0.3 } }),
      steps: 2,
      next: [
        // Is it over? One piece of its neck comes out, and no more.
        {
          after: PEEKS_AT,
          pose: join(slid(1, 0.9, 0, -24), arms([-1.3, 0.2], [1.3, -0.2]), {
            spike: { turn: 0.5 },
            gown: { wide: 0.08, tall: -0.08 },
            ruff: { y: 5 },
          }),
          steps: 11,
          ease: easeOut,
        },
        {
          after: STUCK_AT,
          pose: join(slid(1, 0.9, 0, -24), arms([-1.7, -1.1], [1.7, 1.1]), {
            spike: { turn: 0.5 },
            gown: { wide: 0.08, tall: -0.08 },
            ruff: { y: 5 },
          }),
          steps: 5,
          ease: easeIn,
        },
        {
          after: STUCK_AT + 5,
          pose: join(slid(1, 0.9, 0, -24), arms([-2.7, -0.55], [2.7, 0.55]), {
            spike: { turn: 0.3 },
            gown: { wide: 0.06, tall: -0.05 },
            ruff: { y: 3 },
          }),
          steps: 6,
          ease: easeOut,
        },
        // Pop.
        {
          after: COMES_LOOSE_AT,
          pose: join(PROUD, arms([-2, -0.3], [2, 0.3]), curls(-0.4), {
            neckB: { y: -4 },
            neckC: { y: -4 },
            gown: { wide: -0.1, tall: 0.08 },
            ruff: { y: -5 },
          }),
          steps: 7,
          ease: overshoot,
        },
        // It was never afraid.
        {
          after: COMES_LOOSE_AT + 9,
          pose: join(PROUD, { head: { turn: -0.22 }, neckA: { turn: -0.05 } }),
          steps: 12,
          ease: overshoot,
        },
      ],
    },
    // Its neck has gone soft.
    "rest struck": {
      pose: join(arms([-1.3, -0.2], [1.3, 0.2]), curls(0.4), {
        neckA: { turn: -0.1 },
        neckB: { turn: 0.25 },
        neckC: { turn: 0.3 },
        head: { turn: 0.2 },
      }),
      steps: 5,
      next: [
        {
          after: FALLS_AT,
          pose: join(arms([-0.8, 0.1], [0.85, -0.1]), curls(1.0), {
            neckA: { turn: -0.2, y: 6 },
            neckB: { turn: 1.2, y: 4 },
            neckC: { turn: 1.45, y: 6 },
            head: { turn: 0.15, y: 2 },
            gown: { wide: 0.1, tall: -0.1 },
            ruff: { y: 7 },
          }),
          steps: 15,
          ease: thump,
        },
        // It lifts its own head up, which doesn't stay there.
        {
          after: LIFTS_AT,
          pose: join(arms([-2.05, -0.5], [1.05, -2.05]), curls(0.6), {
            neckA: { turn: -0.12, y: 4 },
            neckB: { turn: 0.75, y: 4 },
            neckC: { turn: 0.85, y: 6 },
            head: { turn: -0.7 },
            gown: { wide: 0.04, tall: -0.04 },
            ruff: { y: 4 },
          }),
          steps: 20,
          ease: creep,
        },
        {
          after: DROPS_AT,
          pose: join(arms([-1, -0.1], [1.05, -2.05]), curls(0.9), {
            neckA: { turn: -0.2, y: 6 },
            neckB: { turn: 1.2, y: 4 },
            neckC: { turn: 1.45, y: 6 },
            head: { turn: 0.15 },
            gown: { wide: 0.08, tall: -0.08 },
            ruff: { y: 6 },
          }),
          steps: 11,
          ease: thump,
        },
        {
          after: STRUCK_STEPS - GETS_UP_STEPS,
          pose: join(PROUD, {
            neckA: { turn: -0.15, y: 6 },
            neckB: { turn: 0.6 },
            neckC: { turn: 0.6 },
            head: { turn: -0.5 },
          }),
          steps: 10,
          ease: easeIn,
        },
      ],
    },
  },
  stirs({ foe, time, walked }) {
    const turning = turningOf(foe, time)
    return sum([
      ...moves(foe, time, walked),
      isHurt(foe),
      {
        all: { wide: -0.4 * turning ** 2 },
        neckB: { turn: -0.1 * turning },
        neckC: { turn: -0.16 * turning },
        head: { turn: 0.24 * turning },
      },
    ])
  },
  glow: { color: "#2a8a8a", floor: "#8ae8c0" },
  splinters: [GREEN, BRASS, BRASS_HIGH, GREEN_HIGH],
}

const finer = (glass: Glass): Glass => {
  const all = (values: readonly number[]) => values.map((one) => one * FINE)
  return glass.map(({ points, outer, inner, cut, painted, ...shape }) => ({
    ...shape,
    points: all(points),
    ...(outer !== undefined && { outer: outer * FINE }),
    ...(inner !== undefined && { inner: inner * FINE }),
    ...(cut && { cut: (x: number, y: number) => cut(x / FINE, y / FINE) }),
    ...(painted && {
      painted: {
        ...painted,
        ...(painted.round && { round: painted.round * FINE }),
        strokes: painted.strokes?.map((stroke) => ({
          ...stroke,
          points: all(stroke.points),
          width: all(stroke.width),
          soft: stroke.soft * FINE,
        })),
      },
    }),
  }))
}
const farther = (pose: Pose): Pose =>
  Object.fromEntries(
    Object.entries(pose).map(([name, { x, y, ...place }]) => [
      name,
      {
        ...place,
        ...(x !== undefined && { x: x * FINE }),
        ...(y !== undefined && { y: y * FINE }),
      },
    ]),
  )
const fine = ({ parts, poses, stirs, ...glass }: FoeGlass): FoeGlass => ({
  ...glass,
  parts: Object.fromEntries(
    Object.entries(parts).map(([name, part]) => {
      const { glass: own, looks, at = [0, 0] } = part
      return [
        name,
        {
          ...part,
          at: [at[0] * FINE, at[1] * FINE],
          ...(own && { glass: finer(own) }),
          ...(looks && {
            looks: Object.fromEntries(
              Object.entries(looks).map(([look, one]) => [look, finer(one)]),
            ),
          }),
        },
      ]
    }),
  ),
  poses: Object.fromEntries(
    Object.entries(poses).map(([name, { pose, next, ...how }]) => [
      name,
      {
        ...how,
        pose: farther(pose),
        next: next?.map((key) => ({ ...key, pose: farther(key.pose) })),
      },
    ]),
  ),
  stirs: stirs && ((moment) => farther(stirs(moment))),
})

export const rodomontade = fine(figure)
