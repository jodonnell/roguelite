import type { Foe } from "@/src/sim/foes/foe"
import { TRICK } from "@/src/sim/champions/champion"
import {
  DROP_EVERY,
  DROPS,
  SPENT_FOR,
  SWELLS_FOR,
} from "@/src/sim/champions/puddlewick"
import { smoothFrom } from "../between"
import { puddlewick as candle } from "../foes/puddlewick"
import { disc, NO_LEAD } from "../foes/pieces"
import { along, line, round, spot, wash } from "../glass/brush"
import type { FoeGlass } from "../foes/figure"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut, overshoot } from "../pose"
import { dress, gem, gilded, GOLD, hailedFor, PEARL } from "./dress"

const LILAC = "#8a58e8"
const PALE = "#e8ccff"
const DEEP = "#5a3ab8"
const FLAME = "#ffa92e"

const taper: Glass = [
  {
    points: [-7, 0, -8, -13, 0, -36, 8, -13, 7, 0, 0, 3],
    colors: ["#ff9a1e"],
    light: 1.7,
    outer: NO_LEAD,
    painted: {
      deep: "#ff5a0a",
      high: "#ffd84a",
      relief: 0.6,
      strokes: [wash([0, -2, 0, -9, 0, -16], 6, 0.9, "#fff0a0")],
    },
  },
]

/** Her two tapers have burnt down. */
const OUT = {
  leftTaper: { tall: -1, wide: -1 },
  rightTaper: { tall: -1, wide: -1 },
} as const

/** What she has swallowed, as it goes up through her crown. */
const jet: Glass = [
  {
    points: [
      -19, 6, -15, -28, -23, -62, -12, -92, -17, -122, 0, -168, 14, -126, 10,
      -94, 22, -66, 14, -30, 18, 6,
    ],
    colors: ["#ffb05a"],
    light: 1.4,
    outer: NO_LEAD,
    painted: {
      deep: "#a02a7a",
      high: "#fff6c8",
      round: 14,
      strokes: [
        line([-6, 0, -2, -40, -8, -80, 0, -130], 9, { paint: "#fff0a0" }),
        line([10, -4, 8, -40, 12, -70], 6, { paint: LILAC, strength: 0.8 }),
      ],
    },
  },
  ...(
    [
      [-34, -84, 7],
      [30, -104, 8],
      [-22, -146, 5],
      [22, -150, 4],
    ] as const
  ).map(([x, y, r]) =>
    disc(x, y, r, r * 1.2, "#ffc07a", {
      light: 1.4,
      outer: NO_LEAD,
      painted: { deep: "#a02a7a", high: "#fff6c8" },
    }),
  ),
]

/** When each gulp goes down, and the steps that each takes from her crown to her hem. */
const GULPS = [9, 22, 35] as const
const GOES_DOWN = 14
/** So long before she lets go, always, she shuts her eyes. */
const LAST = SWELLS_FOR - 13
/** She is lit again so long before she can go on. */
const LIT_AT = SPENT_FOR - 22
const RISES = SPENT_FOR - 28

const isOwn = ({ attack }: Foe) => attack === TRICK
/** How many steps ago she has spat last. */
const sinceSpit = ({ moodSteps }: Foe) => (moodSteps - 1) % DROP_EVERY
const isOut = ({ mood, moodSteps }: Foe) =>
  mood === "strike" || (mood === "rest" && moodSteps < LIT_AT)
/** From 0 up to 1 and down again, within so many steps. */
const hump = (at: number, long: number) =>
  at <= 0 || at >= long ? 0 : Math.sin((at / long) * Math.PI)

/** What she wears as her kind does, unless she is at her own trick. */
const wearsOwn = (
  part: string,
  own: (foe: Foe) => string | undefined,
): FoeGlass["parts"][string] => {
  const plain = candle.parts[part]
  return {
    ...plain,
    wears: (foe) => (isOwn(foe) ? own(foe) : plain.wears?.(foe)),
  }
}

type Stirs = NonNullable<FoeGlass["stirs"]>
type Moved = ReturnType<Stirs>

/** She bends down to whoever it is, and pinches the cheek that isn't quite there. */
const pinches = (at: number): Moved => {
  const up = hump(at, 16)
  const bows = smoothFrom(9, 24, at) * (1 - smoothFrom(40, 48, at))
  const pinch = Math.sin(at * 0.85) * bows
  return {
    skirt: { wide: bows * 0.14, tall: up * 0.05 - bows * 0.06 },
    trunk: { turn: bows * 0.36 - up * 0.06, tall: up * 0.1 },
    neck: { turn: bows * 0.3 - up * 0.08, tall: up * 0.08 },
    head: { turn: bows * 0.1 + pinch * 0.05 },
    crown: { y: -up * 12, turn: bows * 0.14 },
    nearSleeve: { turn: -bows * 1.25 + pinch * 0.14 + up * 0.6 },
    farSleeve: { turn: -bows * 0.9 - pinch * 0.14 - up * 0.6 },
    farBrow: { y: -5 * (up + bows) },
    nearBrow: { y: -5 * (up + bows) },
  }
}

type Size = readonly [wide: number, tall: number]
/** Each of her storeys stands on the one below it, but is as large as it says here. */
const stackUp = (
  sizes: Readonly<Record<"skirt" | "trunk" | "neck" | "head", Size>>,
) => {
  const on = ([wide, tall]: Size, [under, below]: Size) => ({
    wide: wide / under - 1,
    tall: tall / below - 1,
  })
  const { skirt, trunk, neck, head } = sizes
  // Arms don't swell.
  const sleeve = on([1, 1], trunk)
  return {
    skirt: on(skirt, [1, 1]),
    trunk: on(trunk, skirt),
    neck: on(neck, trunk),
    head: on(head, neck),
    nearSleeve: sleeve,
    farSleeve: sleeve,
  }
}

/** Three gulps go down through her, and each leaves her rounder. */
const swallows = (at: number): Moved => {
  const through = (after: number) =>
    GULPS.reduce((sum, from) => sum + hump(at - from - after, GOES_DOWN), 0)
  const full = GULPS.reduce(
    (sum, from) => sum + smoothFrom(from + 6, from + GOES_DOWN, at) / 3,
    0,
  )
  const starts = hump(at, 14)
  const ducks = smoothFrom(LAST, LAST + 7, at)
  const sits = smoothFrom(GULPS[0], GULPS[1], at)
  const shakes = Math.sin(at * 1.7) * smoothFrom(LAST - 14, LAST, at)
  const swells = shakes * 0.012
  const sizes = stackUp({
    skirt: [1 + full * 0.24 + ducks * 0.22, 1 - sits * 0.08 - ducks * 0.12],
    trunk: [
      1 + through(9) * 0.16 + full * 0.62 + ducks * 0.42 + swells,
      1 + starts * 0.12 - sits * 0.12 - ducks * 0.26,
    ],
    neck: [
      1 + through(4) * 0.2 + full * 0.3 + ducks * 0.36 - swells,
      1 + starts * 0.12 - sits * 0.08 - ducks * 0.26,
    ],
    head: [1 + through(0) * 0.14 + ducks * 0.16, 1 - through(0) * 0.14],
  })
  return {
    ...sizes,
    trunk: { ...sizes.trunk, turn: shakes * 0.02 },
    crown: { y: -through(-3) * 9 + shakes * 2 - full * 6 },
    nearSleeve: { ...sizes.nearSleeve, turn: shakes * 0.06 },
    farSleeve: { ...sizes.farSleeve, turn: -shakes * 0.06 },
  }
}

/** Each time all of her goes up, and then she gathers for the next one. */
const pumps = (foe: Foe): Moved => {
  const since = sinceSpit(foe)
  const spat = Math.floor((foe.moodSteps - 1) / DROP_EVERY)
  const up = Math.exp(-((Math.max(0, since - 2) / 7) ** 2))
  const isLast = spat >= DROPS - 1
  const gathers = isLast ? 0 : smoothFrom(10, DROP_EVERY - 1, since)
  const left = 1 - (spat + 1) / DROPS
  const sizes = stackUp({
    skirt: [1 + gathers * 0.2 - up * 0.12, 1 + up * 0.1 - gathers * 0.12],
    trunk: [
      1 + left * 0.3 + gathers * 0.24 - up * 0.3,
      1 + up * 0.3 - gathers * 0.3,
    ],
    neck: [
      1 + left * 0.14 + gathers * 0.24 - up * 0.2,
      1 + up * 0.3 - gathers * 0.26,
    ],
    head: [1 + gathers * 0.1, 1],
  })
  return {
    ...sizes,
    head: { ...sizes.head, turn: Math.sin(since * 0.6) * up * 0.1 },
    crown: { y: -up * 34, turn: Math.sin(since * 0.5) * 0.16 * up },
    nearSleeve: { ...sizes.nearSleeve, turn: up * 1.3 + gathers * 1.1 },
    farSleeve: { ...sizes.farSleeve, turn: -up * 1.5 - gathers * 1 },
    jet: { tall: since * 0.1, wide: -since * 0.12, y: -since * 7 },
  }
}

const stirsOwn: Stirs = (moment) => {
  const { foe, time } = moment
  const { mood, moodSteps } = foe
  const hailed = hailedFor(foe)
  if (hailed !== null) return pinches(hailed)
  const plain = candle.stirs?.(moment) ?? {}
  if (!isOwn(foe)) return plain
  const flame = {
    tall: Math.sin(time * 0.33) * 0.1,
    wide: Math.sin(time * 0.24 + 1) * 0.07,
  }
  if (mood === "windup") return { ...swallows(moodSteps), flame }
  return mood === "strike" ? pumps(foe) : plain
}

/** What she has on her head, for her tapers to stand on. */
const branches: Glass = [
  {
    points: [
      -38, -18, -32, -18, -31, -6, -18, 0, 0, 2, 18, 0, 31, -6, 32, -18, 38,
      -18, 42, 2, 24, 12, 0, 14, -24, 12, -42, 2,
    ],
    colors: [GOLD],
    isSharp: true,
    light: 1.15,
    outer: 4.6,
    painted: gilded(
      along([-34, 1, -18, 6, 0, 8, 18, 6, 34, 1], 9, (x, y) =>
        spot(round(x, y, 1.9), "#8a3a3c"),
      ),
    ),
  },
  gem(0, 7, 6, "#5ad8d0"),
]

/** As it flies off, all of it still burns. */
const prize: Glass = [
  ...(
    [
      [-35, -18],
      [0, 2],
      [35, -18],
    ] as const
  ).map(([x, y]) => ({
    ...taper[0],
    points: taper[0].points.map((at, i) => at * 1.2 + (i % 2 ? y : x)),
  })),
  ...branches,
]

/** Somebody's aunt, in pearls, with a branched candlestick for a crown. */
export const puddlewick = dress("puddlewick", {
  crown: "crown",
  prize,
  colors: {
    "#ee5c78": LILAC,
    "#ffb48c": "#eab8ff",
    "#8a2468": "#2c1c80",
    "#8a1e58": "#2c1a72",
    "#b02e70": DEEP,
    "#ffd2c4": PALE,
    "#c06a86": "#7a58b8",
  },
  parts: {
    pearls: {
      on: "neck",
      at: [2, 8],
      late: 0.2,
      hangs: true,
      hops: 0.3,
      glass: Array.from({ length: 7 }, (_, i) => {
        const part = i / 3 - 1
        return gem(part * 33, 5 - part * part * 12, i === 3 ? 9 : 7, PEARL)
      }),
    },
    crown: {
      on: "head",
      at: [0, -16],
      late: 0.08,
      glass: branches,
    },
    leftTaper: {
      on: "crown",
      at: [-33, -20],
      late: 0.45,
      hangs: true,
      light: FLAME,
      glass: taper,
    },
    rightTaper: {
      on: "crown",
      at: [33, -20],
      late: 0.45,
      hangs: true,
      light: FLAME,
      glass: taper,
    },
    jet: {
      on: "head",
      at: [0, -18],
      isBehind: true,
      isLost: true,
      light: FLAME,
      shine: 0.5,
      looks: { idle: jet },
      wears: (foe) =>
        isOwn(foe) && foe.mood === "strike" && sinceSpit(foe) < 6
          ? "idle"
          : undefined,
    },
    eyes: wearsOwn("eyes", ({ mood, moodSteps, ...foe }) => {
      if (mood === "windup") {
        if (moodSteps < GULPS[0]) return "wide"
        return moodSteps < LAST ? "strains" : "shut"
      }
      if (mood === "strike")
        return sinceSpit({ ...foe, mood, moodSteps }) < 9 ? "wide" : "shut"
      return moodSteps % 40 < 9 ? "shut" : moodSteps < LIT_AT ? "dazed" : "wide"
    }),
    mouth: wearsOwn("mouth", ({ mood, moodSteps }) => {
      if (mood === "windup") return moodSteps < GULPS[0] ? "gasp" : "pressed"
      return mood === "strike" ? "pressed" : "rest"
    }),
    flame: wearsOwn("flame", (foe) => (isOut(foe) ? undefined : "idle")),
    smoke: wearsOwn("smoke", (foe) =>
      isOut(foe) && foe.mood === "rest" && foe.moodSteps > 8
        ? "idle"
        : undefined,
    ),
  },
  poses: {
    // All of it is in `pinches`, as it has its own time.
    "idle hail": { pose: {}, steps: 8 },
    rest: {
      pose: OUT,
    },
  },
  own: {
    "windup trick": {
      // She has seen somebody, and throws up her hands.
      pose: {
        trunk: { turn: -0.06 },
        neck: { turn: -0.08 },
        head: { turn: -0.05, y: -5 },
        crown: { y: -10 },
        farBrow: { y: -7 },
        nearBrow: { y: -7 },
        nearSleeve: { turn: 1.1 },
        farSleeve: { turn: -1.1 },
        flame: { tall: 0.35 },
      },
      steps: 6,
      next: [
        {
          // She holds her own crown down with both of them, and swallows.
          after: GULPS[0],
          pose: {
            farBrow: { turn: 0.35, y: 2 },
            nearBrow: { turn: -0.35, y: 2 },
            nearSleeve: { turn: 2.35, wide: -0.1 },
            farSleeve: { turn: -2.1, wide: -0.1 },
            flame: { tall: 0.5, wide: 0.4 },
            leftTaper: { tall: 0.3, wide: 0.1 },
            rightTaper: { tall: 0.3, wide: 0.1 },
          },
          steps: 12,
          ease: easeOut,
        },
        {
          // All of it wants out, at the top.
          after: GULPS[2],
          pose: {
            head: { y: -6 },
            crown: { y: -6 },
            farBrow: { turn: 0.5, y: 3 },
            nearBrow: { turn: -0.5, y: 3 },
            nearSleeve: { turn: 2.45, wide: -0.1 },
            farSleeve: { turn: -2.2, wide: -0.1 },
            flame: { tall: 1, wide: 0.7, y: -8 },
            leftTaper: { tall: 0.8, wide: 0.3 },
            rightTaper: { tall: 0.8, wide: 0.3 },
          },
          steps: LAST - GULPS[2],
          ease: creep,
        },
        {
          // The last sign: she shuts her eyes, ducks, and her flames are needles.
          after: LAST,
          pose: {
            head: { y: 2 },
            farBrow: { turn: 0.5, y: 7 },
            nearBrow: { turn: -0.5, y: 7 },
            nearSleeve: { turn: 1.95, wide: -0.06 },
            farSleeve: { turn: -1.7, wide: -0.06 },
            flame: { tall: 0.9, wide: -0.72 },
            leftTaper: { tall: 0.9, wide: -0.5 },
            rightTaper: { tall: 0.9, wide: -0.5 },
          },
          steps: 8,
          ease: easeOut,
        },
      ],
    },
    // How she pumps is in `pumps`.
    "strike trick": {
      pose: {
        ...OUT,
        drip: { tall: -0.2 },
        nearSleeve: { turn: 0.35 },
        farSleeve: { turn: -0.35 },
        farBrow: { y: -5 },
        nearBrow: { y: -5 },
      },
      steps: 2,
      next: [],
    },
    "rest trick": {
      // There is nothing in her any more that would hold her up.
      pose: {
        ...OUT,
        skirt: { wide: 0.2, tall: -0.2 },
        trunk: { turn: 0.14, tall: -0.12, wide: -0.14 },
        neck: { turn: 0.42, tall: 0.1, wide: -0.06 },
        head: { turn: 0.3, y: 5 },
        crown: { turn: 0.24, x: 5, y: 3 },
        farBrow: { turn: -0.35 },
        nearBrow: { turn: 0.35 },
        drip: { tall: 0.35 },
        nose: { tall: 0.9 },
        nearSleeve: { turn: -0.25 },
        farSleeve: { turn: -0.35 },
      },
      steps: 20,
      ease: overshoot,
      next: [
        {
          // She sets her crown straight, and is lit again.
          after: RISES,
          pose: {
            trunk: { turn: -0.05, tall: 0.03 },
            neck: { turn: -0.04 },
            head: { turn: -0.06 },
            farBrow: { y: -4 },
            nearBrow: { y: -4 },
            nearSleeve: { turn: 2.4, wide: -0.2 },
            flame: { tall: 0.3 },
          },
          steps: 12,
          ease: overshoot,
        },
        { after: SPENT_FOR - 10, pose: {}, steps: 9 },
      ],
    },
  },
  stirs: stirsOwn,
  fits: 0.95,
  glow: { color: "#6a4ad8", floor: "#ff9a4a" },
  splinters: [LILAC, PALE, FLAME, DEEP, PEARL],
})
