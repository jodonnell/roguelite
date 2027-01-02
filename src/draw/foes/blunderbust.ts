import {
  FILLS_AT,
  FULL_AT,
  SHUTS_EYES_AT,
  SPITS,
} from "@/src/sim/foes/blunderbust"
import type { Foe } from "@/src/sim/foes/foe"
import { clamp01 } from "../between"
import { between, line, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import {
  creep,
  easeIn,
  easeOut,
  type Ease,
  overshoot,
  swingOver,
} from "../pose"
import { marbleGlass } from "../shots/shooters"
import type { FoeGlass } from "./figure"
import type { Pose } from "./foeGlass"
import { lamps } from "./lamps"
import { disc, NIGHT } from "./pieces"

const MARBLE = "#c4cdf0"
const MARBLE_LIGHT = "#fff8e0"
const MARBLE_DEEP = "#4a3c9a"
const PLINTH = "#2f7a92"
const CLOAK = "#3a9aa4"
/** Where no light gets, among his curls. */
const CURLS = "#8288d0"
const LEAF = "#f0b43c"

const marble = { deep: MARBLE_DEEP, high: MARBLE_LIGHT }
const slate = { deep: "#1c2468", high: "#a8f0e8" }
const gold = { deep: "#8a3a3c", high: "#fff6b8" }

/** In three gulps, each of which one sees. */
const gulps: Ease = (part) =>
  part + Math.sin(part * Math.PI * 6) * -0.05 + (1 - part) * part * 0.3

const plinth: Glass = [
  {
    points: [-50, -40, 50, -40, 56, -10, -56, -10],
    colors: [PLINTH],
    isSharp: true,
    outer: 6,
    painted: {
      ...slate,
      round: 10,
      strokes: [
        line([-40, -30, -44, -16], 2.4, { strength: 0.4 }),
        wash([40, -34, 43, -16], 6, 0.6, "#d8fff4"),
      ],
    },
  },
  {
    points: [-64, -14, 64, -14, 67, 1, -67, 1],
    colors: [PLINTH],
    isSharp: true,
    light: 1.15,
    outer: 5.5,
    painted: {
      ...slate,
      round: 7,
      strokes: [line([-54, -8, 0, -9, 56, -8], 3, { paint: "light" })],
    },
  },
  // Who he was is worn off.
  {
    points: [-24, -33, 24, -33, 25, -18, -25, -18],
    colors: [LEAF],
    isSharp: true,
    light: 1.15,
    outer: 3.4,
    painted: {
      ...gold,
      round: 5,
      strokes: [
        line([-17, -25, -6, -26, 2, -24], 2.6, { strength: 0.6 }),
        line([8, -25, 16, -26], 2.6, { strength: 0.4 }),
      ],
    },
  },
]

/** His shoulders, cut off as busts are, with a cloak over one of them. */
const chest: Glass = [
  {
    points: [
      -58, -2, -60, -22, -42, -38, -20, -46, 20, -46, 44, -36, 58, -20, 52, -2,
      22, 6, -24, 6,
    ],
    colors: [CLOAK],
    light: 0.98,
    outer: 6,
    painted: {
      ...slate,
      round: 15,
      strokes: [
        ...between(
          [-52, -18, -20, -14, 22, -36],
          [-42, 0, -8, 2, 44, -20],
          4,
          (points) => line(points, 3, { strength: 0.55 }),
        ),
        wash([34, -32, 46, -16, 42, -4], 7, 0.6, "#d8fff4"),
      ],
    },
  },
  disc(-30, -30, 9, 8, LEAF, {
    light: 1.3,
    outer: 3.6,
    painted: { ...gold, round: 5 },
  }),
]

const curl = (x: number, y: number, r: number): Shape =>
  disc(x, y, r, r, CURLS, {
    light: 0.95,
    outer: 4.5,
    painted: {
      ...marble,
      round: 9,
      strokes: [
        line(
          [
            x + r * 0.6,
            y - r * 0.1,
            x,
            y - r * 0.6,
            x - r * 0.55,
            y,
            x,
            y + r * 0.45,
            x + r * 0.2,
            y,
          ],
          2.8,
          { strength: 0.6 },
        ),
      ],
    },
  })

/** All curls, at the back of his head. Its 0, 0 is that of his head. */
const curls: Glass = [
  curl(-52, -24, 17),
  curl(-62, -52, 19),
  curl(-60, -84, 19),
  curl(-42, -110, 19),
  curl(-12, -122, 18),
  curl(18, -118, 16),
]

/** One great round face, chin first, with the nose of an emperor. */
const head: Glass = [
  {
    points: [
      -44, -12, -58, -38, -56, -76, -38, -104, -4, -116, 30, -108, 48, -86, 51,
      -70, 66, -56, 62, -46, 50, -45, 53, -28, 44, -8, 18, 4, -20, 4,
    ],
    colors: [MARBLE],
    light: 1.12,
    outer: 6.5,
    painted: {
      ...marble,
      round: 32,
      hatch: 0.08,
      strokes: [
        // A vein runs through him, and a crack that was mended.
        line([-48, -60, -32, -50, -30, -32, -16, -18], 2.6, {
          strength: 0.35,
          paint: "#6a6ad0",
        }),
        line([-30, -98, -20, -88, -25, -78], 2.6, { strength: 0.5 }),
        // The wing of his nose.
        line([50, -47, 44, -52, 45, -60], 3.4, { strength: 0.7 }),
        wash([30, -98, 42, -82, 44, -70], 8, 0.7, "#fffdf0"),
      ],
    },
  },
]

/** A wreath that he was given for something, or has bought. */
const wreath: Glass = [
  {
    points: [-46, 12, -24, -2, 4, -8, 30, -3, 46, 8, 30, 4, 4, -1, -22, 6],
    colors: [LEAF],
    light: 1.1,
    outer: 3.6,
    painted: gold,
  },
  ...[
    [-40, 8, -0.9],
    [-22, -2, -0.55],
    [0, -7, -0.2],
    [22, -4, 0.2],
    [40, 5, 0.6],
  ].map(([x = 0, y = 0, turn = 0]): Shape => {
    const at = (along: number, aside: number) => [
      x + Math.sin(turn) * along + Math.cos(turn) * aside,
      y - Math.cos(turn) * along + Math.sin(turn) * aside,
    ]
    return {
      points: [...at(-4, 0), ...at(7, -8), ...at(25, 0), ...at(7, 8)],
      colors: [LEAF],
      light: 1.25,
      outer: 3.8,
      painted: {
        ...gold,
        round: 6,
        strokes: [line([...at(0, 0), ...at(20, 0)], 2, { strength: 0.6 })],
      },
    }
  }),
]

/** Full of breath. It is hung up at its middle, and swells from nothing. */
const cheek: Glass = [
  disc(0, 0, 34, 31, "#dcdcf8", {
    light: 1.2,
    outer: 5,
    painted: {
      ...marble,
      round: 22,
      strokes: [
        spot(round(11, -13, 7, 5), "#fffdf0"),
        line([-22, 8, -12, 20, 4, 24], 3, { strength: 0.35 }),
      ],
    },
  }),
]

const EYES = {
  at: [
    [-4, -66],
    [32, -66],
  ],
  size: 12.5,
  color: "#ffc23a",
  high: "#fff8c0",
  dark: NIGHT,
} as const
const eyes = (look: Look) => lamps(EYES, look)

/** Two brows of stone, which say the rest. */
const brow = (way: 1 | -1): Glass => [
  {
    points: [-16, 3, -12, -5, 2, -8, 16, -3, 14, 4, 1, 0].map((value, i) =>
      i % 2 ? value : value * way,
    ),
    colors: ["#9aa2dc"],
    light: 0.95,
    outer: 3.6,
    painted: { ...marble, round: 5 },
  },
]

/** Lips of stone, and the dark in them. */
const lips = (a: number, b: number): Glass => [
  disc(0, 0, a + 7, b + 6.5, "#dcdcf8", {
    light: 1.05,
    outer: 4.4,
    painted: { ...marble, round: 6, strokes: [spot(round(0, 0, a, b), NIGHT)] },
  }),
]

type Face = "idle" | "starts" | "fills" | "full" | "shut" | "lets" | "spent"
const faceOf = ({ mood, moodSteps, isAsleep }: Foe): Face => {
  if (isAsleep) return "shut"
  if (mood === "windup") {
    if (moodSteps < FILLS_AT) return "starts"
    if (moodSteps < FULL_AT) return "fills"
    return moodSteps < SHUTS_EYES_AT ? "full" : "shut"
  }
  if (mood === "strike") return moodSteps < SPITS ? "shut" : "lets"
  return mood === "rest" ? "spent" : "idle"
}

/** The next one is seen between his lips, once he has found it. */
const showsMarble = ({ mood, moodSteps, isAsleep }: Foe) =>
  !isAsleep &&
  ((mood === "windup" && moodSteps >= FULL_AT) ||
    (mood === "strike" && moodSteps < SPITS))

/** His cheeks are only there while there is something in them. */
const puffs = ({ mood, moodSteps, isAsleep }: Foe) =>
  !isAsleep &&
  ((mood === "windup" && moodSteps >= FILLS_AT) ||
    (mood === "strike" && moodSteps < SPITS + 4))
    ? "idle"
    : undefined

const flat = { wide: -0.96, tall: -0.9 }

/** The bust of somebody who has lost his marbles. */
export const blunderbust: FoeGlass = {
  trick: ["marble"],
  parts: {
    plinth: { glass: plinth },
    chest: { at: [0, -44], glass: chest },
    head: { on: "chest", at: [2, -38] },
    curls: { on: "head", late: 0.06, glass: curls },
    face: { on: "head", glass: head },
    farCheek: {
      on: "head",
      at: [44, -22],
      isBehind: true,
      isSeldom: true,
      looks: { idle: cheek },
      wears: puffs,
    },
    nearCheek: {
      on: "head",
      at: [0, -24],
      isSeldom: true,
      looks: { idle: cheek },
      wears: puffs,
    },
    wreath: { on: "head", at: [0, -100], late: 0.2, glass: wreath },
    farBrow: { on: "head", at: [34, -88], glass: brow(-1) },
    nearBrow: { on: "head", at: [-6, -88], glass: brow(1) },
    eyes: {
      on: "head",
      blinks: true,
      gazes: 4,
      isInner: true,
      wears: faceOf,
      looks: {
        idle: eyes("calm"),
        starts: eyes("wide"),
        fills: eyes("angry"),
        full: eyes("angry"),
        shut: eyes("shut"),
        lets: eyes("wide"),
        spent: eyes("dazed"),
        hurt: eyes("shut"),
      },
    },
    mouth: {
      on: "head",
      at: [33, -24],
      wears: faceOf,
      looks: {
        idle: lips(11, 2.4),
        starts: lips(6, 6),
        // He draws the air in, and something rattles.
        fills: lips(7, 9),
        full: lips(13, 12),
        shut: lips(13, 12),
        lets: lips(17, 19),
        spent: lips(9, 8),
        hurt: lips(12, 6),
      },
    },
    marble: {
      on: "mouth",
      isLost: true,
      isSeldom: true,
      looks: { idle: marbleGlass },
      wears: (foe) => (showsMarble(foe) ? "idle" : undefined),
    },
  },
  poses: {
    idle: {
      pose: {
        nearCheek: flat,
        farCheek: flat,
        marble: { wide: -0.6, tall: -0.6 },
      },
      steps: 20,
      ease: overshoot,
    },
    windup: {
      // There is somebody: he puts up his chin, and his brows.
      pose: {
        head: { y: -8, turn: -0.08 },
        nearBrow: { y: -9 },
        farBrow: { y: -9 },
        nearCheek: flat,
        farCheek: flat,
        marble: { wide: -0.6, tall: -0.6 },
      },
      steps: 8,
      ease: overshoot,
      next: [
        // Gulp after gulp, until he is all cheeks.
        {
          after: FILLS_AT,
          pose: {
            chest: { tall: 0.14, wide: 0.05, turn: -0.07 },
            head: { y: -6, x: -8, turn: -0.27 },
            nearCheek: { wide: 0.16, tall: 0.16, x: -4 },
            farCheek: { wide: 0.1, tall: 0.1, x: 8 },
            nearBrow: { y: 5, turn: 0.3 },
            farBrow: { y: 5, turn: -0.3 },
            wreath: { y: -7 },
            marble: { wide: -0.6, tall: -0.6 },
          },
          steps: FULL_AT - FILLS_AT,
          ease: gulps,
        },
        {
          after: FULL_AT,
          pose: {
            chest: { tall: 0.17, wide: 0.07, turn: -0.09 },
            head: { y: -7, x: -12, turn: -0.33 },
            nearCheek: { wide: 0.3, tall: 0.28, x: -6 },
            farCheek: { wide: 0.22, tall: 0.2, x: 10 },
            nearBrow: { y: 6, turn: 0.36 },
            farBrow: { y: 6, turn: -0.36 },
            wreath: { y: -10 },
            marble: { wide: -0.5, tall: -0.5 },
          },
          steps: 8,
          ease: creep,
        },
        // The last sign: he shuts his eyes, and draws his head in.
        {
          after: SHUTS_EYES_AT,
          pose: {
            chest: { tall: -0.06, wide: 0.13, turn: -0.12 },
            head: { y: 6, x: -18, turn: -0.4 },
            nearCheek: { wide: 0.42, tall: 0.38, x: -6 },
            farCheek: { wide: 0.32, tall: 0.3, x: 10 },
            nearBrow: { y: 10, turn: 0.2 },
            farBrow: { y: 10, turn: -0.2 },
            wreath: { y: -14 },
            marble: { wide: -0.4, tall: -0.4 },
          },
          steps: 12,
          ease: easeOut,
        },
      ],
    },
    strike: {
      pose: {
        chest: { tall: 0.05, turn: 0.12 },
        head: { x: 16, y: 4, turn: 0.2 },
        nearCheek: { wide: -0.5, tall: -0.4 },
        farCheek: { wide: -0.6, tall: -0.5 },
        nearBrow: { y: -12 },
        farBrow: { y: -12 },
        wreath: { y: -20, turn: -0.1 },
        marble: { wide: -0.1, tall: -0.1 },
      },
      steps: SPITS + 1,
      ease: easeIn,
      next: [
        {
          after: SPITS + 2,
          pose: {
            chest: { turn: 0.06 },
            head: { x: 8, y: 3, turn: 0.13 },
            nearCheek: flat,
            farCheek: flat,
            nearBrow: { y: -10 },
            farBrow: { y: -10 },
            wreath: { y: -30, turn: 0.2 },
          },
          steps: 10,
          ease: easeOut,
        },
      ],
    },
    // Empty in more than one way, with his wreath over one eye.
    rest: {
      pose: {
        chest: { tall: -0.07, wide: 0.04, turn: 0.04 },
        head: { y: 9, x: 5, turn: 0.17 },
        nearCheek: flat,
        farCheek: flat,
        nearBrow: { y: -3, turn: -0.35 },
        farBrow: { y: -5, turn: 0.35 },
        wreath: { y: 15, x: 13, turn: 0.3 },
      },
      steps: 16,
      ease: overshoot,
      next: [
        {
          after: 64,
          pose: {
            nearCheek: flat,
            farCheek: flat,
            wreath: { y: -6, turn: -0.05 },
            head: { y: -2 },
          },
          steps: 16,
          ease: swingOver,
        },
      ],
    },
    asleep: {
      pose: {
        head: { y: 8, turn: 0.2 },
        nearCheek: flat,
        farCheek: flat,
        wreath: { y: 12, x: 8, turn: 0.2 },
      },
      steps: 20,
    },
  },
  // His head is thrown back on his shoulders, and the wreath hops.
  winces: ({ much, away }) => ({
    chest: { turn: away * much * 0.07 },
    head: { turn: away * much * 0.3, y: -much * 4 },
    curls: { turn: away * much * 0.06 },
    wreath: { y: -much * 24, turn: -away * much * 0.4 },
    nearBrow: { y: -much * 7 },
    farBrow: { y: -much * 7 },
  }),
  stirs({ foe: { mood, moodSteps, isAsleep, vx }, time }): Pose {
    if (isAsleep) return {}
    // It has no feet, and goes from one edge to the other.
    if (mood === "idle" && Math.abs(vx) > 1) {
      const step = Math.sin(time * 0.3)
      return { all: { turn: step * 0.13, y: -Math.abs(step) * 9 } }
    }
    if (mood === "idle") {
      // He turns his better side to everybody.
      return {
        head: {
          turn: Math.sin(time * 0.032) * 0.06,
          y: Math.sin(time * 0.05) * 2,
        },
        wreath: { turn: Math.sin(time * 0.05) * 0.03 },
      }
    }
    if (mood === "windup") {
      const full = clamp01((moodSteps - FILLS_AT) / (FULL_AT - FILLS_AT))
      const shake = Math.sin(moodSteps * 1.6) * full
      return {
        head: { turn: shake * 0.014 },
        nearCheek: { wide: shake * 0.03, tall: -shake * 0.03 },
        farCheek: { wide: -shake * 0.03, tall: shake * 0.03 },
        wreath: { turn: shake * 0.03 },
      }
    }
    if (mood === "rest" && moodSteps < 64) {
      // His head goes round, and so does all that is left in it.
      return {
        head: {
          turn: Math.sin(moodSteps * 0.16) * 0.1,
          x: Math.cos(moodSteps * 0.16) * 4,
        },
      }
    }
    return {}
  },
  glow: { color: "#8a8af0", floor: "#fff0c0" },
  splinters: [MARBLE, MARBLE_LIGHT, PLINTH, LEAF],
}
