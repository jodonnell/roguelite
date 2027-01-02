import { line, round, spot, wash } from "../glass/brush"
import type { Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { creep, easeOut, overshoot } from "../pose"
import type { FoeGlass } from "./figure"
import { lamps } from "./lamps"
import { disc, NIGHT } from "./pieces"

const SHELL = "#f6e2bc"
const SHELL_LIGHT = "#fffbe4"
const SHELL_DEEP = "#8a5a9a"
const YOLK = "#ffb21e"
const YOLK_DEEP = "#b0501e"

type Stirring = ReturnType<NonNullable<FoeGlass["stirs"]>>

/** So thin, and already out of the egg. */
const leg: Glass = [
  {
    points: [-5, -6, 5, -6, 5, 10, 17, 15, 16, 20, -9, 20, -8, 14, -5, 9],
    colors: [YOLK],
    light: 1.2,
    outer: 5,
    painted: { deep: YOLK_DEEP, high: "#fff0a0" },
  },
]

const eyesIn = (look: Look, isRaging = false): Glass =>
  lamps(
    {
      at: [
        [-10, 0],
        [18, 0],
      ],
      size: 13,
      color: "#ffb42e",
      high: "#fff2b0",
    },
    look,
    isRaging,
  )

const mouth = (a: number, b: number): Glass => [
  disc(0, 0, a, b, NIGHT, { light: 0.4, outer: 2.4, painted: {} }),
]

/** An egg that couldn't wait, and has only got its legs out yet. */
export const yolkel: FoeGlass = {
  scale: 0.56,
  parts: {
    farLeg: { at: [-12, -20], glass: leg },
    nearLeg: { at: [11, -20], glass: leg },
    egg: {
      at: [0, -14],
      glass: [
        {
          points: [
            -30, -2, -38, -22, -34, -46, -18, -68, 0, -75, 18, -68, 34, -46, 38,
            -22, 30, -2, 0, 6,
          ],
          colors: [SHELL],
          light: 1.14,
          outer: 7,
          painted: {
            deep: SHELL_DEEP,
            high: SHELL_LIGHT,
            round: 26,
            strokes: [
              spot(round(-22, -42, 3.4), "#b0703a", { strength: 0.5 }),
              spot(round(-27, -24, 2.8), "#b0703a", { strength: 0.5 }),
              spot(round(-8, -64, 3), "#b0703a", { strength: 0.5 }),
              // It is cracked where its legs have come through.
              line(
                [-30, -8, -20, -14, -11, -5, 0, -13, 10, -5, 20, -13, 30, -8],
                3.4,
                {
                  strength: 0.8,
                },
              ),
              wash([-20, -2, 0, 1, 20, -2], 8, 0.5, YOLK),
            ],
          },
        },
      ],
    },
    eyes: {
      on: "egg",
      at: [4, -38],
      blinks: true,
      looks: {
        idle: eyesIn("wide"),
        windup: eyesIn("angry", true),
        strike: eyesIn("wide", true),
        rest: eyesIn("dazed"),
      },
    },
    mouth: {
      on: "egg",
      at: [9, -19],
      looks: {
        idle: mouth(5, 3),
        windup: mouth(10, 3),
        strike: mouth(9, 8),
        rest: mouth(5, 6),
      },
    },
  },
  poses: {
    idle: { pose: {} },
    // It squats, all resolve.
    windup: {
      pose: {
        egg: { y: 11, tall: -0.2, wide: 0.16 },
        farLeg: { x: -9, turn: 0.3 },
        nearLeg: { x: 9, turn: -0.3 },
      },
      steps: 26,
      ease: creep,
    },
    strike: {
      pose: {
        egg: { tall: 0.13, wide: -0.1 },
        farLeg: { turn: 0.7 },
        nearLeg: { turn: 0.4 },
      },
      steps: 4,
      ease: overshoot,
    },
    // It sits there with its legs in the air. Heroes make this look easy.
    rest: {
      pose: {
        egg: { y: 11, turn: -0.3 },
        farLeg: { x: 14, turn: -1.1, y: 4 },
        nearLeg: { x: 12, turn: -0.8, y: 6 },
      },
      steps: 7,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood, moodSteps }, time, walked }): Stirring {
    if (mood === "windup")
      return { egg: { turn: Math.sin(moodSteps * 1.1) * 0.05 } }
    if (mood === "strike") return {}
    if (mood === "rest")
      return { egg: { turn: Math.sin(moodSteps * 0.2) * 0.14 } }
    // Quick little steps, and its whole weight goes from one foot to the other.
    const pace = Math.sin(walked / 7)
    // It is never quite still, as all of it wants to jump.
    const fidget = Math.max(0, Math.sin(time * 0.13)) ** 6
    return {
      egg: {
        turn: pace * 0.17,
        y: -Math.abs(pace) * 5 - fidget * 5,
        tall: fidget * 0.05,
      },
      farLeg: { turn: pace * 0.7 },
      nearLeg: { turn: -pace * 0.7 },
    }
  },
  glow: { color: "#c8a050", floor: "#ffd88a" },
  splinters: [SHELL, SHELL_LIGHT, YOLK, "#ffffff", YOLK_DEEP],
}
