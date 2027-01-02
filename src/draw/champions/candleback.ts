import {
  BREATHES_FOR,
  EMBER_EVERY,
  IN_THE_DARK,
} from "@/src/sim/champions/candleback"
import { TRICK } from "@/src/sim/champions/champion"
import type { Foe } from "@/src/sim/foes/foe"
import { smoothFrom } from "../between"
import {
  allFlames,
  CANDLES,
  candleback as beetle,
  FOLDED,
  planted,
  SPENT,
} from "../foes/candleback"
import type { FoeGlass } from "../foes/figure"
import { disc, NO_LEAD } from "../foes/pieces"
import { line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { creep, easeIn, easeOut, overshoot, thump } from "../pose"
import { dress, GOLD, hailedFor, PEARL } from "./dress"

const COCOA = "#b8683a"
const MINT = "#8ff0c8"
const ROSE = "#ff9ac0"

/** On its back, seen from the hinge of its wing cases. */
const TOP = [-62, -32] as const

/** When it breathes in, and for how long each time. */
const BREATHS = [9, 21, 33] as const
const BREATH_STEPS = 10
/** So long before it blows, always, it shuts its eyes for a wish. */
const LAST = BREATHES_FOR - 13
/** So much taller its cake gets. */
const TALL = 0.62
/** From the hinge of its wing cases down to their hem. */
const TO_HEM = 72
/** In the dark, one candle after the other is lit again. */
const RELIT_AT = 58
const RELIT_EVERY = 8

const isOwn = ({ attack }: Foe) => attack === TRICK
/** How many steps ago it has blown last, and how many candles are out by then. */
const sinceBlow = ({ moodSteps }: Foe) => (moodSteps - 1) % EMBER_EVERY
const blownOf = ({ moodSteps }: Foe) =>
  Math.floor((moodSteps - 1) / EMBER_EVERY)
/** From 0 up to 1 and down again, within so many steps. */
const hump = (at: number, long: number) =>
  at <= 0 || at >= long ? 0 : Math.sin((at / long) * Math.PI)

type Stirs = NonNullable<FoeGlass["stirs"]>
type Moved = ReturnType<Stirs>
/** What moves by itself, and what moves on top of that. */
const plus = (one: Moved, other: Moved): Moved => {
  const sum = { ...one }
  for (const part in other) {
    const all: Record<string, number> = { ...sum[part] }
    for (const [name, value] of Object.entries(other[part]))
      all[name] = (all[name] ?? 0) + value
    sum[part] = all
  }
  return sum
}

/** The cake is so much taller, and wider, but its hem stays where it is. */
const cake = (tall: number, wide: number, turn = 0) => ({
  shell: { tall, wide, turn, y: -TO_HEM * tall },
  farShell: { tall, wide, turn: turn * 1.3, y: -TO_HEM * tall },
  // What stands on it is no taller than before.
  tier: { tall: 1 / (1 + tall) - 1, wide: 1 / (1 + wide) - 1 },
})

/** It counts its candles, each of which burns up for it. Then it sighs. */
const counts = (at: number): Moved => {
  const jumps = hump(at, 12)
  const sighs = smoothFrom(36, 44, at) * (1 - smoothFrom(44, 48, at))
  const wobbles = Math.sin(at * 0.55) * Math.exp(-at / 18)
  return {
    all: { y: -jumps * 16 },
    ...cake(jumps * 0.22 + wobbles * 0.12 - sighs * 0.1, -wobbles * 0.05),
    head: {
      x: -20 * sighs - 4,
      turn: -0.2 * smoothFrom(4, 14, at) + 0.5 * sighs,
      y: 8 * sighs,
    },
    jaw: { turn: 0.3 * jumps + 0.24 * sighs },
    crown: { y: -jumps * 26 - 8 * hump(at - 14, 24), turn: wobbles * 0.3 },
    ...allFlames((i) => ({
      tall: 1.5 * hump(at - 10 - (4 - i) * 5, 12) - 0.45 * sighs,
      wide: 0.5 * hump(at - 10 - (4 - i) * 5, 12),
    })),
  }
}

/** It breathes in three times, and each time its cake rises. */
const rises = (at: number): Moved => {
  const full = BREATHS.reduce(
    (sum, from) => sum + smoothFrom(from, from + BREATH_STEPS, at) / 3,
    0,
  )
  const draws = BREATHS.reduce(
    (sum, from) => sum + hump(at - from, BREATH_STEPS + 2),
    0,
  )
  const ducks = smoothFrom(LAST, LAST + 7, at)
  const shakes =
    Math.sin(at * 1.6) * smoothFrom(BREATHS[2], LAST, at) * (1 - ducks * 0.6)
  return {
    ...cake(
      full * TALL + draws * 0.06 - ducks * 0.06,
      full * 0.1 + ducks * 0.06,
      shakes * 0.02,
    ),
    belly: { turn: -draws * 0.05 },
    head: { x: -draws * 8, turn: -draws * 0.12 + shakes * 0.02 },
    jaw: { turn: draws * 0.55 },
    crown: { y: -draws * 7, turn: shakes * 0.06 },
    // They all lean over to where the air goes.
    ...allFlames(() => ({ turn: draws * 0.55, wide: draws * 0.2 })),
  }
}

/** With each breath a candle is out, and its cake sinks. */
const blows = (foe: Foe): Moved => {
  const since = sinceBlow(foe)
  const out = blownOf(foe)
  const blown = Math.min(5, out + smoothFrom(0, 5, since))
  const puff = Math.exp(-((Math.max(0, since - 1) / 3) ** 2))
  const wobbles = Math.sin(since * 1.1) * 0.05
  return {
    ...cake(TALL * (1 - blown / 5) - puff * 0.1 + wobbles, puff * 0.07),
    belly: { turn: puff * 0.1 },
    head: { x: puff * 22 - 6, turn: puff * 0.1 - 0.05, wide: puff * 0.1 },
    jaw: { turn: puff * 0.5 },
    crown: { turn: -puff * 0.35, y: -puff * 8 },
    ...allFlames((i) => {
      const at = 4 - i
      if (at < out) return { tall: -2, wide: -2 }
      // The one whose turn it is jumps off as a spark.
      if (at === out)
        return { tall: since < 2 ? 1.2 : -2, wide: -2 * +(since > 1) }
      return { turn: puff * 0.9 }
    }),
  }
}

const stirsOwn: Stirs = (moment) => {
  const { foe } = moment
  const plain = beetle.stirs?.(moment) ?? {}
  const hailed = hailedFor(foe)
  if (hailed !== null) return plus(plain, counts(hailed))
  if (!isOwn(foe)) return plain
  if (foe.mood === "windup") return plus(plain, rises(foe.moodSteps))
  if (foe.mood === "strike") return plus(plain, blows(foe))
  // None of them burns up again before it is dark.
  const isOut = foe.mood === "rest" && foe.moodSteps < 14
  return isOut
    ? plus(
        plain,
        allFlames(() => ({ tall: -2, wide: -2 })),
      )
    : plain
}

/** Its breath, with sprinkles in it. */
const breath: Glass = [
  {
    points: [
      -6, -7, 30, -22, 72, -30, 128, -18, 92, -10, 150, 2, 96, 10, 120, 24, 66,
      26, 28, 18, -6, 8,
    ],
    colors: ["#fff0d8"],
    light: 1.5,
    outer: NO_LEAD,
    painted: {
      deep: ROSE,
      high: "#fffdf0",
      relief: 0.4,
      strokes: [
        wash([0, 0, 40, 0, 100, 2], 12, 0.9, "#fffdf0"),
        line([20, -12, 60, -20, 112, -16], 5, { paint: ROSE, strength: 0.7 }),
        line([20, 12, 60, 18, 104, 18], 5, { paint: MINT, strength: 0.8 }),
      ],
    },
  },
  ...(
    [
      [66, -40, ROSE],
      [104, -32, MINT],
      [136, -12, GOLD],
      [132, 18, ROSE],
      [84, 36, MINT],
    ] as const
  ).map(([x, y, color]) => disc(x, y, 6, 5, color, { light: 1.4, outer: 2.4 })),
]

const SINKS = { y: 10, turn: -0.03 }
const DRAWS = { x: -14, y: 2, turn: -0.2 }
const COILS = { x: -26, y: 9, turn: -0.27 }
const BLOWS = { x: 6, y: 5, turn: 0.07 }
const STANDS = { y: 4 }
/** It is flat, and everything on it has slid. */
const FLAT = {
  ...SPENT,
  all: { x: -6 },
  ...cake(-0.2, 0.05),
  tier: { tall: 0.1, turn: -0.2, x: -6, y: 5 },
  ...FOLDED,
}
const unlit = (isLit: (i: number) => number) =>
  allFlames((i) => ({ tall: isLit(i), wide: Math.min(0, isLit(i)) }))

/** All its birthdays at once: a cake of two tiers, and a crown of paper. */
export const candleback = dress("candleback", {
  crown: "crown",
  colors: {
    // The cake is mint, and the beetle in it of cocoa.
    "#94204e": "#249a80",
    "#f0603c": "#a8f2b4",
    "#5c0c44": "#0f4460",
    "#4a0a4c": "#0e2a58",
    "#ff8a3a": "#d8ffc8",
    "#f4dcae": "#fff0f0",
    "#9a5a7a": "#7a6ab8",
    "#a0647c": "#7a6ab8",
    "#4c2a86": "#96503a",
    "#5c2a86": "#96503a",
    "#140a38": "#3c1038",
    "#c08aff": "#ffc890",
    "#d08aff": "#ffc890",
  },
  glow: { color: "#2a9a8a", floor: "#8ff0c8" },
  parts: {
    tier: {
      on: "shell",
      at: TOP,
      late: 0.16,
      hops: 0.3,
      glass: [
        {
          points: [-34, 4, -36, -26, 36, -26, 34, 4],
          colors: [COCOA],
          isSharp: true,
          outer: 5.5,
          painted: { deep: "#4a1440", high: "#ffc890", round: 10, hatch: 0.12 },
        },
        {
          points: [
            -40, -24, -30, -36, 30, -36, 40, -24, 36, -12, 28, -20, 18, -8, 8,
            -20, -4, -6, -14, -20, -26, -10, -34, -20,
          ],
          colors: ["#fff4f0"],
          light: 1.1,
          outer: 5,
          painted: { deep: "#7a6ab8", high: "#fffbe4", round: 8 },
        },
        ...[-22, 0, 22].map((x) =>
          disc(x, -37, 6.5, 6.5, x ? ROSE : MINT, { light: 1.3, outer: 3 }),
        ),
      ],
    },
    // The one candle that is never blown out is only lit when it winds up.
    crown: {
      on: "head",
      at: [18, -34],
      late: 0.15,
      hops: 0.4,
      glass: [
        {
          points: [-25, 4, -32, -26, -16, -12, -4, -36, 8, -13, 24, -30, 22, 2],
          colors: [ROSE],
          isSharp: true,
          light: 1.2,
          outer: 5,
          painted: { deep: "#8a3aa0", high: "#fff0d0", round: 8 },
        },
        disc(-32, -27, 5, 5, PEARL, { light: 1.5, outer: 2.6 }),
        disc(-4, -37, 5, 5, PEARL, { light: 1.5, outer: 2.6 }),
        disc(24, -31, 5, 5, PEARL, { light: 1.5, outer: 2.6 }),
      ],
    },
    breath: {
      on: "head",
      at: [70, 16],
      light: "#fff0c4",
      shine: 0.5,
      isLost: true,
      looks: { idle: breath },
      wears: (foe) =>
        isOwn(foe) && foe.mood === "strike" && sinceBlow(foe) < 5
          ? "idle"
          : undefined,
    },
    eyes: {
      ...beetle.parts.eyes,
      wears(foe) {
        const { mood, moodSteps } = foe
        if (!isOwn(foe)) return beetle.parts.eyes.wears?.(foe)
        if (mood === "windup") return moodSteps < LAST ? "wide" : "asleep"
        if (mood === "strike") return sinceBlow(foe) < 5 ? "asleep" : "wide"
        if (moodSteps < 16) return "crash"
        return moodSteps < RELIT_AT ? "rest" : "wide"
      },
    },
  },
  poses: {
    // All of it is in `counts`, as it has its own time.
    "idle hail": { pose: FOLDED, steps: 8 },
    rest: { pose: { crown: { turn: 0.3, y: 4 } } },
  },
  own: {
    "windup trick": {
      // It has an idea: all of it sinks, but its head comes up.
      pose: {
        ...planted(SINKS),
        belly: SINKS,
        head: { x: -6, y: -8, turn: -0.24 },
        feelerNear: { turn: 0.4 },
        feelerFar: { turn: 0.2 },
        ...FOLDED,
        ...allFlames(() => ({ tall: -0.4 })),
      },
      steps: 7,
      next: [
        {
          // How it breathes in is in `rises`.
          after: BREATHS[0],
          pose: {
            ...planted(DRAWS),
            belly: DRAWS,
            head: { x: -12, y: -6, turn: -0.16 },
            jaw: { turn: 0.14 },
            feelerNear: { turn: -0.3 },
            feelerFar: { turn: -0.3 },
            ...FOLDED,
            ...allFlames(() => ({ tall: 0.7, wide: 0.3 })),
          },
          steps: LAST - BREATHS[0],
          ease: creep,
        },
        {
          // The last sign: it shuts its eyes and its mouth, and its flames are needles.
          after: LAST,
          pose: {
            ...planted(COILS),
            belly: COILS,
            head: { x: -30, y: 0, turn: 0.3, wide: 0.08, tall: 0.12 },
            jaw: { turn: -0.2 },
            feelerNear: { turn: -0.8 },
            feelerFar: { turn: -0.8 },
            ...FOLDED,
            ...allFlames(() => ({ tall: 1.1, wide: -0.55 })),
          },
          steps: 7,
          ease: easeOut,
        },
      ],
    },
    "strike trick": {
      pose: {
        ...planted(BLOWS, [-8, 0, 14]),
        belly: BLOWS,
        head: { x: 4, y: 2, turn: 0.06 },
        feelerNear: { turn: -0.9 },
        feelerFar: { turn: -0.9 },
        ...FOLDED,
        ...allFlames(() => ({ tall: 0.3 })),
      },
      steps: 3,
      ease: easeIn,
      next: [],
    },
    "rest trick": {
      // In the dark it falls onto its belly, and its cake with it.
      pose: { ...FLAT, ...unlit(() => -1) },
      steps: 12,
      ease: thump,
      next: [
        ...CANDLES.map((_, last) => ({
          after: RELIT_AT + last * RELIT_EVERY,
          pose: {
            ...FLAT,
            ...cake(-0.2 + 0.03 * last, 0.05),
            head: { ...SPENT.head, turn: 0.12 - 0.05 * last },
            jaw: { turn: 0.2 },
            ...unlit((i) => (i > last ? -1 : i === last ? 0.7 : 0)),
          },
          steps: 7,
          ease: easeOut,
        })),
        {
          after: IN_THE_DARK - 12,
          pose: { ...planted(STANDS), belly: STANDS, ...FOLDED },
          steps: 11,
          ease: overshoot,
        },
      ],
    },
  },
  stirs: stirsOwn,
  fits: 0.91,
  splinters: [COCOA, "#fff4f0", ROSE, MINT, GOLD],
})
