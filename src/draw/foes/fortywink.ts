import { EYES, openEyes } from "@/src/sim/foes/fortywink"
import type { Foe } from "@/src/sim/foes/foe"
import { between, line, round, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, mouthAt } from "./pieces"

const LINEN = "#f2dfc0"
const LINEN_LIGHT = "#fffdf0"
const LINEN_DEEP = "#8a5a90"
const LID = "#d9a890"
const CAP = "#3a62d8"
const CAP_LIGHT = "#a0dcff"
const CAP_DEEP = "#20146a"
const DOWN = "#fff0d0"
const SEAM = { paint: CAP, width: [3.4], strength: 0.55 } as const
/** Its middle over its feet. */
const MIDDLE = -34
/** How far it goes while it turns by 1. */
const RADIUS = 32

/** How far each is turned as it tumbles. It rocks back to where its face is up. */
const turned = new WeakMap<Foe, number>()
const SETTLES = 0.8
const rollOf = (foe: Foe, walked: number) => {
  const was = turned.get(foe) ?? 0
  const now =
    foe.mood === "strike"
      ? (walked / RADIUS) % (Math.PI * 2)
      : Math.sin(was / 2) * 2 * SETTLES
  turned.set(foe, now)
  return now
}

const EYE = { color: "#b8f04a", high: "#fbffd0" } as const
const SIZE = 11
const PLACES = [
  [14, -6],
  [-12, -6],
] as const
const one = { ...EYE, at: [[0, 0]], size: SIZE } as const

/** Shut: one thick line, with its lashes down. */
const shut: Glass = [
  {
    points: round(0, 0, SIZE, SIZE * 0.9),
    colors: [LID],
    light: 1.05,
    outer: 0,
    painted: {
      high: LINEN,
      deep: LINEN_DEEP,
      round: 8,
      strokes: [line([-SIZE, 0, 0, SIZE * 0.66, SIZE, 0], 5, { strength: 1 })],
    },
  },
]

const eyeParts = Object.fromEntries(
  PLACES.map((at, i) => {
    // One look for each number of eyes that are open.
    const looks = Array.from({ length: EYES + 1 }, (_, count) => [
      count > 0 ? `idle ${count}` : "idle",
      count > i ? lamps(one, "wide") : shut,
    ])
    return [
      `eye${i}`,
      {
        on: "body",
        at,
        looks: {
          ...Object.fromEntries(looks),
          windup: lamps(one, "angry", true),
          strike: lamps(one, "wide", true),
          rest: lamps(one, i % 2 ? "dazed" : "tired"),
        },
      },
    ]
  }),
)

const mouth = mouthAt(2, 13)

/** A pillow that is fast asleep, and wants to stay so. */
export const fortywink: FoeGlass = {
  scale: 0.62,
  parts: {
    body: {
      at: [0, MIDDLE],
      glass: [
        {
          // Plump, with an ear at each corner.
          points: [
            -47, -34, -34, -31, 0, -33, 34, -31, 47, -34, 39, -18, 41, 0, 39,
            18, 47, 33, 32, 30, 0, 34, -32, 30, -47, 33, -39, 18, -41, 0, -39,
            -18,
          ],
          colors: [LINEN],
          light: 1.2,
          outer: 6,
          painted: {
            deep: LINEN_DEEP,
            high: LINEN_LIGHT,
            round: 26,
            strokes: [
              // The seam, and the folds at its corners.
              line([-33, -23, -30, 0, -33, 22], 3.4, SEAM),
              line([33, -23, 31, 0, 33, 22], 3.4, SEAM),
              wash([-32, 24, 0, 27, 32, 24], 10, 0.4, LINEN_DEEP),
            ],
          },
        },
      ],
    },
    ...eyeParts,
    mouth: {
      on: "body",
      looks: {
        idle: mouth(4, 3),
        windup: mouth(9, 4),
        strike: mouth(8, 8),
        rest: mouth(6, 5),
      },
    },
    cap: {
      on: "body",
      at: [-8, -28],
      late: 0.12,
      glass: [
        {
          points: [-25, 2, -20, -14, -6, -24, 12, -20, 24, 2],
          colors: [CAP],
          light: 1.15,
          outer: 5,
          painted: {
            deep: CAP_DEEP,
            high: CAP_LIGHT,
            round: 12,
            strokes: between([-12, 0, -8, -22], [12, 0, 4, -22], 2, (points) =>
              line(points, 6, { paint: CAP_LIGHT, width: [6], strength: 0.7 }),
            ),
          },
        },
      ],
    },
    tip: {
      on: "cap",
      at: [-10, -16],
      late: 0.6,
      points: 2.4,
      isBehind: true,
      glass: [
        {
          points: [14, -8, -6, -10, -26, 2, -34, 20, -25, 22, -14, 10, 4, 10],
          colors: [CAP],
          light: 1.1,
          outer: 5,
          painted: { deep: CAP_DEEP, high: CAP_LIGHT, round: 8 },
        },
        {
          points: round(-30, 23, 9),
          colors: [DOWN],
          light: 1.25,
          outer: 4,
          painted: { deep: "#a07aa0", high: "#fffbe4", round: 6 },
        },
      ],
    },
    // It snores. Awake, `stirs` leaves nothing of it.
    bubble: {
      on: "body",
      at: [20, 12],
      light: "#bfe8ff",
      glass: [
        disc(12, 0, 13, 13, "#bfe8ff", { light: 1.3, outer: 1.6 }),
        disc(8, -5, 3, 4, "#ffffff", { light: 1.8, outer: 0 }),
      ],
    },
  },
  poses: {
    // It has sunk into itself.
    idle: { pose: { body: { y: 5, tall: -0.16, wide: 0.1 } } },
    // It sits up, stretches, and leans back to throw itself over.
    windup: {
      pose: {
        body: { y: -2, wide: -0.06, tall: 0.1, turn: -0.4 },
        cap: { y: 4, tall: -0.2 },
      },
      steps: 40,
      ease: creep,
    },
    strike: {
      pose: {
        body: { y: 0, wide: -0.04, tall: -0.04 },
        cap: { y: 11, tall: -0.7, wide: -0.1 },
        tip: { x: 6, wide: -0.6, tall: -0.5 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        body: { y: 9, tall: -0.28, wide: 0.16 },
        cap: { y: 10, tall: -0.5, turn: 0.06 },
        tip: { x: 4, wide: -0.3, tall: -0.2 },
      },
      steps: 12,
      ease: easeOut,
    },
  },
  stirs({ foe, time, walked }) {
    const { mood, moodSteps } = foe
    const breath = Math.sin(time * 0.045)
    const open = openEyes(foe)
    const isAsleep = mood === "idle" && open === 0
    const sway = mood === "rest" ? Math.sin(moodSteps * 0.16) * 0.12 : 0
    /** With each eye that opens it starts, and it trembles before it goes. */
    const start = mood === "idle" && open > 0 && moodSteps < 14
    const tremble = start ? Math.sin(moodSteps * 1.3) * (14 - moodSteps) : 0
    const blow = isAsleep ? breath * 0.45 - 0.2 : -1
    const drowse = Math.sin(time * 0.045 + 0.9)
    return {
      body: {
        y: mood === "idle" ? -breath * 1.5 : 0,
        tall: mood === "idle" ? breath * 0.09 : 0,
        wide: mood === "idle" ? -breath * 0.03 : 0,
        // It nods off a little further with each breath.
        turn:
          rollOf(foe, walked) +
          sway +
          tremble * 0.014 +
          (isAsleep ? drowse * 0.05 : 0),
      },
      tip: { turn: isAsleep ? breath * 0.3 : 0 },
      mouth: {
        tall: isAsleep ? breath * 0.35 : 0,
      },
      bubble: { wide: blow, tall: blow },
    }
  },
  glow: { color: "#a88a6a", floor: "#ffe8b0" },
  splinters: [LINEN, LINEN_LIGHT, CAP, CAP_LIGHT, DOWN],
}
