import { ROW } from "@/src/sim/foes/yolkel"
import { line, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { easeIn, easeOut, overshoot, swingOver } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NIGHT, NO_LEAD } from "./pieces"
import { stirYolkel, timesOf, winceYolkel } from "./yolkelStirs"

const SHELL = "#f6e2bc"
const SHELL_LIGHT = "#fffbe4"
const SHELL_DEEP = "#8a5a9a"
const SPECK = "#b0703a"
const YOLK = "#f78c18"
const YOLK_LIGHT = "#ffce4e"
const YOLK_DEEP = "#b0401e"

const yolky = { deep: YOLK_DEEP, high: YOLK_LIGHT }
const shelly = { deep: SHELL_DEEP, high: SHELL_LIGHT }
const speck = (x: number, y: number, r: number) =>
  spot(round(x, y, r, r * 0.8), SPECK, { strength: 0.5 })

/** So thin, with a foot that is far too large. */
const leg = (color: string): Glass => [
  {
    points: [
      -5, -6, 5, -6, 5, 11, 14, 12, 23, 16, 25, 22, 20, 25, -9, 25, -12, 21, -6,
      12,
    ],
    colors: [color],
    light: 1.2,
    outer: 4.6,
    painted: {
      ...yolky,
      round: 8,
      strokes: [
        line([10, 17, 12, 25], 2.4, { strength: 0.7 }),
        line([2, 17, 2, 25], 2.4, { strength: 0.7 }),
      ],
    },
  },
]

/** What will be a wing one day, and is a hand until then. It hangs from its 0, 0. */
const wing = (way: 1 | -1, color: string): Glass => [
  {
    points: [
      -6, -5, 4, -7, 11, 2, 14, 12, 18, 19, 12, 21, 11, 28, 5, 24, 0, 28, -5,
      20, -8, 8,
    ].map((value, i) => (i % 2 ? value : value * way)),
    colors: [color],
    light: 1.2,
    outer: 4,
    painted: {
      ...yolky,
      round: 8,
      strokes: [
        line([6 * way, 12, 11 * way, 23], 2.2, { strength: 0.6 }),
        line([0, 13, 3 * way, 25], 2.2, { strength: 0.6 }),
      ],
    },
  },
]

const eyesIn = (look: Look): Glass =>
  lamps(
    {
      at: [
        [-12, 0],
        [15, 0],
      ],
      size: 12,
      color: "#ffdc5a",
      high: "#fffbd0",
    },
    look,
  )

const mouth = (a: number, b: number): Glass => [
  disc(0, 0, a, b, NIGHT, {
    light: 0.4,
    outer: 2.4,
    painted: {
      strokes: [
        spot(round(0, 0, a * 1.1, b * 1.1), NIGHT),
        spot(round(0, b * 0.6, a * 0.55, b * 0.35), "#e0603a"),
      ],
    },
  }),
]

/** Gone, until something brings it. */
const HIDDEN = { tall: -1, wide: -1 }

/** Its yolk is so much taller, and its face stays round on it. */
const rises = (tall: number, more: { wide?: number; turn?: number } = {}) => ({
  yolk: { tall, ...more },
  eyes: { tall: 1 / (1 + tall) - 1 },
  mouth: { tall: 1 / (1 + tall) - 1 },
})
/** Its legs are so far apart, and so much shorter. */
const stands = (apart: number, short: number, turn = 0) => ({
  farLeg: { x: apart, tall: -short, turn: -turn },
  nearLeg: { x: -apart, tall: -short, turn },
})
/** Both wings are so far up: 0 hangs down, and 2.6 is as high as it gets. */
const wings = (near: number, far = near) => ({
  nearWing: { turn: near },
  farWing: { turn: -far },
})

const on = (x: number, y: number) => ({ on: "egg", at: [x, y] }) as const

/** An egg that couldn't wait: its legs are out, and its shell is its helmet. */
export const yolkel: FoeGlass = {
  scale: 0.7,
  gives: 0.5,
  tells: true,
  parts: {
    smear: {
      at: [0, -42],
      light: YOLK,
      shine: 0.4,
      glass: [
        {
          points: [
            -34, 0, -23, -20, 0, -26, 23, -20, 34, 0, 32, 70, 17, 140, 0, 185,
            -17, 140, -32, 70,
          ],
          colors: [YOLK],
          light: 1.5,
          outer: NO_LEAD,
          painted: { ...yolky, round: 16 },
        },
        {
          points: [-17, 4, 0, -10, 17, 4, 16, 70, 0, 140, -16, 70],
          colors: [SHELL],
          light: 1.5,
          outer: NO_LEAD,
          painted: { high: SHELL_LIGHT, deep: YOLK },
        },
      ],
    },
    farLeg: { at: [14, -25], glass: leg("#e8901c") },
    nearLeg: { at: [-11, -25], glass: leg(YOLK) },
    egg: {
      at: [0, -18],
      // The lower half of its shell, broken all around.
      glass: [
        {
          points: [
            -37, -24, -28, -15, -19, -25, -9, -14, 1, -23, 11, -13, 20, -24, 29,
            -15, 37, -24, 36, -10, 29, 1, 15, 7, 0, 8, -15, 7, -29, 1, -36, -10,
          ],
          colors: [SHELL],
          light: 1.14,
          outer: 6,
          painted: {
            ...shelly,
            round: 15,
            strokes: [
              speck(-24, -6, 3),
              speck(21, -6, 2.6),
              speck(5, 1, 2.2),
              line([-9, -14, -6, -7, -11, -2], 2.6, { strength: 0.7 }),
            ],
          },
        },
      ],
    },
    farWing: {
      ...on(32, -19),
      isBehind: true,
      late: 0.3,
      glass: wing(1, "#e8901c"),
    },
    yolk: {
      ...on(0, -4),
      isBehind: true,
      glass: [
        {
          points: [
            -31, 2, -33, -18, -30, -40, -18, -55, 0, -60, 18, -55, 30, -40, 33,
            -18, 31, 2, 0, 7,
          ],
          colors: [YOLK],
          light: 1.16,
          outer: 5,
          painted: {
            ...yolky,
            round: 20,
            strokes: [
              wash([-20, -6, 0, -2, 20, -6], 12, 0.5, YOLK_DEEP),
              wash([-25, -14, -27, -32, -20, -48], 7, 0.55, YOLK_DEEP),
              line([24, -50, 29, -36, 28, -16], 4, {
                paint: "light",
                strength: 0.75,
              }),
              line([-15, -14, -12, -20, -14, -25], 2.6, {
                paint: YOLK_DEEP,
                strength: 0.5,
              }),
              // Its lids, which are only seen while its eyes are shut.
              line([-18, -35, -9, -30, 0, -35], 3.6, { paint: YOLK_DEEP }),
              line([9, -35, 18, -30, 27, -35], 3.6, { paint: YOLK_DEEP }),
            ],
          },
        },
      ],
    },
    shine: {
      on: "yolk",
      at: [0, -30],
      isBehind: true,
      light: YOLK,
      shine: 1,
      glass: [
        {
          points: round(0, 0, 13, 20),
          colors: [YOLK],
          light: 1.5,
          outer: NO_LEAD,
          painted: {},
        },
      ],
    },
    eyes: {
      on: "yolk",
      at: [3, -33],
      blinks: true,
      looks: {
        idle: eyesIn("wide"),
        windup: eyesIn("wide"),
        gathers: eyesIn("sly"),
        rages: eyesIn("angry"),
        shuts: eyesIn("shut"),
        strike: eyesIn("angry"),
        rest: eyesIn("dazed"),
        hurt: eyesIn("shut"),
        asleep: eyesIn("shut"),
      },
      wears: (foe) => {
        const { mood, moodSteps } = foe
        if (foe.isAsleep) return "asleep"
        if (mood !== "windup") return mood
        const { gathers, opens, snaps } = timesOf(foe)
        if (moodSteps < gathers) return "windup"
        if (moodSteps < opens) return "gathers"
        return moodSteps < snaps ? "rages" : "shuts"
      },
    },
    mouth: {
      on: "yolk",
      at: [5, -14],
      looks: {
        idle: mouth(5, 3),
        windup: mouth(12, 9),
        strike: mouth(10, 9),
        rest: mouth(6, 7),
        hurt: mouth(11, 10),
      },
    },
    // And the upper half.
    cap: {
      ...on(0, -52),
      isBehind: true,
      late: 0.12,
      glass: [
        {
          points: [
            -34, 0, -31, -10, -23, -21, -12, -26, 0, -28, 12, -26, 23, -21, 31,
            -10, 34, 0, 26, 7, 18, -2, 10, 8, 1, -1, -9, 8, -17, -2, -26, 7,
          ],
          colors: [SHELL],
          light: 1.18,
          outer: 6,
          painted: {
            ...shelly,
            round: 17,
            strokes: [
              speck(-15, -12, 3.2),
              speck(-3, -20, 2.6),
              speck(16, -9, 2.8),
              line([1, -1, 4, -8, 0, -13], 2.6, { strength: 0.7 }),
            ],
          },
        },
      ],
    },
    nearWing: { ...on(-33, -18), late: 0.3, glass: wing(-1, YOLK) },
  },
  // Each of a row is a little later than the one before it.
  acts: ({ mood, id, vy }) => {
    if (mood === "windup") return `${id % ROW}`
    return mood === "strike" && vy > 0 ? "down" : ""
  },
  poses: {
    idle: {
      pose: { smear: HIDDEN, shine: HIDDEN, ...wings(0.03) },
      steps: 12,
    },
    windup: windsUp(0),
    ...Object.fromEntries(
      Array.from({ length: ROW }, (_, id) => [`windup ${id}`, windsUp(id)]),
    ),
    strike: {
      // It shoots up, as long as it gets, and its feet can hardly let go of the floor.
      pose: {
        smear: HIDDEN,
        shine: HIDDEN,
        ...rises(0.13),
        egg: { y: 2, tall: 0.1, wide: -0.17 },
        cap: { y: 0 },
        ...wings(-0.25),
        ...stands(-5, -0.55, 0.3),
      },
      steps: 2,
      next: [
        {
          // Then it pulls in its legs, and is round.
          after: 8,
          steps: 8,
          ease: easeOut,
          pose: {
            smear: HIDDEN,
            shine: HIDDEN,
            ...rises(0.05),
            egg: { y: -4, tall: -0.1, wide: 0.1 },
            cap: { y: -3, turn: 0.1 },
            ...wings(1.95),
            ...stands(2, 0.45, 0.6),
          },
        },
      ],
    },
    // Both feet first.
    "strike down": {
      pose: {
        smear: HIDDEN,
        shine: HIDDEN,
        ...rises(0.24),
        egg: { y: 1, tall: 0.05, wide: -0.1 },
        cap: { y: -5, turn: -0.18 },
        ...wings(2.75),
        farLeg: { x: -2, tall: 0.35, wide: 0.5, turn: -0.25 },
        nearLeg: { x: 0, tall: 0.35, wide: 0.5, turn: -0.25 },
      },
      steps: 7,
      ease: easeOut,
    },
    rest: {
      // All of it is flat, and its helmet flies off.
      pose: {
        smear: HIDDEN,
        shine: HIDDEN,
        ...rises(0.1),
        egg: { y: 12, tall: -0.42, wide: 0.24 },
        cap: { y: -44, x: 5, turn: 0.4 },
        ...wings(2.3),
        ...stands(20, 0.3, 0.5),
      },
      steps: 2,
      next: [
        {
          // It goes too far, and nearly falls on its face.
          after: 4,
          steps: 8,
          ease: easeOut,
          pose: {
            smear: HIDDEN,
            shine: HIDDEN,
            ...rises(0.16, { turn: 0.1 }),
            egg: { x: 4, y: -2, tall: 0.07, wide: -0.05, turn: 0.26 },
            cap: { y: -13, x: 6, turn: 0.3 },
            ...wings(2.3, 1.7),
            ...stands(6, 0.1, -0.3),
          },
        },
        {
          // So it sits down instead, with its helmet over its eyes.
          after: 13,
          steps: 10,
          ease: swingOver,
          pose: {
            smear: HIDDEN,
            shine: HIDDEN,
            ...rises(-0.1),
            egg: { x: 0, y: 9, tall: -0.08, wide: 0.08, turn: -0.36 },
            cap: { y: 7, x: 9, turn: 0.34 },
            ...wings(0.1, 0.7),
            farLeg: { x: 10, y: -5, turn: -1.1, tall: 0.15 },
            nearLeg: { x: 27, y: 2, turn: -0.8, tall: 0.15 },
          },
        },
        {
          // It pushes that up, and is on its feet again.
          after: 50,
          steps: 12,
          ease: swingOver,
          pose: {
            smear: HIDDEN,
            shine: HIDDEN,
            ...rises(0.04),
            egg: { y: 3, tall: -0.05, turn: 0.1 },
            cap: { y: -5, turn: -0.1 },
            ...wings(2.1, 0.4),
            ...stands(3, 0.1),
          },
        },
      ],
    },
    // It is an egg again, and nothing else.
    asleep: {
      pose: {
        smear: HIDDEN,
        shine: HIDDEN,
        ...rises(-0.3),
        egg: { y: 14, tall: -0.05, wide: 0.05 },
        cap: { y: 21 },
        ...wings(0),
        ...stands(-2, 0.7),
      },
      steps: 24,
    },
  },
  stirs: stirYolkel,
  winces: winceYolkel,
  glow: { color: "#c8a050", floor: "#ffd88a" },
  splinters: [SHELL, SHELL_LIGHT, YOLK, "#ffffff", YOLK_DEEP],
}

/** The wind-up of one that does all of it so many steps later. */
function windsUp(id: number): FoeGlass["poses"][string] {
  const { gathers, opens, snaps } = timesOf({ id })
  return {
    // It starts right off its feet, and its helmet goes higher still.
    pose: {
      smear: HIDDEN,
      shine: HIDDEN,
      ...rises(0.25),
      egg: { y: -8, tall: 0.05, wide: -0.09, turn: -0.14 },
      cap: { y: -13, x: -4, turn: -0.34 },
      ...wings(1.5),
      farLeg: { y: -11, x: 3, turn: -0.55 },
      nearLeg: { y: -11, x: -3, turn: 0.3 },
    },
    steps: 5,
    ease: easeOut,
    next: [
      {
        // It sinks back into its shell, away from where it will go.
        after: gathers,
        steps: 10,
        ease: easeOut,
        pose: {
          smear: HIDDEN,
          shine: HIDDEN,
          ...rises(-0.25),
          egg: { y: 11, tall: -0.2, wide: 0.22, turn: -0.18 },
          cap: { y: 12, turn: -0.06 },
          ...wings(-0.5),
          ...stands(8, 0.3, 0.2),
        },
      },
      {
        // The shell breaks open, and all of its yolk stands up and shines.
        after: opens,
        steps: 12,
        ease: overshoot,
        pose: {
          smear: HIDDEN,
          ...rises(1.05, { turn: 0.06, wide: -0.1 }),
          shine: { tall: -0.4, wide: 0.5 },
          egg: { y: -1, wide: 0.06 },
          cap: { x: 7, y: -59, turn: 0.1 },
          ...wings(2.15),
          ...stands(10, 0, 0.2),
        },
      },
      {
        // It snaps shut, and is a spring.
        after: snaps,
        steps: 4,
        ease: easeIn,
        pose: {
          smear: HIDDEN,
          shine: HIDDEN,
          ...rises(-0.3),
          egg: { y: 12, tall: -0.26, wide: 0.2 },
          cap: { y: 23 },
          ...wings(-0.9),
          ...stands(10, 0.45, 0.25),
        },
      },
    ],
  }
}
