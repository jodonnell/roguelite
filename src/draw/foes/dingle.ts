import {
  LAST_SIGN,
  LIES_FOR,
  TUGS,
  TUG_STEPS,
  WINDUP_STEPS,
} from "@/src/sim/foes/dingle"
import type { Foe } from "@/src/sim/foes/foe"
import { along, between, line, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { flipped } from "../glass/shapes"
import { easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { flinchOf, rattle, STIFF, winceOf } from "./flinch"
import { together } from "./together"
import { lamps } from "./lamps"
import { NO_LEAD } from "./pieces"

const GOLD = "#ffc02e"
const GOLD_DEEP = "#9a3a3c"
const GOLD_HIGH = "#fff6b0"
const TONGUE = "#ff8a5a"
const CREAM = "#fff0c8"
const NIGHT = "#2a1030"

const gold = { deep: GOLD_DEEP, high: GOLD_HIGH }

/** The middle of its face, on a bell whose own middle is 0, 0. */
const FACE = [2, -10] as const
const EYES = {
  at: [
    [-11, FACE[1]],
    [15, FACE[1]],
  ],
  size: 10.5,
  color: "#fffbe0",
  high: "#ffffff",
  dark: NIGHT,
} as const

/** A face that is the right way up while the bell isn't. */
const turnedOver = (glass: Glass): Glass => {
  const over = (points: readonly number[]) =>
    points.map((value, i) => 2 * FACE[i % 2] - value)
  return glass.map(({ points, painted, ...shape }) => ({
    ...shape,
    points: over(points),
    painted: {
      ...painted,
      strokes: painted?.strokes?.map((stroke) => ({
        ...stroke,
        points: over(stroke.points),
      })),
    },
  }))
}

/** A wing like half a leaf, far too small to fly with. It points along the x axis. */
const WING = [
  -3, 2, 4, -9, 18, -14, 33, -8, 39, 1, 31, 5, 26, 9, 19, 8, 13, 11, 4, 8,
]
const VEINS = between([4, -2, 18, -8, 33, -3], [4, 4, 12, 5, 23, 5], 3, (way) =>
  line(way, 2, { paint: "#c87a8a", strength: 0.7 }),
)
const wing = (way: 1 | -1): Glass => {
  const on = (points: readonly number[]) =>
    way > 0 ? [...points] : flipped(points)
  return [
    {
      points: on(WING),
      colors: [CREAM],
      light: 1.2,
      outer: 4.5,
      painted: {
        deep: "#b06a8a",
        high: "#ffffff",
        round: 8,
        strokes: VEINS.map((vein) => ({ ...vein, points: on(vein.points) })),
      },
    },
  ]
}

const bell: Glass = [
  {
    // What it was hung up by.
    points: round(0, -42, 9, 8.5),
    colors: [GOLD],
    light: 1,
    outer: 4.5,
    painted: {
      ...gold,
      round: 5,
      strokes: [spot(round(0, -42, 3.6, 3.4), NIGHT)],
    },
  },
  {
    points: [
      0, -38, 13, -36, 24, -26, 27, -8, 31, 8, 41, 21, 42, 29, 24, 33, 0, 35,
      -24, 33, -42, 29, -41, 21, -31, 8, -27, -8, -24, -26, -13, -36,
    ],
    colors: [GOLD],
    light: 0.94,
    outer: 6,
    painted: {
      ...gold,
      round: 26,
      hatch: 0.14,
      strokes: [
        // Its lip, and the one place where it was ever struck too hard.
        line([-36, 15, 0, 21, 36, 15], 3.6, { paint: "#a8502c" }),
        wash([-34, 24, 0, 28, 34, 24], 6, 0.4, "light"),
        line([29, 32, 26, 25, 30, 20], 2.4, { strength: 0.8 }),
        // A wreath around its shoulders.
        ...along([-21, -28, 0, -32, 21, -28], 7, (x, y) =>
          spot(round(x, y, 1.9, 2.3), "#a8502c", { strength: 0.8 }),
        ),
        wash([-18, -24, -21, -4, -27, 12], 12, 0.5, "#b0502c"),
        wash([17, -25, 21, -6, 27, 8], 5, 0.6, "light"),
        // Two fine rings were turned into its waist.
        line([-29, 6, 0, 11, 29, 6], 2, { paint: "#a8502c", strength: 0.8 }),
        // It blushes from its own noise.
        spot(round(-19, 5, 5, 3), "#ff7a4a", { strength: 0.45, soft: 3 }),
        spot(round(25, 5, 4, 3), "#ff7a4a", { strength: 0.45, soft: 3 }),
      ],
    },
  },
]

/** What one sees of its inside from below. It opens by getting taller. */
const mouth: Glass = [
  {
    points: round(0, 0, 41, 18),
    colors: [GOLD],
    light: 1.15,
    outer: 4.6,
    painted: { ...gold, round: 5 },
  },
  {
    points: round(0, 0.5, 35, 13.6),
    colors: ["#5a1a4a"],
    light: 0.7,
    outer: 2.6,
    painted: {
      deep: "#14061e",
      high: "#b04a50",
      round: 12,
      relief: 0.4,
      strokes: [
        // Its throat goes on into the dark.
        spot(round(0, -2, 23, 8), "#1a0820", { strength: 0.85, soft: 5 }),
      ],
    },
  },
]

/** Its voice, far down its throat. */
const voice: Glass = [
  {
    points: round(0, -1.5, 17, 6),
    colors: ["#ff8a20"],
    light: 0.8,
    outer: NO_LEAD,
    painted: { deep: "#d8442a", high: "#ffb43c", relief: 0.6, round: 7 },
  },
]

/** Its clapper is its tongue. */
const clapper: Glass = [
  {
    points: [-3.5, -7, 3.5, -7, 4.5, 8, -4.5, 8],
    colors: [TONGUE],
    light: 0.95,
    outer: 3.6,
    painted: { deep: "#8a2450", high: "#ffe0a0", round: 4 },
  },
  {
    points: round(0, 14, 11, 12),
    colors: ["#f8703c"],
    light: 0.98,
    outer: 4.8,
    painted: {
      deep: "#8a2450",
      high: "#ffc488",
      round: 9,
      strokes: [line([0, 8, 1, 14, 0, 20], 2, { strength: 0.45 })],
    },
  },
]

/** The end of the rope that it has bitten through. */
const cord: Glass = [
  {
    points: [-4, 3, -4.5, -8, -2, -20, 3.5, -21, 3.5, -8, 4, 3],
    colors: [CREAM],
    light: 1,
    outer: 4,
    painted: {
      deep: "#a0607a",
      high: "#ffffff",
      round: 4,
      strokes: [-3, -9, -15].map((y) =>
        line([-5, y + 2, 5, y - 3], 1.8, { strength: 0.5 }),
      ),
    },
  },
]
/** The wool where a ringer held it, and what is left above that. */
const wool: Glass = [
  {
    points: [-4, -24, -9, -34, -4, -33, -2, -40, 2, -33, 8, -36, 5, -24],
    colors: [CREAM],
    light: 1,
    isSharp: true,
    outer: 3.6,
    painted: { deep: "#a0607a", high: "#ffffff", round: 3 },
  },
  {
    points: [
      -4, 3, -9.5, -4, -10.5, -14, -8, -24, 0, -28, 8, -24, 10.5, -14, 9.5, -4,
      4, 3,
    ],
    colors: ["#e8552e"],
    light: 0.95,
    outer: 4.6,
    painted: {
      deep: "#6a1a50",
      high: "#ff9a5a",
      round: 8,
      strokes: [
        line([-12, -6, 0, -3, 12, -9], 4.4, { paint: CREAM, width: [4.4] }),
        line([-12, -18, 0, -15, 12, -21], 4.4, { paint: CREAM, width: [4.4] }),
      ],
    },
  },
]

/** The way that it has come down, as streaks of its own glass: where, how long, how wide. */
const smearOf = (
  streaks: readonly (readonly [x: number, long: number, wide: number])[],
): Glass =>
  streaks.map(([x, long, wide], i) => ({
    points: [
      x,
      34,
      x - wide,
      4,
      x - wide * 0.8,
      -long * 0.5,
      x - 1,
      -long,
      x + 1,
      -long,
      x + wide * 0.8,
      -long * 0.5,
      x + wide,
      4,
    ],
    colors: [i % 2 ? "#ffd860" : GOLD],
    light: 1,
    outer: NO_LEAD,
    painted: {
      deep: "#e0703a",
      high: "#ffe890",
      round: 6,
      strokes: [line([x, -long * 0.8, x, 0], 2.4, { paint: "#ffe07a" })],
    },
  }))

const NOTICES_FOR = 9
/** It swings back first, and then right over its head. */
const SWINGS_AT = 18
const IS_OVER = 34
const SNAPS = WINDUP_STEPS - LAST_SIGN
/** So long it lies there and hears itself ring, before it pulls. */
const DAZED_FOR = LIES_FOR - TUGS * TUG_STEPS

/** 0 but for one piece of each round, where it swells and sinks. */
const pulse = (at: number, from: number, long: number) =>
  at > from && at < from + long ? Math.sin(((at - from) / long) * Math.PI) : 0

const ROUND = 290
const FORGETS = 60
const FORGETS_FOR = 24
const CATCHES_FOR = 30
const RINGS = 190
const RINGS_FOR = 54
/** Where it is in the round of its habits. Each of a swarm is somewhere else. */
const habitAt = ({ moodSteps, id }: Foe) => (moodSteps + id * 83) % ROUND

/** How far it has stretched in its try to come off the floor, from 0 to 1. */
const tugOf = (moodSteps: number) => {
  const since = moodSteps - DAZED_FOR
  if (since < 0) return 0
  const nth = Math.floor(since / TUG_STEPS)
  const part = (since % TUG_STEPS) / TUG_STEPS
  // Each pull is longer than the one before, and then it snaps back.
  const most = 0.55 + 0.22 * nth
  const isLast = nth >= TUGS - 1
  const back = isLast ? 1 : 0.78
  return part < back
    ? easeOut(part / back) * most
    : most * (1 - (part - back) / (1 - back)) ** 2
}

/** How each of them faced last, and when that changed. */
const turns = new WeakMap<Foe, { facing: number; at: number }>()
const TURNS_FOR = 15
/** How much of a turn is left: 1 as it begins, and 0 once it is over. */
const turnLeft = (foe: Foe, time: number) => {
  const known = turns.get(foe) ?? { facing: foe.facing, at: -TURNS_FOR }
  const isNew = known.facing !== foe.facing
  const last = isNew ? { facing: foe.facing, at: time } : known
  if (last !== turns.get(foe)) turns.set(foe, last)
  return Math.max(0, 1 - (time - last.at) / TURNS_FOR)
}

/** It is somebody's lightning rod: see `borrowedHead.ts`. */
const isLent = ({ bond }: Foe) => !!bond

const faceOf = (foe: Foe) => {
  const { mood, moodSteps, isAsleep } = foe
  if (isAsleep) return "asleep"
  if (isLent(foe)) return "startled"
  const winced = winceOf(foe)
  if (winced) return winced === "shut" ? "rings" : "startled"
  switch (mood) {
    case "idle": {
      const at = habitAt(foe)
      if (at > RINGS && at < RINGS + RINGS_FOR) return "rings"
      const falls = at - FORGETS
      return falls > 8 && falls < FORGETS_FOR + 12 ? "startled" : "idle"
    }
    case "windup":
      if (moodSteps < NOTICES_FOR) return "startled"
      if (moodSteps < IS_OVER - 5) return "strains"
      return moodSteps < SNAPS ? "over" : "set"
    case "strike":
      return moodSteps < 2 ? "set" : "falls"
    case "rest":
      if (moodSteps < 5) return "strains"
      if (moodSteps < DAZED_FOR) return "dazed"
      return tugOf(moodSteps) > 0.3 ? "strains" : "tired"
  }
}

const OVER = Math.PI
/** Upside down, and balanced there as bells are before they are rung in full. */
const BALANCED = {
  bell: { turn: OVER, y: -14, tall: 0.1, wide: 0.02 },
  eyes: { y: -9 },
  mouth: { tall: 0.5, wide: 0.1 },
  clapper: { y: 6, tall: 0.1 },
  voice: { wide: -0.6, tall: -0.6 },
  leftWing: { turn: -0.25, wide: 0.25, tall: 0.15 },
  rightWing: { turn: 0.25, wide: 0.25, tall: 0.15 },
}
const NO_VOICE = { wide: -1, tall: -1 }
/** Its mouth, if one only sees a little of it. */
const CLOSED = { tall: -0.62 }

type Stirs = NonNullable<FoeGlass["stirs"]>

/** It is a bell: whoever strikes it makes it ring, from rim to rim, and its tongue flies about. */
const isHurt = ({ foe, time }: Parameters<Stirs>[0]): ReturnType<Stirs> => {
  const flinch = flinchOf(foe, time, STIFF)
  if (!flinch) return {}
  const { much } = flinch
  const rings = rattle(flinch, 2)
  return {
    bell: {
      turn: -much * 0.5,
      wide: rings * 0.26 + much * 0.05,
      tall: -rings * 0.22,
    },
    mouth: { tall: Math.max(0, much) * 0.5 },
    clapper: { turn: much * 1.1 },
    leftWing: { turn: much * 0.9 },
    rightWing: { turn: -much * 0.9 },
  }
}

const hovers: Stirs = ({ foe, time, ahead, down }): ReturnType<Stirs> => {
  const { mood, moodSteps } = foe
  if (foe.isAsleep) return {}
  if (mood === "rest") {
    const rung = Math.exp(-moodSteps / 13)
    const shakes = Math.sin(moodSteps * 1.5) * rung
    const tug = tugOf(moodSteps)
    const reels = moodSteps < DAZED_FOR ? Math.min(1, moodSteps / 20) : 0
    const woozy = Math.sin(moodSteps * 0.17) * reels
    // It beats its wings with all its might, and they are so small.
    const beat = Math.sin(moodSteps * 1.5) * 0.75 * Math.min(1, tug * 2)
    const trembles = Math.sin(moodSteps * 2.1) * tug
    return {
      bell: {
        turn: woozy * 0.13 + trembles * 0.05,
        x: woozy * 5,
        y: -tug * 17,
        tall: shakes * -0.2 + tug * 0.44,
        wide: shakes * 0.17 - tug * 0.17,
      },
      leftWing: { turn: beat + tug * 0.5 + woozy * 0.2 },
      rightWing: { turn: -beat - tug * 0.5 + woozy * 0.2 },
      eyes: { y: -tug * 4 },
      cord: { turn: woozy * 0.5 },
    }
  }
  const buzz = Math.sin(time * 1.25)
  if (isLent(foe)) {
    return {
      bell: { turn: Math.sin(moodSteps * 1.7) * 0.07 },
      leftWing: { turn: buzz * 0.4 },
      rightWing: { turn: -buzz * 0.4 },
    }
  }
  if (mood === "windup") {
    const isHeld = moodSteps > IS_OVER && moodSteps < SNAPS
    const filled = isHeld ? (moodSteps - IS_OVER) / (SNAPS - IS_OVER) : 0
    // As on a rope: it tips, and its wings keep it there.
    const tips = isHeld ? Math.sin((moodSteps - IS_OVER) * 0.36) : 0
    const hums = Math.sin(moodSteps * 2.2) * filled
    const row = moodSteps < IS_OVER ? Math.sin(moodSteps * 1.1) * 0.25 : 0
    // It starts so that it rings the alarm with itself.
    const alarm =
      Math.sin(moodSteps * 0.95) *
      Math.max(0, 1 - moodSteps / (NOTICES_FOR + 3))
    return {
      bell: {
        turn: tips * 0.09 + hums * 0.025 + alarm * 0.42,
        x: tips * 3 + alarm * 4,
      },
      leftWing: { turn: tips * 0.3 + row + hums * 0.1 },
      rightWing: { turn: tips * 0.3 - row + hums * 0.1 },
      clapper: { turn: tips * -0.25 - alarm * 0.9, y: hums * 2 },
      voice: { wide: hums * 0.07, tall: hums * 0.12 },
    }
  }
  if (mood === "strike") {
    const flutter = Math.sin(moodSteps * 2.3) * 0.16
    return { leftWing: { turn: flutter }, rightWing: { turn: -flutter } }
  }

  const at = habitAt(foe)
  /** It forgets that it has to beat its wings, and falls, and is frightened. */
  const falls = at - FORGETS
  const dropped =
    falls > 0 && falls < FORGETS_FOR ? (falls / FORGETS_FOR) ** 2 : 0
  const caught = falls - FORGETS_FOR
  const climbs =
    caught >= 0 && caught < CATCHES_FOR ? 1 - caught / CATCHES_FOR : 0
  const still = falls > 0 && falls < FORGETS_FOR ? 1 : 0
  /** It rings itself, as it likes that so much. */
  const rings = Math.min(1, pulse(at, RINGS, RINGS_FOR) * 1.6)
  const swing = Math.sin((at - RINGS) * 0.62) * rings

  /** It whirls round as if on a thread, and its rope and its tongue come after. */
  const turning = turnLeft(foe, time)
  const whirl = Math.sin(turning * Math.PI)

  const beats = buzz * (0.5 + climbs * 0.25) * (1 - still)
  const leans = Math.max(-0.3, Math.min(0.3, ahead * 0.05))
  return {
    bell: {
      turn: Math.sin(time * 0.16) * 0.1 + leans + swing * 0.42 - whirl * 0.3,
      x: swing * 4,
      y:
        Math.sin(time * 0.21) * 4 +
        buzz * 0.9 +
        dropped * 17 +
        climbs * Math.cos(caught * 0.2) * 3,
      tall:
        climbs * 0.05 +
        whirl * 0.02 -
        dropped * 0.05 +
        Math.sin(time * 0.21) * 0.03,
      wide: climbs * -0.07 - turning ** 2 * 0.45 - Math.sin(time * 0.21) * 0.02,
    },
    leftWing: {
      turn: 0.36 + beats - still * 1.1 + Math.max(0, Math.min(4, down)) * 0.05,
      wide: -0.09,
    },
    rightWing: {
      turn: -0.36 - beats + still * 1.1 - Math.max(0, Math.min(4, down)) * 0.05,
      wide: -0.09,
    },
    mouth: { tall: rings * 0.35 },
    clapper: { turn: -swing * 0.5 },
    cord: {
      turn: Math.sin(time * 0.13) * 0.16 + dropped * 0.5 - swing * 0.3,
    },
    wool: { turn: Math.sin(time * 0.13 - 0.9) * 0.2 + dropped },
  }
}

/** The edge of the bell glows for it: a glow of its own would only cost time. */
const NO_GLOW = { light: CREAM, shine: 0 } as const

/** A little bell with a mouth of its own, off its rope. One of many. */
export const dingle: FoeGlass = {
  tells: true,
  scale: 0.8,
  trick: ["clapper"],
  // So small a thing is flat after a blow.
  gives: 1.5,
  parts: {
    smear: {
      at: [0, -40],
      light: GOLD,
      shine: 0.3,
      looks: {
        idle: smearOf([
          [-33, 105, 9],
          [3, 120, 12],
          [33, 88, 9],
        ]),
        long: smearOf([
          [-35, 150, 7],
          [5, 196, 7],
          [35, 128, 6],
        ]),
        thin: smearOf([
          [-35, 112, 3.6],
          [8, 150, 3.6],
          [36, 84, 3.2],
        ]),
      },
      wears: ({ mood, moodSteps, bond }) => {
        if (bond) return undefined
        if (mood === "strike" && moodSteps > 1)
          return moodSteps < 4 ? "idle" : moodSteps < 8 ? "long" : "thin"
        return undefined
      },
    },
    bell: { at: [0, -45], glass: bell },
    leftWing: { on: "bell", at: [-23, -17], isBehind: true, glass: wing(-1) },
    rightWing: { on: "bell", at: [23, -17], isBehind: true, glass: wing(1) },
    // As light, they keep nobody off the floor that they hang down to.
    cord: {
      on: "bell",
      at: [0, -45],
      isBehind: true,
      late: 0.4,
      ...NO_GLOW,
      glass: cord,
    },
    wool: {
      on: "cord",
      at: [0, -18],
      late: 0.75,
      ...NO_GLOW,
      glass: wool,
    },
    mouth: { on: "bell", at: [0, 29], glass: mouth },
    voice: {
      on: "bell",
      at: [0, 29],
      ...NO_GLOW,
      looks: { idle: voice },
      wears: (foe) =>
        !isLent(foe) &&
        ((foe.mood === "windup" && foe.moodSteps > IS_OVER - 4) ||
          foe.mood === "strike")
          ? "idle"
          : undefined,
    },
    clapper: {
      on: "bell",
      at: [0, 26],
      late: 0.55,
      points: Math.PI / 2,
      glass: clapper,
    },
    eyes: {
      on: "bell",
      ...NO_GLOW,
      blinks: true,
      looks: {
        idle: lamps(EYES, "calm"),
        startled: lamps(EYES, "wide"),
        rings: lamps(EYES, "shut"),
        strains: lamps(EYES, "shut"),
        over: turnedOver(lamps(EYES, "wide")),
        set: turnedOver(lamps(EYES, "angry")),
        falls: lamps(EYES, "angry"),
        dazed: lamps(EYES, "dazed"),
        tired: lamps(EYES, "tired"),
        asleep: lamps(EYES, "tired"),
      },
      wears: faceOf,
    },
  },
  poses: {
    idle: {
      // Its rope hangs over to one side, as a nightcap does.
      pose: {
        mouth: CLOSED,
        voice: NO_VOICE,
        cord: { turn: -0.45 },
        wool: { turn: -1.15 },
      },
      steps: 11,
      ease: overshoot,
    },
    windup: {
      // "You there!" It starts, and all that is loose on it goes up.
      pose: {
        bell: { y: -13, tall: 0.16, wide: -0.1 },
        leftWing: { turn: 1.05, wide: 0.15 },
        rightWing: { turn: -1.05, wide: 0.15 },
        mouth: { tall: -0.45 },
        clapper: { y: -3 },
        voice: NO_VOICE,
      },
      steps: 5,
      ease: easeOut,
      next: [
        {
          // Back, as far as its wings let it.
          after: NOTICES_FOR,
          pose: {
            bell: { turn: -0.95, x: -10, y: 5, tall: -0.1, wide: 0.06 },
            leftWing: { turn: -0.7 },
            rightWing: { turn: -1.2, wide: 0.2 },
            mouth: { tall: -0.35 },
            voice: NO_VOICE,
          },
          steps: 9,
          ease: easeOut,
        },
        {
          // And right over, mouth first.
          after: SWINGS_AT,
          pose: BALANCED,
          steps: IS_OVER - SWINGS_AT,
          ease: (part) => overshoot(part ** 1.6),
        },
        {
          // There it stands on its head, and fills up with what it is going to say.
          after: IS_OVER,
          pose: {
            ...BALANCED,
            bell: { turn: OVER, y: -28, tall: 0.42, wide: 0.06 },
            mouth: { tall: 0.62, wide: 0.24 },
            clapper: { y: 14, tall: 0.35, wide: 0 },
            voice: { wide: 0.02, tall: 0.35 },
            leftWing: { turn: -0.55, wide: 0.7, tall: 0.4 },
            rightWing: { turn: 0.55, wide: 0.7, tall: 0.4 },
          },
          steps: SNAPS - IS_OVER,
          ease: (part) => part,
        },
        {
          // Snap: wings in, tongue in, and it looks down.
          after: SNAPS,
          pose: {
            ...BALANCED,
            bell: { turn: OVER, y: -12, tall: -0.2, wide: 0.02 },
            mouth: { tall: -0.3, wide: 0.04 },
            clapper: { y: -12, tall: -0.3 },
            voice: { wide: -0.2, tall: -0.5 },
            leftWing: { turn: -1.3, x: 7, wide: -0.1 },
            rightWing: { turn: 1.3, x: -7, wide: -0.1 },
          },
          steps: 4,
          ease: easeOut,
        },
        {
          // It pulls itself up once more, as high as it gets.
          after: SNAPS + 4,
          pose: {
            ...BALANCED,
            bell: { turn: OVER, y: -55, tall: -0.16, wide: 0.18 },
            mouth: { tall: 0.05, wide: 0.2 },
            clapper: { y: -12, tall: -0.3 },
            voice: { wide: -0.2, tall: -0.5 },
            leftWing: { turn: -1.15, wide: 0.35, tall: 0.1 },
            rightWing: { turn: 1.15, wide: 0.35, tall: 0.1 },
          },
          steps: LAST_SIGN - 4,
          ease: easeIn,
        },
      ],
    },
    // Over it goes, and down with its mouth wide open.
    strike: {
      pose: {
        bell: { tall: 0.3, wide: -0.12, y: -6 },
        mouth: { tall: -0.12, wide: 0.06 },
        clapper: { y: -4 },
        voice: { tall: -0.3 },
        leftWing: { turn: 1.35, y: -3 },
        rightWing: { turn: -1.35, y: -3 },
      },
      steps: 4,
    },
    rest: {
      // Flat, and as wide as it gets.
      pose: {
        bell: { tall: -0.32, wide: 0.28, y: 16 },
        mouth: { tall: -0.9, wide: -0.1 },
        clapper: { x: 4, y: -7, tall: -0.25 },
        voice: NO_VOICE,
        leftWing: { turn: 0.5, wide: 0.1 },
        rightWing: { turn: -0.5, wide: 0.1 },
      },
      steps: 2,
      next: [
        {
          // It has clapped onto the floor, and hangs there like a cup.
          after: 4,
          pose: {
            bell: { tall: -0.1, wide: 0.07, y: 9 },
            mouth: { tall: -0.88, wide: -0.04 },
            clapper: { x: 9, y: -7, tall: -0.25 },
            voice: NO_VOICE,
            leftWing: { turn: -0.75 },
            rightWing: { turn: 0.75 },
            cord: { turn: 0.9 },
          },
          steps: 12,
          ease: overshoot,
        },
        {
          after: DAZED_FOR - 4,
          pose: {
            bell: { tall: -0.04, wide: 0.03, y: 8 },
            mouth: { tall: -0.88, wide: -0.04 },
            clapper: { x: 9, y: -7, tall: -0.25 },
            voice: NO_VOICE,
            leftWing: { turn: 0.5 },
            rightWing: { turn: -0.5 },
          },
          steps: 8,
          ease: easeIn,
        },
      ],
    },
    "windup lent": {
      pose: {
        bell: { tall: 0.08, wide: -0.08 },
        leftWing: { turn: 0.7 },
        rightWing: { turn: -0.7 },
        mouth: { tall: -0.3 },
        voice: NO_VOICE,
      },
    },
    "strike lent": {
      pose: {
        bell: { tall: 0.2, wide: 0.1 },
        leftWing: { turn: 0.2, wide: 0.4 },
        rightWing: { turn: -0.2, wide: 0.4 },
        mouth: { tall: 0.6 },
        voice: NO_VOICE,
      },
      steps: 3,
    },
  },
  acts: (foe) => (isLent(foe) ? "lent" : foe.attack),
  stirs: (moment) => together(hovers(moment), isHurt(moment)),
  splinters: [GOLD, GOLD_HIGH, TONGUE, CREAM],
}
