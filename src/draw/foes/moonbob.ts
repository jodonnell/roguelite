import type { Foe } from "@/src/sim/foes/foe"
import {
  ACROSS_STEPS,
  HOLD_STEPS,
  LAST_SIGN,
  STARTS,
  WINDUP_STEPS,
} from "@/src/sim/foes/moonbob"
import { clamp01, smoothFrom } from "../between"
import { between, line, ring, round, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { easeOut, overshoot, swingOver } from "../pose"
import type { FoeGlass } from "./figure"
import { flinchOf, rattle, STIFF, winceOf } from "./flinch"
import { together } from "./together"
import { lamps } from "./lamps"
import { NO_LEAD } from "./pieces"

const MOON = "#ffe08a"
const MOON_DEEP = "#b04a7a"
const MOON_HIGH = "#fffbd8"
/** What of the moon is only seen while it is full. */
const HONEY = "#ffc45e"
const HOLE = "#dd9a5a"
const BLUSH = "#ffa86a"
const LIP = "#a8506a"
const CAP = "#4a62d8"
const CAP_DEEP = "#2a1470"
const CAP_HIGH = "#b0d0ff"
const STRIPE = "#dce8ff"
const WOOL = "#f8ecd0"
const WOOL_DEEP = "#9a6a9a"
const WOOL_HIGH = "#ffffff"
const TONGUE = "#d8689a"
const NIGHT = "#1c0e40"

/** The middle of it, over its foot. */
const MIDDLE = -94
const FAR = 77
const SHUTS_AT = WINDUP_STEPS - HOLD_STEPS - 8
const SIGNS_AT = WINDUP_STEPS - LAST_SIGN
/** It has swallowed all that night, and then it is full of it. */
const WAXES_AT = SHUTS_AT + 8
/** Up there on the other side it finds out that it has to go back. */
const TURNS_AT = ACROSS_STEPS - 20
const DRAGGED_AT = ACROSS_STEPS + 12
const SICK_AT = ACROSS_STEPS + 22
/** It wanes as soon as it has swung, and for so long something is left of that. */
const WANES = 22
/** After it has come to itself, it is awake for a little. */
const DROWSY = 54
/** In its sleep it peeps so often, for so long. */
const PEEP_EVERY = 430
const PEEP_STEPS = 64

const wool = { deep: WOOL_DEEP, high: WOOL_HIGH }
const felt = { deep: CAP_DEEP, high: CAP_HIGH }
const gold = { deep: MOON_DEEP, high: MOON_HIGH }

/** An old hole of a moon, with its shadow above and its light below. */
const hole = (x: number, y: number, r: number) => [
  spot(round(x, y, r, r * 0.84), HOLE, { strength: 0.75 }),
  line(ring(x, y, r * 0.92, r * 0.76, 2.9, 5.6), r * 0.26, {
    paint: LIP,
    strength: 0.55,
  }),
  line(ring(x, y, r * 1.06, r * 0.92, 0.2, 2.4), r * 0.2, {
    paint: "light",
    strength: 0.8,
  }),
]

/** Long strokes of a brush that follow its back. */
const sweeps = (from: number, to: number, count = 4) =>
  between(
    ring(0, 0, FAR - 5, FAR - 5, from, to),
    ring(-3, 0, FAR - 27, FAR - 24, from, to),
    count,
    (points) => line(points, 1.7, { paint: HOLE, strength: 0.5 }),
  )

/** All of it but its jaw: a crescent, and the face is where it is hollow. */
const moon = (color: string, light: number): Glass => [
  {
    points: [
      // From the tip over its brow along its back to its cheek.
      ...ring(0, 0, FAR, FAR, -0.95, -Math.PI * 2 + 2.25),
      -34,
      68,
      -17,
      62,
      -5,
      50,
      6,
      37,
      17,
      31,
      // Lip, nose and brow.
      29,
      27,
      32,
      20,
      26,
      12,
      35,
      8,
      54,
      7,
      60,
      0,
      54,
      -8,
      37,
      -15,
      25,
      -28,
      27,
      -44,
      36,
      -56,
    ],
    colors: [color],
    light,
    outer: 7,
    painted: {
      ...gold,
      round: 34,
      relief: 0.95,
      hatch: 0.1,
      strokes: [
        ...sweeps(-3.5, -5.0),
        ...hole(-50, 8, 11),
        ...hole(-36, 38, 7.5),
        ...hole(-58, -16, 5),
        ...hole(-28, 12, 4),
        // Its cheek, its nostril, and the crease that it smiles with.
        spot(round(3, 20, 13, 10), BLUSH, { strength: 0.7 }),
        line([43, 4, 47, 1, 51, 3], 2.6, { paint: LIP }),
        line([14, 22, 9, 30, 2, 34], 2.4, { paint: LIP, strength: 0.7 }),
        wash([40, -8, 52, -3], 5, 0.7, "light"),
      ],
    },
  },
]

/** Where its jaw is hinged. */
const HINGE = [-24, 44] as const
const fromHinge = (points: readonly number[]) =>
  points.map((value, i) => value - HINGE[i % 2])

/** The lower tip of the crescent, which is its chin. */
const jaw = (color: string, light: number): Glass => [
  {
    points: fromHinge([
      34, 33, 18, 30, -6, 24, -30, 26, -46, 40, -49, 56, -41, 65, -22, 74, 0,
      77, 22, 74, 40, 66, 52, 54, 38, 55, 29, 50, 27, 42,
    ]),
    colors: [color],
    light,
    outer: 7,
    painted: {
      ...gold,
      round: 24,
      relief: 0.95,
      hatch: 0.1,
      strokes: [
        ...hole(6 - HINGE[0], 60 - HINGE[1], 5),
        line(fromHinge([20, 54, 25, 57, 31, 57]), 2.4, { paint: LIP }),
        wash(fromHinge([26, 37, 31, 37]), 4, 0.6, "light"),
      ],
    },
  },
]

/** All the night is in there. */
const gullet: Glass = [
  {
    points: round(0, 0, 25, 21),
    colors: [NIGHT],
    light: 0.45,
    outer: 4,
    painted: {
      deep: "#0c0628",
      high: "#3a2490",
      round: 18,
      strokes: [
        [9, -8, 2.6],
        [-3, -11, 1.7],
        [14, 3, 1.8],
        [2, 1, 1.5],
      ].map(([x, y, r]) => spot(round(x, y, r), MOON_HIGH, { strength: 1 })),
    },
  },
]

const tongue: Glass = [
  {
    points: [-10, -6, 2, -8, 11, -3, 14, 8, 12, 21, 5, 26, -2, 21, -3, 8],
    colors: [TONGUE],
    light: 1.1,
    outer: 4,
    painted: {
      deep: "#6a1e6a",
      high: "#ffc8d0",
      round: 8,
      strokes: [line([3, -2, 6, 8, 5, 18], 2.2, { paint: "#8a2a6a" })],
    },
  },
]

/** The rest of it, which is dark to us until it waxes. */
const full: Glass = [
  {
    points: round(0, 0, FAR),
    colors: [HONEY],
    light: 1.3,
    outer: 7,
    painted: {
      ...gold,
      round: 30,
      relief: 0.8,
      hatch: 0.08,
      strokes: [
        ...hole(56, 28, 8),
        ...hole(44, 44, 5),
        ...hole(54, -26, 6),
        ...between(
          ring(0, 0, FAR - 6, FAR - 6, -0.7, 0.9),
          ring(0, 0, FAR - 17, FAR - 17, -0.5, 0.7),
          3,
          (points) => line(points, 1.7, { paint: HOLE, strength: 0.6 }),
        ),
      ],
    },
  },
]

/** Its own light, which swells behind it. */
const beam: Glass = [
  {
    points: round(0, 0, FAR + 2),
    colors: [MOON],
    light: 1.5,
    outer: NO_LEAD,
    painted: { deep: MOON, high: MOON_HIGH, round: 20 },
  },
]

/** What the eye still sees of where it was: thinner moons, one after the other. */
const trail: Glass = [
  { far: -98, r: 44, color: LIP },
  { far: -68, r: 56, color: HOLE },
  { far: -36, r: 67, color: HONEY },
].map(({ far, r, color }): Shape => ({
  points: [
    ...ring(far, 0, r, r, -1.75, -Math.PI * 2 + 1.75),
    ...ring(far + r * 0.34, 0, r * 0.98, r * 0.94, 2.1, 4.18),
  ],
  colors: [color],
  light: 1.25,
  outer: NO_LEAD,
  painted: { deep: color, high: MOON_HIGH, round: 12, relief: 0.5 },
}))

/** Its cheek, full of breath. */
const cheek: Glass = [
  {
    points: round(0, 0, 19, 16),
    colors: [BLUSH],
    light: 1.25,
    outer: 4,
    painted: {
      ...gold,
      round: 15,
      strokes: [wash([5, -8, 10, -5], 5, 0.8, "light")],
    },
  },
]

const EYE = {
  at: [[6, -12]],
  size: 16,
  color: "#9adcff",
  high: "#f4ffff",
  dark: NIGHT,
} as const

const lid = (points: readonly number[]): Shape => ({
  points,
  colors: [NIGHT],
  light: 0.3,
  outer: 2,
  painted: { deep: NIGHT, high: NIGHT },
})

const EYES = {
  /** A lid with its lashes, while it sleeps. */
  idle: [
    lid([
      -14, -16, -4, -8, 6, -6, 16, -10, 24, -18, 23, -8, 14, 0, 4, 2, -8, -3,
    ]),
    lid([19, -12, 31, -9, 30, -7, 20, -6]),
  ],
  /** Shut as tight as it can, as it yawns. */
  tight: [
    lid([
      -15, 0, -11, -11, 0, -18, 12, -17, 21, -8, 23, 0, 16, -7, 9, -10, 0, -10,
      -8, -5,
    ]),
    lid([-16, -14, -9, -20, 0, -23, 2, -21, -7, -17]),
  ],
  peeps: lamps({ ...EYE, size: 13 }, "tired"),
  wide: lamps({ ...EYE, size: 19 }, "wide"),
  glares: lamps(EYE, "sly"),
  angry: lamps({ ...EYE, size: 18 }, "angry"),
  dazed: lamps({ ...EYE, size: 17 }, "dazed"),
} satisfies Record<string, Glass>

/** Where it is in the round of its sleep. No two of them snore alike. */
const sleptFor = ({ moodSteps, id }: Foe) => (moodSteps + id * 97) % PEEP_EVERY
/** From then on it is half awake, as its own snort has woken it. */
const SNORTS_AT = PEEP_EVERY - PEEP_STEPS

const peeps = (foe: Foe) => foe.moodSteps < DROWSY || sleptFor(foe) >= SNORTS_AT

const eyesOf = (foe: Foe): keyof typeof EYES => {
  const { mood, moodSteps, isAsleep } = foe
  const winced = winceOf(foe)
  if (winced) return winced === "shut" ? "tight" : "wide"
  if (isAsleep) return "idle"
  switch (mood) {
    case "idle":
      return peeps(foe) ? "peeps" : "idle"
    case "windup":
      if (moodSteps < STARTS + 5) return "wide"
      if (moodSteps < WAXES_AT + 2) return "tight"
      return moodSteps < SIGNS_AT ? "glares" : "angry"
    case "strike":
      if (moodSteps < TURNS_AT) return "angry"
      return moodSteps < SICK_AT ? "wide" : "tight"
    case "rest":
      return "dazed"
  }
}

/** It is cold up there at night. */
const cap: Glass = [
  {
    points: [
      -62, -34, -52, -60, -30, -80, 0, -89, 30, -84, 54, -70, 62, -56, 52, -46,
      36, -50, 6, -52, -28, -46, -48, -30,
    ],
    colors: [CAP],
    light: 1.12,
    outer: 7,
    painted: {
      ...felt,
      round: 22,
      strokes: [
        ...between(
          [-52, -48, -12, -66, 46, -58],
          [-34, -74, 0, -86, 42, -76],
          3,
          (points) => line(points, 5, { paint: STRIPE, width: [5] }),
        ),
        line([-46, -42, -36, -60, -18, -76], 2.4, { strength: 0.5 }),
        line([30, -54, 36, -68, 30, -82], 2.4, { strength: 0.5 }),
      ],
    },
  },
  {
    points: [
      -68, -28, -58, -43, -36, -55, -8, -62, 24, -60, 46, -51, 49, -41, 40, -36,
      8, -44, -24, -38, -48, -23, -60, -17,
    ],
    colors: [WOOL],
    light: 1.15,
    outer: 5.5,
    painted: {
      ...wool,
      round: 9,
      strokes: between(
        [-58, -40, -56, -32, -52, -24],
        [42, -50, 43, -45, 41, -39],
        10,
        (points) =>
          line(points, 2, { paint: WOOL_DEEP, width: [2], strength: 0.45 }),
      ),
    },
  },
]

/** Its end, which hangs down from its front. */
const tail: Glass = [
  {
    points: [
      -15, -8, 0, -15, 14, -9, 15, 4, 12, 18, 8, 32, 4, 42, -4, 42, -6, 30, -11,
      16, -15, 4,
    ],
    colors: [CAP],
    light: 1.12,
    outer: 6,
    painted: {
      ...felt,
      round: 10,
      strokes: [
        line([-14, 8, 0, 13, 14, 9], 5, { paint: STRIPE, width: [5] }),
        line([-9, 25, 2, 29, 10, 25], 4.4, { paint: STRIPE, width: [4.4] }),
      ],
    },
  },
]

const bobble: Glass = [
  {
    points: round(0, 7, 13),
    colors: [WOOL],
    light: 1.2,
    outer: 5.5,
    painted: {
      ...wool,
      round: 11,
      strokes: [
        line([-7, 4, -1, 0, 6, 3], 2, { paint: WOOL_DEEP, strength: 0.5 }),
        line([-6, 12, 1, 15, 7, 11], 2, { paint: WOOL_DEEP, strength: 0.5 }),
      ],
    },
  },
]

/** What is behind it, or has nothing in it, has no size. */
const NONE = { wide: -1, tall: -1 }
export const DARK = {
  full: { x: -50, wide: -0.72, tall: -0.45 },
  beam: NONE,
  cheek: NONE,
  tongue: NONE,
}

type Stirs = NonNullable<FoeGlass["stirs"]>
type Pose = ReturnType<Stirs>
type Moment = Parameters<Stirs>[0]

/** All of it, as it swings. */
export const FULL = {
  bob: { wide: 0.14, tall: 0.14 },
  beam: { wide: 0.1, tall: 0.1 },
  cheek: NONE,
  tongue: NONE,
}

/** How far it has swung to the side that it faces, as an angle of its rod. */
const swungTo = ({ x, y, homeX, homeY, facing }: Foe) =>
  2 *
  Math.atan2(Math.max(0, homeY - y), Math.abs(x - homeX)) *
  Math.sign((x - homeX) * facing)
/** So much it lies over as its rod does. */
const LIES_OVER = 0.65
/** From this speed on it leaves a trail, in pixels for each step. */
const SMEARS = 5

/** Struck in its sleep: its head goes back, its jaw rattles, and its cap is off for a moment. */
const isHurt = ({ foe, time }: Parameters<Stirs>[0]): ReturnType<Stirs> => {
  const flinch = flinchOf(foe, time, STIFF)
  if (!flinch) return {}
  const { much } = flinch
  const rattles = rattle(flinch, 1.5)
  return {
    bob: { x: -much * 7, wide: -much * 0.09, tall: much * 0.07 },
    moon: { turn: -much * 0.34 },
    jaw: { turn: Math.max(0, much) * 0.35 + rattles * 0.3 },
    cap: { y: -Math.max(0, much) * 17, turn: -much * 0.2 },
    eyes: { x: -much * 3 },
  }
}

/** It breathes so often until it snorts, each time louder. */
const BREATHS = 3
const BREATH = SNORTS_AT / BREATHS
const IN_FOR = BREATH * 0.64

/** How it snores now: in with its mouth wide open, out with a puff, and the snort at the end. */
const snoreAt = (at: number) => {
  if (at >= SNORTS_AT) {
    const since = at - SNORTS_AT
    const jumps = Math.exp(-since / 7) * Math.cos(since * 0.45)
    // It smacks its lips, and is off again.
    const smacks = smoothFrom(18, 24, since) * (1 - smoothFrom(52, 62, since))
    return { gapes: 0, puffs: 0, jumps, smacks }
  }
  const nth = Math.floor(at / BREATH)
  const part = at % BREATH
  const loud = 0.5 + (0.5 * nth) / (BREATHS - 1)
  // The last one only goes in, and in, and is stuck there.
  const isLast = nth === BREATHS - 1
  const shuts = isLast ? 0 : smoothFrom(IN_FOR, IN_FOR + 8, part)
  const gapes = smoothFrom(0, isLast ? BREATH - 20 : IN_FOR, part) * (1 - shuts)
  const out = (part - IN_FOR) / (BREATH - IN_FOR)
  const puffs = isLast || out < 0 ? 0 : Math.sin(out * Math.PI)
  return { gapes: gapes * loud, puffs: puffs * loud, jumps: 0, smacks: 0 }
}

const swings = ({ foe, time, ahead, down }: Moment): Pose => {
  const { mood, moodSteps } = foe
  const tilt = -swungTo(foe) * LIES_OVER
  const speed = Math.hypot(ahead, down)
  switch (mood) {
    case "idle": {
      const isUp = !foe.isAsleep && peeps(foe)
      // It has to settle first, and asleep its mood stands still.
      const settled = foe.isAsleep || moodSteps > DROWSY ? 1 : 0
      const at = foe.isAsleep ? time % PEEP_EVERY : sleptFor(foe)
      const snore = snoreAt(at)
      const [gapes, puffs, jumps, smacks] = [
        snore.gapes * settled,
        snore.puffs * settled,
        snore.jumps * settled,
        snore.smacks * settled,
      ]
      // Its jaw flaps as the air goes past it.
      const flaps = Math.sin(time * 0.9) * gapes * 0.05
      const chews = smacks * (0.1 + Math.sin(time * 0.42) * 0.1)
      return {
        bob: {
          wide: gapes * 0.05 - puffs * 0.03,
          tall: gapes * 0.06 - puffs * 0.05 + jumps * 0.06,
        },
        moon: {
          turn:
            tilt +
            Math.sin(time * 0.013) * 0.06 -
            gapes * 0.3 +
            puffs * 0.12 -
            jumps * 0.16 -
            (isUp ? 0.2 : 0),
        },
        jaw: { turn: gapes * 0.55 + flaps + chews + Math.max(0, jumps) * 0.1 },
        cap: {
          y: -gapes * 2 - Math.max(0, jumps) * 9,
          turn: puffs * 0.05,
        },
        // Each puff lifts its own bobble.
        tail: { turn: isUp ? 0 : -puffs * 0.9 - jumps * 0.4 },
        trail: NONE,
      }
    }
    case "windup": {
      const held = clamp01((moodSteps - SHUTS_AT - 8) / HOLD_STEPS)
      // It is all but bursting.
      const shiver = Math.sin(moodSteps * 1.7) * held
      return {
        bob: { wide: held * 0.012, tall: held * 0.012, x: shiver * 0.9 },
        moon: { turn: tilt },
        cheek: { wide: shiver * 0.06, tall: -shiver * 0.06 },
        tail: { turn: Math.sin(moodSteps * 0.5) * 0.06 },
        trail: NONE,
      }
    }
    case "strike": {
      const smear = clamp01((speed - SMEARS) / 5)
      const way = Math.atan2(down, ahead)
      // It is drawn long the way that it goes, and its face stays upright in that.
      const along = smear > 0 ? Math.atan(down / ahead) : 0
      // Its jaw and its cheeks shake in the wind.
      const shakes = Math.sin(moodSteps * 1.3) * smear
      return {
        bob: { turn: along, wide: smear * 0.13, tall: -smear * 0.14 },
        moon: { turn: tilt - along + smear * 0.16 * Math.sign(ahead) },
        jaw: { turn: shakes * 0.07 },
        cheek: { wide: shakes * 0.1, tall: -shakes * 0.1 },
        trail: {
          turn: way - along,
          wide: smear * 1.1 - 1,
          tall: smear > 0 ? 0 : -1,
        },
        tail: { turn: Math.sin(time * 0.6) * 0.1 },
      }
    }
    case "rest": {
      // It pants, and its head goes round.
      const worn = clamp01(moodSteps / WANES)
      const pants = Math.sin(moodSteps * 0.2)
      return {
        moon: { turn: tilt + Math.sin(moodSteps * 0.09) * 0.2 * worn },
        jaw: { turn: pants * 0.09 },
        tongue: { tall: pants * 0.12 },
        cap: { y: pants * 1.2 },
        trail: NONE,
      }
    }
  }
}

/** The moon, as large as a barn door, asleep on its rod. Full, it hurts. */
export const moonbob: FoeGlass = {
  scale: 1.25,
  tells: true,
  trick: ["cap"],
  hovers: () => true,
  // So large a thing hardly gives.
  gives: 0.5,
  parts: {
    bob: { at: [0, MIDDLE] },
    trail: {
      on: "bob",
      light: BLUSH,
      shine: 0.35,
      isLost: true,
      glass: trail,
    },
    beam: { on: "bob", light: MOON, shine: 0.9, isLost: true, glass: beam },
    moon: {
      on: "bob",
      late: 0.3,
      points: Math.PI / 2,
      looks: {
        idle: moon(MOON, 1.02),
        windup: moon("#fff0a8", 1.2),
        strike: moon("#fff0a8", 1.2),
        rest: moon("#e0c0a8", 0.9),
      },
    },
    full: {
      on: "moon",
      isBehind: true,
      isLost: true,
      looks: { idle: full },
      wears: ({ mood, moodSteps }) =>
        mood === "idle" ||
        (mood === "windup" && moodSteps < STARTS + 3) ||
        (mood === "rest" && moodSteps > WANES)
          ? undefined
          : "idle",
    },
    gullet: {
      on: "moon",
      at: [-1, 45],
      isBehind: true,
      isLost: true,
      glass: gullet,
    },
    jaw: {
      on: "moon",
      at: HINGE,
      isBehind: true,
      looks: {
        idle: jaw(MOON, 1.02),
        windup: jaw("#fff0a8", 1.2),
        strike: jaw("#fff0a8", 1.2),
        rest: jaw("#e0c0a8", 0.9),
      },
    },
    tongue: {
      on: "jaw",
      at: [44, -8],
      late: 0.5,
      hangs: true,
      isLost: true,
      glass: tongue,
    },
    cheek: { on: "moon", at: [4, 20], isLost: true, glass: cheek },
    eyes: { on: "moon", gazes: 3, looks: EYES, wears: eyesOf },
    cap: { on: "moon", late: 0.08, glass: cap },
    tail: {
      on: "cap",
      at: [44, -60],
      late: 0.45,
      hangs: true,
      glass: tail,
    },
    bobble: { on: "tail", at: [0, 40], late: 0.7, hangs: true, glass: bobble },
  },
  poses: {
    idle: {
      pose: {
        ...DARK,
        bob: { wide: -0.09, tall: -0.08 },
        moon: { turn: 0.12 },
        tail: { turn: -0.5 },
      },
      steps: 26,
    },
    windup: {
      // It starts up, wide awake.
      pose: {
        ...DARK,
        bob: { wide: -0.03, tall: 0.06 },
        moon: { turn: -0.14 },
        jaw: { turn: 0.16 },
        cap: { y: -5, turn: -0.1 },
        tail: { turn: -1.15 },
      },
      steps: 6,
      ease: overshoot,
      next: [
        {
          // It yawns, as only a moon can, and breathes in all the light there is.
          after: STARTS,
          pose: {
            bob: { x: -5, y: -6, tall: 0.03 },
            moon: { turn: -0.95 },
            full: { x: -34, wide: -0.42, tall: -0.2 },
            beam: NONE,
            cheek: NONE,
            tongue: { x: -12, y: -4, wide: 0.1, tall: 0.1 },
            jaw: { turn: 1.15 },
            gullet: { x: 15, y: 1, turn: 0.35, wide: 0.1, tall: 0.5 },
            cap: { y: 4, turn: -0.04 },
            tail: { turn: -0.95 },
          },
          steps: 30,
          ease: swingOver,
        },
        {
          // It shuts its mouth on that, and has to swallow: its eyes are pressed shut.
          after: SHUTS_AT,
          pose: {
            bob: { wide: 0.05, tall: -0.1 },
            moon: { turn: 0.22 },
            full: { x: -34, wide: -0.42, tall: -0.2 },
            beam: NONE,
            tongue: NONE,
            cheek: { x: 4, wide: 0.55, tall: 0.6 },
            jaw: { turn: -0.06, y: -2 },
            cap: { x: 3, y: 8, turn: 0.1 },
            tail: { turn: 0.15, tall: -0.25 },
          },
          steps: 6,
          ease: easeOut,
        },
        {
          // Then it is full, and looks down at who woke it.
          after: WAXES_AT,
          pose: {
            bob: { wide: 0.13, tall: 0.13 },
            moon: { turn: 0.02 },
            beam: { wide: 0.02, tall: 0.02 },
            tongue: NONE,
            cap: { y: 4, turn: 0.08 },
            tail: { turn: 0.05 },
          },
          steps: 11,
          ease: overshoot,
        },
        {
          // The last sign: it rears once more, and its cap points the way.
          after: SIGNS_AT,
          pose: {
            bob: { wide: 0.14, tall: 0.17 },
            moon: { turn: -0.42 },
            beam: { wide: 0.16, tall: 0.16 },
            tongue: NONE,
            jaw: { turn: 0.06 },
            cap: { y: 5, turn: -0.03 },
            // Its bobble flies ahead, the way that all of it will go.
            tail: { turn: -0.8 },
          },
          steps: 6,
          ease: overshoot,
        },
      ],
    },
    strike: {
      // Its end is whipped over its head, and lies back from then on.
      pose: {
        ...FULL,
        // It lets go all stretched.
        bob: { wide: 0.17, tall: 0.02 },
        moon: { turn: 0.08 },
        jaw: { turn: 0.62, x: 3, y: -12 },
        gullet: { x: 9, y: -4 },
        cap: { y: 4 },
        tail: { turn: -3, x: -8, y: 20, tall: -0.6 },
      },
      steps: 4,
      next: [
        {
          after: 4,
          pose: {
            ...FULL,
            moon: { turn: 0.08 },
            // It roars all the way down, and its tongue can't keep up.
            bob: { y: -4, wide: 0.13, tall: 0.13 },
            jaw: { turn: 0.84, x: 3, y: -8 },
            gullet: { x: 12, y: -5, turn: 0.3, tall: 0.3 },
            tongue: { x: -12, y: -4 },
            cap: { x: -3, y: 2, turn: -0.06 },
            tail: { turn: -4.4, x: -22, y: 4 },
          },
          steps: 12,
        },
        {
          // It hangs up there for a moment, and all that is loose on it goes on.
          after: TURNS_AT,
          pose: {
            ...FULL,
            bob: { y: 9, wide: 0.1, tall: 0.14 },
            moon: { turn: -0.1 },
            jaw: { turn: 0.1, y: -4 },
            cap: { x: 3, y: 2 },
            // Its end is drawn in as it comes over its head again.
            tail: { turn: -2.4, y: 24, tall: -0.75 },
          },
          steps: 6,
        },
        {
          after: TURNS_AT + 6,
          pose: {
            ...FULL,
            bob: { y: 9, wide: 0.1, tall: 0.14 },
            moon: { turn: -0.2 },
            jaw: { turn: 0.1, y: -2 },
            cap: { x: 7, y: -2, turn: 0.14 },
            tail: { turn: -0.55, x: 3, tall: -0.2 },
          },
          steps: 12,
          ease: overshoot,
        },
        {
          // And back again, by the scruff of its neck, with its cap over its eye.
          after: DRAGGED_AT,
          pose: {
            ...FULL,
            moon: { turn: 0.42 },
            jaw: { turn: -0.04 },
            cheek: { x: 4, wide: 0.15, tall: 0.15 },
            cap: { x: 7, y: 13, turn: 0.24 },
            // It flies ahead of it now, as that is where it comes from.
            tail: { turn: -0.7, x: -20, tall: -0.35 },
          },
          steps: 16,
        },
      ],
    },
    rest: {
      pose: {
        ...DARK,
        bob: { y: 5, wide: 0.02, tall: -0.05 },
        moon: { turn: 0.34 },
        jaw: { turn: 0.34 },
        tongue: {},
        cap: { x: 6, y: 9, turn: 0.2 },
        tail: { turn: -0.15 },
      },
      steps: 20,
      ease: easeOut,
    },
  },
  stirs: (moment) => together(swings(moment), isHurt(moment)),
  glow: { color: "#b08a4a", floor: "#ffe8a0" },
  splinters: [WOOL, CAP, MOON, MOON_HIGH, BLUSH],
}
