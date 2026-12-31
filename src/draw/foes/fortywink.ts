import { EYES, openEyes } from "@/src/sim/foes/fortywink"
import type { Foe } from "@/src/sim/foes/foe"
import { alongLines, between, line, ring, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NIGHT } from "./pieces"

const SKIN = "#c88a3a"
const SKIN_LIGHT = "#ffe6a0"
const SKIN_DEEP = "#6a2444"
const SPROUT = "#7ac83a"
const CAP = "#3a62d8"
const CAP_LIGHT = "#a0dcff"
const CAP_DEEP = "#20146a"
const DOWN = "#fff0d0"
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

const foot: Glass = [
  {
    points: [-11, 0, -12, -11, 4, -13, 15, -7, 17, 1],
    colors: ["#8a4a3a"],
    painted: { high: "#e0a870", deep: "#3a1040" },
  },
]

const one = (size: number) =>
  ({
    at: [[0, 0]],
    size: size * 0.82,
    color: "#b8f04a",
    high: "#fbffd0",
  }) as const

/** A lid that is shut, and the crease under it. */
const shut = (r: number): Glass => [
  {
    points: ring(0, 0, r * 1.05, r * 0.95).slice(0, 24),
    colors: [SKIN],
    light: 1.05,
    outer: 2.2,
    painted: {
      high: SKIN_LIGHT,
      deep: SKIN_DEEP,
      round: r * 0.8,
      strokes: [
        line([-r, r * 0.12, 0, r * 0.62, r, r * 0.12], r * 0.36, {
          width: [r * 0.12, r * 0.3, r * 0.3, r * 0.12],
          strength: 1,
        }),
        line([-r * 0.5, -r * 0.3, 0, -r * 0.48, r * 0.5, -r * 0.3], r * 0.16, {
          strength: 0.4,
        }),
      ],
    },
  },
]

/** They open one after the other, from the one that looks out for the others. */
const PLACES = [
  { at: [30, -14], size: 15 },
  { at: [-4, -26], size: 11 },
  { at: [38, 18], size: 9 },
  { at: [-34, -6], size: 12 },
  { at: [-10, 24], size: 10 },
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

const mouth = (a: number, b: number): Glass => [
  {
    points: ring(14, 8, a, b).slice(0, 24),
    colors: [NIGHT],
    light: 0.4,
    outer: 2.6,
    painted: {},
  },
]

/** A potato with five eyes, all of which it wants to keep shut. */
export const fortywink: FoeGlass = {
  parts: {
    farFoot: { at: [-24, 0], glass: foot },
    nearFoot: { at: [16, 0], glass: foot },
    body: {
      at: [0, MIDDLE],
      glass: [
        {
          points: [
            -62, 10, -60, -22, -38, -46, -8, -50, 20, -56, 50, -40, 64, -10, 58,
            22, 38, 46, 4, 52, -34, 48, -56, 34,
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
                spot(ring(x, y, a, b).slice(0, 24), SKIN_DEEP, {
                  strength: 0.6,
                }),
              ),
              line([-54, -8, -48, -22, -36, -34], 2, { strength: 0.35 }),
              line([-20, 34, 4, 38, 24, 28], 2, { strength: 0.3 }),
              wash([-36, -36, 0, -40, 34, -36], 14, 0.4, SKIN_DEEP),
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
      at: [-52, -28],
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
      at: [-2, -44],
      late: 0.12,
      glass: [
        {
          points: [
            -33, 8, -33, -9, -16, -19, 12, -20, 31, -9, 36, 5, 20, 10, -8, 12,
          ],
          colors: [CAP],
          light: 1.1,
          cut: alongLines([-36, 2, 0, 3, 38, -2]),
          painted: {
            deep: CAP_DEEP,
            high: CAP_LIGHT,
            round: 13,
            strokes: between(
              [-18, 0, -18, -10],
              [24, -2, 18, -12],
              4,
              (points) =>
                line(points, 5, {
                  paint: CAP_LIGHT,
                  width: [4.5],
                  strength: 0.75,
                }),
            ),
          },
        },
      ],
    },
    tip: {
      on: "cap",
      at: [-22, -4],
      late: 0.6,
      points: 2.6,
      glass: [
        {
          points: [12, -12, -8, -13, -28, 2, -28, 13, -12, 9, 10, 10],
          colors: [CAP],
          light: 1.1,
          painted: {
            deep: CAP_DEEP,
            high: CAP_LIGHT,
            strokes: [
              line([-3, -7, 0, 0, -2, 9], 4.5, {
                paint: CAP_LIGHT,
                width: [4.5],
                strength: 0.75,
              }),
              line([-15, -5, -12, 2, -14, 10], 4.5, {
                paint: CAP_LIGHT,
                width: [4.5],
                strength: 0.75,
              }),
            ],
          },
        },
        {
          points: ring(-30, 12, 8).slice(0, 24),
          colors: [DOWN],
          light: 1.2,
          outer: 3.4,
          painted: { deep: "#a07aa0", high: "#fffbe4" },
        },
      ],
    },
    // It snores. Awake, `stirs` leaves nothing of it.
    bubble: {
      on: "body",
      at: [40, 4],
      light: "#bfe8ff",
      glass: [
        disc(12, 0, 13, 13, "#bfe8ff", { light: 1.3, outer: 1.6 }),
        disc(8, -5, 3, 4, "#ffffff", { light: 1.8, outer: 0 }),
      ],
    },
  },
  poses: {
    idle: { pose: { body: { y: 10, tall: -0.08, wide: 0.02 } } },
    // It pulls in its feet, and swells with rage.
    windup: {
      pose: {
        body: { y: 4, wide: 0.02, tall: 0.06, turn: -0.42 },
        nearFoot: { tall: -0.4 },
        farFoot: { tall: -0.4 },
      },
      steps: 50,
      ease: creep,
    },
    strike: {
      pose: {
        body: { y: 2, wide: -0.05, tall: -0.05 },
        nearFoot: { wide: -1, tall: -1 },
        farFoot: { wide: -1, tall: -1 },
      },
      steps: 4,
    },
    rest: {
      pose: {
        body: { y: 12, tall: -0.14, wide: 0.04 },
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
    const roll = rollOf(foe, walked)
    const blow = isAsleep ? breath * 0.45 - 0.2 : -1
    return {
      body: {
        tall: mood === "idle" ? breath * 0.035 : 0,
        turn: roll + sway + tremble * 0.007,
      },
      bubble: { wide: blow, tall: blow },
    }
  },
  glow: { color: "#a8702a", floor: "#ffc86a" },
  splinters: [SKIN, SKIN_LIGHT, SPROUT, CAP, DOWN],
}
