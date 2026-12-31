import { leanOf } from "@/src/sim/foes/pewter"
import type { Foe } from "@/src/sim/foes/foe"
import type { Glass, Shape } from "../glass/paintPart"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT } from "./pieces"

const PEWTER = "#8fa6c0"
const DARK = "#62789a"
const PALE = "#c2d2e4"
const VELVET = "#b04fd0"
const DEEP_VELVET = "#8a38b0"
const GOLD = "#ffd45a"
const SCALE = 0.7

const paw: Glass = [
  {
    points: [-10, -4, 10, -4, 9, 10, 16, 20, 15, 27, -13, 27, -13, 18, -9, 10],
    colors: [DARK],
  },
]

/** A rolled end, as the arm of an old bench has. */
const scroll = (x: number, y: number): Shape[] => [
  disc(x, y, 15, 15, PALE, { outer: 4.5 }),
  disc(x, y, 5, 5, DARK, { outer: 2.4, light: 0.7 }),
]

const EYES = {
  at: [
    [-9, -8],
    [14, -8],
  ],
  size: 11,
} as const

const mouth = (a: number, b: number): Glass => [
  disc(4, 16, a, b, NIGHT, { light: 0.4, outer: 2.6 }),
]

/** Without a jolt, or it would seem to spin all the way round in one step. */
const SETTLES = 0.7
const shown = new WeakMap<Foe, number>()

/** A blow can stop it halfway over. Then it falls back onto its feet. */
const turnOf = (foe: Foe) => {
  const { turn } = leanOf(foe)
  const now = foe.mood === "idle" ? (shown.get(foe) ?? 0) * SETTLES : turn
  shown.set(foe, now)
  return now
}

/** A pew that has been sat on for four hundred years, and has had enough. */
export const pewter: FoeGlass = {
  scale: SCALE,
  gives: 0.25,
  parts: {
    paw0: { at: [-74, -26], glass: paw },
    paw1: { at: [-30, -26], glass: paw },
    paw2: { at: [22, -26], glass: paw },
    paw3: { at: [64, -26], glass: paw },
    seat: {
      glass: [
        {
          points: [-84, -50, 80, -50, 78, -22, -82, -22],
          colors: [PEWTER, "#7f96b4", PALE],
          isSharp: true,
          cut: (x) => Math.floor((x + 84) / 34),
        },
        // Somebody has forgotten a hymn book in it.
        {
          points: [-44, -46, -18, -46, -18, -28, -44, -28],
          colors: ["#2fa89a"],
          isSharp: true,
          outer: 3.4,
        },
        {
          points: [-38, -42, -33, -42, -33, -32, -38, -32],
          colors: [GOLD],
          isSharp: true,
          outer: 1.6,
          light: 1.3,
        },
        ...scroll(-80, -62),
      ],
    },
    cushion: {
      at: [-12, -50],
      hops: 0.2,
      glass: [
        {
          points: [
            -54, 2, -60, -12, -50, -26, -20, -31, 14, -31, 42, -26, 50, -12, 44,
            2, -4, 5,
          ],
          colors: [VELVET, DEEP_VELVET],
          light: 1.15,
          cut: (x) => Math.floor((x + 60) / 28),
        },
        disc(-5, -16, 5, 4, GOLD, { light: 1.4, outer: 2.4 }),
      ],
    },
    tassel: {
      on: "cushion",
      at: [-54, -4],
      late: 0.7,
      hangs: true,
      glass: [
        {
          points: [-5, -4, 5, -4, 8, 18, 0, 22, -8, 18],
          colors: [GOLD],
          light: 1.2,
          outer: 3.4,
        },
      ],
    },
    // The end of it, with the face that everyone in church knew was there.
    face: {
      at: [66, -46],
      glass: [
        {
          points: [
            -26, 26, -29, -12, -22, -34, 0, -42, 20, -35, 28, -14, 26, 26,
          ],
          colors: [PALE, PEWTER],
          cut: (x, y) => (y < -24 ? 0 : y < 6 ? 1 : 2) + (x < 0 ? 0 : 3),
        },
      ],
    },
    brow: {
      on: "face",
      at: [3, -24],
      glass: [
        {
          points: [-23, -5, 25, -5, 27, 5, 4, 2, -25, 5],
          colors: [DARK],
          isSharp: true,
          outer: 4,
        },
      ],
    },
    eyes: {
      on: "face",
      blinks: true,
      looks: {
        idle: eyes(EYES, "tired"),
        windup: eyes(EYES, "angry"),
        strike: eyes(EYES, "wide"),
        rest: eyes(EYES, "dazed"),
      },
    },
    mouth: {
      on: "face",
      looks: {
        idle: mouth(9, 2.6),
        windup: mouth(11, 6),
        strike: mouth(10, 9),
        rest: mouth(6, 7),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    windup: { pose: { brow: { y: 5 }, cushion: { tall: 0.12 } }, steps: 20 },
    strike: { pose: { brow: { y: -7 }, cushion: { tall: 0.2 } }, steps: 5 },
    rest: { pose: { brow: { y: -8 }, cushion: { tall: -0.3 } }, steps: 5 },
  },
  stirs({ foe, time }) {
    const turn = turnOf(foe)
    const { aside } = leanOf(foe, turn)
    const { mood, moodSteps } = foe
    const breath = Math.sin(time * 0.06)
    const isUp = turn > 0.05
    /** On its back it kicks, and in the air its paws spread. */
    const kick = (i: number) =>
      mood === "rest"
        ? Math.sin(moodSteps * 0.42 + i * 1.9) * 0.55
        : isUp
          ? (i < 2 ? -0.35 : 0.3) * Math.min(1, turn)
          : 0
    const isRighting = mood === "rest" && turn > 0.01 && turn < Math.PI - 0.01
    return {
      all: {
        turn,
        x: aside / SCALE,
        y: isRighting ? -Math.sin(turn) * 26 : 0,
      },
      cushion: { tall: breath * 0.05 },
      face: { y: isUp ? 0 : breath },
      ...Object.fromEntries(
        [0, 1, 2, 3].map((i) => [`paw${i}`, { turn: kick(i) }]),
      ),
    }
  },
  splinters: [PEWTER, PALE, VELVET, GOLD, DARK],
}
