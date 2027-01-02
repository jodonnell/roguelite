import { TRICK } from "@/src/sim/champions/champion"
import { isStray } from "@/src/sim/champions/crumbailiff"
import { CELL } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"
import { smoothFrom } from "../between"
import { crumbailiff as pie } from "../foes/crumbailiff"
import type { FoeGlass } from "../foes/figure"
import { between, line, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { easeOut } from "../pose"
import { coronet, dress, GOLD, hailedFor } from "./dress"

const PLUM = "#8a3a9a"
const CREAM = "#fff0c8"
const INK_BLUE = "#3a5ac8"

/** A cook's hat, risen like a loaf, in a crown that is as wide as it. */
const toque: Glass = [
  {
    points: [
      -30, -16, -42, -36, -36, -54, -20, -58, -8, -68, 10, -68, 22, -58, 38,
      -54, 44, -36, 32, -16,
    ],
    colors: [CREAM],
    light: 1.1,
    outer: 5,
    painted: {
      deep: "#9a68a8",
      high: "#ffffff",
      round: 18,
      strokes: [
        line([-20, -54, -14, -40, -16, -24], 3.4, { strength: 0.8 }),
        line([2, -62, 3, -42, 1, -24], 3.4, { strength: 0.8 }),
        line([25, -54, 20, -40, 20, -24], 3.4, { strength: 0.8 }),
        wash([-34, -28, 0, -24, 34, -28], 12, 0.6, "#9a68a8"),
      ],
    },
  },
  ...coronet(76, 40, 4, "#7ae0ff"),
]

/** All that it is owed. It hangs down to the floor. */
const bill: Glass = [
  {
    points: [
      -15, 0, 14, -2, 16, 18, 13, 36, 15, 52, 9, 47, 3, 53, -3, 47, -9, 53, -15,
      47, -13, 24,
    ],
    colors: [CREAM],
    isSharp: true,
    light: 1.25,
    outer: 4,
    painted: {
      deep: "#b89ac8",
      high: "#ffffff",
      strokes: [
        ...between([-9, 8, 9, 7], [-8, 32, 8, 31], 4, (points) =>
          line(points, 2.6, { width: [2.6], paint: INK_BLUE, strength: 0.8 }),
        ),
        spot([-7, 37, 7, 36, 7, 42, -7, 43], "ink", { strength: 0.8 }),
      ],
    },
  },
]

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
/** From 0 up to 1 and down again, within so many steps. */
const hump = (at: number, long: number) =>
  at <= 0 || at >= long ? 0 : Math.sin((at / long) * Math.PI)

/** When it beats its own hand with the pin. */
const BEATS = [20, 33] as const
/** It sizes the hero up, and pats its palm with the pin: so thin. */
const sizesUp = (at: number): Moved => {
  const jumps = hump(at, 12)
  const holds = smoothFrom(7, 16, at) * (1 - smoothFrom(41, 48, at))
  const lifts = BEATS.reduce((sum, beat) => sum + hump(at - beat + 9, 10), 0)
  const hits = BEATS.reduce((sum, beat) => sum + hump(at - beat, 8), 0)
  return {
    pie: {
      turn: holds * 0.12 - jumps * 0.06,
      y: -jumps * 8 + hits * 5,
      tall: jumps * 0.08 - hits * 0.07,
      wide: -jumps * 0.06 + hits * 0.05,
    },
    lid: { turn: -jumps * 0.12 - hits * 0.14 },
    hat: { y: -jumps * 6 - hits * 9, turn: hits * 0.08 },
    nearArm: { turn: -holds * 1.55 - lifts * 0.25 },
    nearHand: { turn: holds * 1.35 - lifts * 0.7 },
    pin: { turn: holds * 0.9 + hits * 0.9 },
    farArm: { turn: holds * 0.95 + hits * 0.12 },
    farHand: { turn: -holds * 3.8 },
    nearBrow: { y: holds * 3, turn: holds * 0.3 },
    farBrow: { y: -holds * 7 },
  }
}

/** When each of them last changed what it waits for, which its glass isn't to know. */
const changed = new WeakMap<Foe, { as: string; at: number }>()
const sinceChange = (foe: Foe, as: string) => {
  const last = changed.get(foe)
  if (last?.as === as && last.at <= foe.moodSteps)
    return foe.moodSteps - last.at
  changed.set(foe, { as, at: foe.moodSteps })
  return 0
}
/** While the pin is out it looks after it. It can't see it come fast enough. */
const AFTER_THROW = 14
const waitsFor = (foe: Foe) => {
  if (isStray(foe)) return "stray"
  return foe.solo === "home" ? "home" : "out"
}

/** Open arms for its pin, which comes home. Or fists, as somebody hits it. */
const waits = (foe: Foe): Moved => {
  const { moodSteps } = foe
  const as = waitsFor(foe)
  const since = sinceChange(foe, as)
  const settled = smoothFrom(AFTER_THROW - 4, AFTER_THROW + 8, moodSteps)
  if (as === "out") {
    // On its toes, with a hand over its eyes.
    const peers = Math.sin(moodSteps * 0.16) * settled
    return {
      pie: { tall: settled * 0.08 + peers * 0.03, turn: peers * 0.05 },
      hat: { turn: -peers * 0.08 },
      bill: { turn: settled * 0.2 },
    }
  }
  const turns = smoothFrom(0, 9, since)
  if (as === "home") {
    const far = Math.abs(foe.aimX - foe.x) / (14 * CELL)
    // The nearer it is, the higher it jumps for joy.
    const joy = 1 - Math.min(0.7, far)
    const bounce = Math.abs(Math.sin(since * 0.2)) * turns
    const waves = Math.sin(since * 0.4) * turns
    return {
      pie: {
        y: -bounce * 22 * joy,
        turn: -turns * 0.2 + waves * 0.04,
        tall: (bounce - 0.5) * 0.14 * turns,
        wide: (0.5 - bounce) * 0.1 * turns,
      },
      farFoot: { y: -bounce * 16 * joy },
      nearFoot: { y: -bounce * 16 * joy },
      lid: { turn: -bounce * 0.16 },
      hat: { y: -bounce * 12 * joy, turn: -waves * 0.08 },
      nearArm: { turn: turns * 1.75 + waves * 0.22 },
      nearHand: { turn: turns * 1.3 },
      farArm: { turn: turns * 0.25 - waves * 0.22 },
      farHand: { turn: turns * 1.4 },
      nearWhisker: { turn: turns * 0.5 },
      farWhisker: { turn: -turns * 0.5 },
    }
  }
  const shakes = Math.sin(since * 0.9) * turns
  return {
    pie: { turn: turns * 0.1, tall: -turns * 0.06, x: shakes * 3 },
    lid: { turn: -turns * 0.22 + shakes * 0.05 },
    hat: { y: -turns * 8, turn: shakes * 0.12 },
    nearArm: { turn: -turns * 2.9 + shakes * 0.4 },
    nearHand: { turn: turns * 0.3 },
    farArm: { turn: -turns * 0.3 - shakes * 0.4 },
    farHand: { turn: turns * 1.2 },
    nearBrow: { y: turns * 11, turn: turns * 0.6 },
    farBrow: { y: turns * 11, turn: -turns * 0.6 },
  }
}

/** It lies there as flat as this, and for so long. */
const THIN = -0.74
const RISES = 92
/** Its crust is squashed, and what is on it isn't. */
const squashed = (tall: number, wide: number) => {
  const as = { tall: 1 / (1 + tall) - 1, wide: 1 / (1 + wide) - 1 }
  return {
    lid: as,
    nearArm: as,
    farArm: as,
    bill: as,
    nearWhisker: as,
    farWhisker: as,
    pie: { tall, wide },
  }
}
/** The air comes back into it, in gasps that are larger each time. */
const fills = (at: number): Moved => {
  const part = smoothFrom(20, RISES, at)
  const gasp = Math.max(0, Math.sin(at * 0.26)) * smoothFrom(14, 30, at)
  const ends = smoothFrom(RISES, RISES + 8, at)
  const pops = Math.sin((at - RISES) * 0.5) * Math.exp(-(at - RISES) / 9)
  const tall =
    THIN +
    (part * 0.34 + gasp * 0.12) * (1 - ends) -
    THIN * ends +
    (at > RISES ? pops * 0.2 : 0)
  const wide = 0.34 * (1 - part * 0.4) * (1 - ends) - gasp * 0.04
  const thrown = Math.exp(-at / 12)
  const limp = 1 - ends
  const sizes = squashed(tall, wide)
  return {
    ...sizes,
    pie: { ...sizes.pie, y: 32 * limp },
    lid: { ...sizes.lid, y: -thrown * 20, turn: -thrown * 0.08 },
    bill: {
      ...sizes.bill,
      turn: 1.1 * limp,
      tall: sizes.bill.tall - 1.6 * limp,
    },
    hat: { y: -thrown * 96 * +(at > 1), turn: 0.24 * limp + thrown * 1.2 },
    nearArm: { ...sizes.nearArm, turn: gasp * 0.14 * limp },
    farArm: { ...sizes.farArm, turn: -gasp * 0.14 * limp },
    farFoot: { x: 34 * limp, turn: -0.5 * limp, y: -8 * limp },
    nearFoot: { x: -34 * limp, turn: 0.5 * limp, y: -8 * limp },
  }
}

const stirsOwn: Stirs = (moment) => {
  const { foe } = moment
  const plain = pie.stirs?.(moment) ?? {}
  const hailed = hailedFor(foe)
  if (hailed !== null) return plus(plain, sizesUp(hailed))
  if (foe.dazedSteps > 0 && foe.attack === "dazed")
    return plus(plain, fills(foe.moodSteps))
  const isWaiting = foe.attack === TRICK && foe.mood === "strike"
  return isWaiting ? plus(plain, waits(foe)) : plain
}

/** What its face says while its pin is out. */
const wearsOwn = (part: string): FoeGlass["parts"][string] => {
  const plain = pie.parts[part]
  return {
    ...plain,
    wears(foe) {
      const isOut = foe.attack === TRICK && foe.mood === "strike"
      if (foe.attack === "dazed")
        return foe.moodSteps < RISES ? "struck" : "pants"
      if (!isOut || foe.moodSteps < AFTER_THROW) return plain.wears?.(foe)
      return isStray(foe) ? "roars" : "watches"
    },
  }
}

/** The crust has gone dark at the top, and it wears a chain of its office. */
export const crumbailiff = dress("crumbailiff", {
  crown: "hat",
  colors: {},
  parts: {
    hat: { on: "lid", at: [58, -16], late: 0.3, hops: 0.6, glass: toque },
    bill: {
      on: "pie",
      at: [-34, -34],
      late: 0.5,
      hangs: true,
      glass: bill,
    },
    mouth: wearsOwn("mouth"),
    eyes: wearsOwn("eyes"),
  },
  fits: 0.9,
  poses: {
    // All of it is in `sizesUp`, as it has its own time.
    "idle hail": { pose: pie.poses.idle.pose, steps: 10 },
  },
  own: {
    // How it waits for the pin is in `waits`.
    // As flat as what it makes. How the air comes back into it is in `fills`.
    "rest dazed": {
      pose: {
        nearArm: { turn: 2.9 },
        nearHand: { turn: 0.2 },
        pin: { wide: -1, tall: -1 },
        farArm: { turn: 0.2 },
        farHand: { turn: 0 },
      },
      steps: 2,
      ease: easeOut,
      // It finds its pin, and is as it was.
      next: [{ after: RISES + 8, pose: pie.poses.idle.pose, steps: 18 }],
    },
  },
  stirs: stirsOwn,
  splinters: ["#e8a04a", PLUM, CREAM, GOLD, INK_BLUE],
})
