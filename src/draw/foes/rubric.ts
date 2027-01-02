import type { Foe } from "@/src/sim/foes/foe"
import { AGHAST_STEPS, WINDUP_STEPS } from "@/src/sim/foes/rubric"
import { between, line, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { easeIn, easeOut, overshoot, thump } from "../pose"
import type { FoeGlass } from "./figure"
import { flinchOf, SLACK, winceOf } from "./flinch"
import { together } from "./together"
import { lamps } from "./lamps"
import { disc, NIGHT, NO_LEAD } from "./pieces"

const RUBBER = "#f58a78"
const RUBBER_HIGH = "#ffe0a8"
const RUBBER_DEEP = "#8a2f78"
const SLEEVE = "#2c6cc8"
const SLEEVE_HIGH = "#6ac8ff"
const SLEEVE_DEEP = "#1c1470"
const CARD = "#fbeec4"
const GRAPHITE = "#4a3a80"
const PAPER = "#d8f0ff"
const TONGUE = "#e0507a"

/** All of it is one piece of rubber, and its lower corner at the front is gone by now. */
const slab = (isTense: boolean): Glass => [
  {
    points: [
      1, 30, 10, 47, 60, 48, 214, 48, 244, 43, 264, 31, 276, 11, 274, -4, 290,
      -28, 284, -42, 258, -48, 50, -48, 24, -44, 12, -10,
    ],
    colors: [isTense ? "#ff9a80" : RUBBER],
    light: isTense ? 1.16 : 1.02,
    painted: {
      deep: RUBBER_DEEP,
      high: isTense ? "#ffeebc" : RUBBER_HIGH,
      round: 32,
      relief: 1.15,
      hatch: 0.1,
      grain: 0.1,
      strokes: [
        // Rubber that is bent goes pale where it is stretched the most.
        ...(isTense
          ? [
              wash([90, -38, 150, -42, 220, -36], 18, 0.7, "#fff6d8"),
              ...between([104, -46, 100, -14], [206, -46, 200, -14], 7, (way) =>
                line(way, 3, { paint: "#fffbe8", strength: 0.8 }),
              ),
              ...between([104, 46, 108, 26], [196, 46, 192, 26], 6, (way) =>
                line(way, 3, { paint: RUBBER_DEEP, strength: 0.6 }),
              ),
            ]
          : []),
        // The edge on which it was cut, and which is still as good as new.
        wash([176, -42, 228, -41, 272, -37], 8, 0.7, "light"),
        line([176, -32, 230, -32, 276, -27], 2.4, { strength: 0.4 }),
        // All that it has rubbed out has stayed on its chin, like a beard.
        wash([204, 40, 240, 37, 262, 22], 17, 0.8, GRAPHITE),
        ...between([208, 30, 212, 41], [262, 8, 268, 18], 7, (way) =>
          line(way, 2.6, { strength: 0.6 }),
        ),
      ],
    },
  },
]

/** Where its coat of card has torn, as more and more of it was used up. */
const TORN = [
  0, 50, 14, 38, 4, 28, 19, 16, 12, 4, 27, -8, 20, -20, 34, -33, 28, -50,
]
const tornAt = (x: number) =>
  TORN.map((value, i) => (i % 2 ? value : value + x))
/** The lines of its print, from its back edge to the tear. */
const printed = (from: number, to: number, y: number, by: number) => [
  from + 14 - y * 0.3,
  y,
  (from + to) / 2,
  y,
  to + by,
  y,
]

/** Its sleeve, from here to there, with so many folds in it where it was pushed up. */
const sleeveAt = (from: number, to: number, folds = 0): Glass => {
  const creases = (paint: typeof SLEEVE_DEEP | typeof PAPER, aside: number) =>
    between(
      [from + 20 + aside, 46, from + 28 + aside, 0, from + 36 + aside, -46],
      [to - 8 + aside, 46, to + aside, 0, to + 10 + aside, -46],
      folds,
      (way) => line(way, 5, { width: [5], strength: 0.75, paint }),
    )
  const pleats = [...creases(SLEEVE_DEEP, 0), ...creases(PAPER, 6)]
  const wide = to - from
  return [
    {
      points: [
        from + 1,
        34,
        from + 9,
        50,
        ...tornAt(to),
        from + 44,
        -50,
        from + 22,
        -46,
        from + 11,
        -8,
      ],
      colors: [SLEEVE],
      isSharp: true,
      light: 0.98,
      outer: 6,
      painted: {
        deep: SLEEVE_DEEP,
        high: SLEEVE_HIGH,
        round: 22,
        hatch: 0.14,
        grain: 1.3,
        strokes: [
          wash([from + 14, 44, from + 24, 0, from + 40, -46], 12, 0.55),
          ...(folds
            ? pleats
            : [
                line(printed(from, to, 34, 0), 3, {
                  paint: SLEEVE_HIGH,
                  width: [3],
                }),
                line(printed(from, to, -33, 14), 3, {
                  paint: PAPER,
                  width: [3],
                }),
              ]),
          // The paper below its print, all along the tear.
          line(tornAt(to - 4).slice(0, 10), 3.6, {
            paint: PAPER,
            width: [3.6],
          }),
          line(tornAt(to - 4).slice(8), 3.6, { paint: PAPER, width: [3.6] }),
        ],
      },
    },
    {
      // A band of card, with its maker's mark, of which it has rubbed out the most.
      points: [
        from + 7,
        19,
        to + 15,
        19,
        to + 12,
        5,
        to + 24,
        -8,
        to + 20,
        -19,
        from + 16,
        -19,
      ],
      colors: [CARD],
      isSharp: true,
      light: 1.06,
      outer: 3.6,
      painted: {
        deep: "#a08ab8",
        high: "#fffbe4",
        round: 9,
        strokes: folds
          ? pleats.map((one) => ({ ...one, strength: 0.5 }))
          : [
              ...[0.28, 0.52, 0.76].map((at, i) => {
                const x = from + wide * at + 6
                return spot([x - 13, 0, x, -13, x + 13, 0, x, 13], SLEEVE, {
                  strength: [0.95, 0.5, 0.2][i],
                })
              }),
              wash(
                [from + wide * 0.45, 2, from + wide * 0.9, -4],
                10,
                0.3,
                "#a08ab8",
              ),
            ],
      },
    },
  ]
}

const EYES = {
  at: [
    [-15, -2],
    [19, -2],
  ],
  size: 14.5,
  color: "#ffc23a",
  high: "#fff8c0",
} as const
const eyes = (look: Look): Glass => lamps(EYES, look)
/** They shine through the card, and don't know where they are. */
const through: Glass = EYES.at.flatMap(([x, y], i) => [
  disc(x, y + i * 8 - 4, 16, 15, "#ffd060", {
    light: 1.15,
    outer: NO_LEAD,
    painted: { deep: "#3a8ae0", high: "#fff0a0", round: 12 },
  }),
  disc(x + 4, y + i * 8 - 3, 5, 6, SLEEVE_DEEP, { light: 0.8, outer: NO_LEAD }),
])

const hole = (points: readonly number[]): Glass => [
  { points: [...points], colors: [NIGHT], light: 0.4, outer: 2.6, painted: {} },
]
/** Its teeth, clenched or so far apart. */
const teeth = (wide: number, high: number, gap: number): Glass => [
  {
    points: round(0, 0, wide, high),
    colors: [NIGHT],
    light: 0.5,
    outer: 4,
    painted: { deep: "#0e0620", high: "#3a1440", relief: 0.3 },
  },
  ...[-1, 1].map((side) => {
    const rim = side * high * 0.72
    return {
      points: [
        -wide * 0.84,
        rim * 0.7,
        0,
        rim * 1.1,
        wide * 0.84,
        rim * 0.7,
        wide * 0.86,
        side * gap,
        0,
        side * gap,
        -wide * 0.86,
        side * gap,
      ],
      colors: ["#ffe9b8"],
      light: 1.25,
      outer: 0,
      painted: {
        high: "#fffef0",
        deep: "#b0789a",
        round: 3,
        strokes: [-0.52, -0.18, 0.18, 0.52].map((at) =>
          line([at * wide, rim * 1.2, at * wide, side * gap], 2, {
            width: [2],
          }),
        ),
      },
    }
  }),
]
const tongue: Glass = [
  ...hole([-13, -5, 0, -8, 14, -6, 12, 5, 0, 8, -11, 5]),
  {
    points: [-5, -1, 9, -2, 12, 13, 5, 21, -3, 14],
    colors: [TONGUE],
    light: 1.1,
    outer: 2.8,
    painted: {
      high: "#ffb0b0",
      deep: "#7a205a",
      round: 6,
      strokes: [line([3, 1, 4, 13], 2, { strength: 0.5 })],
    },
  },
]

/** One dark brow for both eyes, as somebody has who marks other people's work. */
const brow: Glass = [
  {
    points: [
      -46, -3, -50, -19, -37, -13, -33, -24, -23, -14, -8, -12, 4, -6, 16, -13,
      30, -17, 38, -27, 42, -16, 55, -21, 50, -4, 33, -1, 16, 3, 4, 8, -10, 3,
      -29, 0,
    ],
    colors: [GRAPHITE],
    light: 0.8,
    outer: 3,
    painted: {
      deep: NIGHT,
      high: "#8a78c0",
      round: 6,
      strokes: between([-38, -6, -32, -15], [36, -6, 42, -16], 11, (points) =>
        line(points, 1.8, { paint: "light", strength: 0.5 }),
      ),
    },
  },
]

const foot: Glass = [
  {
    points: [-13, 0, -15, -13, -9, -30, 9, -30, 13, -17, 23, -11, 26, 0],
    colors: [GRAPHITE],
    outer: 4.6,
    painted: {
      deep: NIGHT,
      high: "#9a8ad0",
      round: 8,
      strokes: [line([12, -12, 15, -2], 2, { paint: "light", strength: 0.5 })],
    },
  },
]

/** What comes off it as it rubs: a little roll of itself and of what was there. */
const crumb: Glass = [
  {
    points: [-10, 2, -8, -5, 3, -6, 11, -3, 9, 4, -2, 6],
    colors: ["#f8a890"],
    light: 1.15,
    outer: 3,
    painted: { deep: GRAPHITE, high: RUBBER_HIGH, round: 5 },
  },
]

/** The way that it came, in its own colors, so long behind it. */
const smearOf = (long: number, high: number): Glass => {
  const streak = (y: number, thick: number, far: number, color: string) => ({
    points: [
      0,
      y - thick,
      -long * far * 0.5,
      y - thick * 0.7,
      -long * far,
      y,
      -long * far * 0.5,
      y + thick * 0.7,
      0,
      y + thick,
    ],
    colors: [color],
    light: 0.85,
    outer: NO_LEAD,
    painted: { deep: color, high: color, round: 8 },
  })
  return [
    streak(-high * 0.8, high * 0.2, 1, SLEEVE_HIGH),
    streak(-high * 0.48, high * 0.2, 0.8, "#ffc070"),
    streak(-high * 0.18, high * 0.18, 1.1, "#ff806a"),
  ]
}

/** So long before it lets go, always, it grins. */
const LAST_SIGN = 12
const GRINS = WINDUP_STEPS - LAST_SIGN
const NOTICES_FOR = 9
/** Its sleeve has slid over its face as it stopped, and it takes so long to get out. */
const BLINDED = 3
const POPS = 56

/** What its face says now. */
const faceOf = (foe: Foe) => {
  const { mood, attack, moodSteps, isAsleep } = foe
  if (isAsleep) return "asleep"
  const isIn = mood === "rest" && attack === "" && moodSteps < POPS
  const wince = isIn ? undefined : winceOf(foe)
  if (wince) return wince === "shut" ? "blows" : "aghast"
  switch (mood) {
    case "idle":
      if (attack === "hop") return "startled"
      return habitOf(moodSteps).face
    case "windup":
      if (moodSteps < NOTICES_FOR) return "startled"
      return moodSteps < GRINS ? "strains" : "grins"
    case "strike":
      return "rubs"
    case "rest":
      if (attack === "aghast") return moodSteps < 13 ? "idle" : "aghast"
      if (attack === "flat") return "flat"
      if (moodSteps < BLINDED) return "rubs"
      return moodSteps < POPS ? "blind" : "pants"
  }
}

const bodyOf = (foe: Foe) => {
  const face = faceOf(foe)
  if (face === "blind") return "blind"
  return ["strains", "grins", "rubs"].includes(face) ? "bared" : "idle"
}

/** From 0 up to 1 and back again, between two times. */
const swell = (at: number, from: number, to: number, edge = 10) =>
  Math.max(0, Math.min(1, (at - from) / edge, (to - at) / edge))

const HABITS_EVERY = 240
/** What it does while nothing happens: it finds a speck, and that has to go. */
const habitOf = (moodSteps: number) => {
  const at = moodSteps % HABITS_EVERY
  const scrubs = swell(at, 14, 52, 8)
  const blows = swell(at, 56, 80, 6)
  const taps = swell(at, 92, 148, 6)
  const stretches = swell(at, 166, 216, 16)
  const face = scrubs > 0 ? "looks" : blows > 0 ? "blows" : "idle"
  return { scrubs, blows, taps, stretches, face }
}

/** How each of them faced last, and when that changed. */
const turns = new WeakMap<Foe, { facing: number; at: number }>()
const TURNS_FOR = 16
/** How much of a turn is left: 1 as it begins, and 0 once it is over. */
const turnLeft = (foe: Foe, time: number) => {
  const known = turns.get(foe) ?? { facing: foe.facing, at: -TURNS_FOR }
  const isNew = known.facing !== foe.facing
  const last = isNew ? { facing: foe.facing, at: time } : known
  if (last !== turns.get(foe)) turns.set(foe, last)
  return Math.max(0, 1 - (time - last.at) / TURNS_FOR)
}

/** Bent as far as rubber goes: its chin stays down, and its back is twice as high. */
const BENT = {
  slab: {
    turn: -1.5,
    bend: 2.4,
    curl: -1,
    x: -16,
    y: 12,
    tall: 0.24,
    wide: -0.1,
  },
  face: { turn: -0.1, tall: -0.12, wide: 0.1 },
  brow: { y: 6, tall: 0.2 },
  back: { x: 34, turn: 0.1 },
  backFar: { x: 30 },
  front: { x: -22, turn: 0.1 },
  frontFar: { x: -18 },
}

type Stirs = NonNullable<FoeGlass["stirs"]>
type Moment = Parameters<Stirs>[0]

/** It is rubber: a blow runs through it from one end to the other, and back. */
const isStruck = ({ foe, time }: Moment): ReturnType<Stirs> => {
  const flinch = flinchOf(foe, time, SLACK)
  if (!flinch || faceOf(foe) === "blind") return {}
  const { much, muchLater, left } = flinch
  const [late, last] = [3, 6].map(muchLater)
  const wobble = Math.sin(time * 0.75) * left
  return {
    slab: {
      wide: -much * 0.17,
      tall: much * 0.14,
      turn: -late * 0.32,
      bend: late * 0.55 + wobble * 0.22,
      curl: -last * 0.5 - wobble * 0.3,
    },
    face: { x: -much * 12, y: -late * 4, wide: -much * 0.12 },
    brow: { y: -Math.max(0, late) * 20, turn: last * 0.16 },
    front: { x: -much * 12, y: -Math.max(0, late) * 20, turn: -late * 0.7 },
    frontFar: { x: -much * 12, y: -Math.max(0, last) * 24, turn: -last * 0.9 },
    back: { x: much * 6, turn: much * 0.25 },
    backFar: { x: much * 4, turn: last * 0.25 },
  }
}

/** A rub to and fro takes it so many steps. */
const TO_AND_FRO = 13
/** It rubs as a hand does that means it: shoved out long, and bunched up again behind. */
const scrubs = ({ foe }: Moment): ReturnType<Stirs> => {
  const { mood, moodSteps } = foe
  if (mood !== "strike" || moodSteps < 6) return {}
  const at = ((moodSteps - 6) / TO_AND_FRO) * Math.PI * 2
  const begins = Math.min(1, (moodSteps - 6) / 5)
  const out = Math.cos(at) * begins
  const after = Math.cos(at - 0.8) * begins
  const last = Math.cos(at - 1.7) * begins
  const bunched = Math.max(0, -after)
  return {
    slab: {
      x: out * 4 - 2,
      wide: out * 0.08 - 0.03,
      tall: -0.05 - out * 0.04 - bunched * 0.1,
      turn: -bunched * 0.2 + Math.max(0, out) * 0.05,
      y: bunched * 4,
      bend: bunched * 0.44,
      curl: -bunched * 0.2,
    },
    face: { x: last * 6, y: Math.max(0, out) * 4, wide: out * 0.08 },
    brow: { y: last * 2 + bunched * 6 },
    back: { x: out * -5 + bunched * 22, y: -bunched * 9, turn: -after * 0.5 },
    backFar: {
      x: last * -5 + bunched * 18,
      y: -Math.max(0, last) * 9,
      turn: -last * 0.5,
    },
    front: { x: out * 5, turn: last * 0.35 },
    frontFar: { x: after * 5, turn: out * 0.35 },
  }
}

/** What it does at each moment, beside its poses. */
const acts: Stirs = ({ foe, time, walked, ahead }) => {
  const { mood, moodSteps, attack, isAsleep } = foe
  const isCalm = mood === "idle" && attack !== "hop" && !isAsleep
  const going = isCalm ? Math.min(1, Math.abs(ahead) / 1.2) : 0
  const still = isCalm ? 1 - going : 0

  // It goes as a caterpillar does: its back end comes up, and then its front goes on.
  const pace = (walked / 64) * Math.PI
  const arch = Math.sin(pace) ** 2 * going
  const lag = Math.sin(pace * 2) * going

  const { scrubs, blows, taps, stretches } = habitOf(isCalm ? moodSteps : 0)
  const speck = scrubs * still
  const scrub = Math.sin(moodSteps * 0.62) * speck
  const puff = blows * still
  /** It waits, and a foot of it can't. */
  const tap = Math.max(0, Math.sin(moodSteps * 0.5)) * taps * still
  const yawn = stretches * still
  /** It carries its nose high: nobody else here spells as well. */
  const proud = still * (1 - speck) * (1 - yawn)
  const grumbles = Math.sin(time * 0.06) * still
  const chews = Math.max(0, Math.sin(time * 0.045)) ** 4 * still

  const isBent = mood === "windup" && moodSteps > 30
  const strain = isBent ? Math.min(1, (moodSteps - 30) / 30) : 0
  const shivers = Math.sin(moodSteps * 1.9) * strain

  const isRubbing = mood === "strike"

  const isBlind =
    mood === "rest" && attack === "" && moodSteps > 14 && moodSteps < POPS
  /** It pulls, and waits, and pulls. */
  const pulls = isBlind ? Math.max(0, Math.sin((moodSteps - 14) * 0.45)) : 0
  const jerk = isBlind ? Math.sin(moodSteps * 1.4) * pulls : 0
  const isSpent = mood === "rest" && attack === "" && moodSteps >= POPS
  const pant = isSpent ? Math.sin(moodSteps * 0.42) : 0

  const isFlat = mood === "rest" && attack === "flat"
  const rocks = isFlat
    ? Math.sin(moodSteps * 0.17) * Math.max(0.25, 1 - moodSteps / 130)
    : 0
  const kick = isFlat ? Math.sin(time * 0.34) : 0

  const turning = isCalm ? turnLeft(foe, time) : 0
  const step = (phase: number) =>
    Math.max(0, Math.sin(pace * 2 + phase)) * going

  const crumbs = isRubbing || speck > 0.5
  const flies = (i: number) => {
    const every = isRubbing ? 13 : 20
    const at = ((time + i * every * 0.5) % every) / every
    const far = isRubbing ? 130 : 40
    const aside = isRubbing ? -1 : i % 2 ? 1 : -1
    const size = crumbs ? Math.sin(at * Math.PI) ** 0.5 : 0
    return {
      x: aside * at * far * (0.7 + i * 0.3),
      y: -Math.sin(at * Math.PI) * (isRubbing ? 50 : 24) * (0.6 + i * 0.5) - 4,
      turn: at * 5 * aside + i,
      wide: size - 1,
      tall: size - 1,
    }
  }

  return {
    all: {
      turn: rocks * 0.34,
    },
    smear: {},
    slab: {
      x: scrub * 7 + shivers * 1.2 + jerk * 3 - pulls * 8 + turning * -4,
      y: -arch * 2 + proud * 4 + speck * 10 - turning * 3,
      turn:
        -arch * 0.26 -
        proud * 0.07 +
        lag * 0.05 +
        grumbles * 0.02 +
        speck * -0.2 -
        puff * 0.03 +
        yawn * 0.17 -
        turning * 0.26 +
        pulls * -0.24 +
        shivers * 0.012,
      bend:
        arch * 0.45 +
        proud * 0.26 +
        speck * 0.12 +
        scrub * 0.16 -
        yawn * 0.3 +
        turning * 0.44 +
        pulls * 0.144 +
        shivers * 0.03,
      curl:
        arch * 0.08 -
        proud * 0.26 +
        speck * 0.45 -
        scrub * 0.12 -
        puff * 0.14 -
        yawn * 0.2 +
        turning * 0.08 +
        pulls * 0.3 +
        jerk * 0.12 -
        Math.max(0, pant) * 0.1 +
        grumbles * 0.05,
      wide: yawn * 0.05 - turning ** 2 * 0.25 - pulls * 0.05,
      tall: pant * 0.09 + grumbles * 0.012,
    },
    face: { y: speck * 4, x: speck * 3, turn: speck * 0.1 },
    brow: {
      y:
        chews * Math.sin(time * 0.4) * 3 -
        puff * 5 +
        speck * 5 -
        yawn * 4 -
        taps * still * 5,
      turn: grumbles * 0.07 - taps * still * 0.12,
    },
    mouth: { x: chews * Math.sin(time * 0.4) * 3, tall: pant * 0.25 },
    back: {
      x: step(0) * 12 + lag * 10,
      y: -step(0) * 12 - turning * 8 + kick * 3,
      turn: step(0) * 0.3 + kick * 0.6 - jerk * 0.3,
    },
    backFar: {
      x: step(0.7) * 12 + lag * 10,
      y: -step(0.7) * 12 - turning * 10 - kick * 3,
      turn: step(0.7) * 0.3 - kick * 0.6 + jerk * 0.3,
    },
    front: {
      x: -step(Math.PI) * 6 - lag * 8,
      y: -step(Math.PI) * 14 - turning * 8 - kick * 3 - yawn * 4,
      turn: -step(Math.PI) * 0.4 - tap * 0.5 - kick * 0.6 + jerk * 0.3,
    },
    frontFar: {
      x: -step(Math.PI + 0.7) * 6 - lag * 8,
      y: -step(Math.PI + 0.7) * 14 - turning * 10 + kick * 3,
      turn: -step(Math.PI + 0.7) * 0.4 + kick * 0.6 - jerk * 0.3,
    },
    crumb0: flies(0),
    crumb1: flies(1),
  }
}

/** An eraser, worn down at one corner, that has never made a mistake itself. */
export const rubric: FoeGlass = {
  tells: true,
  scale: 0.78,
  gives: 0.7,
  spills: 0.66,
  parts: {
    smear: {
      light: "#ff9a80",
      shine: 0.4,
      looks: {
        idle: smearOf(20, 90),
        long: smearOf(190, 104),
        short: smearOf(110, 96),
      },
      wears: ({ mood, moodSteps }) =>
        mood !== "strike" || moodSteps > 5
          ? undefined
          : moodSteps > 3
            ? "short"
            : "long",
      at: [-70, 0],
    },
    backFar: { at: [-84, 0], glass: foot },
    frontFar: { at: [96, 0], glass: foot },
    back: { at: [-112, 0], glass: foot },
    front: { at: [70, 0], glass: foot },
    ...Object.fromEntries(
      [0, 1].map((i) => [
        `crumb${i}`,
        { at: [96, 0], light: "#ff9a80", shine: 0, glass: crumb, isLost: true },
      ]),
    ),
    slab: {
      at: [0, -14],
      curls: 16,
      late: 0.3,
      looks: {
        idle: [...slab(false), ...sleeveAt(0, 148)],
        bared: [...slab(true), ...sleeveAt(0, 58, 3)],
        blind: [...slab(false), ...sleeveAt(112, 256)],
      },
      wears: bodyOf,
    },
    face: { on: "slab", along: 0.81, at: [0, -9], nods: 0.12 },
    eyes: {
      on: "face",
      blinks: true,
      looks: {
        idle: eyes("tired"),
        looks: eyes("sly"),
        blows: eyes("shut"),
        startled: eyes("wide"),
        strains: eyes("angry"),
        grins: eyes("wide"),
        rubs: eyes("angry"),
        blind: through,
        pants: eyes("dazed"),
        aghast: eyes("wide"),
        flat: eyes("dazed"),
        asleep: eyes("tired"),
      },
      wears: faceOf,
      falls: "aghast",
      clings: true,
    },
    brow: {
      on: "face",
      at: [1, -17],
      late: 0.1,
      hops: 0.3,
      clings: true,
      looks: { idle: brow },
      wears: (foe) => (faceOf(foe) === "blind" ? undefined : "idle"),
    },
    mouth: {
      on: "face",
      at: [8, 27],
      looks: {
        idle: hole([-14, 1, 0, -4, 14, 2, 0, 1]),
        looks: hole([-10, 0, 0, -3, 10, 0, 0, 3]),
        blows: hole(round(8, 0, 6, 6)),
        startled: hole(round(0, 2, 8, 10)),
        strains: teeth(24, 12, 1),
        grins: teeth(36, 25, 9),
        rubs: teeth(29, 14, 1),
        pants: tongue,
        aghast: hole(round(0, 3, 9, 13)),
        flat: tongue,
        asleep: hole([-10, 2, 0, -2, 10, 2, 0, 5]),
      },
      wears: (foe) => {
        const face = faceOf(foe)
        return face === "blind" ? undefined : face
      },
      falls: "aghast",
      clings: true,
    },
  },
  poses: {
    idle: { pose: {}, steps: 14 },
    asleep: { pose: { slab: { bend: 0.12, curl: 0.3, y: 6 } }, steps: 20 },
    // It leaps as a fish does.
    "idle hop": {
      pose: {
        slab: { turn: -0.6, bend: 0.9, curl: 0.3, y: -4 },
        back: { x: -6, y: -4, turn: 0.7 },
        backFar: { x: -8, y: -4, turn: 0.9 },
        front: { x: 10, y: -30, turn: -0.3 },
        frontFar: { x: 10, y: -34, turn: -0.2 },
        brow: { y: -6 },
      },
      steps: 6,
    },
    windup: {
      // "What is that doing there?" All of it goes up, and is stiff as a board.
      pose: {
        slab: { turn: -0.16, bend: -0.1, curl: -0.3, y: -16, wide: -0.05 },
        brow: { y: -12 },
        front: { y: -14, turn: -0.3 },
        frontFar: { y: -8, turn: -0.2 },
      },
      steps: 5,
      ease: easeOut,
      next: [
        {
          // Chin down, and its sleeve is pushed up.
          after: NOTICES_FOR,
          pose: {
            slab: { turn: -0.1, bend: 0.35, curl: 0.1, x: 8, y: 12 },
            face: { y: 4 },
            brow: { y: 7, tall: 0.2 },
            back: { x: 4 },
          },
          steps: 7,
          ease: easeOut,
        },
        {
          // It is pushed together from behind, once,
          after: 18,
          pose: {
            ...BENT,
            slab: {
              turn: -0.95,
              bend: 1.5,
              curl: -0.5,
              x: -6,
              y: 12,
              tall: 0.08,
            },
            back: { x: 22, turn: 0.1 },
            backFar: { x: 24 },
            front: { x: -8 },
            frontFar: { x: -6 },
          },
          steps: 9,
          ease: overshoot,
        },
        // and once more, as far as it goes.
        { after: 31, pose: BENT, steps: 11, ease: overshoot },
        {
          after: 43,
          pose: {
            ...BENT,
            slab: {
              ...BENT.slab,
              turn: -1.58,
              bend: 2.5,
              x: -28,
              tall: 0.36,
              wide: -0.16,
            },
          },
          steps: GRINS - 43,
          ease: (part) => part,
        },
        {
          // Now. Its chin comes up, and one sees all of its teeth.
          after: GRINS,
          pose: {
            ...BENT,
            slab: {
              turn: -1.5,
              bend: 2.2,
              curl: -1.25,
              x: -40,
              y: 12,
              tall: 0.4,
              wide: -0.18,
            },
            face: { turn: 0.3, tall: -0.05, wide: 0.22 },
            brow: { y: -15 },
            front: { x: -32, y: -36, turn: -0.6 },
            frontFar: { x: -44, y: -20, turn: -0.35 },
          },
          steps: 6,
          ease: overshoot,
        },
      ],
    },
    strike: {
      // It goes off as a bow does, and is longer than ever.
      pose: {
        slab: {
          turn: 0.05,
          bend: -0.1,
          curl: 0.1,
          y: 12,
          tall: -0.31,
          wide: 0.02,
        },
        face: { x: 2, y: 2, tall: 0.1 },
        brow: { y: 8, tall: 0.2 },
        back: { x: -24, y: -6, turn: 1 },
        backFar: { x: -24, y: -10, turn: 1.2 },
        front: { x: -26, y: -2, turn: 0.7 },
        frontFar: { x: -26, y: -4, turn: 0.9 },
      },
      steps: 3,
      ease: easeOut,
      next: [
        {
          after: 7,
          pose: {
            slab: {
              turn: 0.07,
              bend: -0.04,
              curl: 0.1,
              y: 12,
              tall: -0.31,
              wide: -0.02,
            },
            face: { y: 3, tall: 0.1 },
            brow: { y: 8, tall: 0.2 },
            back: { x: -10, y: -6, turn: 0.9 },
            backFar: { x: -10, y: -10, turn: 1.1 },
            front: { x: -20, y: -2, turn: 0.6 },
            frontFar: { x: -20, y: -4, turn: 0.8 },
          },
          steps: 8,
        },
      ],
    },
    rest: {
      // Its front stops, and its back doesn't.
      pose: {
        slab: { turn: 0.36, bend: -0.15, curl: -0.3, x: 2, y: 10, wide: -0.1 },
        back: { x: 44, y: -92, turn: 1 },
        backFar: { x: 40, y: -100, turn: 1.3 },
        front: { x: 8, turn: 0.2 },
      },
      steps: 5,
      ease: easeOut,
      next: [
        {
          after: 7,
          pose: {
            slab: { bend: 0.1, curl: 0.05, y: 12, tall: -0.08, wide: 0.03 },
            back: { x: -18, turn: 0.6 },
            backFar: { x: -24, turn: 0.8 },
            front: { x: 18, turn: -0.4 },
            frontFar: { x: 14, turn: -0.5 },
          },
          steps: 8,
          ease: thump,
        },
        {
          // Out it comes, like a cork,
          after: POPS,
          pose: {
            slab: { turn: -0.2, bend: 0.5, curl: -0.5, x: -8, y: 2 },
            brow: { y: -12 },
            front: { y: -18, turn: -0.5 },
            frontFar: { y: -24, turn: -0.7 },
          },
          steps: 5,
          ease: overshoot,
        },
        {
          // and sags in the middle, as rubber does that has been bent too often.
          after: POPS + 9,
          pose: {
            slab: { turn: 0.24, bend: -0.5, curl: 0.3, y: 20, wide: 0.03 },
            brow: { y: 5, turn: 0.15 },
            face: { y: 3 },
            back: { x: -12, turn: 0.45 },
            backFar: { x: -16, turn: 0.55 },
            front: { x: 16, turn: -0.45 },
            frontFar: { x: 12, turn: -0.6 },
          },
          steps: 7,
          ease: thump,
        },
      ],
    },
    "rest aghast": {
      pose: { slab: { y: -2 } },
      steps: 8,
      next: [
        {
          // It looks down,
          after: 9,
          pose: {
            slab: { turn: 0, bend: 0.1, curl: 0.9 },
            face: { turn: 0.1, y: 4 },
            brow: { y: -4 },
          },
          steps: 8,
          ease: overshoot,
        },
        {
          // and up again, and knows.
          after: 24,
          pose: {
            slab: { turn: -0.1, bend: 0.1, curl: -0.1, tall: 0.06 },
            brow: { y: -14 },
            back: { y: 8 },
            backFar: { y: 8 },
            front: { y: 8 },
            frontFar: { y: 8 },
          },
          steps: 5,
          ease: overshoot,
        },
        {
          // Its middle goes first.
          after: AGHAST_STEPS - 9,
          pose: {
            slab: { turn: 0.9, bend: -1.5, curl: -0.3, y: 30 },
            brow: { y: -14 },
            back: { y: -26, turn: 0.8 },
            backFar: { y: -26, turn: 0.9 },
            front: { y: -26, turn: -0.8 },
            frontFar: { y: -26, turn: -0.9 },
          },
          steps: 9,
          ease: easeIn,
        },
      ],
    },
    // On its back, and it is so bent that it rocks.
    "rest flat": {
      pose: {
        all: { turn: Math.PI },
        slab: { turn: -0.5, bend: 0.8, curl: 0.2, y: 14 },
        back: { x: 6, y: -4, turn: 0.2 },
        backFar: { x: 6, y: 2, turn: -0.2 },
        front: { x: -4, y: -4, turn: -0.2 },
        frontFar: { x: -4, y: 2, turn: 0.3 },
      },
      steps: 6,
      ease: easeOut,
    },
  },
  stirs: (moment) => together(acts(moment), isStruck(moment), scrubs(moment)),
  glow: { color: "#ff9a6a", floor: "#ffc48a" },
  splinters: [RUBBER, RUBBER_HIGH, SLEEVE, CARD],
}
