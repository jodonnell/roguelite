import {
  HANGS_AT,
  HAULS_AT,
  THUDS,
  WINDUP_STEPS,
} from "@/src/sim/foes/mortarboard"
import type { Foe } from "@/src/sim/foes/foe"
import { between, line, ring, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { creep, easeIn, easeOut, overshoot, swingOver } from "../pose"
import { nutGlass } from "../shots/shooters"
import type { FoeGlass } from "./figure"
import type { Pose } from "./foeGlass"
import { lamps } from "./lamps"
import { disc, mouthAt, NIGHT } from "./pieces"

const STONE = "#4fa88c"
const STONE_LIGHT = "#d8ffcc"
const STONE_DEEP = "#1a3478"
const PALE = "#8ed0a4"
const CAP = "#6a44c0"
const CAP_LIGHT = "#d0b4ff"
const GOLD = "#f2b53c"

const stone = { deep: STONE_DEEP, high: STONE_LIGHT }
const cloth = { deep: "#22105a", high: CAP_LIGHT }
const gold = { deep: "#8a3a3c", high: "#fff6b8" }

/** So long before it lets go it shuts its eyes. */
const LAST_SIGN = 10

/** It stands on a round foot, which never leaves the floor. */
const foot: Glass = [
  {
    points: [-58, 1, -62, -9, -46, -20, 0, -24, 46, -20, 62, -9, 58, 1],
    colors: [STONE],
    light: 0.92,
    outer: 5.5,
    painted: {
      ...stone,
      round: 9,
      strokes: [line([-44, -9, 0, -13, 46, -9], 3.4, { paint: "light" })],
    },
  },
]

const bowl: Glass = [
  // Its two ears, by which it was carried in.
  ...[-82, 82].map((x) =>
    disc(x, -84, 15, 13, STONE, { outer: 5, painted: { ...stone, round: 8 } }),
  ),
  {
    points: [
      -80, -112, -84, -84, -76, -54, -54, -28, -26, -14, 0, -12, 26, -14, 54,
      -28, 76, -54, 84, -84, 80, -112,
    ],
    colors: [STONE],
    light: 1.04,
    outer: 6.5,
    painted: {
      ...stone,
      round: 38,
      hatch: 0.1,
      strokes: [
        // Veins of the stone, and where it was chipped once.
        line([-70, -84, -52, -62, -50, -40, -30, -24], 3, { strength: 0.5 }),
        line([-52, -62, -34, -58, -22, -44], 2.2, { strength: 0.45 }),
        wash([62, -98, 66, -78, 56, -54], 10, 0.75, "#f2ffe0"),
        wash([-72, -60, -52, -34, -24, -20], 9, 0.5, "#5a7ae0"),
      ],
    },
  },
]

const rim: Glass = [
  {
    points: [
      -90, -10, -50, -15, 0, -17, 50, -15, 90, -10, 94, 0, 88, 11, 50, 15, 0,
      17, -50, 15, -88, 11, -94, 0,
    ],
    colors: [PALE],
    light: 1.12,
    outer: 6,
    painted: {
      ...stone,
      round: 11,
      strokes: [
        line([-76, -4, -30, -8, 24, -8, 74, -4], 4, { paint: "light" }),
        line([-22, 15, -17, 4, -24, -3], 2.6, { strength: 0.6 }),
      ],
    },
  },
]

/** Worn smooth, and as thick as an arm. It stands on its 0, 0, deep in the bowl. */
const pestle: Glass = [
  {
    points: [
      -17, 30, -15, -20, -12, -50, -20, -62, -20, -78, -10, -88, 10, -88, 20,
      -78, 20, -62, 12, -50, 15, -20, 17, 30,
    ],
    colors: [PALE],
    light: 1.12,
    outer: 5.5,
    painted: {
      ...stone,
      round: 13,
      grain: Math.PI / 2,
      strokes: [
        ...between([-9, 20, -7, -40], [10, 20, 7, -40], 3, (points) =>
          line(points, 2.2, { strength: 0.35 }),
        ),
        line([-14, -53, 0, -49, 14, -53], 3, { strength: 0.6 }),
        wash([10, -76, 9, -40, 11, 0], 5, 0.7, "#fbffe6"),
      ],
    },
  },
]

/** The cap of a scholar: a board, and what holds it on. Its middle is at 0, 0. */
const cap: Glass = [
  {
    points: [-30, 0, -32, 17, -18, 25, 4, 27, 24, 23, 34, 14, 31, -2],
    colors: [CAP],
    light: 0.9,
    outer: 5,
    painted: { ...cloth, round: 9 },
  },
  {
    points: [-70, -2, -4, -24, 70, -4, 6, 17],
    colors: [CAP],
    isSharp: true,
    light: 1.2,
    outer: 6,
    painted: {
      ...cloth,
      round: 9,
      strokes: [
        line([-58, -2, 5, 12, 60, -4], 3, { paint: "light" }),
        wash([6, -14, 42, -5], 8, 0.6, "#e8d8ff"),
      ],
    },
  },
  disc(1, -5, 7, 5, GOLD, { light: 1.35, outer: 3, painted: gold }),
]

/** It hangs over the edge of the board, and is always late. */
const tassel: Glass = [
  {
    points: [-2.6, 0, 2.6, 0, 3, 24, -3, 24],
    colors: [GOLD],
    light: 1.3,
    outer: 3,
    painted: gold,
  },
  {
    points: [-6, 22, 6, 22, 11, 46, 4, 49, 0, 46, -5, 49, -11, 46],
    colors: [GOLD],
    light: 1.25,
    outer: 3.6,
    painted: {
      ...gold,
      round: 6,
      strokes: between([-3, 27, -6, 44], [3, 27, 6, 44], 3, (points) =>
        line(points, 2, { strength: 0.6 }),
      ),
    },
  },
]

const EYES = {
  at: [
    [6, -70],
    [50, -72],
  ],
  size: 13.5,
  color: "#ffc23a",
  high: "#fff8c0",
  dark: NIGHT,
} as const
const eyes = (look: Look) => lamps(EYES, look)

/** Two brass rings on its nose: it has read a great deal. */
const glasses: Glass = [
  {
    points: [22, -75, 28, -80, 35, -76, 35, -70, 28, -74, 22, -70],
    colors: [GOLD],
    light: 1.2,
    outer: 2.6,
    painted: gold,
  },
  ...EYES.at.map(([x, y]) =>
    disc(x, y, 25, 25, GOLD, {
      light: 1.15,
      outer: 4,
      painted: {
        ...gold,
        round: 5,
        strokes: [
          spot(round(x, y, 18), NIGHT),
          line(ring(x, y, 21.5, 21.5, -1.6, 0.2), 2.6, { paint: "light" }),
        ],
      },
    }),
  ),
]

const mouth = mouthAt(32, -36)

type Face = "idle" | "starts" | "hauls" | "shut" | "lets" | "spent"
const faceOf = ({ mood, moodSteps, isAsleep }: Foe): Face => {
  if (isAsleep) return "shut"
  if (mood === "windup") {
    if (moodSteps < HAULS_AT) return "starts"
    return moodSteps < WINDUP_STEPS - LAST_SIGN ? "hauls" : "shut"
  }
  if (mood === "strike") return moodSteps < THUDS ? "shut" : "lets"
  return mood === "rest" ? "spent" : "idle"
}

/** Its nut is in the bowl until it has flown, and there is none while it rests. */
const hasNut = ({ mood, moodSteps, isAsleep }: Foe) =>
  !isAsleep &&
  ((mood === "windup" && moodSteps >= HAULS_AT) ||
    (mood === "strike" && moodSteps < THUDS))

/** For so long after its thud the cap is in the air. */
const CAP_LANDS = 30

/** A kitchen mortar with the cap of a scholar. */
export const mortarboard: FoeGlass = {
  trick: ["nut"],
  parts: {
    foot: { glass: foot },
    body: { at: [0, -14] },
    pestle: { on: "body", at: [-14, -88], points: -Math.PI / 2, glass: pestle },
    cap: { on: "pestle", at: [0, -90], late: 0.12, glass: cap },
    tassel: {
      on: "cap",
      at: [-56, 0],
      late: 0.7,
      hangs: true,
      points: Math.PI / 2,
      glass: tassel,
    },
    nut: {
      on: "body",
      at: [40, -96],
      isLost: true,
      isSeldom: true,
      looks: { idle: nutGlass },
      wears: (foe) => (hasNut(foe) ? "idle" : undefined),
    },
    bowl: { on: "body", at: [0, 14], glass: bowl },
    rim: { on: "body", at: [0, -98], glass: rim },
    glasses: { on: "body", at: [0, 14], late: 0.08, gazes: 2, glass: glasses },
    mouth: {
      on: "body",
      at: [0, 14],
      gazes: 2,
      isInner: true,
      wears: faceOf,
      looks: {
        idle: [
          {
            points: [18, -38, 31, -33, 46, -40, 32, -30],
            colors: [NIGHT],
            light: 0.4,
            outer: 2.4,
            painted: {},
          },
        ],
        starts: mouth(6, 6),
        hauls: mouth(15, 5),
        shut: mouth(10, 3),
        lets: mouth(15, 12),
        spent: mouth(9, 7),
        hurt: mouth(12, 9),
      },
    },
    eyes: {
      on: "body",
      at: [0, 14],
      blinks: true,
      gazes: 4,
      isInner: true,
      wears: faceOf,
      looks: {
        idle: eyes("calm"),
        starts: eyes("wide"),
        hauls: eyes("sly"),
        shut: eyes("shut"),
        lets: eyes("wide"),
        spent: eyes("tired"),
        hurt: eyes("shut"),
      },
    },
  },
  poses: {
    idle: { pose: { nut: { y: 30 } }, steps: 22, ease: overshoot },
    windup: {
      // It has seen somebody, and grinds down hard.
      pose: {
        body: { tall: -0.13, wide: 0.1 },
        pestle: { y: 34, turn: 0.1 },
        glasses: { y: -3 },
        nut: { y: 30 },
      },
      steps: 8,
      next: [
        // Hauled all the way out, over its shoulder. The nut comes up with it.
        {
          after: HAULS_AT,
          pose: {
            body: { tall: 0.1, wide: -0.05, turn: -0.2, x: -6 },
            pestle: { y: -66, turn: -0.3 },
            cap: { turn: -0.16 },
            nut: { y: -18 },
          },
          steps: HANGS_AT - HAULS_AT,
          ease: overshoot,
        },
        {
          after: HANGS_AT,
          pose: {
            body: { tall: 0.13, wide: -0.06, turn: -0.27, x: -9 },
            pestle: { y: -78, turn: -0.36 },
            cap: { turn: -0.2 },
            nut: { y: -24 },
          },
          steps: 12,
          ease: creep,
        },
        // The last sign: it sits down for the blow.
        {
          after: WINDUP_STEPS - LAST_SIGN,
          pose: {
            body: { tall: -0.06, wide: 0.07, turn: -0.3, x: -11 },
            pestle: { y: -88, turn: -0.4 },
            cap: { turn: -0.3 },
            nut: { y: -12 },
          },
          steps: 8,
          ease: easeOut,
        },
      ],
    },
    // Down it comes, and out goes the nut. So does the cap, as on the last day of school.
    strike: {
      pose: {
        body: { tall: -0.24, wide: 0.2, turn: 0.1 },
        pestle: { y: 40, turn: 0.12 },
        cap: { y: -24 },
        nut: { y: -40 },
      },
      steps: THUDS,
      ease: easeIn,
      next: [
        {
          after: THUDS + 1,
          pose: {
            body: { tall: 0.14, wide: -0.08, turn: 0.06 },
            pestle: { y: 30, turn: 0.05 },
            cap: { y: -104, x: -6, turn: 0.7 },
          },
          steps: 12,
          ease: easeOut,
        },
      ],
    },
    rest: {
      pose: {
        body: { tall: -0.05, wide: 0.04, turn: -0.03 },
        pestle: { y: 30, turn: 0.1 },
        cap: { y: -116, x: -2, turn: 1.5 },
        glasses: { y: 6, turn: 0.1 },
      },
      steps: 10,
      ease: easeOut,
      next: [
        // It lands, a little askew.
        {
          after: 10,
          pose: {
            body: { tall: -0.05, wide: 0.04, turn: -0.03 },
            pestle: { y: 30, turn: 0.1 },
            cap: { y: 8, x: 16, turn: 0.42 },
            glasses: { y: 6, turn: 0.1 },
          },
          steps: CAP_LANDS - 10,
          ease: easeIn,
        },
        {
          after: CAP_LANDS,
          pose: {
            body: { tall: -0.09, wide: 0.07, turn: 0.03 },
            pestle: { y: 34, turn: 0.16 },
            cap: { y: 6, x: 14, turn: 0.36 },
            glasses: { y: 8, turn: 0.12 },
          },
          steps: 14,
          ease: overshoot,
        },
        // And puts all of that right again.
        {
          after: 46,
          pose: { pestle: { y: -12 }, cap: { y: -6 } },
          steps: 16,
          ease: swingOver,
        },
      ],
    },
    asleep: {
      pose: {
        pestle: { y: 32, turn: 0.14 },
        cap: { x: 8, y: 6, turn: 0.3 },
        glasses: { y: 8 },
      },
      steps: 20,
    },
  },
  // It rings through the stone: the pestle knocks about in it, and the cap hops.
  winces: ({ much, away }) => ({
    body: { turn: away * much * 0.16, tall: -much * 0.05 },
    pestle: { turn: -away * much * 0.55, y: -much * 8 },
    cap: { y: -much * 26, turn: away * much * 0.5 },
    glasses: { y: -much * 5, turn: away * much * 0.2 },
    tassel: { turn: away * much * 1.2 },
  }),
  stirs({ foe: { mood, moodSteps, isAsleep, vx }, time }): Pose {
    if (isAsleep) return {}
    // It has no feet, and goes from one edge to the other.
    if (mood === "idle" && Math.abs(vx) > 1) {
      const step = Math.sin(time * 0.3)
      return { all: { turn: step * 0.13, y: -Math.abs(step) * 9 } }
    }
    if (mood === "idle") {
      // Round and round it goes, while it thinks.
      const round = Math.sin(time * 0.09)
      return {
        pestle: { turn: round * 0.2, y: Math.cos(time * 0.09) * 6 },
        cap: { turn: -round * 0.14 },
        body: { turn: -round * 0.02 },
      }
    }
    if (mood === "windup") {
      if (moodSteps < HAULS_AT)
        return { pestle: { turn: Math.sin(moodSteps * 1.1) * 0.16 } }
      const strain = Math.max(0, moodSteps - HANGS_AT) / WINDUP_STEPS
      const shake = Math.sin(moodSteps * 1.5) * strain
      return { body: { turn: shake * 0.05 }, pestle: { turn: shake * 0.1 } }
    }
    if (mood === "rest") return { pestle: { y: Math.sin(time * 0.2) * 3 } }
    return {}
  },
  glow: { color: "#3aa88a", floor: "#c8ffb8" },
  splinters: [STONE, PALE, CAP, CAP_LIGHT, GOLD],
}
