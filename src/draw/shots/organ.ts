import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Shot } from "@/src/sim/shots"
import { line, spot } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { oval } from "../things/shapes"
import { SCALE, shotGlass, type ShotView } from "./shotView"

/* What an organ blows out, and what hangs over it. */

/** A deep note, that rolls along the floor: a mouth, and what comes out of it. */
const groan: Glass = [0, 1].map((i) => ({
  points: [
    -34 + i * 40,
    4,
    -24 + i * 42,
    -44,
    -40 + i * 36,
    -88 + i * 6,
    -18 + i * 38,
    -96 + i * 6,
    2 + i * 38,
    -46,
    -12 + i * 38,
    4,
  ],
  colors: ["#34b4b0"],
  light: 1.45,
  outer: 5,
  painted: {
    deep: "#1a4aa0",
    high: "#d0fff0",
    round: 12,
    strokes: [
      line([-20 + i * 38, -4, -9 + i * 39, -45, -25 + i * 37, -86 + i * 6], 4, {
        paint: "#e8fff4",
      }),
    ],
  },
}))

/** The same note, broken: high, thin and with points. */
const squeal: Glass = [
  {
    points: [
      -30, -40, 4, -34, 2, -20, 28, -18, 22, -5, 44, 0, 22, 5, 28, 18, 2, 20, 4,
      34, -30, 40, -12, 22, -16, 10, -4, 0, -16, -10, -12, -22,
    ],
    isSharp: true,
    colors: ["#cc6cec"],
    light: 1.4,
    outer: 4.5,
    painted: {
      deep: "#6a24c8",
      high: "#fff4ff",
      round: 11,
      strokes: [
        line([-16, -32, -4, -14, 10, 0, -4, 14, -16, 32], 4, {
          paint: "#fff0ff",
        }),
      ],
    },
  },
]

/** A ball of old dust, that is no happier about it than anyone. */
const puff: Glass = [
  {
    points: [
      -34, 4, -38, -14, -22, -22, -14, -36, 6, -32, 24, -34, 28, -16, 39, -4,
      31, 14, 26, 31, 6, 29, -10, 38, -20, 24, -37, 20,
    ],
    colors: ["#b89ac4"],
    light: 1.2,
    painted: {
      deep: "#4c2c78",
      high: "#fff0f4",
      round: 24,
      strokes: [
        // Fluff, that curls every way.
        line([-30, -8, -22, -12, -15, -6], 2.8, { strength: 0.6 }),
        line([-28, 16, -20, 10, -12, 16], 2.8, { strength: 0.6 }),
        line([-6, 29, 2, 22, 11, 25], 2.8, { strength: 0.6 }),
        spot(oval(12, 11, 7, 4.5), "#2a1440"),
      ],
    },
  },
  ...[2, 21].flatMap((x, i) =>
    lampEye(
      {
        x,
        y: -6,
        size: 5.5,
        color: "#ffb02e",
        high: "#fff6b0",
        inward: i ? -1 : 1,
        dark: "#2a1440",
      },
      "tired",
    ),
  ),
]

/** A note of tin. It hangs by a thread, and that is not a good one. */
const quaver: Glass = [
  {
    points: [6, 14, 6, -44, 17, -44, 34, -22, 30, -4, 25, -18, 15, -26, 15, 14],
    isSharp: true,
    colors: ["#d8e4f0"],
    light: 1.35,
    outer: 4.5,
    painted: { deep: "#4a5cb8", high: "#ffffff", round: 6 },
  },
  {
    points: ellipse(-6, 16, 25, 18),
    colors: ["#a8c4e4"],
    light: 1.35,
    outer: 5,
    painted: {
      deep: "#343c94",
      high: "#ffffff",
      round: 16,
      // A dent, as it has come down before.
      strokes: [line([-20, 20, -12, 25, -2, 24], 3)],
    },
  },
]

/** One that waits swells until it goes. */
const grownBy = ({ waits = 0 }: Shot, age: number) =>
  age < waits ? 0.25 + 0.6 * (age / waits) : 1

const FAR_DOWN = 1000

const FLOOR = 16 * CELL

const SHIVER_STEPS = 14
/** The glow of a note that can be knocked out of the floor. */
const RINGS = "#ffe08a"

export const organShotGlass = [groan, squeal, puff, quaver]

export const organShots = {
  groan(glow) {
    const inner = shotGlass(groan, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const roll = Math.sin(age * 0.5) * 0.08
        const grown = grownBy(shot, age)
        inner.y = shot.height / 2
        inner.scale.set(
          SCALE * 0.9 * Math.sign(shot.vx) * grown,
          SCALE * 0.86 * grown * (1 + roll),
        )
      },
    }
  },
  squeal(glow) {
    const view = shotGlass(squeal, glow)
    return {
      view,
      draw(shot, age) {
        const grown = grownBy(shot, age)
        const shrill = Math.sin(age * 1.7) * 0.1
        view.scale.set(
          SCALE * 0.95 * Math.sign(shot.vx) * grown,
          SCALE * 0.95 * grown * (1 + shrill),
        )
      },
    }
  },
  puff(glow) {
    const view = shotGlass(puff, glow)
    return {
      view,
      draw({ vx }, age) {
        const wobble = Math.sin(age * 0.35) * 0.07
        const grown = Math.min(1, 0.4 + age / 12)
        view.rotation = Math.sin(age * 0.2) * 0.16
        view.scale.set(
          SCALE * grown * (1 + wobble) * (Math.sign(vx) || 1),
          SCALE * grown * (1 - wobble),
        )
      },
    }
  },
  quaver(glow) {
    const falling = shotGlass(quaver, glow)
    // Once it stands in the floor it harms nobody, and isn't red any more.
    const standing = shotGlass(quaver, RINGS)
    const note = new Container({ children: [falling, standing] })
    const thread = new Graphics()
      .rect(-1.5, -200, 3, 200)
      .fill({ color: "#ffe9c9", alpha: 0.7 })
    /** It glows as all of her voice does, and lights the place that it comes down on. */
    const way = new Graphics()
      .poly([-12, 0, 12, 0, 40, FAR_DOWN, -40, FAR_DOWN])
      .fill({ color: RINGS, alpha: 0.1 })
      .poly([-7, 0, 7, 0, 24, FAR_DOWN, -24, FAR_DOWN])
      .fill({ color: RINGS, alpha: 0.13 })
    const view = new Container({ children: [way, thread, note] })
    return {
      view,
      draw({ waits = 0, y, height, endsAt = FLOOR, isDown, lasts }, age) {
        const left = waits - age
        falling.visible = !isDown
        standing.visible = !!isDown
        note.alpha = isDown && lasts ? Math.min(1, (lasts - age) / 20) : 1
        const isHanging = left > 0
        way.visible = isHanging
        thread.visible = isHanging
        // It ends at the floor, or on what is held over it.
        way.scale.y = (endsAt - y + height / 2) / FAR_DOWN
        // It is coming when it shivers.
        const isComing = left < SHIVER_STEPS
        const swells = isComing ? 1 - Math.max(0, left) / SHIVER_STEPS : 0
        way.alpha = Math.min(1, age / 10) * (0.6 + swells * 1.1)
        way.scale.x = 0.7 + swells * 0.5
        const swing = Math.sin(age * 0.12 + waits) * 0.12
        note.rotation = isHanging
          ? isComing
            ? Math.sin(age * 1.8) * 0.14
            : swing
          : 0
        const grown = Math.min(1, age / 8)
        note.scale.set(SCALE * grown, SCALE * grown * (isHanging ? 1 : 1.12))
      },
    }
  },
} satisfies Record<string, (glow: string) => ShotView>
