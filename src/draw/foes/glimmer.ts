import { easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT, NO_LEAD } from "./pieces"

const MINT = "#8ff0d0"
const PALE = "#e8fff4"
const DEEP = "#3fc0a0"

const EYES = {
  at: [
    [-12, -44],
    [14, -44],
  ],
  size: 10,
} as const

/** What is left of a foe: a light with a face, on the end of a wick. */
export const glimmer: FoeGlass = {
  scale: 0.6,
  parts: {
    flame: {
      at: [0, -4],
      late: 0.2,
      glass: [
        {
          points: [
            0, 2, -30, -10, -40, -38, -26, -64, -8, -74, 2, -98, 12, -72, 30,
            -58, 39, -34, 28, -8,
          ],
          colors: [MINT, "#6fe0c0", DEEP],
          light: 1.35,
          cut: (x, y) => (x < 0 ? 0 : 1) + (y < -52 ? 2 : 0),
        },
        disc(1, -34, 24, 24, PALE, { light: 1.5, outer: 3 }),
      ],
    },
    eyes: {
      on: "flame",
      at: [0, 8],
      blinks: true,
      looks: {
        idle: eyes(EYES, "shut"),
        windup: eyes(EYES, "wide"),
        strike: eyes(EYES, "angry"),
        rest: eyes(EYES, "tired"),
      },
    },
    mouth: {
      on: "flame",
      at: [0, -14],
      glass: [disc(1, 0, 5, 4, NIGHT, { light: 0.4, outer: 1.5 })],
    },
    sparks: {
      light: MINT,
      isLost: true,
      glass: [
        disc(-46, -20, 6, 6, PALE, { light: 1.7, outer: NO_LEAD }),
        disc(44, -66, 5, 5, PALE, { light: 1.7, outer: NO_LEAD }),
        disc(-30, -92, 4, 4, PALE, { light: 1.7, outer: NO_LEAD }),
      ],
    },
  },
  tells: true,
  poses: {
    idle: { pose: { flame: { wide: -0.16, tall: -0.22 } } },
    windup: {
      pose: { flame: { wide: 0.34, tall: 0.24 } },
      steps: 76,
      ease: easeOut,
    },
    strike: {
      pose: { flame: { wide: -0.2, tall: 0.12 } },
      steps: 6,
      ease: overshoot,
    },
    rest: { pose: { flame: { wide: -0.16, tall: -0.22 } }, steps: 12 },
  },
  stirs({ foe: { mood, moodSteps }, time }) {
    // It beats faster the nearer it is to getting up.
    const beat = mood === "windup" ? 0.12 + moodSteps * 0.004 : 0.09
    const swell = Math.sin(moodSteps * beat)
    return {
      flame: { wide: swell * 0.05, tall: -swell * 0.06 },
      sparks: { turn: Math.sin(time * 0.05) * 0.2, y: swell * 6 },
      mouth: { tall: swell * 0.2 },
    }
  },
  splinters: [MINT, PALE, DEEP],
}
