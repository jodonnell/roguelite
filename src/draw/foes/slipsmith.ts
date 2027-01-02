import type { Foe } from "@/src/sim/foes/foe"
import { LETS_GO, REST_STEPS, WINDUP_STEPS } from "@/src/sim/foes/slipsmith"
import { clamp01, smoothFrom } from "../between"
import {
  along,
  alongLines,
  between,
  line,
  ring,
  round,
  spot,
  wash,
} from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { easeIn, easeOut, overshoot, swingOver } from "../pose"
import type { FoeGlass } from "./figure"
import { flinchOf, SLACK, winceOf } from "./flinch"
import { together } from "./together"
import { lamps } from "./lamps"
import { disc, NIGHT, NO_LEAD } from "./pieces"

const COPPER = "#8a52d8"
const COPPER_LIGHT = "#dcb8ff"
const COPPER_DEEP = "#321a7a"
const TIN = "#e8b440"
const TIN_LIGHT = "#fff6b0"
const TIN_DEEP = "#8a4a3a"
const APRON = "#5a34b0"
const APRON_DEEP = "#142a6a"
const APRON_LIGHT = "#7af0e0"
const GOLD = "#f0b83a"
const OIL = "#ff8ae0"
const INK = "#6a38e0"

const tin = { deep: TIN_DEEP, high: TIN_LIGHT }
const gold = { deep: "#8a3a2a", high: "#fff4b0" }

/*
 * The steps of its wind-up. It starts, pumps three times with its lever, and with each of
 * them its belly fills, and more of its ink comes out at the end of its spout.
 */
const STARTS = 9
const PUMPS = [
  [12, 26],
  [26, 39],
  [39, 51],
] as const
const PUMPED = PUMPS[2][1]
/** From here on its belly is seen to. */
const FILLS = PUMPS[0][0] + 5
/** So long before it lets go, always, it shuts its eyes and leans back a last time. */
const LAST_SIGN = 13
const LAST = WINDUP_STEPS - LAST_SIGN
/** It sits there for so long, and then gets to its feet again. */
const GETS_UP = REST_STEPS - 24

/** A leg of tin in a shoe that is much too large. Its heel is at 0, 0. */
const foot: Glass = [
  {
    points: limb([2, -6, 1, -24, 3, -44], [7, 6.5, 7]),
    colors: [TIN],
    painted: {
      ...tin,
      round: 6,
      strokes: [
        line([-6, -18, 8, -17], 2, { strength: 0.6 }),
        line([-6, -27, 8, -26], 2, { strength: 0.6 }),
      ],
    },
  },
  {
    points: [-15, 0, -16, -14, -4, -21, 10, -17, 24, -15, 35, -8, 35, 1, 10, 2],
    colors: ["#40408a"],
    painted: {
      high: "#9ab0f0",
      deep: "#180a40",
      round: 10,
      strokes: [
        line([-15, -4, 8, -3, 34, -3], 2.4, { strength: 0.8 }),
        line([6, -15, 10, -9], 2, { paint: "light" }),
        line([12, -14, 15, -8], 2, { paint: "light" }),
      ],
    },
  },
]

/** One joint of its spout, straight up from 0, 0: so long, and so wide at both ends. */
const joint = (long: number, wide: number, narrow: number): Glass => [
  {
    points: limb(
      [0, wide * 0.5, 0, -long * 0.33, 0, -long * 0.7, 0, -long],
      [wide * 0.86, wide, (wide + narrow) / 2, narrow],
    ),
    colors: [TIN],
    light: 1,
    outer: 4.6,
    painted: {
      ...tin,
      round: wide * 0.9,
      strokes: [
        wash([-wide, 1, 0, 3, wide, 1], 7, 0.45),
        ...[0.34, 0.56].map((part) =>
          line(
            [-wide, -long * part - 2, 0, -long * part + 2, wide, -long * part],
            2.2,
            { strength: 0.55 },
          ),
        ),
        line([wide * 0.42, -4, narrow * 0.42, -long * 0.8], 3, {
          paint: "light",
          strength: 0.75,
        }),
      ],
    },
  },
  // The ring that holds the next one.
  disc(0, -long, narrow + 3.4, 5.4, GOLD, {
    light: 1.2,
    outer: 3.2,
    painted: { ...gold, round: 5 },
  }),
]
const LONG = [38, 34, 30] as const

const nozzle: Glass = [
  {
    points: [-6, 4, -6.5, -6, -11, -17, 0, -20, 11, -17, 6.5, -6, 6, 4],
    colors: [GOLD],
    light: 1.2,
    outer: 4,
    painted: {
      ...gold,
      round: 6,
      strokes: [line([-10, -14, 0, -17, 10, -14], 2, { strength: 0.6 })],
    },
  },
]

/** A mouthful of ink on its way up through a joint. */
const gulp: Glass = [
  disc(0, 0, 18, 15, TIN, {
    light: 1.25,
    outer: 4,
    painted: {
      ...tin,
      round: 12,
      strokes: [wash([-6, 1, 6, 1], 13, 0.6, OIL)],
    },
  }),
]

const can: Glass = [
  {
    // A belly that holds more than one thinks, and hardly any neck.
    points: [
      -58, 1, -68, -16, -62, -46, -42, -73, -20, -86, -16, -102, 18, -102, 23,
      -86, 45, -73, 65, -46, 69, -16, 59, 1, 0, 6,
    ],
    colors: [COPPER],
    light: 0.98,
    outer: 6,
    cut: alongLines([-76, -87, 0, -81, 76, -87]),
    painted: {
      deep: COPPER_DEEP,
      high: COPPER_LIGHT,
      round: 44,
      hatch: 0.12,
      strokes: [
        // The seam, and the hammer that closed it.
        ...along([-34, -74, 0, -70, 38, -74], 7, (x, y) =>
          spot(round(x, y, 3), GOLD),
        ),
        // Where it has been knocked before.
        ...[
          [-44, -44, 7],
          [-52, -24, 9],
          [-30, -58, 6],
        ].map(([x = 0, y = 0, r = 0]) =>
          line(ring(x, y, r, r * 0.8, 0.4, 3.4), 2, { strength: 0.42 }),
        ),
        wash([-18, -84, 0, -80, 20, -84], 9, 0.45),
        // The light of a lamp, all along its belly.
        line([44, -62, 57, -43, 60, -22], 5, {
          paint: "light",
          strength: 0.75,
        }),
        line([-60, -20, -56, -40], 3, { paint: "light", strength: 0.35 }),
      ],
    },
  },
]

/** The same, blown up like a balloon: it stands on 0, 0. */
const belly: Glass = [
  {
    points: round(0, -51, 84, 53),
    colors: [COPPER],
    light: 1.1,
    outer: 6,
    painted: {
      deep: COPPER_DEEP,
      high: COPPER_LIGHT,
      round: 52,
      hatch: 0.08,
      strokes: [
        // All that ink in there.
        wash([-34, -28, 0, -18, 38, -28], 44, 0.55, INK),
        ...between(
          [-66, -58, -76, -34, -58, -14],
          [-34, -90, -46, -52, -34, -6],
          3,
          (points) => line(points, 2.4, { strength: 0.42 }),
        ),
        ...along([-48, -84, 0, -93, 50, -84], 9, (x, y) =>
          spot(round(x, y, 3.2), GOLD),
        ),
        line([54, -80, 70, -58, 72, -36], 7, { paint: "light" }),
        spot(round(44, -84, 8, 5), "#ffffff", { strength: 0.8 }),
      ],
    },
  },
]

/** The screw at its neck, which its spout sits in. */
const collar: Glass = [
  {
    points: [-25, -7, -27, 5, -18, 11, 0, 13, 20, 11, 28, 5, 26, -7, 0, -11],
    colors: [GOLD],
    light: 1.1,
    outer: 4.6,
    painted: {
      ...gold,
      round: 9,
      strokes: along([-24, 2, 0, 4, 25, 2], 7, (x, y) =>
        line([x, y - 8, x, y + 6], 2, { strength: 0.6 }),
      ),
    },
  },
]

const apron: Glass = [
  {
    points: [
      -50, -12, -14, -8, 26, -8, 58, -13, 62, 3, 44, 11, 16, 9, 4, 15, -12, 9,
      -38, 11, -52, 2,
    ],
    colors: [APRON],
    outer: 5,
    painted: {
      deep: APRON_DEEP,
      high: APRON_LIGHT,
      round: 16,
      strokes: [
        // What it wiped its hands on.
        wash([36, -5, 44, 0], 10, 0.5, COPPER_DEEP),
        wash([-26, 0, -20, 2], 7, 0.4, COPPER_DEEP),
        ...along([-47, -7, -12, -3, 28, -3, 56, -8], 13, (x, y) =>
          line([x - 2.4, y, x + 2.4, y], 2, {
            width: [2],
            paint: "#c0fff0",
            strength: 0.7,
          }),
        ),
      ],
    },
  },
]

const lever: Glass = [
  {
    points: limb([20, 14, -4, 2, -19, -16, -28, -38], [8, 8, 7, 6.5]),
    colors: [TIN],
    outer: 4.6,
    painted: {
      ...tin,
      strokes: [line([4, 2, -16, -16, -25, -37], 2.6, { paint: "light" })],
    },
  },
  {
    points: round(-30, -42, 13),
    colors: [GOLD],
    light: 1.25,
    outer: 5,
    painted: { ...gold, round: 8 },
  },
]

/** Its one arm, along the x axis, with a hand like a knob. */
const ARM = 48
const arm: Glass = [
  {
    points: limb([-2, 0, 18, 4, ARM - 8, 0], [9, 7.5, 7]),
    colors: [TIN],
    outer: 4.6,
    painted: {
      ...tin,
      round: 7,
      strokes: [
        line([16, -5, 17, 13], 2.2, { strength: 0.6 }),
        line([28, -4, 29, 12], 2.2, { strength: 0.6 }),
      ],
    },
  },
  {
    points: [
      ARM - 11,
      -9,
      ARM,
      -14,
      ARM + 12,
      -9,
      ARM + 15,
      3,
      ARM + 7,
      12,
      ARM - 5,
      12,
      ARM - 13,
      5,
    ],
    colors: [GOLD],
    light: 1.15,
    outer: 4.6,
    painted: {
      ...gold,
      round: 8,
      strokes: [
        line([ARM + 1, -4, ARM + 13, -2], 2.2, { strength: 0.7 }),
        line([ARM + 1, 4, ARM + 11, 6], 2.2, { strength: 0.7 }),
      ],
    },
  },
]

/** The rag that it wipes everything with. */
const rag: Glass = [
  {
    points: [
      -6, -8, 8, -11, 19, -13, 28, -10, 25, -2, 30, 6, 22, 12, 14, 10, 6, 12,
      -6, 8,
    ],
    colors: [APRON],
    isSharp: true,
    outer: 4.6,
    painted: {
      deep: APRON_DEEP,
      high: APRON_LIGHT,
      round: 9,
      strokes: [
        line([2, 3, 13, 1, 24, 4], 2.4, { strength: 0.6 }),
        wash([17, -5, 23, 2], 8, 0.5, OIL),
      ],
    },
  },
]

/** All of its ink in one, just as it will fly. */
const BALL = 33
const ball: Glass = [
  {
    points: round(0, 0, BALL, BALL),
    colors: [INK],
    light: 1.35,
    outer: 5,
    painted: {
      deep: "#1e0c66",
      high: "#dcb4ff",
      round: 28,
      hatch: 0.1,
      strokes: [
        line([-25, 5, -15, 18, 0, 25], 3.4, { paint: "light" }),
        line([-10, -25, 6, -27, 18, -19], 3.4, { paint: "light" }),
        spot([-22, -11, -14, -22, -6, -25, -10, -18, -17, -8], "#f0e4ff"),
      ],
    },
  },
]
const ballFace = (look: Look): Glass => [
  ...lamps(
    {
      at: [
        [-4, -3],
        [15, -3],
      ],
      size: 7.2,
      color: "#ffb02e",
      high: "#fff6b0",
      dark: "#160838",
    },
    look,
  ),
  disc(7, 14, 5.6, look === "wide" ? 5 : 2, "#160838", {
    light: 0.5,
    outer: 0,
    painted: {},
  }),
]

/** What its spout and its ink draw after them, from behind it over to the front. */
const arc = (from: number, to: number, r: number, wide: number) => {
  const turns = Array.from({ length: 9 }, (_, i) => i / 8)
  const at = (part: number, far: number) => {
    const turn = from + (to - from) * part
    return [Math.sin(turn) * far, -Math.cos(turn) * far]
  }
  return [
    ...turns.flatMap((part) => at(part, r)),
    ...turns.toReversed().flatMap((part) => at(part, r - wide * part ** 0.8)),
  ]
}
const smear: Glass = [
  {
    points: arc(-1.1, 1.5, 124, 58),
    colors: [INK],
    light: 1.2,
    outer: NO_LEAD,
    painted: {
      deep: INK,
      high: OIL,
      round: 20,
      strokes: [
        line(arc(-0.6, 1.3, 120, 0).slice(0, 18), 7, { paint: "#c89aff" }),
        line(arc(-0.3, 1.3, 104, 0).slice(0, 18), 5, { paint: "#ffd0f4" }),
      ],
    },
  },
  {
    points: arc(-0.5, 1.25, 84, 30),
    colors: [TIN],
    light: 1.4,
    outer: NO_LEAD,
    painted: { deep: GOLD, high: TIN_LIGHT, round: 10 },
  },
]

const EYES = {
  at: [
    [-5, 0],
    [33, 0],
  ],
  size: 15.5,
  color: "#8af0e0",
  high: "#f4fff4",
} as const
const eyes = (look: Look) => lamps(EYES, look)

const hole = (points: readonly number[], strokes: Shape["painted"] = {}) =>
  ({
    points,
    colors: [NIGHT],
    light: 0.4,
    outer: 2.8,
    painted: strokes,
  }) satisfies Shape

const TEETH = "#fff2d0"
const MOUTHS = {
  idle: [hole([-10, -2, 0, 1, 11, -3, 9, 3, 0, 5, -8, 3])],
  /** Oh. */
  starts: [hole(round(1, 3, 7, 9))],
  /** It grits its teeth. */
  strains: [
    hole([-17, -5, 0, -2, 18, -6, 17, 7, 0, 9, -15, 7], {
      strokes: [
        spot([-14, -2, 0, 0, 15, -3, 14, 4, 0, 6, -12, 4], TEETH),
        ...[-7, 1, 8].map((x) =>
          line([x, -4, x, 8], 2, { width: [1.8], strength: 1 }),
        ),
      ],
    }),
  ],
  /** It holds its breath, with both cheeks full. */
  holds: [
    ...[-21, 23].map((x) =>
      disc(x, 2, 13, 11, "#b07af0", {
        light: 1.15,
        outer: 3,
        painted: { deep: COPPER, high: "#f4dcff", round: 9 },
      }),
    ),
    hole(round(1, 3, 5, 4)),
  ],
  lets: [
    hole([-16, -8, 2, -11, 20, -7, 21, 12, 10, 22, -6, 21, -17, 10], {
      strokes: [
        spot([-12, -6, 2, -8, 16, -5, 14, 0, 0, -2, -10, 0], TEETH),
        spot([-8, 16, 2, 9, 13, 14, 8, 19, -4, 19], "#c05ae0"),
      ],
    }),
  ],
  spent: [
    hole([-13, 0, 0, -5, 15, -1, 12, 10, 0, 12, -11, 9], {
      strokes: [spot([-6, 8, 2, 3, 9, 6, 7, 10, -2, 11], "#c05ae0")],
    }),
  ],
} satisfies Record<string, Glass>

/** One of its brows: a strip of the same tin. */
const brow = (way: 1 | -1): Glass => [
  {
    points: limb(
      [-15 * way, 3, -3 * way, -4, 10 * way, -3, 17 * way, 2],
      [3, 5, 5, 3],
    ),
    colors: [TIN],
    outer: 3.4,
    painted: { ...tin, round: 4 },
  },
]

const dent: Glass = [
  {
    points: [
      -50, -60, -32, -48, -41, -36, -26, -22, -39, -10, -58, -5, -65, -28,
    ],
    colors: ["#7a2a4a"],
    isSharp: true,
    light: 0.8,
    outer: 4,
    painted: {
      deep: COPPER_DEEP,
      high: COPPER_LIGHT,
      strokes: [
        line([-52, -52, -40, -44, -50, -34, -37, -24, -48, -13], 3.4, {
          paint: "light",
        }),
      ],
    },
  },
]

const HIDDEN = { wide: -1, tall: -1 }

/** What its face says now, for its eyes and for its mouth. */
type Face = "idle" | "starts" | "strains" | "holds" | "lets" | "spent"
const faceOf = (foe: Foe): Face => {
  const { mood, moodSteps, attack, isAsleep } = foe
  if (mood === "windup") {
    if (moodSteps < STARTS) return "starts"
    return moodSteps < PUMPED ? "strains" : "holds"
  }
  if (mood === "strike" || (!isAsleep && winceOf(foe))) return "lets"
  if (mood !== "rest") return "idle"
  return attack === "skid" ? "lets" : "spent"
}

const isSpitting = ({ attack }: Foe) => attack === ""
/** Ink goes up through its spout. */
const pumps = ({ mood, moodSteps }: Foe) =>
  mood === "windup" && moodSteps >= PUMPS[0][0] && moodSteps < PUMPED + 20
    ? "idle"
    : undefined
const holdsBall = (foe: Foe) =>
  isSpitting(foe) &&
  ((foe.mood === "windup" && foe.moodSteps > PUMPS[0][0] + 6) ||
    (foe.mood === "strike" && foe.moodSteps < LETS_GO))

/** Each joint of its spout is bent so far against the one before, forward if above 0. */
export const spout = (a: number, b: number, c: number, tip: number) => ({
  nose: { turn: a },
  nose2: { turn: b },
  nose3: { turn: c },
  tip: { turn: tip },
})

/** Its arm points this way, and the rag in its hand hangs down. */
export const reaches = (turn: number, x = 0, y = -8) => ({
  arm: { turn, x, y },
  rag: { turn: -turn },
})
/** It hangs, or has the lever as that is up. */
export const HANGS = 2.02
const AT_LEVER = 4.02

export const brows = (y: number, turn: number) => ({
  browNear: { y, turn },
  browFar: { y, turn: -turn },
})

export const plain = {
  dent: HIDDEN,
  belly: HIDDEN,
  gulp1: HIDDEN,
  gulp2: HIDDEN,
}
const HELD = { ...plain, belly: {} }

type Stirs = NonNullable<FoeGlass["stirs"]>

/** There and back again, as it goes on from 0 to 1. */
const bump = (part: number) =>
  part <= 0 || part >= 1 ? 0 : Math.sin(part * Math.PI)

/** How far the lever is down, and how much all strokes so far have brought, from 0 to 1. */
const pumpingAt = (at: number) => {
  let down = 0
  let filled = 0
  for (const [from, to] of PUMPS) {
    const part = clamp01((at - from) / (to - from))
    // Down with all its weight, and up again.
    down += part < 0.5 ? easeIn(part / 0.5) : 1 - easeOut((part - 0.5) / 0.5)
    if (part >= 1) down = 0
    filled += smoothFrom(0.25, 0.7, part) / PUMPS.length
  }
  return { down, filled }
}

/** It pumps, and its ink goes up. */
const windsUp: Stirs = ({ foe }) => {
  const at = foe.moodSteps
  const { down, filled } = pumpingAt(at)
  const isHolding = at >= PUMPED
  const strain = isHolding ? smoothFrom(PUMPED, LAST, at) : 0
  const shiver = Math.sin(at * 1.7) * strain
  const rises = (from: number) =>
    PUMPS.reduce((sum, [start]) => sum + bump((at - start - from) / 9), 0)
  const first = rises(5)
  const second = rises(9)
  const swell = filled * (1 + Math.sin(at * 0.5) * 0.03 * strain)
  const shines =
    swell * (0.8 + strain * 0.42 + Math.sin(at * 0.5) * 0.06 * strain)
  return {
    lever: { turn: -down * 0.95 },
    arm: { turn: -down },
    rag: { turn: down },
    can: { tall: -down * 0.17, wide: down * 0.08, turn: shiver * 0.012 },
    // Until it is out of the can it isn't there.
    belly:
      at > FILLS
        ? { wide: -0.2 * (1 - filled) + down * 0.03, tall: -0.2 * (1 - filled) }
        : {},
    gulp1: { wide: first, tall: first, y: -rises(5) * 6 },
    gulp2: { wide: second * 0.85, tall: second * 0.85 },
    nose: { turn: down * 0.16 + shiver * 0.02 },
    nose2: { turn: down * 0.1 },
    nose3: { turn: shiver * 0.03 },
    shine: { wide: shines - 1, tall: shines - 1, y: -BALL * swell },
    ball: {
      wide: swell - 1 + second * 0.1,
      tall: swell - 1 - second * 0.06,
      y: -BALL * swell,
      turn: shiver * 0.05,
    },
    drop: HIDDEN,
  }
}

/** On its back, with its feet and its spout in the air. */
const kicks: Stirs = ({ time }) => {
  const kick = Math.sin(time * 0.75)
  return {
    farFoot: { turn: kick * 0.55 },
    nearFoot: { turn: -kick * 0.55 },
    can: { turn: Math.sin(time * 0.3) * 0.07 },
    nose: { turn: Math.sin(time * 0.3 - 0.6) * 0.16 },
    nose2: { turn: Math.sin(time * 0.3 - 1.3) * 0.25 },
    nose3: { turn: Math.sin(time * 0.3 - 2) * 0.3 },
    arm: { turn: Math.sin(time * 0.6) * 0.5 },
  }
}

/** It sits there, and wipes its brow. */
const pants: Stirs = ({ foe: { moodSteps: at, attack }, time }) => {
  const daze = Math.sin(time * 0.13)
  const isSitting = attack === "" && at < GETS_UP
  const wipes = isSitting
    ? smoothFrom(22, 32, at) * (1 - smoothFrom(GETS_UP - 10, GETS_UP, at))
    : 0
  const rub = Math.sin(at * 0.34) * wipes
  const heave = Math.sin(at * 0.2)
  return {
    can: { turn: daze * 0.05, tall: heave * 0.035 },
    nose: { turn: daze * 0.07 + rub * 0.03 },
    nose2: { turn: Math.sin(time * 0.13 - 0.8) * 0.12 },
    nose3: { turn: Math.sin(time * 0.13 - 1.6) * 0.16 },
    arm: { turn: rub * 0.3 },
    rag: { turn: -rub * 0.7 },
    nearFoot: { turn: Math.sin(time * 0.17) * 0.07 },
    farFoot: { turn: Math.sin(time * 0.17 + 1.4) * 0.07 },
    mouth: { tall: heave * 0.22 },
    drop: { tall: ((at % 30) / 30) * 1.1 - 0.6, wide: (at % 30) / 30 - 0.6 },
  }
}

const ROUND = 330
/** In a hurry, also as it stands: it wipes itself, taps its foot, and sniffs. */
const waits: Stirs = ({ time, walked, ahead }) => {
  const isGoing = ahead !== 0
  const since = time % ROUND
  const sway = Math.sin(time * 0.09)
  const stride = walked / 9.5
  const step = Math.sin(stride)
  const lift = Math.cos(stride)
  const still = isGoing ? 0 : 1
  const wipes =
    still * smoothFrom(20, 34, since) * (1 - smoothFrom(96, 110, since))
  const rub = Math.sin(since * 0.27) * wipes
  const taps = since > 130 && since < 212 ? still : 0
  const tap = taps * Math.max(0, Math.sin((since - 130) * 0.38))
  const sniffs =
    still * smoothFrom(226, 240, since) * (1 - smoothFrom(290, 304, since))
  const sniff = Math.sin(since * 0.8) * sniffs
  const going = 1 - still
  // The drop at its nose grows, until it draws that up again.
  const grown = clamp01(since / 226) * (1 - smoothFrom(232, 240, since))
  return {
    farFoot: {
      turn: going * step * 0.75,
      x: going * lift * -24,
      y: going * -Math.max(0, step) * 17,
    },
    nearFoot: {
      turn: going * -step * 0.75 - tap * 0.5,
      x: going * lift * 24,
      y: going * -Math.max(0, -step) * 17,
    },
    can: {
      // All that is in it sloshes after it.
      turn:
        going * (step * 0.11 + Math.sign(ahead) * 0.05) +
        sway * 0.014 -
        sniffs * 0.07,
      // It goes high on its legs, and drops onto each of them.
      y: going * (-7 - Math.abs(step) * 9) - tap * 2,
      wide: -sway * 0.018 + going * Math.cos(stride * 2) * 0.05,
      tall: sway * 0.022 - going * Math.cos(stride * 2) * 0.07 + sniff * 0.012,
    },
    nose: {
      turn: sway * 0.07 - sniffs * 0.45 + sniff * 0.07 - going * step * 0.14,
    },
    nose2: {
      turn:
        Math.sin(time * 0.09 - 0.7) * 0.1 +
        sniff * 0.1 -
        sniffs * 0.25 -
        going * Math.sin(stride - 0.7) * 0.14,
    },
    nose3: { turn: Math.sin(time * 0.09 - 1.4) * 0.14 + sniff * 0.1 },
    tip: { turn: sniff * 0.22 },
    arm: {
      turn: -wipes * 1.25 + rub * 0.42 + taps * 0.1 - going * step * 0.14,
      x: -wipes * 4,
    },
    rag: { turn: wipes * 1.25 - rub * 0.9 - taps * 0.1 },
    lever: { turn: going * step * 0.06 + sway * 0.02 },
    eyes: { y: wipes * 4 - sniffs * 3, x: rub * 2 + sniffs * 3 },
    browNear: { y: -taps * 1 + sniffs * -5, turn: taps * 0.2 },
    browFar: { y: -taps * 7 - sniffs * 5 },
    drop: {
      tall: grown * 0.9 - 0.75,
      wide: grown * 0.75 - 0.75,
    },
  }
}

/** It is a can: a blow goes up through its spout, joint after joint, and out at the end. */
const isStruck = ({ foe, time }: Parameters<Stirs>[0]): ReturnType<Stirs> => {
  const flinch = flinchOf(foe, time, SLACK)
  if (!flinch) return {}
  const { much } = flinch
  const [one, two, three, tip] = [1, 3, 5, 7].map(flinch.muchLater)
  return {
    can: {
      turn: -much * 0.16,
      x: -much * 6,
      wide: -much * 0.13,
      tall: one * 0.12,
    },
    nose: { turn: -one * 0.5 },
    nose2: { turn: -two * 0.75 },
    nose3: { turn: -three * 0.9 },
    tip: { turn: -tip * 0.8 },
    drop: { tall: Math.max(0, tip) * 1.2, wide: Math.max(0, tip) * 0.5 },
    browNear: { y: -Math.max(0, two) * 9 },
    browFar: { y: -Math.max(0, three) * 13 },
    lever: { turn: -two * 0.5 },
    arm: { turn: -two * 0.6 },
  }
}

const IDLE = {
  ...plain,
  ...spout(0.14, 0.74, 1.24, 0.6),
  ...reaches(HANGS, 0, -22),
}

/** What it does at each moment, beside its poses. */
const acts: Stirs = (moment) => {
  const { foe } = moment
  if (foe.isAsleep) {
    const breath = Math.sin(moment.time * 0.05)
    return {
      nose: { turn: breath * 0.05 },
      drop: { wide: breath * 0.4, tall: breath * 0.4 },
    }
  }
  if (foe.mood === "windup") return isSpitting(foe) ? windsUp(moment) : {}
  if (foe.mood === "rest")
    return foe.attack === "skid" ? kicks(moment) : pants(moment)
  if (foe.mood === "idle") return waits(moment)
  // What it draws after it goes over with it, and thins out.
  const gone = foe.moodSteps - LETS_GO
  return {
    drop: HIDDEN,
    ball: { y: -BALL },
    shine: { y: -BALL },
    smear: { turn: gone * 0.22, tall: gone * 0.06 },
  }
}

/** An oilcan with an apron, always in a hurry on behalf of others. */
export const slipsmith: FoeGlass = {
  scale: 0.9,
  tells: true,
  parts: {
    farFoot: { at: [-32, 0], glass: foot },
    nearFoot: { at: [16, 0], glass: foot },
    can: { at: [0, -22], hops: 0.35, glass: can },
    // It pumps itself up with this.
    lever: {
      on: "can",
      at: [-42, -57],
      isBehind: true,
      late: 0.04,
      glass: lever,
    },
    belly: {
      on: "can",
      at: [0, 2],
      isLost: true,
      looks: { idle: belly },
      wears: ({ mood, moodSteps }) =>
        mood === "windup" && moodSteps > FILLS ? "idle" : undefined,
    },
    apron: { on: "can", glass: apron },
    // It can't look past its own nose.
    nose: {
      on: "can",
      at: [1, -99],
      nods: 0.12,
      glass: joint(LONG[0], 15, 11),
    },
    gulp1: {
      on: "nose",
      at: [0, -14],
      isLost: true,
      looks: { idle: gulp },
      wears: pumps,
    },
    nose2: {
      on: "nose",
      at: [0, -LONG[0]],
      glass: joint(LONG[1], 11, 8.5),
    },
    gulp2: {
      on: "nose2",
      at: [0, -14],
      isLost: true,
      looks: { idle: gulp },
      wears: pumps,
    },
    nose3: {
      on: "nose2",
      at: [0, -LONG[1]],
      late: 0.05,
      glass: joint(LONG[2], 8.5, 6.5),
    },
    tip: { on: "nose3", at: [0, -LONG[2]], late: 0.1, glass: nozzle },
    collar: { on: "can", at: [1, -98], glass: collar },
    drop: {
      on: "tip",
      at: [0, -16],
      late: 0.6,
      hangs: true,
      glass: [
        {
          points: [0, -3, 8, 12, 0, 20, -8, 12],
          colors: [OIL],
          light: 1.5,
          outer: 2.6,
          painted: { high: "#fff0ff", deep: "#a03ad0" },
        },
      ],
    },
    // Its light swells behind it, until it goes.
    shine: {
      on: "tip",
      at: [0, -14],
      light: OIL,
      shine: 0.85,
      isLost: true,
      looks: {
        idle: [disc(0, 0, BALL - 5, BALL - 5, OIL, { outer: NO_LEAD })],
      },
      wears: (foe) => (holdsBall(foe) ? "idle" : undefined),
    },
    ball: {
      on: "tip",
      at: [0, -14],
      late: 0.3,
      // It looks ahead, however that is held.
      hangs: true,
      looks: {
        idle: [...ball, ...ballFace("shut")],
        awake: [...ball, ...ballFace("wide")],
      },
      wears(foe) {
        if (!holdsBall(foe)) return undefined
        return foe.mood === "strike" || foe.moodSteps >= LAST ? "awake" : "idle"
      },
    },
    face: { on: "can", at: [6, -52], gazes: 4 },
    eyes: {
      on: "face",
      blinks: true,
      looks: {
        idle: eyes("calm"),
        starts: eyes("wide"),
        strains: eyes("angry"),
        holds: eyes("wide"),
        last: eyes("shut"),
        dazed: eyes("dazed"),
        tired: eyes("tired"),
      },
      wears(foe) {
        const face = faceOf(foe)
        if (foe.isAsleep || winceOf(foe) === "shut") return "last"
        if (face === "holds") return foe.moodSteps < LAST ? "holds" : "last"
        if (face === "lets") return "starts"
        if (face !== "spent") return face
        return foe.attack === "" && foe.moodSteps > 20 ? "tired" : "dazed"
      },
      falls: "starts",
    },
    browNear: { on: "face", at: [-6, -24], glass: brow(-1) },
    browFar: { on: "face", at: [34, -24], glass: brow(1) },
    mouth: {
      on: "face",
      at: [13, 27],
      looks: MOUTHS,
      wears: faceOf,
      falls: "starts",
    },
    // What a wall does to it.
    dent: {
      on: "can",
      isLost: true,
      looks: { idle: dent },
      wears: ({ attack }) => (attack === "dented" ? "idle" : undefined),
    },
    arm: { on: "can", at: [-44, -62], glass: arm },
    rag: {
      on: "arm",
      at: [ARM, 2],
      late: 0.1,
      bends: [1.7, 1.9, 2.1],
      glass: rag,
    },
    smear: {
      at: [4, -96],
      light: "#a070ff",
      shine: 0.5,
      isLost: true,
      looks: { idle: smear },
      wears: (foe) =>
        foe.mood === "strike" &&
        isSpitting(foe) &&
        foe.moodSteps > 1 &&
        foe.moodSteps <= LETS_GO + 1
          ? "idle"
          : undefined,
    },
  },
  poses: {
    idle: { pose: IDLE, steps: 16, ease: swingOver },
    windup: {
      // It starts: its spout shoots up, and its heels leave the floor.
      pose: {
        ...plain,
        ...spout(-0.1, 0.05, 0.15, 0.1),
        ...reaches(HANGS + 0.5),
        ...brows(-12, 0.15),
        can: { tall: 0.13, wide: -0.08, y: -6 },
        farFoot: { turn: 0.16 },
        nearFoot: { turn: 0.16 },
      },
      steps: 4,
      ease: easeOut,
      next: [
        {
          // It takes its lever, and gets down to it.
          after: STARTS,
          steps: 8,
          ease: easeOut,
          pose: {
            ...plain,
            ...spout(-0.35, -0.3, 0.2, 0.3),
            ...reaches(AT_LEVER),
            ...brows(4, 0.35),
            can: { x: 2 },
            farFoot: { x: -8 },
            nearFoot: { x: 10 },
          },
        },
        {
          after: FILLS,
          steps: 4,
          ease: easeOut,
          pose: {
            ...HELD,
            ...spout(-0.35, -0.3, 0.2, 0.3),
            ...reaches(AT_LEVER),
            ...brows(4, 0.35),
            can: { x: 2 },
            farFoot: { x: -8 },
            nearFoot: { x: 10 },
          },
        },
        {
          // What comes out of it is heavy, and draws it back.
          after: PUMPS[1][0],
          steps: 26,
          ease: easeOut,
          pose: {
            ...HELD,
            ...spout(-0.75, -0.5, 0.2, 0.2),
            ...reaches(AT_LEVER),
            ...brows(5, 0.4),
            can: { x: 2, turn: -0.05 },
            farFoot: { x: -12 },
            nearFoot: { x: 14 },
          },
        },
        {
          // It holds its breath, full to the neck, with all its ink behind it.
          after: PUMPED,
          steps: 10,
          ease: easeOut,
          pose: {
            ...HELD,
            ...spout(-0.8, -0.35, 0.25, 0.15),
            ...reaches(AT_LEVER - 0.5),
            ...brows(-8, -0.1),
            belly: { wide: 0.06, tall: 0.1 },
            can: { x: -2, y: -4, turn: -0.1, tall: 0.2, wide: 0.06 },
            farFoot: { x: -14 },
            nearFoot: { x: 16, turn: -0.2 },
          },
        },
        {
          // The last sign: it ducks, and draws all that back once more.
          after: LAST,
          steps: 9,
          ease: easeOut,
          pose: {
            ...HELD,
            ...spout(-1, -0.35, -0.05, 0),
            ...reaches(AT_LEVER - 0.2),
            ...brows(6, 0.5),
            belly: { wide: 0.1, tall: 0.2 },
            can: { x: -10, y: 2, turn: -0.2, tall: 0.18, wide: 0.12 },
            farFoot: { x: -14 },
            nearFoot: { x: 18, turn: -0.3 },
          },
        },
      ],
    },
    strike: {
      // Over it goes, with all its weight.
      pose: {
        ...plain,
        ...spout(0.95, 0.3, 0.25, 0.15),
        ...reaches(4.2),
        ...brows(-10, -0.2),
        nose: { turn: 0.95, tall: 0.14 },
        can: { x: 8, y: -8, turn: 0.24, tall: 0.1, wide: -0.1 },
        lever: { turn: 0.3 },
        farFoot: { x: -10, turn: 0.5 },
        nearFoot: { x: 14 },
      },
      steps: 4,
      ease: easeOut,
      next: [
        {
          // And too far: its spout hits the floor ahead.
          after: LETS_GO + 1,
          steps: 6,
          ease: overshoot,
          pose: {
            ...plain,
            ...spout(0.95, 0.45, 0.45, 0.3),
            ...reaches(4.6),
            ...brows(-8, -0.3),
            can: { x: 8, y: -7, turn: 0.38, tall: -0.1, wide: 0.02 },
            lever: { turn: 0.5 },
            farFoot: { x: -18, y: -16, turn: 1 },
            nearFoot: { x: 8 },
          },
        },
      ],
    },
    rest: {
      // Its feet slip away ahead of it, and it sits down hard.
      pose: {
        ...plain,
        ...spout(0.45, 0.5, 0.4, 0.4),
        ...reaches(5),
        ...brows(-12, -0.35),
        can: { turn: -0.3, x: -12, y: 8, tall: -0.22, wide: 0.12 },
        farFoot: { turn: -1.15, x: 82, y: -16 },
        nearFoot: { turn: -1.3, x: 52, y: -16 },
      },
      steps: 6,
      ease: easeIn,
      next: [
        {
          // There it sits, empty, with its spout over its own face.
          after: 8,
          steps: 14,
          ease: overshoot,
          pose: {
            ...plain,
            ...spout(0.75, 0.95, 0.8, 0.35),
            ...reaches(-0.75, 6, -6),
            ...brows(-4, -0.42),
            can: { turn: -0.2, x: -10, y: 9, tall: -0.1, wide: 0.05 },
            farFoot: { turn: -1, x: 86, y: -12 },
            nearFoot: { turn: -1.15, x: 56, y: -12 },
          },
        },
        {
          // It gathers itself, and hops up.
          after: GETS_UP,
          steps: 9,
          ease: easeOut,
          pose: {
            ...plain,
            ...spout(0.9, 0.9, 0.7, 0.3),
            ...reaches(HANGS),
            ...brows(2, 0.2),
            can: { turn: 0.16, x: 6, y: 6, tall: -0.2, wide: 0.1 },
            farFoot: { x: -2 },
            nearFoot: { x: 6 },
          },
        },
        {
          after: GETS_UP + 11,
          steps: 12,
          ease: overshoot,
          pose: {
            ...IDLE,
            ...brows(-3, 0),
            can: { tall: 0.04, wide: -0.03, y: -3 },
          },
        },
      ],
    },
    // Off it goes, on its back, with both feet in the air.
    "rest skid": {
      pose: {
        ...plain,
        ...spout(0.7, 0.9, 0.5, 0.2),
        ...reaches(-0.5),
        ...brows(-12, -0.3),
        can: { turn: -1.25, x: 44, y: -52, wide: -0.06 },
        lever: { turn: 0.5 },
        farFoot: { turn: -1.25, x: 78, y: -62 },
        nearFoot: { turn: -0.95, x: 46, y: -36 },
      },
      steps: 7,
      ease: overshoot,
      next: [
        {
          // It comes to rest, and rolls up onto its feet.
          after: 62,
          steps: 18,
          ease: swingOver,
          pose: {
            ...plain,
            ...spout(0.9, 0.9, 0.7, 0.3),
            ...reaches(HANGS),
            can: { turn: 0.1, tall: -0.14, wide: 0.07, y: 4 },
          },
        },
      ],
    },
    // It has folded up against the wall, and its springs are showing.
    "rest dented": {
      pose: {
        ...plain,
        ...spout(1.1, 1.1, 0.7, 0.3),
        ...reaches(1.3),
        ...brows(-6, -0.45),
        dent: {},
        can: { wide: -0.16, tall: -0.14, turn: -0.14, x: -10 },
        lever: { turn: 0.6 },
        farFoot: { turn: 0.2, x: 6 },
        nearFoot: { turn: -0.35, x: -2 },
      },
      steps: 5,
      ease: overshoot,
    },
    asleep: {
      pose: {
        ...plain,
        ...spout(1.1, 0.9, 0.6, 0.2),
        ...reaches(HANGS),
        ...brows(4, -0.2),
        can: { tall: -0.14, wide: 0.07, y: 6, turn: 0.05 },
      },
      steps: 20,
    },
  },
  stirs: (moment) => together(acts(moment), isStruck(moment)),
  glow: { color: "#7a4ae0", floor: "#c8a0ff" },
  splinters: [COPPER, TIN, APRON, OIL, GOLD],
}
