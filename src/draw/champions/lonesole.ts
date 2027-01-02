import { clamp } from "@/src/sim/between"
import { HAIL } from "@/src/sim/champions/champion"
import { TREADS } from "@/src/sim/champions/lonesole"
import type { FoeGlass } from "../foes/figure"
import { lonesole as plain } from "../foes/lonesole"
import { line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { overshoot, swingOver } from "../pose"
import { coronet, dress, gem, gilded, GOLD } from "./dress"

const PLUM = "#8a3ed8"
const PLUM_LIGHT = "#ecb4ff"
const CREAM = "#ffe9b8"
const TEAL = "#2fb0b4"

const BANDS = 7
const BAND = 13.5

/** A striped stocking with nobody in it: it stands up a little way, and flops over. */
const stocking: Glass = Array.from({ length: BANDS }, (_, i) => {
  const [from, to] = [i * BAND - 1, (i + 1) * BAND]
  const wide = (x: number) => 25 - x * 0.05
  const [a, b] = [wide(from), wide(to)]
  // It ends in a toe.
  const end =
    i === BANDS - 1 ? [to + 9, -b * 0.6, to + 13, 0, to + 9, b * 0.6] : []
  return {
    points: [from, -a, to, -b, ...end, to, b, from, a],
    colors: [i % 2 ? CREAM : TEAL],
    isSharp: i < BANDS - 1,
    light: 1.2,
    outer: 4.5,
    painted: {
      deep: i % 2 ? "#a0567c" : "#123a78",
      high: i % 2 ? "#ffffff" : "#b0fff0",
      round: 14,
      strokes: [
        line([from + 5, -a * 0.8, from + 8, 0, from + 5, a * 0.8], 2.2, {
          strength: 0.5,
        }),
        wash([from + 6, a * 0.8, to, a * 0.8], 9, 0.5),
      ],
    },
  }
})

const buckle: Glass = [
  {
    points: [-15, -13, 15, -13, 17, 13, -17, 13],
    colors: [GOLD],
    isSharp: true,
    light: 1.3,
    outer: 4,
    painted: gilded(),
  },
  gem(0, 0, 7, "#7ae0ff"),
]

const HIDDEN = { wide: -1, tall: -1 }
/** What isn't seen of it, unless it says so. */
const SHUT = {
  tongue: HIDDEN,
  gullet: { tall: -0.96 },
  trail: HIDDEN,
  wake: HIDDEN,
  blaze: HIDDEN,
}
type Pose = ReturnType<NonNullable<FoeGlass["stirs"]>>

/** So much of what is hidden is there. */
const lit = (part: number) => ({ wide: part > 0 ? 1 : 0, tall: part })
const rising = (at: number, from: number, to: number) => {
  const part = clamp((at - from) / (to - from), 0, 1)
  return part * part * (3 - 2 * part)
}

/** The best boots of a giant, with a crown for a garter on each. */
export const lonesole = dress("lonesole", {
  crown: "crown",
  colors: {
    "#3f9a4e": PLUM,
    "#c4ec62": PLUM_LIGHT,
    "#0e3a4c": "#2a1270",
    "#d98a34": "#f4b440",
    "#ffdf86": "#fff4b8",
    "#6a2440": "#8a3a3c",
    "#c0608e": TEAL,
    "#5a1c5e": "#123a78",
    "#ffb4b0": "#b0fff0",
  },
  parts: {
    stocking: {
      on: "shaft",
      at: [-4, -78],
      late: 0.55,
      isBehind: true,
      bends: [-1.62, -1.2, -0.35, 0.75, 1.35],
      glass: stocking,
    },
    crown: {
      on: "shaft",
      at: [0, -80],
      late: 0.08,
      hops: 0.3,
      glass: coronet(92, 40, 4, "#ff9ad8"),
    },
    buckle: { on: "shaft", at: [18, -46], glass: buckle },
  },
  poses: {
    // It makes its bow: the crown comes off, and the stocking falls over its nose.
    "idle hail": {
      pose: {
        shaft: { turn: 0.5, tall: -0.12 },
        crown: { y: -34, turn: 0.35, x: 8 },
        stocking: { turn: 0.3 },
        foot: { turn: -0.1 },
        lidBack: { y: 6 },
        lidFront: { y: 6 },
      },
      steps: 14,
      ease: overshoot,
    },
    // Up it goes by the laces, and its toe hangs down.
    "idle lifted": {
      pose: {
        ...SHUT,
        boot: { turn: 0.3, tall: 0.05, wide: -0.04 },
        sole: { turn: 0.06 },
        shaft: { turn: -0.26, tall: 0.12 },
        loopBack: { turn: 0.5 },
        loopFront: { turn: -0.4 },
        eyes: { y: 4 },
      },
      steps: 14,
      ease: overshoot,
    },
    // Up there it swings its heel back, and is nothing but a mouth with a crown on.
    "windup trick": {
      pose: {
        ...SHUT,
        boot: { turn: -0.36, x: 24 },
        foot: { turn: -0.52 },
        sole: { turn: 0.3 },
        gullet: { turn: -0.22, tall: 0.15 },
        shaft: { turn: 0.86, tall: 0.1 },
        stocking: { turn: -0.5 },
        loopBack: { turn: 0.5 },
        loopFront: { turn: -0.6 },
        lidBack: { turn: 0.3, y: -3 },
        lidFront: { turn: 0.2, y: -2 },
        buckle: { wide: 0.2, tall: 0.2 },
      },
      steps: 24,
      ease: swingOver,
      next: [
        {
          // The last sign: clap. It is pulled up once more, as long as it gets.
          after: TREADS.claps,
          pose: {
            ...SHUT,
            all: { tall: 0.1, wide: -0.07 },
            boot: { turn: 0.02 },
            shaft: { turn: -0.06, tall: 0.24, wide: -0.06 },
            crown: { y: -4 },
            stocking: { turn: 0.35 },
            loopBack: { turn: 1.1 },
            loopFront: { turn: -1.1 },
            lidBack: { turn: 0.4, y: 5 },
            lidFront: { turn: 0.25, y: 5 },
          },
          steps: 6,
          ease: overshoot,
        },
      ],
    },
    // All that it wears stays behind up there.
    strike: {
      pose: {
        crown: { y: -15, turn: -0.1 },
        stocking: { turn: -0.35, wide: 0.2 },
        shaft: { tall: 0.22, wide: -0.08 },
        loopBack: { turn: 1.2 },
        loopFront: { turn: -1.2 },
      },
      steps: 3,
    },
    "idle dropped": {
      pose: {
        boot: { turn: 0.62, tall: 0.05 },
        crown: { turn: -0.5, y: -30 },
        stocking: { turn: -0.6 },
      },
      steps: 6,
    },
    // They lie there over each other's laces, and the crown is down to its eyes.
    "rest dazed": {
      pose: {
        ...SHUT,
        tongue: {},
        boot: { turn: -0.12, tall: -0.1, wide: 0.06 },
        foot: { turn: -0.14 },
        shaft: { turn: 0.62, tall: -0.3, wide: 0.1 },
        crown: { turn: 0.42, x: 14, y: 14 },
        stocking: { turn: 0.7 },
        loopBack: { turn: -0.8 },
        loopFront: { turn: 0.9 },
        eyes: { y: 3 },
      },
      steps: 9,
      ease: overshoot,
    },
  },
  stirs(scene): Pose {
    const { foe, time } = scene
    const { mood, attack, moodSteps, reign } = foe
    if (attack === HAIL) {
      // Left. Right. Left.
      const at = (48 - (reign?.hails ?? 0)) / 16
      const step = Math.max(0, Math.sin(at * Math.PI * 2)) ** 0.7
      return {
        boot: { turn: -step * 0.2 },
        shaft: { turn: -step * 0.12 },
        crown: { y: -step * 8 },
      }
    }
    if (mood === "windup") {
      const held = rising(moodSteps, 14, TREADS.claps)
      const ends = rising(moodSteps, TREADS.claps, TREADS.claps + 5)
      const gapes = held * (1 - ends)
      const strains = Math.sin(moodSteps * 1.6) * (gapes + ends * 0.8)
      const sways = Math.sin(moodSteps * 0.3) * gapes
      return {
        all: { x: strains * ends * 1.6 },
        boot: { turn: sways * 0.05 },
        foot: { turn: strains * 0.016 },
        sole: { turn: -strains * 0.02 },
        shaft: { turn: -sways * 0.08 },
        crown: { turn: strains * 0.02 },
        blaze: lit(gapes * 0.5 + ends),
      }
    }
    if (mood === "strike") {
      const smears = Math.min(1, moodSteps / 2)
      return {
        blaze: lit(1),
        wake: { wide: 1, tall: -smears * 1.6 },
      }
    }
    if (attack === "lifted") {
      const swings = Math.sin(time * 0.17)
      return {
        boot: { turn: swings * 0.07 },
        shaft: { turn: -swings * 0.05 },
        sole: { turn: Math.max(0, swings) * 0.05 },
      }
    }
    return plain.stirs?.(scene) ?? {}
  },
  fits: 0.92,
  glow: { color: "#6a3ab8", floor: "#ffd06a" },
  splinters: [PLUM, PLUM_LIGHT, CREAM, TEAL, GOLD],
})
