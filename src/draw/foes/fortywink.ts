import { EYES, openEyes } from "@/src/sim/foes/fortywink"
import type { Foe } from "@/src/sim/foes/foe"
import { between, line, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, mouthAt } from "./pieces"

const SKIN = "#c88a3a"
const SKIN_LIGHT = "#ffe6a0"
const SKIN_DEEP = "#6a2444"
const LID = "#d0703a"
const SPROUT = "#7ac83a"
const CAP = "#3a62d8"
const CAP_LIGHT = "#a0dcff"
const CAP_DEEP = "#20146a"
const DOWN = "#fff0d0"
const STRIPE = {
  paint: CAP_LIGHT,
  width: [7],
  strength: 0.8,
} as const
/** Its middle over its feet. */
const MIDDLE = -62
/** How far it rolls while it turns by 1. */
const RADIUS = 44

/** How far each is turned as it rolls. It rocks back to where its face is up. */
const turned = new WeakMap<Foe, number>()
const SETTLES = 0.8
const rollOf = (foe: Foe, walked: number) => {
  const was = turned.get(foe) ?? 0
  const now =
    foe.mood === "strike"
      ? Math.asin(Math.sin(walked / RADIUS / 2)) * 2
      : was * SETTLES
  turned.set(foe, now)
  return now
}

/** A slipper: what it was going to get up in. */
const foot: Glass = [
  {
    points: [-16, 1, -18, -10, -8, -17, 8, -16, 20, -9, 23, 1],
    colors: [CAP],
    light: 1.1,
    painted: { high: CAP_LIGHT, deep: CAP_DEEP, round: 8 },
  },
  {
    points: round(12, -14, 7),
    colors: [DOWN],
    light: 1.2,
    outer: 3,
    painted: { deep: "#a07aa0", high: "#fffbe4" },
  },
]

const one = (size: number) =>
  ({
    at: [[0, 0]],
    size: size * 0.82,
    color: "#b8f04a",
    high: "#fbffd0",
  }) as const

/** A lid that is shut, with its lashes down. */
const shut = (r: number): Glass => [
  {
    points: round(0, 0, r * 1.08, r * 0.92),
    colors: [LID],
    light: 1.05,
    outer: 2.4,
    painted: {
      high: "#ffc070",
      deep: SKIN_DEEP,
      round: r * 0.7,
      strokes: [
        line([-r, r * 0.1, 0, r * 0.66, r, r * 0.1], r * 0.34, {
          width: [r * 0.14, r * 0.34, r * 0.34, r * 0.14],
          strength: 1,
        }),
        ...[-0.5, 0, 0.5].map((x) =>
          line(
            [x * r, r * (0.56 - Math.abs(x) * 0.3), x * r * 1.4, r * 0.96],
            r * 0.18,
            { strength: 1 },
          ),
        ),
      ],
    },
  },
]

/** They open one after the other, from the one that looks out for the others. */
const PLACES = [
  { at: [18, -12], size: 20 },
  { at: [-20, -12], size: 11 },
  { at: [47, -14], size: 10 },
  { at: [-40, 14], size: 12 },
  { at: [-6, 28], size: 11 },
] as const

const eyeParts = Object.fromEntries(
  PLACES.map(({ at, size }, i) => {
    // One look for each number of eyes that are open.
    const looks = Array.from({ length: EYES + 1 }, (_, count) => [
      count > 0 ? `idle ${count}` : "idle",
      count > i ? lamps(one(size), "wide") : shut(size),
    ])
    return [
      `eye${i}`,
      {
        on: "body",
        at,
        looks: {
          ...Object.fromEntries(looks),
          windup: lamps(one(size), "angry", true),
          strike: lamps(one(size), "wide", true),
          rest: lamps(one(size), i % 2 ? "dazed" : "tired"),
        },
      },
    ]
  }),
)

const mouth = mouthAt(34, 22)

/** A potato with five eyes, all of which it wants to keep shut. */
export const fortywink: FoeGlass = {
  parts: {
    farFoot: { at: [-32, 0], glass: foot },
    nearFoot: { at: [24, 0], glass: foot },
    body: {
      at: [0, MIDDLE],
      glass: [
        {
          points: [
            -61, 20, -57, -10, -46, -34, -20, -52, 12, -56, 40, -46, 57, -26,
            57, -8, 52, 2, 62, 16, 60, 36, 42, 48, 8, 53, -32, 51, -54, 40,
          ],
          colors: [SKIN],
          light: 1.08,
          painted: {
            deep: SKIN_DEEP,
            high: SKIN_LIGHT,
            round: 44,
            hatch: 0.12,
            strokes: [
              // Earth that nobody has washed off.
              ...[
                [-48, 16, 5, 3],
                [22, 38, 6, 3.5],
                [-24, 40, 4, 2.5],
                [8, -40, 5, 2.5],
                [52, 2, 3, 4],
              ].map(([x, y, a, b]) =>
                spot(round(x, y, a, b), SKIN_DEEP, {
                  strength: 0.6,
                }),
              ),
              line([-54, -8, -48, -22, -36, -34], 2, { strength: 0.35 }),
              line([-20, 34, 4, 38, 24, 28], 2, { strength: 0.3 }),
              // The shadow of its cap, and the fold between brow and jowl
              wash([-44, -30, 0, -38, 46, -32], 15, 0.5, SKIN_DEEP),
              line([57, 0, 44, 5, 30, 4], 4, {
                width: [5, 3, 0.6],
                strength: 0.7,
              }),
            ],
          },
        },
      ],
    },
    ...eyeParts,
    mouth: {
      on: "body",
      looks: {
        idle: mouth(6, 4),
        windup: mouth(13, 6),
        strike: mouth(12, 11),
        rest: mouth(9, 7),
      },
    },
    sprout: {
      on: "body",
      at: [-58, 14],
      late: 0.5,
      points: -2.4,
      isBehind: true,
      glass: [
        {
          points: [6, 6, -8, -4, -12, -20, -4, -14, 6, -22, 6, -8, 12, 0],
          colors: [SPROUT],
          light: 1.2,
          outer: 3.6,
          painted: {
            high: "#e8ff9a",
            deep: "#1a5a4a",
            strokes: [line([4, 2, -4, -8, -9, -17], 1.8, { strength: 0.6 })],
          },
        },
      ],
    },
    cap: {
      on: "body",
      at: [-2, -42],
      late: 0.12,
      glass: [
        {
          points: [-38, 4, -34, -16, -18, -31, 8, -34, 28, -22, 42, 2, 2, -2],
          colors: [CAP],
          light: 1.1,
          painted: {
            deep: CAP_DEEP,
            high: CAP_LIGHT,
            round: 16,
            strokes: between(
              [-22, 0, -14, -30],
              [30, 0, 12, -32],
              3,
              (points) => line(points, 9, STRIPE),
            ),
          },
        },
        // The brim, which is turned up
        {
          points: [
            -47, 10, -45, -2, -24, -8, 2, -10, 28, -7, 47, 0, 49, 12, 26, 5, 2,
            2, -24, 4,
          ],
          colors: [DOWN],
          light: 1.15,
          painted: {
            deep: "#a07aa0",
            high: "#fffbe4",
            round: 6,
            strokes: between([-34, -4, -35, 5], [36, -4, 37, 6], 6, (points) =>
              line(points, 1.8, { strength: 0.35 }),
            ),
          },
        },
      ],
    },
    tip: {
      on: "cap",
      at: [-20, -20],
      late: 0.6,
      points: 2.4,
      isBehind: true,
      glass: [
        {
          points: [
            22, -13, 2, -18, -22, -10, -40, 8, -47, 30, -37, 33, -24, 18, -8,
            12, 6, 16,
          ],
          colors: [CAP],
          light: 1.1,
          painted: {
            deep: CAP_DEEP,
            high: CAP_LIGHT,
            round: 10,
            strokes: [
              line([-8, -14, -2, 0, -4, 12], 8, STRIPE),
              line([-32, -2, -24, 8, -26, 18], 7, STRIPE),
            ],
          },
        },
        {
          points: round(-42, 36, 11),
          colors: [DOWN],
          light: 1.25,
          outer: 3.4,
          painted: { deep: "#a07aa0", high: "#fffbe4", round: 6 },
        },
      ],
    },
    // It snores. Awake, `stirs` leaves nothing of it.
    bubble: {
      on: "body",
      at: [50, 14],
      light: "#bfe8ff",
      glass: [
        disc(12, 0, 13, 13, "#bfe8ff", { light: 1.3, outer: 1.6 }),
        disc(8, -5, 3, 4, "#ffffff", { light: 1.8, outer: 0 }),
      ],
    },
  },
  poses: {
    idle: { pose: { body: { y: 1, tall: -0.08, wide: 0.02 } } },
    // It pulls in its feet, and swells with rage.
    windup: {
      pose: {
        body: { y: 2, wide: 0.08, tall: 0.09, turn: -0.46 },
        cap: { y: 1, turn: -0.1 },
        nearFoot: { tall: -0.3, x: 10, turn: -0.35 },
        farFoot: { tall: -0.5, x: -8 },
      },
      steps: 50,
      ease: creep,
    },
    strike: {
      pose: {
        body: { y: 2, wide: -0.05, tall: -0.05 },
        // It rolls its own cap flat.
        cap: { y: 12, tall: -0.55 },
        tip: { x: 12, y: 4, wide: -0.55, tall: -0.3 },
        nearFoot: { wide: -1, tall: -1 },
        farFoot: { wide: -1, tall: -1 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        body: { y: 12, tall: -0.14, wide: 0.04 },
        cap: { y: 8, tall: -0.3, turn: 0.06 },
        tip: { x: 6, wide: -0.25, tall: -0.1 },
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
    const drowse = Math.sin(time * 0.045 + 0.9)
    const twitch = Math.max(0, Math.sin(time * 0.021)) ** 30
    const roll = rollOf(foe, walked)
    const blow = isAsleep ? breath * 0.45 - 0.2 : -1
    return {
      body: {
        tall: mood === "idle" ? breath * 0.085 : 0,
        wide: mood === "idle" ? -breath * 0.035 : 0,
        // It nods off a little further with each breath.
        turn: roll + sway + tremble * 0.007 + (isAsleep ? drowse * 0.07 : 0),
      },
      cap: { turn: isAsleep ? -drowse * 0.07 : 0 },
      tip: { turn: isAsleep ? breath * 0.3 : 0 },
      nearFoot: { turn: isAsleep ? -twitch * 0.35 : 0 },
      mouth: { tall: isAsleep ? breath * 0.35 : 0 },
      sprout: {
        turn: isAsleep ? Math.sin(time * 0.045 - 1) * 0.25 : 0,
      },
      bubble: { wide: blow, tall: blow },
    }
  },
  glow: { color: "#a8702a", floor: "#ffc86a" },
  splinters: [SKIN, SKIN_LIGHT, SPROUT, CAP, DOWN],
}
