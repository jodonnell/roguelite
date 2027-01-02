import { ATTACKS, LAST_SIGN, STARTS } from "@/src/sim/foes/nobodyAttacks"
import { alongLines, line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { easeIn, easeOut, followThrough, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { NO_LEAD } from "./pieces"

/*
 * The gloves of Nobody, who has no arms: so they do all of his acting, and each is a
 * figure of its own. Its fingers hang down, and its 0, 0 is the middle of what hits.
 */

type Pose = FoeGlass["poses"][string]["pose"]
type Key = Omit<FoeGlass["poses"][string], "next">

/** Where its fingers begin, and how long they are. The last of them flicks. */
const FINGERS = [
  { x: -19, y: 2, long: 1.2, name: "a" },
  { x: 2, y: 5, long: 1.42, name: "b" },
  { x: 22, y: 1, long: 1.18, name: "c" },
] as const
type Finger = (typeof FINGERS)[number]["name"]

/** One is for dances, and the other for snow. */
type Wool = Readonly<{
  color: string
  light: string
  deep: string
  high: string
  cuff: string
  cuffDeep: string
  shine: string
}>
const DANCE: Wool = {
  color: "#ffe9c4",
  light: "#ffe0b0",
  deep: "#a86a88",
  high: "#fffdf0",
  cuff: "#f0b07c",
  cuffDeep: "#8a3a6a",
  shine: "#ffd98a",
}
const SNOW: Wool = {
  color: "#a8e0c0",
  light: "#90d0b8",
  deep: "#3a5a94",
  high: "#f4fff0",
  cuff: "#e6c25e",
  cuffDeep: "#7a4a6a",
  shine: "#9affd8",
}

const palm = ({ color, light, deep, high }: Wool): Glass => [
  {
    points: [
      -28, -40, -34, -18, -33, 2, -26, 15, -9, 18, 12, 18, 28, 13, 34, -2, 34,
      -20, 28, -40, 0, -44,
    ],
    colors: [color, light],
    light: 1.22,
    cut: alongLines([-60, -6, 0, 4, 60, -8]),
    inner: 0,
    outer: 6,
    painted: {
      deep,
      high,
      round: 19,
      hatch: 0.1,
      strokes: [
        // Three seams, as on every good glove.
        line([-13, -30, -11, -16, -12, -4], 3.4),
        line([2, -32, 2, -16, 2, -3], 3.4),
        line([17, -30, 15, -16, 16, -4], 3.4),
        line([26, -30, 29, -14, 27, 0], 4, { paint: "light" }),
        wash([-26, 10, 0, 15, 26, 8], 8, 0.25),
      ],
    },
  },
]

/** A joint of a finger: it ends round on both sides, so that it can bend. */
const joint = (
  { color, deep, high }: Wool,
  long: number,
  wide: number,
  isTip: boolean,
): Glass => [
  {
    points: [
      -wide,
      -4,
      -wide * 1.02,
      long * 0.5,
      -wide * 0.86,
      long * 0.88,
      -wide * 0.4,
      long * (isTip ? 1.06 : 1.02),
      wide * 0.4,
      long * (isTip ? 1.06 : 1.02),
      wide * 0.86,
      long * 0.88,
      wide * 1.02,
      long * 0.5,
      wide,
      -4,
      0,
      -9,
    ],
    colors: [color],
    light: isTip ? 1.3 : 1.2,
    outer: 5,
    painted: {
      deep,
      high,
      round: 9,
      strokes: isTip
        ? [
            line([wide * 0.5, 4, wide * 0.55, long * 0.6], 3, {
              paint: "light",
            }),
          ]
        : [line([-wide * 0.5, 2, -wide * 0.2, 6, wide * 0.5, 2], 2.6)],
    },
  },
]

const thumb = ({ color, deep, high }: Wool): Glass => [
  {
    points: [
      6, -15, -10, -15, -25, -8, -38, 4, -44, 18, -38, 30, -26, 30, -18, 20, -8,
      13, 8, 8,
    ],
    colors: [color],
    light: 1.24,
    outer: 5.5,
    painted: {
      deep,
      high,
      round: 10,
      strokes: [line([-8, -8, -24, 2, -33, 16], 3, { paint: "light" })],
    },
  },
]

/** Something between a cuff and a frill. */
const cuff = ({ cuff: color, cuffDeep: deep }: Wool): Glass => [
  {
    points: [
      -33, 4, -41, -6, -46, -24, -38, -19, -30, -29, -20, -21, -10, -32, 0, -23,
      11, -32, 20, -21, 31, -29, 38, -18, 47, -23, 41, -5, 33, 5, 0, 10,
    ],
    colors: [color],
    light: 1.25,
    outer: 5.5,
    painted: {
      deep,
      high: "#fff2c4",
      round: 10,
      strokes: [
        line([-27, -20, -24, 0], 2.8),
        line([-9, -23, -8, 3], 2.8),
        line([11, -23, 9, 3], 2.8),
        line([30, -20, 25, 0], 2.8),
        line([-34, 0, 0, 5, 34, 0], 3, { paint: "light", strength: 0.6 }),
      ],
    },
  },
]

/** What it is in when it is quick: the same wool, drawn out long. It trails to the left. */
const smear = ({ color, light, deep, high }: Wool): Glass => [
  {
    // Four fingers, each drawn out as long as it has been quick.
    points: [
      30, -44, -40, -46, -104, -42, -118, -33, -106, -25, -84, -23, -150, -20,
      -176, -11, -152, -2, -92, 0, -160, 4, -188, 13, -158, 22, -84, 23, -112,
      26, -126, 35, -110, 43, -40, 46, 30, 42, 42, 0,
    ],
    colors: [light, color, light, color],
    light: 1.12,
    cut: alongLines([-240, -24, 60, -22], [-240, 0, 60, 0], [-240, 24, 60, 22]),
    inner: 2.4,
    outer: 3.4,
    painted: {
      deep,
      high,
      round: 12,
      strokes: [
        line([20, -34, -40, -35, -92, -34], 4, { paint: "light" }),
        line([20, -12, -60, -12, -146, -12], 4, { paint: "light" }),
        line([20, 12, -60, 12, -156, 12], 4, { paint: "light" }),
        line([20, 34, -40, 35, -98, 35], 4, { paint: "light" }),
        wash([-100, -30, -130, 0, -100, 34], 14, 0.3),
      ],
    },
  },
]

const glow = ({ shine }: Wool): Glass => [
  {
    points: [-30, -28, 30, -28, 36, 6, 26, 40, 0, 50, -26, 40, -36, 6],
    colors: [shine],
    light: 1.3,
    outer: NO_LEAD,
    painted: { deep: shine, high: shine, relief: 0 },
  },
]

/** How it is held: each finger by itself, or all in the same way. */
type Held = Readonly<{
  /** The way that its fingers point: 0 is down, and -PI / 2 is ahead. */
  turn?: number
  x?: number
  y?: number
  /** How much larger it is than what it hits. */
  grown?: number
  wide?: number
  tall?: number
  /** How far its fingers are apart. */
  spread?: number
  /** From flat to a fist. */
  curl?: number
  /** All of its fingers are bent this way, as in walking. */
  hook?: number
  thumb?: number
  cuff?: number
  shine?: number
  /** How long its smear is, and the way that it goes. */
  smear?: readonly [long: number, way: number]
  /** One finger that does something of its own: its turn, and its tip's. */
  only?: Partial<Record<Finger, readonly [number, number]>>
}>

const held = ({
  turn = 0,
  x = 0,
  y = 0,
  grown = 0,
  wide = 0,
  tall = 0,
  spread = 0.1,
  curl = 0,
  hook = 0,
  thumb: out = 0,
  cuff: limp = 0,
  shine = 0,
  smear: [long, way] = [-1, 0],
  only = {},
}: Held): Pose => ({
  hand: {
    x,
    y,
    turn,
    wide: (1 + grown) * (1 + wide) - 1,
    tall: (1 + grown) * (1 + tall) - 1,
  },
  cuff: { turn: limp },
  thumb: { turn: out },
  // A fist shines only as far as it goes.
  glow: { wide: shine - 1, tall: shine * (1 - curl * 0.34) - 1 },
  smear: { wide: long, tall: long < 0 ? -1 : 0, turn: way, x, y },
  ...Object.fromEntries(
    FINGERS.flatMap(({ name }, i) => {
      const [base, tip] = only[name] ?? [
        (1 - i) * spread + hook,
        (1 - i) * spread * 0.3 + hook * 0.8,
      ]
      const isBent = !only[name]
      return [
        [name, { turn: base, tall: isBent ? -0.42 * curl : 0 }],
        [`${name}Tip`, { turn: tip, tall: isBent ? -0.62 * curl : 0 }],
      ]
    }),
  ),
})

const key = (
  how: Held,
  steps: number,
  ease: Key["ease"] = easeOut,
): Required<Key> => ({ pose: held(how), steps, ease })
const from = (after: number, ...of: Parameters<typeof key>) => ({
  after,
  ...key(...of),
})

const AHEAD = -Math.PI / 2
const UP = -Math.PI
const endOf = (attack: keyof typeof ATTACKS) =>
  ATTACKS[attack].windupSteps - LAST_SIGN

/** It has heard something: all of its fingers fly out. */
const START: Held = {
  spread: 0.44,
  grown: 0.02,
  y: -8,
  thumb: -0.16,
  tall: 0.06,
}

const POSES: FoeGlass["poses"] = {
  idle: { pose: held({ turn: 0.18, spread: 0.13, curl: 0.12 }), steps: 16 },
  /** They lie about, as gloves do. */
  "idle wake": {
    pose: held({ turn: 0.18, spread: 0.13, curl: 0.3, y: 10 }),
    steps: 1,
  },
  /** What the other one does while its fellow is busy: it can hardly watch. */
  "idle minds": {
    pose: held({ turn: 0.42, curl: 0.85, thumb: -0.25, tall: 0.04 }),
    steps: 12,
  },
  /** He holds on to his hat as he swings, and pulls it down himself. */
  "idle grips": {
    pose: held({
      turn: 0.12,
      y: 14,
      tall: -0.1,
      curl: 0.3,
      spread: 0.22,
      thumb: 0.3,
    }),
    steps: 9,
  },
  "idle holds": {
    pose: held({ spread: -0.06, curl: 0.5, thumb: -0.5, y: 2 }),
    steps: 9,
  },
  /** He looks at his hands, as he sees them for the first time. */
  "idle home": {
    pose: held({ turn: UP + 0.25, spread: 0.3, thumb: 0.2 }),
    steps: 34,
  },
  /** Up it goes, like that of somebody who wishes good night to a fly. */
  "windup slap": {
    ...key(START, 5, overshoot),
    next: [
      from(
        STARTS,
        { turn: 0.55, curl: 0.95, grown: -0.14, thumb: -0.4, cuff: -0.3 },
        11,
      ),
      from(
        21,
        {
          turn: UP - 0.16,
          grown: 0.34,
          spread: 0.36,
          thumb: 0.45,
          cuff: 0.2,
          shine: 0.9,
        },
        17,
        overshoot,
      ),
      from(
        endOf("slap"),
        {
          turn: UP - 0.62,
          grown: 0.46,
          spread: 0.04,
          tall: 0.1,
          wide: -0.06,
          hook: -0.12,
          cuff: 0.34,
          shine: 1.55,
          smear: [-1, Math.PI / 2],
        },
        LAST_SIGN,
      ),
    ],
  },
  "strike slap": {
    pose: held({
      turn: AHEAD - 0.1,
      spread: 0.22,
      wide: -0.14,
      tall: 0.04,
      cuff: -0.3,
      shine: 1.5,
      smear: [0.15, Math.PI / 2],
    }),
    steps: 3,
  },
  "rest slap": {
    ...key(
      {
        turn: AHEAD,
        y: 4,
        wide: -0.34,
        tall: 0.06,
        spread: 0.5,
        thumb: 0.6,
        cuff: 0.35,
      },
      3,
    ),
    next: [
      from(
        9,
        { turn: AHEAD, y: 4, wide: -0.2, spread: 0.3, cuff: -0.1 },
        9,
        overshoot,
      ),
      // It lifts a finger, to look what is under there.
      from(
        18,
        {
          turn: AHEAD + 0.1,
          y: 4,
          wide: -0.22,
          spread: 0.26,
          only: { c: [-0.55, 0.5] },
        },
        8,
      ),
    ],
  },
  /** It walks on two fingers, and then it is on its marks. */
  "windup sweep": {
    ...key(START, 5, overshoot),
    next: [
      from(STARTS, { y: -6, tall: -0.06, turn: -0.16, curl: 0.1 }, 7),
      from(
        38,
        {
          turn: 0.5,
          y: -26,
          tall: -0.1,
          grown: 0.14,
          hook: -0.5,
          cuff: 0.3,
          shine: 0.8,
        },
        9,
        overshoot,
      ),
      from(
        endOf("sweep"),
        {
          turn: AHEAD + 0.42,
          y: -10,
          grown: -0.06,
          wide: -0.1,
          curl: 1,
          thumb: -0.4,
          cuff: 0.5,
          shine: 1.45,
        },
        LAST_SIGN,
      ),
    ],
  },
  "strike sweep": {
    ...key(
      {
        turn: AHEAD,
        x: 13,
        y: -3,
        thumb: -0.4,
        wide: -0.24,
        tall: -0.08,
        spread: 0.16,
        cuff: -0.1,
        shine: 1.35,
        smear: [0, 0],
      },
      4,
    ),
    next: [
      from(
        9,
        {
          turn: AHEAD,
          x: 13,
          y: -3,
          thumb: -0.4,
          wide: -0.24,
          tall: -0.08,
          spread: 0.24,
          cuff: 0.14,
          shine: 1.35,
          smear: [-0.34, 0],
        },
        8,
      ),
    ],
  },
  // It goes too far, and is bent at the wall.
  "rest sweep": {
    ...key(
      {
        turn: AHEAD - 0.7,
        x: 8,
        tall: -0.34,
        wide: 0.14,
        spread: 0.5,
        cuff: 1,
      },
      3,
    ),
    next: [
      from(7, { turn: 0.1, y: -14, curl: 0.5, hook: 0.14, cuff: -0.2 }, 12),
    ],
  },
  /** Both stand up like doors, and lean far back. */
  "windup clap": {
    ...key(START, 5, overshoot),
    next: [
      from(
        STARTS,
        { turn: 0.6, curl: 0.9, grown: -0.12, thumb: -0.4, cuff: -0.4 },
        10,
      ),
      from(
        20,
        {
          turn: UP - 0.2,
          y: -42,
          grown: 0.3,
          spread: 0.3,
          thumb: 0.3,
          cuff: 0.2,
          shine: 0.9,
        },
        16,
        overshoot,
      ),
      from(
        endOf("clap"),
        {
          turn: UP - 0.6,
          y: -38,
          grown: 0.42,
          spread: 0.03,
          tall: 0.1,
          hook: -0.14,
          cuff: 0.4,
          shine: 1.55,
        },
        LAST_SIGN,
      ),
    ],
  },
  "strike clap": {
    pose: held({
      turn: UP + 0.24,
      y: -22,
      wide: 0.06,
      spread: 0.06,
      hook: 0.1,
      cuff: -0.5,
      shine: 1.45,
      smear: [-0.16, 0],
    }),
    steps: 3,
  },
  // That hurt him more than he had thought.
  "rest clap": {
    ...key(
      { turn: UP, y: -28, wide: -0.36, tall: 0.08, spread: 0.04, cuff: 0.3 },
      2,
    ),
    next: [
      from(
        6,
        { turn: UP - 0.3, spread: 0.24, y: -30, thumb: -0.4, tall: -0.14 },
        6,
      ),
      from(
        13,
        {
          turn: 0.2,
          spread: 0.42,
          hook: 0.1,
          y: -14,
          thumb: -0.4,
          tall: -0.14,
        },
        11,
      ),
    ],
  },
  /** He flicks the lamp away with one finger. */
  "windup shove": {
    ...key(START, 5, overshoot),
    next: [
      from(
        STARTS,
        {
          turn: AHEAD,
          curl: 0.75,
          thumb: -0.3,
          only: { c: [-0.7, -0.3] },
        },
        12,
      ),
      from(
        endOf("shove"),
        {
          turn: AHEAD - 0.22,
          grown: 0.16,
          curl: 0.95,
          thumb: -0.5,
          cuff: 0.3,
          shine: 1.3,
          only: { c: [-1.5, -0.55] },
        },
        LAST_SIGN,
      ),
    ],
  },
  "strike shove": {
    pose: held({
      turn: AHEAD + 0.1,
      curl: 0.8,
      tall: 0.14,
      shine: 1.2,
      smear: [-0.5, 0],
      only: { c: [0.1, 0.05] },
    }),
    steps: 2,
  },
  "rest shove": {
    pose: held({ turn: AHEAD - 0.5, curl: 0.5, only: { c: [-0.5, -0.3] } }),
    steps: 7,
    ease: overshoot,
  },
  /** With its little finger out, as one takes a lamp. */
  "windup fetch": {
    ...key(START, 5, overshoot),
    next: [
      from(
        STARTS,
        { turn: -0.3, spread: 0.3, grown: 0.1, thumb: 0.4 },
        14,
        followThrough,
      ),
    ],
  },
  "strike fetch": {
    pose: held({ spread: 0.34, tall: 0.08, thumb: 0.5 }),
    steps: 5,
    ease: easeIn,
  },
  "rest fetch": {
    pose: held({ curl: 0.55, spread: -0.05, thumb: -0.5, y: 4 }),
    steps: 3,
  },
  /** Before his eyes, and once he peeps out between two fingers. */
  "rest caught": {
    ...key({ turn: UP + 0.34, spread: 0.06, thumb: 0.3 }, 7),
    next: [
      from(
        34,
        {
          turn: UP + 0.34,
          only: { a: [0.34, 0.1], b: [-0.3, 0], c: [-0.36, 0] },
        },
        7,
      ),
      from(56, { turn: UP + 0.4, spread: 0.02, grown: 0.05 }, 5, overshoot),
    ],
  },
  /** He can't get hold of himself. */
  "idle crack": {
    pose: held({ turn: 0.1, spread: 0.45, grown: 0.08, thumb: 0.4 }),
    steps: 8,
    ease: overshoot,
  },
}

/** A wave goes through its fingers, one after the other. */
const DRUMS_EVERY = 210
const DRUMS = 64

const stirs: FoeGlass["stirs"] = ({ foe, time }) => {
  const { mood, attack, x } = foe
  const pose: Record<string, { turn?: number; y?: number; tall?: number }> = {}
  const float = Math.sin(time / 21) * 3
  if (mood === "idle" && attack !== "holds") {
    pose.hand = { y: float, turn: Math.sin(time / 33) * 0.06 }
    const at = time % DRUMS_EVERY
    for (const [i, { name }] of FINGERS.entries()) {
      const since = at - i * 7
      const lifts =
        at < DRUMS && since > 0 ? Math.max(0, Math.sin(since / 4.4)) : 0
      const sways = Math.sin(time / 19 + i * 0.9) * 0.05
      pose[name] = { turn: sways, tall: -0.28 * lifts }
      pose[`${name}Tip`] = { tall: -0.3 * lifts, turn: sways }
    }
  }
  if (attack === "home" && foe.hollow?.hand === 1)
    pose.hand = { turn: Math.sin(foe.moodSteps / 7) * 0.3 }
  if (mood === "windup" && attack === "sweep" && foe.moodSteps < 38) {
    // It walks by the floor that goes by below it.
    const steps = x / 27
    const isOff = Math.abs(x - foe.wasX) > 3 ? 1 : 0.3
    for (const [name, by] of [
      ["a", 0],
      ["c", Math.PI],
    ] as const) {
      const swing = Math.sin(steps + by)
      pose[name] = { turn: swing * 0.6 * isOff }
      pose[`${name}Tip`] = {
        turn: Math.max(0, Math.cos(steps + by)) * 0.8 * isOff,
      }
    }
    pose.b = { tall: -0.4 }
    pose.hand = { y: -Math.abs(Math.sin(steps)) * 9 * isOff }
  }
  if (mood === "windup" && foe.moodSteps > STARTS) {
    // It holds its breath, and can just do so.
    const left = (ATTACKS[attack]?.windupSteps ?? 99) - foe.moodSteps
    if (left < LAST_SIGN)
      pose.hand = { turn: Math.sin(time * 1.25) * 0.02 * (1 - left / 15) }
  }
  if (mood === "rest" && attack === "clap" && foe.moodSteps > 12) {
    // It shakes the pain out.
    const less = Math.max(0, 1 - (foe.moodSteps - 12) / 20)
    pose.hand = { turn: Math.sin(foe.moodSteps * 1.1) * 0.34 * less }
  }
  if (mood === "rest" && attack === "caught")
    pose.hand = {
      turn: Math.sin(time * 0.9) * 0.014,
      y: Math.sin(time / 9) * 2,
    }
  return pose
}

const gloveOf = (wool: Wool): FoeGlass => ({
  scale: 1.12,
  gives: 0.7,
  tells: true,
  hovers: () => true,
  parts: {
    smear: {
      isSeldom: true,
      light: wool.shine,
      shine: 0.35,
      glass: smear(wool),
    },
    hand: {},
    glow: {
      on: "hand",
      isSeldom: true,
      light: wool.shine,
      shine: 0.9,
      glass: glow(wool),
    },
    cuff: { on: "hand", at: [0, -38], late: 0.42, glass: cuff(wool) },
    thumb: { on: "hand", at: [-25, -12], late: 0.12, glass: thumb(wool) },
    ...Object.fromEntries(
      FINGERS.flatMap(({ x, y, long, name }, i) => [
        [
          name,
          {
            on: "hand",
            at: [x, y] as const,
            glass: joint(wool, 22 * long, 12.6, false),
          },
        ],
        [
          `${name}Tip`,
          {
            on: name,
            at: [0, 20 * long] as const,
            late: 0.06 + i * 0.03,
            glass: joint(wool, 24 * long, 12.4, true),
          },
        ],
      ]),
    ),
    palm: { on: "hand", glass: palm(wool) },
  },
  poses: POSES,
  stirs,
  splinters: [wool.color, wool.light, wool.cuff],
})

/** They never were a pair. The left one comes first. */
export const GLOVES: readonly [FoeGlass, FoeGlass] = [
  gloveOf(DANCE),
  gloveOf(SNOW),
]
