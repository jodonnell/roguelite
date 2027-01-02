import { TRICK_OPENS } from "@/src/sim/champions/biter"
import { DAZED } from "@/src/sim/champions/champion"
import { AWAY, biter as plain, gape, lid, wings } from "../foes/biter"
import type { Opens } from "../foes/biterStirs"
import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { easeOut, overshoot } from "../pose"
import { coronet, dress, GOLD } from "./dress"

const BLUE = "#2f58d8"
const DEEP = "#2a3f9a"

const LINEN = "#fff6dc"

/** Half of a mustache, that hangs from 0, 0 and curls up. */
const whisker = (way: 1 | -1): Glass => [
  {
    points: limb(
      [0, 0, way * 18, 13, way * 38, 10, way * 50, -6, way * 44, -18],
      [11, 14, 11, 6.5, 4],
    ),
    colors: [LINEN],
    light: 1.2,
    outer: 4.6,
    painted: {
      deep: "#8a62c0",
      high: "#ffffff",
      round: 9,
      strokes: [
        line([way * 5, 2, way * 20, 9, way * 36, 6], 2.2, { strength: 0.6 }),
      ],
    },
  },
]
/** Each half by itself: this far down, or up if it is less than 0. */
const whiskers = (back: number, front: number) => ({
  whiskerBack: { turn: -back },
  whiskerFront: { turn: front },
})

const { first, again } = TRICK_OPENS

/** From en garde on it is the same before each lunge. */
const guard = ({ opens, snaps }: Opens) => [
  {
    // En garde: shut still, pointed at the hero, and with its wings drawn back.
    after: opens,
    steps: Math.round((snaps - opens) * 0.7),
    ease: easeOut,
    pose: {
      ...AWAY,
      ...gape(0.42, 0.38),
      ...lid(-0.1, 0.4),
      ...wings(0.5, 0.3, 0.2),
      body: { x: -24, y: -6 },
      nearEar: { turn: -0.9 },
      tail: { turn: 0.5 },
      tongue: { wide: -0.8 },
      crown: { turn: -0.12 },
      ...whiskers(0.35, 0.35),
    },
  },
  {
    // The last sign is that of its kind, and with it all he wears stands on end.
    after: snaps,
    steps: 6,
    ease: overshoot,
    pose: {
      ...AWAY,
      ...gape(1.24, 1.16),
      ...lid(-0.95),
      ...wings(-0.9, -2.1, 0.45),
      glow: { tall: 0.85, wide: 0.95 },
      body: { x: -34, y: -24, tall: 0.1 },
      nearEar: { turn: -1.35 },
      tail: { turn: -0.2 },
      tongue: { wide: 0.5, tall: 0.2 },
      crown: { y: -18, turn: -0.35 },
      ...whiskers(-0.9, -0.9),
    },
  },
]

/** A knight among books: gilt corners, a crown, and a mustache of white linen. */
export const biter = dress("biter", {
  crown: "crown",
  colors: {
    "#74203a": BLUE,
    "#e89058": "#7ac8ff",
    "#2a0a46": "#1a1468",
  },
  parts: {
    crown: {
      on: "upper",
      at: [62, -62],
      late: 0.14,
      hops: 0.4,
      glass: coronet(62, 44, 3, "#c86aff"),
    },
    whiskerBack: {
      on: "upper",
      at: [112, -14],
      late: 0.3,
      glass: whisker(-1),
    },
    whiskerFront: {
      on: "upper",
      at: [112, -14],
      late: 0.4,
      glass: whisker(1),
    },
  },
  poses: {
    idle: { pose: { crown: {}, ...whiskers(0, 0) } },
    "idle hail": {
      pose: {
        crown: { y: -32, x: 10, turn: 0.45 },
        ...wings(-0.9, -0.4),
        ...whiskers(0.3, 0.3),
      },
      steps: 12,
      ease: overshoot,
    },
    windup: { pose: whiskers(-0.35, -0.35) },
    "windup trick": {
      pose: { crown: { y: -8 }, ...whiskers(0.5, 0.5) },
      steps: 4,
      next: [
        {
          // His salute: bolt upright and shut tight, with a wing out to each side.
          after: first.rears,
          steps: 15,
          ease: overshoot,
          pose: {
            ...AWAY,
            ...gape(-0.05, -0.05, 0.4),
            ...lid(0.35),
            nearWing: { turn: 1.5, x: 12, y: -10, wide: 0.35, tall: 0.1 },
            farWing: { turn: 2.7, x: -4, y: 52, wide: 0.4, tall: 0.1 },
            body: { x: -4, wide: 0.16, tall: -0.06 },
            nearEar: { turn: -0.5 },
            tail: { turn: 0.1 },
            tongue: { wide: -0.9 },
            crown: { y: -6, turn: 0.12 },
            ...whiskers(-0.5, -0.5),
          },
        },
        ...guard(first),
      ],
    },
    "windup again": {
      pose: { crown: { y: -8 }, ...whiskers(0.5, 0.5) },
      steps: 3,
      next: [
        {
          after: again.rears,
          steps: again.opens - again.rears,
          ease: easeOut,
          pose: {
            ...AWAY,
            ...gape(-0.03, -0.03, 0.4),
            ...lid(0.1, 0.28),
            ...wings(0.7, 0.9, 0.2),
            body: { x: -26, y: -8, tall: 0.12, wide: -0.24 },
            nearEar: { turn: -0.7 },
            tail: { turn: -0.5 },
            tongue: { wide: -0.9 },
            crown: { turn: 0.2 },
            ...whiskers(0.2, 0.2),
          },
        },
        ...guard(again),
      ],
    },
    // All of it is blown back by the way he goes.
    strike: {
      pose: {
        crown: { turn: -0.55, x: -14, y: 2 },
        whiskerBack: { turn: -0.35, wide: 0.25 },
        whiskerFront: { turn: 2.5, x: -12, y: 8, wide: 0.1 },
      },
    },
    rest: {
      pose: { crown: { turn: 0.5, x: 12, y: 4 }, ...whiskers(0.7, 0.7) },
    },
    // His teeth are in the floor, and his crown is over his eye.
    "rest stuck": {
      pose: {
        crown: { turn: 0.62, x: 26, y: 22 },
        ...whiskers(0.95, 0.95),
      },
    },
  },
  acts: (foe) =>
    foe.attack === DAZED ? "stuck" : (plain.acts?.(foe) ?? foe.attack),
  fits: 0.9,
  glow: { color: "#3a5ad8", floor: "#8ab8ff" },
  splinters: [BLUE, "#fff0c4", DEEP, GOLD, "#fffbe6"],
})
