import { alongLines, line, ring, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { creep, easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { disc, eyes, NIGHT, NO_LEAD } from "./pieces"

const CHINA = "#e8ecff"
const PALE = "#fbf4e4"
const BLUE = "#4f74d8"
const SOUP = "#ffb03e"
const GOLD = "#ffcf5a"

/** Somebody is in there, who looks out from under the lid. */
const EYES = {
  at: [
    [-4, -74],
    [28, -74],
  ],
  size: 11,
  isHarmless: true,
} as const

const shade = { deep: "#6a62b8", high: "#fffbe6" } as const

const bowl: Glass = [
  // What it stands on, when it stands.
  {
    points: [-26, -14, 26, -14, 34, 0, -34, 0],
    colors: [BLUE],
    light: 0.95,
    outer: 4.5,
    painted: { deep: "#2a2c80", high: "#b8d0ff", round: 8 },
  },
  {
    points: [
      -68, -58, 68, -58, 64, -36, 44, -14, 18, -7, -18, -7, -44, -14, -64, -36,
    ],
    colors: [BLUE, CHINA, BLUE],
    light: 1.02,
    cut: alongLines([-22, -60, -26, -32, -14, -4], [30, -60, 32, -32, 18, -4]),
    painted: {
      ...shade,
      round: 26,
      hatch: 0.12,
      strokes: [
        // One garland, painted by hand, and by somebody who was in love.
        line([-58, -44, -34, -32, -8, -30, 18, -31, 40, -34, 58, -44], 4.5, {
          paint: BLUE,
        }),
        ...[-38, -10, 18, 42].map((x, i) =>
          line(ring(x, i % 3 ? -24 : -28, 5, 4), 3, { paint: BLUE }),
        ),
        wash([-50, -28, -20, -14, 20, -13], 12, 0.35),
      ],
    },
  },
]
const rim: Glass = [
  {
    points: [-74, -64, 74, -64, 72, -54, -72, -54],
    colors: [GOLD],
    light: 1.05,
    outer: 4,
    painted: { deep: "#a8602a", high: "#fff6c0", round: 5 },
  },
]
const inside: Glass = [
  {
    points: ellipse(0, -66, 60, 19, 24),
    colors: [NIGHT],
    light: 0.4,
    outer: 4,
  },
]
const lid: Glass = [
  {
    points: [-64, 0, -54, -22, -28, -36, 0, -40, 28, -36, 54, -22, 64, 0],
    colors: [CHINA, BLUE, CHINA],
    light: 1.08,
    cut: alongLines([-20, 2, -17, -20, -10, -42], [24, 2, 20, -20, 12, -42]),
    painted: {
      ...shade,
      round: 24,
      hatch: 0.1,
      strokes: [
        line([-54, -7, -26, -13, 0, -14, 26, -13, 54, -7], 4, { paint: BLUE }),
      ],
    },
  },
  disc(0, -47, 11, 10, GOLD, {
    light: 1.25,
    outer: 4,
    painted: { deep: "#a8602a", high: "#fff6c0", round: 8 },
  }),
]
/** A napkin that was folded to be a swan, and has kept some of it. */
const wing: Glass = [
  {
    points: [
      0, 0, -10, -16, -24, -30, -44, -42, -42, -29, -51, -24, -42, -14, -46, -4,
      -34, 0, -24, 8, -6, 9,
    ],
    colors: [PALE, "#efe4d4"],
    light: 1.1,
    outer: 4.5,
    cut: alongLines([-3, 10, -20, -8, -46, -38], [-14, 12, -26, -2, -48, -16]),
    painted: { deep: "#8a78c0", high: "#ffffff", round: 10, hatch: 0.1 },
  },
]
const pour: Glass = [
  {
    points: [-15, 0, 15, 0, 19, 34, 12, 74, 0, 90, -12, 74, -18, 34],
    colors: [SOUP, "#ffc868"],
    light: 1.5,
    outer: NO_LEAD,
    painted: { deep: "#e07a2a", high: "#fff2b0", round: 8 },
  },
]
/** Each a curl, thin at both of its ends. */
const steam: Glass = [-26, 4, 32].map((x, i) => ({
  points: [0, 0, 9, -12, 3, -24, 8, -38, -4, -25, 2, -13].map((n, j) =>
    j % 2 ? n - (i % 2) * 8 : n + x,
  ),
  colors: ["#fff0dc"],
  light: 0.9,
  outer: NO_LEAD,
}))

/** Soup for somebody who isn't well, on its own two wings. */
export const tureen: FoeGlass = {
  gives: 0.8,
  parts: {
    farWing: { at: [50, -48], isBehind: true, glass: wing },
    steam: {
      at: [0, -112],
      light: "#fff0dc",
      isLost: true,
      shine: 0.3,
      glass: steam,
    },
    inside: { glass: inside },
    pour: { at: [60, -54], light: SOUP, isLost: true, glass: pour },
    eyes: {
      blinks: true,
      looks: {
        idle: eyes(EYES, "calm"),
        windup: eyes(EYES, "wide"),
        strike: eyes(EYES, "wide"),
        rest: eyes(EYES, "tired"),
      },
    },
    bowl: { glass: bowl },
    rim: { glass: rim },
    lid: { at: [0, -72], late: 0.15, glass: lid },
    nearWing: { at: [-50, -46], glass: wing },
  },
  tells: true,
  poses: {
    idle: { pose: { pour: { wide: -1, tall: -1 }, farWing: { wide: -2 } } },
    // The lid goes up, and it tips further and further.
    windup: {
      pose: {
        all: { turn: 0.32, x: -16, tall: 0.02 },
        lid: { y: -15, turn: -0.56, x: -12 },
        pour: { wide: 0, tall: 0.1, turn: -0.26 },
        farWing: { wide: -2 },
      },
      steps: 58,
      ease: creep,
    },
    strike: {
      pose: {
        all: { turn: 0.32, x: -16 },
        lid: { y: -14, turn: -0.5, x: -10 },
        pour: { wide: 0.3, tall: 0.3, turn: -0.32 },
        farWing: { wide: -2 },
      },
      steps: 6,
    },
    rest: {
      pose: { pour: { wide: -1, tall: -1 }, farWing: { wide: -2 } },
      steps: 14,
      ease: easeOut,
    },
  },
  stirs({ foe: { mood }, time }) {
    const beat = Math.sin(time * (mood === "rest" ? 0.5 : 0.3))
    const bob = Math.sin(time * 0.3 + 1.4) * 4
    return {
      all: { y: bob },
      nearWing: { turn: beat * 0.45 + 0.2 },
      farWing: { turn: -beat * 0.45 - 0.2 },
      lid: { y: mood === "idle" ? -11 + Math.sin(time * 0.6) * 3 : 0 },
      steam: { y: -((time * 0.5) % 22), wide: Math.sin(time * 0.1) * 0.2 },
    }
  },
  glow: { color: SOUP, floor: "#c8702a" },
  splinters: [CHINA, BLUE, SOUP, PALE],
}
