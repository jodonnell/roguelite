import { HAIL, TRICK } from "@/src/sim/champions/champion"
import { INHALES, OPENS_UP_AT, PRESSES } from "@/src/sim/champions/omnibus"
import { clamp01 } from "../between"
import type { FoeGlass } from "../foes/figure"
import { fanned, omnibus as plain, OPEN, SHUT } from "../foes/omnibus"
import { line } from "../glass/brush"
import { easeIn, easeOut, overshoot } from "../pose"
import { dress, GOLD } from "./dress"

const NAVY = "#4a72ec"
const IVORY = "#e8d4b8"

const LEAVES = 6

type Pose = ReturnType<NonNullable<FoeGlass["stirs"]>>

/** The leaves of one side of a wreath, from its middle to its end. */
const sprig = (way: 1 | -1) =>
  Array.from({ length: LEAVES }, (_, i) => {
    const turn = 0.25 + i * 0.27
    const [x, y] = [way * Math.sin(turn) * 84, Math.cos(turn) * -66 + 22]
    const lean = way * (turn + (i % 2 ? 0.75 : 0.1)) - Math.PI / 2
    const at = (far: number, aside: number) => [
      x + Math.cos(lean) * far - Math.sin(lean) * aside,
      y + Math.sin(lean) * far + Math.cos(lean) * aside,
    ]
    return {
      points: [...at(-11, 0), ...at(6, 11), ...at(31, 0), ...at(6, -11)],
      colors: [i % 2 ? GOLD : "#ffd84a"],
      light: 1.6,
      outer: 3.2,
      painted: {
        relief: 0.5,
        deep: "#d0802c",
        high: "#fffcc0",
        strokes: [line([...at(-8, 0), ...at(26, 0)], 2.4, { strength: 0.7 })],
      },
    }
  }).toReversed()

/** All that its writer ever wrote, bound in the best cloth, with laurels. */
export const omnibus = dress("omnibus", {
  crown: "laurels",
  colors: {
    "#44b04c": NAVY,
    "#1c6a74": "#3a2494",
    "#d8f884": "#a8e4ff",
    "#a8449c": IVORY,
    "#6a2490": "#8a5a90",
    "#ffb0d0": "#fffbe8",
  },
  parts: {
    laurels: {
      on: "top",
      at: [76, -54],
      isBehind: true,
      late: 0.12,
      hops: 0.4,
      glass: [...sprig(-1), ...sprig(1)],
    },
  },
  poses: {
    idle: { pose: { laurels: {} } },
    // It tips its laurels, and opens at the first page.
    "idle hail": {
      pose: {
        ...SHUT,
        all: { turn: 0.05 },
        low: { turn: 0.02 },
        middle: { y: -6, x: 6, turn: 0.02 },
        top: { x: -4, y: -12, turn: -0.24 },
        eyeFar: { turn: 0.3 },
        eyeNear: { turn: 0.3 },
        laurels: { y: -30, turn: 0.34 },
        bookmark: { turn: 0.8 },
      },
      steps: 15,
      ease: overshoot,
    },
    windup: { pose: { laurels: { turn: -0.2, y: 4 } } },
    // It takes a breath, as tall as it gets.
    "windup trick": {
      pose: {
        ...SHUT,
        bookmark: { wide: -0.35 },
        low: { y: -4 },
        middle: { y: -14, x: 4, turn: -0.03 },
        top: { y: -18, x: -4, turn: -0.08 },
        eyeFar: { tall: 0.1 },
        eyeNear: { tall: 0.14 },
        laurels: { y: -6 },
        strap: { tall: 0.25, wide: -0.1 },
      },
      steps: 7,
      ease: easeOut,
      next: [
        {
          // And presses itself flat, like a flower between two books.
          after: PRESSES.flat,
          steps: 20,
          ease: overshoot,
          pose: {
            ...SHUT,
            bookmark: { wide: -0.35 },
            farBoot: { x: -30, y: 14, tall: -0.4, turn: -0.12 },
            nearBoot: { x: 30, y: 14, tall: -0.4, turn: 0.12 },
            tongue: { wide: -0.3 },
            low: { y: 14, wide: 0.16, tall: -0.24 },
            middle: { tall: -0.32, x: 7, y: 8 },
            top: { tall: -0.34, x: -9, y: 8 },
            eyeFar: { tall: 0.5, y: 4 },
            eyeNear: { tall: 0.5, y: 4 },
            laurels: { y: -10, tall: 0.9, wide: 0.1 },
            strap: { tall: -0.34, wide: 0.45 },
          },
        },
        {
          // The last sign: flatter than that it can't be, so its eyes pop out of it.
          after: PRESSES.tells,
          steps: 6,
          ease: overshoot,
          pose: {
            ...SHUT,
            bookmark: { wide: -0.35 },
            farBoot: { x: -42, y: 16, tall: -0.5, turn: -0.3 },
            nearBoot: { x: 42, y: 16, tall: -0.5, turn: 0.3 },
            tongue: { wide: 0.1, turn: -0.5 },
            low: { y: 15, wide: 0.26, tall: -0.4 },
            middle: { tall: -0.46, x: 7, y: 12 },
            top: { tall: -0.48, x: -9, y: 14 },
            eyeFar: { tall: 6, wide: -0.1, y: -4 },
            eyeNear: { tall: 6.8, wide: -0.05, y: -4 },
            laurels: { y: -60, tall: 4.2, wide: -0.1 },
            strap: { tall: -0.44, wide: 0.55 },
          },
        },
      ],
    },
    // Up it goes, as long as its strap lets it be.
    "strike trick": {
      pose: {
        ...SHUT,
        bookmark: { wide: -0.35 },
        farBoot: { turn: 0.7, y: 14, x: -4 },
        nearBoot: { turn: 0.5, y: 18, x: -6 },
        low: { y: 16, tall: 0.08, wide: -0.08 },
        middle: { y: -20, turn: -0.03, tall: 0.08 },
        top: { y: -24, turn: 0.04, tall: 0.1 },
        eyeFar: { tall: -0.2 },
        eyeNear: { tall: -0.2 },
        laurels: { y: 14, tall: -0.1 },
        strap: { tall: 0.4, wide: -0.25 },
      },
      steps: 4,
      next: [
        {
          // Up there it opens, and hangs by its pages as by a pair of wings.
          after: OPENS_UP_AT,
          steps: 12,
          ease: overshoot,
          pose: {
            ...OPEN,
            bookmark: { wide: -0.35 },
            all: { turn: -0.06 },
            farBoot: { x: -14, turn: 0.5, y: -6 },
            nearBoot: { x: 12, turn: -0.5, y: -6 },
            low: { y: 20, turn: 0.05 },
            middle: { y: -10, turn: -0.07 },
            top: { y: -14, turn: -0.5 },
            eyeFar: { turn: 0.5 },
            eyeNear: { turn: 0.5 },
            ...fanned(-0.5, -2.1),
            tongue: { turn: -0.9 },
            laurels: { y: -10, turn: -0.2 },
            strap: { tall: 0.3, wide: -0.2 },
          },
        },
      ],
    },
    // Clap. All that air goes out of it at both its ends.
    "rest trick": {
      pose: {
        ...SHUT,
        bookmark: { wide: -0.35 },
        farBoot: { x: -34, turn: 0.9, y: 6 },
        nearBoot: { x: 34, turn: -0.9, y: 6 },
        low: { y: 20, tall: -0.3, wide: 0.2 },
        middle: { tall: -0.34, y: 8, x: 4 },
        top: { tall: -0.34, y: 10, x: -6 },
        eyeFar: { tall: -0.55, y: 6 },
        eyeNear: { tall: -0.55, y: 6 },
        ...fanned(-0.05, -0.2),
        laurels: { y: -46, turn: 0.2 },
        strap: { tall: -0.3, wide: 0.4 },
        tongue: { wide: 0.3, turn: -0.2 },
      },
      steps: 3,
      next: [
        {
          after: 6,
          steps: 16,
          ease: overshoot,
          pose: {
            ...SHUT,
            bookmark: { wide: -0.35 },
            farBoot: { x: -16, turn: 0.7, y: 4 },
            nearBoot: { x: 16, turn: -0.7, y: 4 },
            low: { y: 20, tall: -0.1 },
            middle: { x: 10, turn: 0.03, tall: -0.1 },
            top: { x: -14, turn: 0.07, tall: -0.1 },
            tongue: { turn: 0.5 },
            laurels: { turn: 0.24, x: 8, y: 6 },
            strap: { tall: -0.08, turn: -0.03 },
          },
        },
        {
          // It gets its breath back, and that is too much for it.
          after: INHALES.from,
          steps: 30,
          ease: easeIn,
          pose: {
            ...OPEN,
            bookmark: { wide: -0.35 },
            farBoot: { x: -12, turn: 0.3, y: 4 },
            nearBoot: { x: 14, turn: -0.3, y: 4 },
            low: { y: 18, turn: -0.02 },
            middle: { x: 2, turn: -0.06 },
            top: { x: -6, turn: -0.3 },
            eyeFar: { turn: 0.24 },
            eyeNear: { turn: 0.24 },
            ...fanned(-0.2, -0.9),
            tongue: { wide: -0.5 },
            laurels: { turn: -0.16 },
            strap: { tall: 0.12 },
          },
        },
      ],
    },
    // Blown wide open, at the wrong page.
    "rest dazed": {
      pose: {
        ...OPEN,
        bookmark: { wide: -0.35 },
        all: { x: -16, turn: -0.12 },
        farBoot: { x: -16, turn: 0.2 },
        nearBoot: { x: 30, y: -26, turn: -0.7 },
        low: { turn: -0.06 },
        middle: { x: -10, turn: -0.12 },
        top: { turn: -0.8, x: -12, y: -4 },
        eyeFar: { turn: 0.8 },
        eyeNear: { turn: 0.8 },
        ...fanned(-0.1, -2),
        tongue: { wide: 0.3, turn: -1.1 },
        laurels: { turn: -0.7, y: -30, x: -20 },
        strap: { tall: 0.35 },
      },
      steps: 5,
      ease: easeOut,
      next: [
        {
          after: 9,
          steps: 16,
          ease: overshoot,
          pose: {
            ...OPEN,
            bookmark: { wide: -0.35 },
            farBoot: { x: -14, turn: 0.3 },
            nearBoot: { x: 16, turn: -0.3 },
            low: { y: 6 },
            middle: { turn: 0.04 },
            top: { turn: -0.34, x: -6 },
            eyeFar: { turn: 0.4 },
            eyeNear: { turn: 0.4 },
            ...fanned(0.1, -1.3),
            tongue: { turn: 0.9, wide: 0.1 },
            laurels: { turn: 0.55, y: 26, x: 16 },
            strap: { tall: 0.1 },
          },
        },
      ],
    },
    strike: { pose: { laurels: { turn: -0.5, x: -14 } } },
    rest: { pose: { laurels: { turn: 0.12, y: 10, x: -14 } } },
  },
  stirs(scene): Pose {
    const { foe, time } = scene
    const posed = plain.stirs?.(scene) ?? {}
    const { mood, moodSteps, attack } = foe
    if (attack === HAIL) {
      // It leafs through all eleven of them.
      const nods = Math.sin(time * 0.24)
      return {
        ...posed,
        top: { turn: nods * 0.05 },
        laurels: { turn: -nods * 0.05 },
      }
    }
    if (attack === TRICK && mood === "windup") {
      const held = clamp01((moodSteps - PRESSES.flat - 8) / 24)
      const shiver = Math.sin(moodSteps * 1.7) * held
      return {
        ...posed,
        all: { x: shiver * 2.2 },
        top: { x: -shiver * 2, turn: shiver * 0.012 },
        middle: { x: shiver * 2.5 },
        laurels: { turn: shiver * 0.05 },
      }
    }
    if (attack === TRICK && mood === "strike") {
      const flaps = moodSteps > OPENS_UP_AT ? Math.sin(moodSteps * 0.9) : 0
      const pages = [0, 1, 2, 3, 4].map((i) => [
        `page${i}`,
        { turn: Math.sin(moodSteps * 0.9 - i * 0.7) * 0.16 },
      ])
      return {
        ...posed,
        ...Object.fromEntries(pages),
        top: { turn: flaps * 0.05 },
      }
    }
    if (attack === TRICK && mood === "rest") {
      // In it goes, and each of its books is further from the next.
      const fills = clamp01(
        (moodSteps - INHALES.from) / (INHALES.to - INHALES.from),
      )
      const pants = Math.sin(moodSteps * 0.22) * (1 - fills)
      const shiver = Math.sin(moodSteps * 1.5) * fills * fills
      return {
        ...posed,
        all: { x: shiver * 1.8, tall: fills * 0.07 },
        middle: { y: -fills * 12 + pants * 2 },
        top: { y: -fills * 14 + pants * 3, turn: -fills * 0.2 },
        laurels: { y: -pants * 2 - fills * 6, turn: shiver * 0.05 },
        strap: { tall: fills * 0.25 },
      }
    }
    if (attack !== "" && mood === "rest") {
      const reels = Math.sin(time * 0.1)
      return {
        ...posed,
        top: { turn: reels * 0.07 },
        middle: { turn: -reels * 0.03 },
        laurels: { turn: reels * 0.08 },
        tongue: { turn: reels * 0.12 },
      }
    }
    return posed
  },
  fits: 0.94,
  glow: { color: "#4a6ad0", floor: "#ffd06a" },
  splinters: [NAVY, IVORY, "#a8e4ff", "#fff0c4", GOLD],
})
