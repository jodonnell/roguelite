import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { LONG, mouthOf, sleepersIn } from "@/src/sim/traps/yawn"
import { farOf } from "@/src/sim/traps/trap"
import { along, line, round, spot, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box as rect } from "../glass/shapes"
import { disc, NIGHT } from "../foes/pieces"
import { drawRope, redHalo, type TrapLook } from "./figure"
import { smooth } from "../between"

const WIDE = LONG * CELL
const HALF = WIDE / 2 - 3
const STONE = "#8f90b4"
const STONE_DEEP = "#3a3270"
const STONE_HIGH = "#f0e8dc"
const QUILT = ["#5a6a9c", "#7a5f94"]

const stone = { deep: STONE_DEEP, high: STONE_HIGH, hatch: 0.14, depth: 0.75 }

/**
 * One who lies on their back, with the crown towards us: so the mouth is at the top, at
 * 0, and below it the nose, the shut eyes and a nightcap.
 */
const sleeper = (i: number): Glass => [
  {
    points: rect(-HALF, 2, HALF * 2, 58),
    colors: [QUILT[i % 2]],
    isSharp: true,
    light: 0.62,
    outer: 5.5,
    cut: (x) => (Math.abs(x) < 58 ? 0 : x < 0 ? 1 : 2),
    painted: {
      deep: "#1e1a4c",
      high: "#b8b0e8",
      round: 12,
      strokes: [-1, 1].flatMap((side) => [
        line([side * 64, 14, side * 74, 34, side * 66, 54], 3),
        ...along([side * 84, 10, side * 84, 58], 4, (x, y) =>
          spot(round(x, y, 2.6), "light"),
        ),
      ]),
    },
  },
  {
    points: [-56, 4, 56, 4, 60, 22, 50, 46, 30, 58, -30, 58, -50, 46, -60, 22],
    colors: [STONE],
    light: 0.9,
    outer: 5,
    painted: {
      ...stone,
      round: 22,
      strokes: [
        // The nose, and what hangs over the eyes
        line([-7, 12, -10, 26, -3, 34], 4, { strength: 0.7 }),
        line([8, 12, 11, 26, 4, 34], 3, { strength: 0.5 }),
        ...[-1, 1].flatMap((side) => [
          line([side * 16, 32, side * 29, 39, side * 43, 31], 5),
          line([side * 18, 42, side * 30, 49, side * 42, 42], 3, {
            strength: 0.5,
          }),
          wash([side * 38, 14, side * 48, 22], 10, 0.4),
        ]),
      ],
    },
  },
  {
    // The lips, on which one treads
    points: rect(-HALF, 0, HALF * 2, 11),
    colors: ["#c0b4c4", "#cdc0c8"],
    isSharp: true,
    light: 0.98,
    outer: 4.4,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: { ...stone, round: 5 },
  },
]
const sleepers = [0, 1].map(sleeper)

/** The left half of a mouth that has snapped shut, with the hinge at 0, 0. */
const jaw: Glass = [
  {
    points: [0, 6, 2, -26, 18, -54, 46, -73, 80, -79, 80, 6],
    colors: [STONE, "#a09cc0"],
    light: 1.02,
    outer: 6,
    cut: (x, y) => (x + y * 0.5 < 10 ? 0 : 1),
    painted: {
      ...stone,
      round: 20,
      strokes: [
        line([14, 0, 18, -26, 36, -48, 62, -60], 4, { strength: 0.6 }),
        wash([10, -10, 24, -36, 44, -54], 12, 0.35),
      ],
    },
  },
  ...[-60, -42, -24, -6].map((y) => ({
    points: [81, y - 9, 60, y - 7, 57, y, 60, y + 8, 81, y + 9],
    colors: ["#fff2d0"],
    light: 1.25,
    outer: 3.4,
    painted: { deep: "#a07a9a", high: "#fffbe8", round: 6 },
  })),
]

/** An alarm clock that is as wide awake as the others aren't. */
const alarm: Glass = [
  ...[-1, 1].map((side) => ({
    points: [
      side * 30,
      -44,
      side * 12,
      -40,
      side * 9,
      -30,
      side * 34,
      -18,
      side * 41,
      -30,
    ],
    colors: ["#e8a834"],
    light: 1.15,
    outer: 4.6,
    painted: { deep: "#8a3a5a", high: "#fff0a0", round: 9 },
  })),
  disc(0, 4, 35, 34, "#3f9a9a", {
    outer: 5.5,
    painted: { deep: "#1a3a72", high: "#b0f0d8", round: 12 },
  }),
  disc(0, 4, 24, 23, "#fbeecb", {
    light: 1.15,
    outer: 3.4,
    painted: { deep: "#c08a6a", high: "#fffbe8", round: 9 },
  }),
  ...[-9, 9].flatMap((x) =>
    lampEye(
      {
        x,
        y: 0,
        size: 6.5,
        color: "#ffc23a",
        high: "#fff8c0",
        inward: x < 0 ? 1 : -1,
        dark: NIGHT,
      },
      "wide",
    ),
  ),
  disc(0, 14, 5, 4, NIGHT, { light: 0.4, outer: 1.4 }),
]

export const yawn: TrapLook = {
  glasses: [...sleepers, jaw, alarm],
  splinters: ["#cdc0c8", "#f0e8dc", STONE],
  create(trap, ceiling) {
    const { box, plan } = trap
    const holes = new Graphics()
    const row = Array.from({ length: sleepersIn(trap) }, (_, i) => {
      const body = createPart(sleepers[i % 2]).view
      const halves = [1, -1].map((side) => {
        const halo = redHalo(jaw)
        const view = new Container({ children: [halo, createPart(jaw).view] })
        view.scale.x = side
        view.x = -side * 82
        return { view, halo, side }
      })
      const jaws = new Container({ children: halves.map(({ view }) => view) })
      const x = box.left + (i + 0.5) * WIDE
      body.position.set(x, box.bottom)
      jaws.position.set(x, box.bottom)
      return { x, body, jaws, halves }
    })
    const clock = createPart(alarm).view
    clock.visible = !!plan.far
    const at = farOf(trap)
    const cord = new Graphics()
    if (plan.far) drawRope(cord, at.x, ceiling(at.x, at.y), at.y - 24)
    // What comes out of the floor isn't seen before it is out.
    const above = new Graphics()
      .rect(box.left, box.bottom - 200, box.right - box.left, 202)
      .fill("white")
    const mouths = new Container({
      children: row.map(({ jaws }) => jaws),
      mask: above,
    })
    return {
      view: new Container({
        children: [
          cord,
          clock,
          ...row.map(({ body }) => body),
          holes,
          above,
          mouths,
        ],
      }),
      draw(now, _, time) {
        const rings = now.mood === "windup" || now.mood === "strike"
        clock.position.set(at.x + (rings ? Math.sin(time * 3) * 3 : 0), at.y)
        clock.rotation = rings ? Math.sin(time * 2.3) * 0.12 : 0
        holes.clear()
        row.forEach(({ x, body, jaws, halves }, i) => {
          const { open, snapped } = mouthOf(now, i)
          // They breathe, each in its own time.
          body.y = box.bottom + Math.max(0, Math.sin(time / 40 + i * 1.7)) * 1.6
          jaws.visible = snapped !== null || open > 0
          if (open > 0) {
            const wide = 18 + 62 * Math.sqrt(open)
            const y = box.bottom + 5
            holes.ellipse(x, y, wide, 3 + 10 * open).fill(NIGHT)
            holes
              .ellipse(x, y, wide, 3 + 10 * open)
              .stroke({ color: "#e8d8d0", width: 4.5 })
            // Its teeth come up, wide open, and tremble before they shut.
            jaws.y = box.bottom + (1 - smooth(open * 1.3)) * 70
            for (const { view, halo, side } of halves) {
              view.rotation =
                -side * (1.02 + Math.sin(time * 1.9) * 0.05 * open)
              halo.alpha = open
            }
          }
          if (snapped === null) return
          const shut = Math.min(1, (snapped + 1) / 4)
          const sinks = Math.max(0, (snapped - 13) / 5)
          jaws.y = box.bottom + sinks * 84
          for (const { view, halo, side } of halves) {
            view.rotation = -side * (1 - shut) * 0.75
            halo.alpha = 1 - sinks
          }
        })
      },
    }
  },
}
