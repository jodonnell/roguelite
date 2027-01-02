import type { Foe } from "@/src/sim/foes/foe"
import { TRICK } from "@/src/sim/champions/champion"
import { TRICK_WINDUP } from "@/src/sim/champions/sloshpot"
import { smoothFrom } from "../between"
import type { FoeGlass } from "../foes/figure"
import { disc, NO_LEAD } from "../foes/pieces"
import { ballTop, sloshpot as pot } from "../foes/sloshpot"
import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import { coronet, dress, gilded, GOLD, hailedFor } from "./dress"

const GREEN = "#3fae80"
const COLLAR = "#8a3ab8"

/** All of his jam, as it leaves him, from his mouth to the right. */
const spurt: Glass = [
  {
    points: [
      -6, -9, 24, -26, 58, -30, 96, -24, 74, -12, 124, -6, 82, 4, 104, 20, 60,
      20, 26, 22, -4, 11,
    ],
    colors: ["#8a4af0"],
    light: 1.4,
    outer: NO_LEAD,
    painted: {
      deep: "#280c6a",
      high: "#f0d0ff",
      round: 13,
      strokes: [
        line([0, -2, 36, -16, 84, -18], 7, { paint: "#f0dcff" }),
        line([4, 6, 40, 8, 84, 10], 6, { paint: "#5a24c0", strength: 0.8 }),
      ],
    },
  },
  ...(
    [
      [112, -30, 7],
      [128, 14, 6],
      [90, 36, 5],
    ] as const
  ).map(([x, y, r]) =>
    disc(x, y, r * 1.3, r, "#8a4af0", {
      light: 1.4,
      outer: NO_LEAD,
      painted: { deep: "#280c6a", high: "#f0d0ff" },
    }),
  ),
]

/** When he draws each of his breaths. */
const PUFFS = [9, 22, 35] as const
const PUFF_STEPS = 11
/** So long before he lets go, always, he shuts his eyes and draws back. */
const LAST = TRICK_WINDUP - 12
const COMES_TO = 74

const isOwn = ({ attack }: Foe) => attack === TRICK
const hump = (at: number, long: number) =>
  at <= 0 || at >= long ? 0 : Math.sin((at / long) * Math.PI)

type Stirs = NonNullable<FoeGlass["stirs"]>
type Moved = ReturnType<Stirs>

/** He spreads his collar as wide as it goes, and bows with his crown in one lid. */
const bows = (at: number): Moved => {
  const spreads = smoothFrom(0, 9, at) * (1 - smoothFrom(16, 24, at))
  const down = smoothFrom(13, 24, at) * (1 - smoothFrom(38, 48, at))
  return {
    all: { y: -spreads * 8 + down * 12, turn: down * 0.5 - spreads * 0.1 },
    pot: { tall: spreads * 0.1 - down * 0.04, wide: -spreads * 0.06 },
    collar: { wide: spreads * 0.5 + down * 0.1, tall: spreads * 0.24 },
    nearWing: { turn: spreads * 0.95 + down * 1.5 },
    farWing: { turn: -spreads * 0.95 + down * 0.7 },
    blob: { y: -down * 27 - spreads * 2, x: -down * 8, turn: -down * 0.3 },
    monocle: { turn: Math.sin(at * 0.5) * 0.1 * down },
    ink: { turn: -down * 0.5 },
  }
}

/** Breath after breath he is a size larger, until he is as round as he gets. */
const swells = (at: number): Moved => {
  const full = PUFFS.reduce(
    (sum, from) => sum + smoothFrom(from, from + PUFF_STEPS - 3, at) / 3,
    0,
  )
  const puff = PUFFS.reduce((sum, from) => sum + hump(at - from, PUFF_STEPS), 0)
  const shakes = Math.sin(at * 1.6) * smoothFrom(PUFFS[2], LAST, at)
  return {
    all: { y: -puff * 7, turn: shakes * 0.012 },
    pot: {
      wide: full * 0.4 + puff * 0.05 + shakes * 0.012,
      tall: full * 0.3 + puff * 0.09 - shakes * 0.012,
    },
    mouth: { wide: full * 0.32 - puff * 0.12, tall: full * 0.32 },
    collar: { wide: full * 0.1, tall: puff * 0.1 },
    nearWing: { turn: -puff * 0.35 + shakes * 0.05 },
    farWing: { turn: puff * 0.35 - shakes * 0.05 },
    blob: { y: -puff * 15 - full * 3 + shakes * 2, turn: shakes * 0.05 },
    monocle: { wide: full * 0.1, tall: full * 0.1, turn: shakes * 0.06 },
    ink: { turn: Math.sin(at * 0.4) * 0.16 },
  }
}

/** Like a balloon that somebody has let go of. */
const whistles = (at: number): Moved => {
  const loose = Math.sin(at * 0.85) * smoothFrom(3, 7, at)
  return {
    all: { turn: loose * 0.3, y: -Math.abs(loose) * 8 },
    pot: { tall: loose * 0.1, wide: -loose * 0.1 },
    collar: { wide: -loose * 0.14, tall: loose * 0.12 },
    nearWing: { turn: loose * 0.5 },
    farWing: { turn: loose * 0.5 },
    blob: { y: -14 * Math.abs(loose), turn: -loose * 0.4 },
    spurt: { turn: -0.4, wide: at * 0.07, tall: -at * 0.13 },
  }
}

const stirsOwn: Stirs = (moment) => {
  const { foe } = moment
  const hailed = hailedFor(foe)
  if (hailed !== null) return bows(hailed)
  const plain = pot.stirs?.(moment) ?? {}
  if (isOwn(foe) && foe.mood === "windup") return swells(foe.moodSteps)
  if (isOwn(foe) && foe.mood === "strike") return whistles(foe.moodSteps)
  if (foe.mood !== "windup") return plain
  // The stopper is lifted by all that wants out.
  const up = ballTop(foe)
  return { ...plain, blob: { y: -up, turn: Math.sin(up * 0.3) * 0.12 } }
}

/** A count of old glass, with a high collar, and a crown for a stopper. */
export const sloshpot = dress("sloshpot", {
  crown: "blob",
  colors: {
    "#2f8ec4": GREEN,
    "#b8f4f0": "#e8ffb0",
    "#1c2a7a": "#0c3a5a",
    "#2868b8": GOLD,
    "#2a5aa0": "#2a6a6a",
  },
  parts: {
    collar: {
      on: "pot",
      isBehind: true,
      late: 0.22,
      glass: [
        {
          points: [
            -30, -30, -62, -58, -72, -112, -48, -98, -32, -84, 32, -84, 48, -98,
            72, -112, 62, -58, 30, -30,
          ],
          colors: [COLLAR],
          isSharp: true,
          outer: 6,
          painted: { deep: "#2c0c5a", high: "#f0a0ff", round: 14 },
        },
      ],
    },
    // A stopper keeps all of that in.
    blob: {
      on: "pot",
      at: [0, -104],
      late: 0.15,
      hops: 0.3,
      glass: coronet(50, 40, 5, "#c86aff"),
    },
    spurt: {
      on: "pot",
      at: [34, -36],
      isLost: true,
      light: "#a868ff",
      shine: 0.4,
      looks: { idle: spurt },
      wears: (foe) =>
        isOwn(foe) && foe.mood === "strike" && foe.moodSteps < 6
          ? "idle"
          : undefined,
    },
    monocle: {
      on: "pot",
      at: [34, -66],
      glass: [
        {
          points: [
            ...ellipse(0, 0, 22, 22, 20),
            22,
            0,
            ...ellipse(0, 0, 17, -17, 20),
            17,
            0,
          ],
          colors: [GOLD],
          isSharp: true,
          light: 1.3,
          outer: 2.6,
          painted: gilded(),
        },
      ],
    },
  },
  poses: {
    "idle hail": { pose: {}, steps: 8 },
    idle: { pose: { blob: {} } },
    windup: { pose: { blob: {} } },
    strike: { pose: { blob: { turn: 0.3, x: 4 } } },
    rest: {
      pose: {
        blob: { turn: -0.3, y: 4, x: -6 },
        monocle: { y: 14, turn: 0.3 },
      },
    },
  },
  own: {
    "windup trick": {
      // He rises, with both lids up.
      pose: {
        all: { y: -8 },
        pot: { tall: 0.12, wide: -0.08 },
        collar: { tall: 0.16, wide: 0.2 },
        nearWing: { turn: 0.66 },
        farWing: { turn: -0.66 },
        blob: { y: -10 },
      },
      steps: 6,
      next: [
        {
          // His lids hold his sides, or he would burst: see `swells`.
          after: PUFFS[0],
          pose: {
            all: { turn: -0.1, x: 6 },
            collar: { tall: 0.12, wide: 0.16 },
            nearWing: { turn: -1.05 },
            farWing: { turn: 1.05 },
          },
          steps: 12,
          ease: easeOut,
        },
        {
          after: PUFFS[2],
          pose: {
            all: { turn: -0.22, x: 12 },
            collar: { tall: 0.2, wide: 0.26 },
            nearWing: { turn: -0.8 },
            farWing: { turn: 0.8 },
          },
          steps: LAST - PUFFS[2],
          ease: creep,
        },
        {
          // The last sign: he draws back like a fist.
          after: LAST,
          pose: {
            all: { turn: -0.52, x: 26 },
            pot: { tall: -0.24, wide: 0.1 },
            collar: { tall: 0.24, wide: 0.1 },
            blob: { y: 4, turn: -0.16 },
            nearWing: { turn: -1.1 },
            farWing: { turn: 1.35 },
          },
          steps: 8,
          ease: easeOut,
        },
      ],
    },
    "strike trick": {
      pose: {
        all: { turn: 0.38, x: -18, y: -6 },
        pot: { wide: -0.16, tall: 0.22 },
        collar: { wide: -0.3, tall: 0.3, turn: -0.2 },
        blob: { y: -26, x: -10, turn: -0.5 },
        nearWing: { turn: 1.1 },
        farWing: { turn: -0.5 },
        ink: { wide: -0.85, tall: -0.85, y: 40 },
      },
      steps: 3,
      ease: easeOut,
      next: [
        {
          after: 6,
          pose: {
            all: { turn: -0.1 },
            pot: { wide: -0.14, tall: -0.1 },
            blob: { y: -6 },
            ink: { wide: -0.85, tall: -0.85, y: 40 },
          },
          steps: 12,
        },
      ],
    },
    "rest trick": {
      // As limp as what he has blown up, with his crown down over one eye.
      pose: {
        all: { turn: -0.16, x: 4 },
        pot: { wide: -0.06, tall: -0.24 },
        collar: { tall: -0.24, wide: 0.1 },
        blob: { turn: 0.42, y: 11, x: 15 },
        monocle: { y: 16, x: 3, turn: 0.4 },
        nearWing: { turn: -0.85 },
        farWing: { turn: 0.85 },
        runs: { tall: 0.3 },
        ink: { wide: -0.68, tall: -0.68, y: 32 },
      },
      steps: 20,
      ease: overshoot,
      next: [
        {
          after: COMES_TO,
          pose: {
            pot: { tall: 0.04 },
            collar: { tall: 0.1, wide: 0.1 },
            blob: { y: -8 },
            ink: { wide: -0.2, tall: -0.2, y: 8 },
          },
          steps: 16,
          ease: overshoot,
        },
      ],
    },
  },
  stirs: stirsOwn,
  fits: 0.95,
  glow: { color: "#2a9a7a", floor: "#ffe08a" },
  splinters: [GREEN, "#8a4ff0", GOLD, COLLAR, "#fff0d0"],
})
