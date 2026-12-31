import type { Glass, Shape } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const LEAF = "#6ada52"
const LIME = "#c4f56a"
const SNOW = "#ffffff"
const SKY = "#cfeaff"
const GOLD = "#ffd23a"
const VIOLET = "#9a5af0"

const EYES = {
  at: [
    [-9, -4],
    [13, -4],
  ],
  size: 10,
} as const

/** A round cloud of so many tufts. */
const cloud = (tufts: number, far: number, turn: number): Shape["points"] =>
  Array.from({ length: tufts * 2 }, (_, i) => {
    const way = turn + (i / (tufts * 2)) * Math.PI * 2
    const reach = i % 2 ? far * 0.84 : far
    return [Math.cos(way) * reach, Math.sin(way) * reach]
  }).flat()

const radial = (tufts: number, turn: number) => (x: number, y: number) =>
  Math.floor(
    (((Math.atan2(y, x) - turn + Math.PI * 4) / Math.PI / 2) * tufts + 0.5) %
      tufts,
  )

const hair = (tufts: number, far: number, turn: number, colors: string[]) => ({
  points: cloud(tufts, far, turn),
  colors,
  light: 1.5,
  outer: 5,
  inner: 2.4,
  cut: radial(tufts, turn),
})

const leaf = (way: 1 | -1): Glass => [
  {
    points: [
      0,
      -6,
      way * 20,
      -14,
      way * 30,
      -6,
      way * 44,
      -2,
      way * 34,
      6,
      way * 26,
      14,
      way * 12,
      9,
      0,
      6,
    ],
    colors: [LEAF, LIME],
    cut: (_, y) => (y < 0 ? 0 : 1),
    light: 1.25,
  },
]

/** Curled up at both ends, and waxed each morning. */
const moustache: Shape = {
  points: [
    1, 9, 10, 6, 20, 10, 27, 3, 24, 16, 12, 18, 2, 13, -8, 18, -20, 16, -24, 3,
    -17, 10, -7, 6,
  ],
  colors: [VIOLET],
  outer: 3,
}
const moan: Glass = [
  moustache,
  disc(3, 23, 7, 6, NIGHT, { light: 0.4, outer: 2 }),
]
const monocle: Shape[] = [
  {
    points: [13, 7, 19, 24, 16, 26, 10, 8],
    colors: [GOLD],
    outer: 2,
    isSharp: true,
  },
]

/** A dandelion that has never yet been seen without its hair, as far as it knows. */
export const dandelord: FoeGlass = {
  scale: 0.6,
  parts: {
    stem: {
      at: [0, -78],
      late: 0.35,
      hangs: true,
      points: Math.PI / 2,
      glass: [
        {
          points: limb([0, 0, 3, 34, -5, 58, 6, 74], [9, 8, 7, 4]),
          colors: [LEAF, LIME],
          cut: (_, y) => Math.floor(y / 19),
          light: 1.25,
        },
      ],
    },
    nearLeaf: { at: [-4, -62], late: 0.3, points: Math.PI, glass: leaf(-1) },
    farLeaf: { at: [4, -62], late: 0.3, points: 0, glass: leaf(1) },
    head: { at: [0, -102], late: 0.06 },
    outerHair: {
      on: "head",
      isLost: true,
      glass: [hair(13, 55, 0.1, [SNOW, SKY, "#f4f0ff"])],
    },
    innerHair: {
      on: "head",
      isLost: true,
      glass: [hair(9, 40, 0.3, ["#eef8ff", SNOW, "#fff6d8"])],
    },
    ruff: {
      on: "head",
      at: [0, 24],
      glass: [
        {
          points: [
            -26, -6, -14, -10, 0, -8, 14, -10, 26, -6, 18, 2, 14, 12, 6, 5, 0,
            14, -6, 5, -14, 12, -18, 2,
          ],
          colors: [LEAF, LIME],
          isSharp: true,
          cut: (x) => Math.floor((x + 26) / 13),
        },
      ],
    },
    skull: {
      on: "head",
      glass: [
        disc(1, 3, 26, 25, LIME, {
          cut: (_, y) => (y < -8 ? 0 : 1),
          light: 1.45,
        }),
      ],
    },
    face: {
      on: "head",
      blinks: true,
      looks: {
        idle: [...eyes(EYES, "calm"), ...monocle],
        windup: [...eyes(EYES, "angry"), ...monocle],
        strike: [...eyes(EYES, "shut"), ...monocle],
        rest: [...eyes(EYES, "tired"), ...monocle],
        "idle blown": eyes({ ...EYES, isHarmless: true }, "wide"),
        "rest blown": eyes({ ...EYES, isHarmless: true }, "wide"),
      },
    },
    beard: {
      on: "head",
      looks: { idle: [moustache], "rest blown": moan, "idle blown": moan },
    },
  },
  poses: {
    idle: { pose: { head: { turn: 0.06 } } },
    // A breath that goes all the way down to its root.
    windup: {
      pose: {
        head: { y: -7, turn: -0.12 },
        outerHair: { wide: 0.14, tall: 0.14 },
        innerHair: { wide: 0.2, tall: 0.2 },
        nearLeaf: { turn: 0.7 },
        farLeaf: { turn: -0.7 },
        beard: { wide: 0.2, y: -3 },
        stem: { tall: 0.04 },
      },
      steps: 44,
      ease: creep,
    },
    strike: {
      pose: {
        head: { y: 9, wide: 0.05, tall: -0.08 },
        outerHair: { wide: -1, tall: -1 },
        innerHair: { wide: -0.3, tall: -0.3 },
        nearLeaf: { turn: -0.6 },
        farLeaf: { turn: 0.6 },
        beard: { wide: -0.1, y: 3 },
      },
      steps: 6,
      ease: overshoot,
    },
    rest: {
      pose: {
        head: { y: 6, turn: 0.1 },
        outerHair: { wide: -1, tall: -1 },
        innerHair: { wide: -0.34, tall: -0.34 },
        nearLeaf: { turn: -0.4 },
        farLeaf: { turn: 0.4 },
      },
      steps: 10,
      ease: easeOut,
    },
    "idle blown": {
      pose: {
        head: { x: 3, turn: 0.2 },
        outerHair: { wide: -1, tall: -1 },
        innerHair: { wide: -1, tall: -1 },
      },
      steps: 3,
    },
    // Both hands over its head, where there is nothing any more.
    "rest blown": {
      pose: {
        head: { y: 10, tall: -0.05 },
        outerHair: { wide: -1, tall: -1 },
        innerHair: { wide: -1, tall: -1 },
        nearLeaf: { y: -36, turn: 1.05, x: -22 },
        farLeaf: { y: -36, turn: -1.05, x: 22 },
      },
      steps: 9,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps, attack }, time }) {
    const isBald = mood === "rest" && attack === "blown"
    const sway = Math.sin(time * 0.055)
    const shiver =
      mood === "windup" && moodSteps > 26 ? Math.sin(time * 2.1) * 1.6 : 0
    return {
      head: {
        x: shiver + (isBald ? Math.sin(time * 0.9) * 1.4 : 0),
        turn: sway * 0.05,
      },
      outerHair: { turn: sway * 0.12 },
      innerHair: { turn: -sway * 0.16 },
      nearLeaf: { turn: mood === "idle" ? sway * 0.25 : 0 },
      farLeaf: { turn: mood === "idle" ? -sway * 0.25 : 0 },
      beard: { turn: Math.sin(time * 0.13) * 0.05 },
    }
  },
  splinters: [SNOW, SKY, LEAF, LIME, GOLD],
}
