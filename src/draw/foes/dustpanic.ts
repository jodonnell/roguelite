import { DOWNED } from "@/src/sim/foes/swoop"
import { LIFTS, sittingOf, WINDUP } from "@/src/sim/foes/dustpanic"
import type { Foe } from "@/src/sim/foes/foe"
import { between, line, round, spot, wash } from "../glass/brush"
import { type Look, lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { easeIn, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { HURT, isReeling } from "./flinch"
import { disc, NO_LEAD } from "./pieces"

const ENAMEL = "#4f9c34"
const CREAM = "#fbe6b4"
const STRAW = "#efae3c"
const WOOD = "#c8623e"
const FLUFF = "#b49ccc"
const NIGHT = "#1a0f30"

const enamel = { deep: "#12385e", high: "#e6f58c" }
const cream = { deep: "#a8688a", high: "#fffbe2" }
const straw = { deep: "#8c3a44", high: "#fff2a6" }
const wood = { deep: "#5a1a48", high: "#ffc07c" }
const fluff = { deep: "#5a3c94", high: "#f6e8ff" }

/** So long is the back of a brush, from where it is held at 0, 0. */
const LONG = 124
const TUFTS = 7
/** How long its bristles are on their way out, as the feathers of a wing. */
const bristleAt = (part: number) => 40 + 34 * Math.sin(part * 2.3)

/** One of its brushes: the back of it is the arm of a wing, and the bristles trail behind. */
const brush = (isFar: boolean): Glass => {
  const at = (i: number) => 26 + ((LONG - 24) * i) / TUFTS
  const bottom = (x: number) => -6 - 8 * Math.sin((x / LONG) * Math.PI)
  const tips = Array.from({ length: TUFTS }, (_, n) => {
    const i = TUFTS - 1 - n
    const [from, to] = [at(i), at(i + 1)]
    const far = bristleAt((i + 0.5) / TUFTS)
    const lean = 10 + i * 3.4
    return [
      to + lean,
      bottom(to) - far * 0.9,
      (from + to) / 2 + lean,
      bottom(from) - far - 7,
      from + lean,
      bottom(from) - far * 0.82,
    ]
  }).flat()
  return [
    {
      points: [26, -8, 74, -12, LONG + 2, -6, ...tips],
      colors: [STRAW],
      isSharp: true,
      light: isFar ? 0.95 : 1.16,
      outer: 5,
      painted: {
        ...straw,
        round: 14,
        relief: 0.7,
        grain: -1.3,
        strokes: [
          wash([26, -18, 74, -24, LONG, -18], 20, 0.6, "#a8442e"),
          ...between([34, -20, 42, -50], [122, -18, 146, -58], 9, (points, i) =>
            line(points, 2.6, {
              paint: i % 3 === 1 ? "light" : "#7a2e4a",
              strength: 0.6,
            }),
          ),
        ],
      },
    },
    {
      points: [
        -10, -7, 8, -10, 24, -9, 40, -17, 84, -20, 120, -15, 134, -6, 122, 5,
        84, 8, 40, 7, 22, 6, 6, 8, -10, 6,
      ],
      colors: [WOOD],
      light: isFar ? 0.92 : 1.12,
      outer: 5.4,
      painted: {
        ...wood,
        round: 9,
        grain: 0,
        strokes: [
          line([34, -4, 70, -8, 116, -5], 2.6, { strength: 0.5 }),
          line([44, 2, 78, 0, 104, 1], 2, { strength: 0.35 }),
        ],
      },
    },
  ]
}

const eye = (look: Look): Glass =>
  lampEye(
    {
      x: 0,
      y: 0,
      size: 16,
      color: "#ffc23a",
      high: "#fff8c0",
      inward: 1,
      dark: NIGHT,
      pupil: NIGHT,
    },
    look,
  )

/** The ball of fluff that it has never got out, and that lives there now. */
const bunny = (look: "calm" | "wide" | "shut"): Glass => [
  {
    points: [
      -25, 4, -29, -7, -20, -12, -20, -23, -8, -21, 0, -29, 8, -21, 19, -23, 20,
      -12, 29, -6, 24, 5, 25, 16, 12, 16, 2, 22, -9, 16, -22, 17,
    ],
    colors: [FLUFF],
    light: 1.2,
    outer: 4,
    painted: { ...fluff, round: 15, hatch: 0.14 },
  },
  ...([-8, 9] as const).flatMap((x, i) =>
    lampEye(
      {
        x,
        y: -5,
        size: 5.4,
        color: "#fff0a8",
        high: "#ffffff",
        inward: i ? -1 : 1,
        dark: NIGHT,
        pupil: NIGHT,
      },
      look,
    ),
  ),
]

/** A rim of cream, as all enamel has, and where it is chipped one sees the iron. */
const rim = (points: readonly number[], chips: readonly number[]): Shape => ({
  points,
  colors: [CREAM],
  light: 1.2,
  outer: 4.4,
  painted: {
    ...cream,
    round: 6,
    strokes: chips.map((x) => spot(round(x, 2, 5, 3.4), "ink")),
  },
})

/** What it leaves in the air: its own colors, in long thin strokes. */
const streak = (y: number, long: number, high: number, color: string) => ({
  points: [
    20,
    y - high,
    -long * 0.4,
    y - high * 0.8,
    -long,
    y,
    -long * 0.5,
    y + high * 0.5,
    10,
    y + high,
  ],
  colors: [color],
  light: 1.25,
  outer: NO_LEAD,
  painted: { high: "#fff6c8", round: high },
})

/** Its hood is up by so much, and its plate down. */
const gape = (up: number, down: number) => ({
  upper: { turn: -up },
  lower: { turn: down },
  gullet: { tall: Math.min(1.6, (up + down) * 1.5) - 0.5 },
})
/** Where its brushes point. At 0 they stand up, and below that they lie back. */
const brushes = (near: number, far = near) => ({
  nearBrush: { turn: near },
  farBrush: { turn: far },
})
const HIDDEN = { tall: -1, wide: -1 }

const isSitting = (foe: Foe) => sittingOf(foe) !== null
const isLifting = (foe: Foe) => (sittingOf(foe)?.left ?? LIFTS) < LIFTS

const faceOf = (foe: Foe): string => {
  const { mood, moodSteps, attack } = foe
  if (foe.isAsleep) return "shut"
  const sits = sittingOf(foe)
  if (sits) {
    if (isLifting(foe)) return "angry"
    if (attack === DOWNED) return "dazed"
    return sits.since < 12 ? "shut" : "tired"
  }
  if (mood === "strike") return "angry"
  if (mood !== "windup") return "idle"
  return moodSteps < WINDUP.rears ? "wide" : "angry"
}

/** It coughs so often, and each time all of it jumps. */
const COUGHS = 19
const coughOf = (since: number) => {
  const at = since % COUGHS
  return since < COUGHS * 0.7 || at > 8 ? 0 : Math.sin((at / 8) * Math.PI)
}

type Stirs = NonNullable<FoeGlass["stirs"]>

/** While it isn't told otherwise it beats its brushes, slowly, as it is heavy. */
const BEAT = 0.19

const stirs: Stirs = ({ foe, time, ahead, down, flung }): ReturnType<Stirs> => {
  const sits = sittingOf(foe)
  if (sits) {
    if (foe.attack === DOWNED) {
      // It lies on its back, and waves with what it has.
      const waves =
        Math.sin(sits.since * 0.5) * Math.max(0.2, 1 - sits.since / 90)
      return {
        body: {
          turn: Math.sin(sits.since * 0.24) * 0.12 * Math.exp(-sits.since / 30),
        },
        nearBrush: { turn: waves * 0.3 },
        farBrush: { turn: -waves * 0.3 },
      }
    }
    const coughs = isLifting(foe) ? 0 : coughOf(sits.since)
    return {
      body: { y: -coughs * 12, turn: -coughs * 0.12, tall: coughs * 0.06 },
      upper: { turn: -coughs * 0.34 },
      bunny: { x: coughs * 20, y: -coughs * 4 },
      nearBrush: { turn: coughs * 0.3 },
      farBrush: { turn: coughs * 0.3 },
      puff: { wide: coughs, tall: coughs, x: coughs * 26 },
    }
  }
  switch (foe.mood) {
    case "strike":
      return {
        body: { turn: Math.atan2(down, Math.max(1, ahead)) },
        nearBrush: { turn: Math.sin(time * 1.3) * 0.06 },
        farBrush: { turn: -Math.sin(time * 1.3) * 0.06 },
      }
    case "windup": {
      // It holds its breath up there, and all that it holds trembles.
      const held = foe.moodSteps - WINDUP.holds
      const trembles = held > 0 ? Math.sin(time * 1.7) * 0.05 : 0
      return {
        body: { turn: trembles * 0.5 },
        nearBrush: { turn: trembles },
        farBrush: { turn: -trembles },
        bunny: { y: trembles * 40 },
      }
    }
    default: {
      const beat = Math.sin(time * BEAT)
      const later = Math.sin(time * BEAT - 0.7)
      // Now and then it sniffs at the air, and the fluff looks out.
      const at = time % 260
      const sniffs =
        at > 170 && at < 224 ? Math.sin(((at - 170) / 54) * Math.PI) : 0
      // Its brushes need room as it gets up.
      const rises = Math.max(0, 1 - foe.moodSteps / 20)
      return {
        body: {
          y: later * 9 - 8 - rises * 14,
          turn: ahead * 0.018 + later * 0.03 - sniffs * 0.12 + flung() * 0.1,
        },
        nearBrush: { turn: beat * 0.62 },
        farBrush: { turn: beat * 0.56 },
        upper: { turn: -sniffs * (0.16 + Math.sin(time * 0.8) * 0.05) },
        bunny: { x: sniffs * 20, y: -sniffs * 4 },
        handle: { turn: -later * 0.12 },
      }
    }
  }
}

/** Beaten back, with its mouth shut and its brushes spread. */
const TUCKED = { bunny: {}, puff: HIDDEN, smear: HIDDEN }

/** A dustpan that flies with two brushes, and sees dirt wherever anybody stands. */
export const dustpanic: FoeGlass = {
  scale: 0.8,
  gives: 0.7,
  hovers: (foe) => !isSitting(foe),
  acts: (foe) =>
    isLifting(foe) && isSitting(foe)
      ? "lifts"
      : isReeling(foe) && !isSitting(foe)
        ? HURT
        : isSitting(foe) && foe.attack !== DOWNED
          ? "sits"
          : foe.attack,
  parts: {
    body: { at: [0, -64] },
    smear: {
      on: "body",
      light: "#ffe08a",
      shine: 0.2,
      looks: {
        idle: [
          streak(-52, 210, 15, ENAMEL),
          streak(34, 190, 13, ENAMEL),
          streak(-12, 250, 17, STRAW),
        ],
      },
      wears: ({ mood }) => (mood === "strike" ? "idle" : undefined),
    },
    farBrush: {
      on: "body",
      at: [34, -44],
      glass: brush(true),
      late: 0.18,
      points: 0,
    },
    // It is hung up by this, when it is good.
    handle: {
      on: "body",
      at: [-84, -6],
      late: 0.22,
      points: -2.6,
      glass: [
        {
          points: [
            10, -15, -24, -24, -58, -40, -82, -56, -98, -60, -108, -48, -102,
            -34, -86, -28, -62, -16, -30, 2, 8, 15,
          ],
          colors: [ENAMEL],
          outer: 5.5,
          painted: {
            ...enamel,
            round: 12,
            strokes: [
              spot(round(-92, -45, 7.5, 6.5), "ink"),
              line([-6, -4, -36, -15, -66, -30], 4, {
                paint: "light",
                strength: 0.5,
              }),
            ],
          },
        },
      ],
    },
    gullet: {
      on: "body",
      at: [-60, 2],
      glass: [
        {
          points: [
            -8, 0, 40, -42, 100, -58, 142, -44, 148, 0, 142, 32, 90, 36, 40, 30,
          ],
          colors: ["#3c1a66"],
          light: 0.55,
          painted: { deep: NIGHT, high: "#6a3aa8" },
        },
      ],
    },
    bunny: {
      on: "body",
      at: [30, 2],
      late: 0.2,
      isInner: true,
      looks: {
        idle: bunny("calm"),
        windup: bunny("wide"),
        strike: bunny("wide"),
        "rest downed": bunny("shut"),
      },
    },
    lower: {
      on: "body",
      at: [-72, 12],
      glass: [
        {
          points: [
            -14, -4, 60, 0, 138, -2, 172, -12, 184, -10, 176, 8, 146, 23, 92,
            32, 34, 30, -6, 20,
          ],
          colors: [ENAMEL],
          outer: 6,
          painted: {
            ...enamel,
            round: 16,
            hatch: 0.1,
            strokes: [
              line([14, 17, 70, 20, 134, 12], 4, {
                paint: "light",
                strength: 0.45,
              }),
            ],
          },
        },
        rim(
          [
            -6, -8, 60, -6, 140, -9, 176, -20, 188, -14, 176, -4, 140, 5, 60, 7,
            -6, 4,
          ],
          [52, 150],
        ),
      ],
    },
    upper: {
      on: "body",
      at: [-72, -2],
      glass: [
        {
          points: [
            -16, 4, -22, -26, -6, -58, 32, -80, 84, -84, 128, -68, 154, -38,
            160, -6, 80, 2,
          ],
          colors: [ENAMEL],
          light: 1.08,
          outer: 6,
          painted: {
            ...enamel,
            round: 34,
            hatch: 0.1,
            strokes: [
              wash([10, -60, 54, -76, 104, -68], 15, 0.5, "#f2ffae"),
              // The ribs that it was pressed with.
              line([6, -16, 10, -38, 28, -58], 4, { strength: 0.45 }),
              line([26, -14, 30, -34, 44, -50], 4, { strength: 0.4 }),
              spot(round(140, -24, 5, 4), "ink", { strength: 0.9 }),
            ],
          },
        },
        rim([-14, -4, 70, -8, 158, -16, 168, -6, 160, 4, 76, 8, -12, 10], [96]),
        disc(98, -44, 24, 23, CREAM, {
          light: 1.15,
          outer: 4.6,
          painted: {
            ...cream,
            round: 7,
            strokes: [spot(round(98, -44, 17.5, 17), NIGHT)],
          },
        }),
      ],
    },
    eye: {
      on: "upper",
      at: [98, -44],
      gazes: 4,
      blinks: true,
      isInner: true,
      looks: {
        idle: eye("calm"),
        wide: eye("wide"),
        angry: eye("angry"),
        tired: eye("tired"),
        dazed: eye("dazed"),
        shut: eye("shut"),
        hurt: eye("shut"),
      },
      wears: faceOf,
    },
    // What it coughs up is gone before it lies anywhere.
    puff: {
      on: "body",
      at: [112, 4],
      light: "#e8d8f4",
      shine: 0.15,
      isSeldom: true,
      isLost: true,
      glass: [
        disc(10, -4, 20, 16, "#d8c4ea", { light: 1.1, outer: NO_LEAD }),
        disc(34, -14, 13, 11, "#efe2f8", { light: 1.2, outer: NO_LEAD }),
        disc(36, 9, 10, 8, "#cdb6e4", { light: 1.1, outer: NO_LEAD }),
      ],
    },
    nearBrush: {
      on: "body",
      at: [-22, -42],
      glass: brush(false),
      late: 0.2,
      points: 0,
    },
  },
  poses: {
    idle: {
      pose: { ...TUCKED, ...gape(0.1, 0.06), ...brushes(-2.55, -2.1) },
      steps: 16,
    },
    asleep: {
      pose: { ...TUCKED, ...gape(0, 0), ...brushes(-3.3, -3.2) },
      steps: 24,
    },
    "idle hurt": {
      pose: {
        ...TUCKED,
        ...gape(0.45, 0.2),
        ...brushes(-1.3, -1.0),
        body: { turn: -0.5, x: -14 },
        bunny: { x: 20, y: -10 },
      },
      steps: 4,
      ease: overshoot,
    },
    windup: {
      // Dirt! It shuts its mouth, and all of it goes up.
      pose: {
        ...TUCKED,
        ...gape(-0.02, -0.02),
        ...brushes(-3.3, -3.0),
        body: { y: 12, tall: -0.1, wide: 0.06 },
      },
      steps: 6,
      next: [
        {
          // Up on its handle, with both brushes flung high.
          after: WINDUP.rears,
          steps: WINDUP.holds - WINDUP.rears - 4,
          ease: easeOut,
          pose: {
            ...TUCKED,
            ...gape(0.2, 0.12),
            ...brushes(-1.75, -1.0),
            body: { y: -26, x: -18, turn: -0.86, tall: 0.08 },
            handle: { turn: 0.5 },
          },
        },
        {
          // It opens as wide as it goes.
          after: WINDUP.holds,
          steps: 14,
          ease: overshoot,
          pose: {
            ...TUCKED,
            ...gape(0.66, 0.44),
            ...brushes(-1.35, -0.55),
            body: { y: -34, x: -24, turn: -0.96, tall: 0.1 },
            handle: { turn: 0.7 },
            bunny: { x: 10, y: -4 },
          },
        },
        {
          // The last sign: over it goes, with its mouth at the hero and its brushes laid back.
          after: WINDUP.tips,
          steps: WINDUP.goes - WINDUP.tips,
          ease: easeIn,
          pose: {
            ...TUCKED,
            ...gape(0.4, 0.3),
            ...brushes(-2.3, -1.9),
            body: { y: -30, x: -6, turn: 0.7, wide: 0.08, tall: -0.06 },
            handle: { turn: -0.2 },
          },
        },
      ],
    },
    strike: {
      pose: {
        ...TUCKED,
        smear: {},
        ...gape(0.36, 0.2),
        ...brushes(-2.98, -2.8),
        body: { wide: 0.12, tall: -0.1, y: 6 },
        handle: { turn: 0.2 },
      },
      steps: 4,
      ease: easeOut,
    },
    // There is nobody in it, only dust. It sits down hard.
    "rest sits": {
      pose: {
        ...TUCKED,
        ...gape(0.04, 0.02),
        ...brushes(-3.75, -3.6),
        body: { y: 12, tall: -0.1, wide: 0.06, turn: 0.06 },
        handle: { turn: -0.24 },
      },
      steps: 9,
      ease: overshoot,
    },
    // It lies on its hood, with its plate in the air.
    "rest downed": {
      pose: {
        ...TUCKED,
        ...gape(0.3, 0.34),
        ...brushes(-3.5, -3.9),
        body: { turn: 2.86, y: -26 },
        handle: { turn: 0.5 },
        bunny: { x: 26, y: 6 },
      },
      steps: 12,
      ease: easeOut,
    },
    // And up again, on both brushes.
    "rest lifts": {
      pose: {
        ...TUCKED,
        ...gape(0.02, 0.02),
        ...brushes(-1.6, -1.3),
        body: { y: 4, tall: -0.06 },
      },
      steps: 12,
      ease: easeOut,
    },
    rest: {
      pose: { ...TUCKED, ...gape(0.1, 0.06), ...brushes(-3.6, -3.4) },
      steps: 10,
    },
  },
  stirs,
  winces: ({ flung, much }) => ({
    body: { turn: flung() * 0.2, x: flung() * 10 },
    upper: { turn: -much * 0.4 },
    nearBrush: { turn: -flung(1) * 0.7 },
    farBrush: { turn: -flung(2) * 0.7 },
    handle: { turn: -flung(2) * 0.5 },
    bunny: { x: much * 14, y: -much * 12 },
  }),
  glow: { color: "#b8d84a", floor: "#ffe9a0" },
  splinters: [ENAMEL, CREAM, STRAW, WOOD, FLUFF],
}
