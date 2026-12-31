import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { feetOf, landingOf, PIANO, throwOf } from "@/src/sim/traps/upright"
import { farOf, middleOf } from "@/src/sim/traps/trap"
import { between, line, ring, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box as rect } from "../glass/shapes"
import { INK } from "../look"
import { createKite, kiteGlasses } from "./kite"
import {
  drawDanger,
  panesIn,
  redHalo,
  type TrapLook,
  warningOf,
} from "./figure"

const WOOD = "#7a4a68"
const WOOD_LIGHT = "#8c5876"
const WOOD_DEEP = "#2c1848"
const IVORY = "#f4ead0"
const GOLD = "#e8b040"
const HEMP = "#c8a060"
const [HALF, HIGH] = [PIANO.wide / 2, PIANO.high]

const wood = (points: readonly number[], light = 0.9): Shape => ({
  points,
  colors: [WOOD, WOOD_LIGHT],
  isSharp: true,
  light,
  outer: 6,
  painted: {
    deep: WOOD_DEEP,
    high: "#f0b8b0",
    round: 12,
    depth: 0.7,
    grain: 0,
  },
})
const candle = (x: number): Shape[] => [
  {
    points: [
      x - 12,
      -HIGH + 74,
      x + 12,
      -HIGH + 74,
      x + 6,
      -HIGH + 84,
      x - 6,
      -HIGH + 84,
    ],
    colors: [GOLD],
    light: 1.05,
    outer: 3.6,
    painted: { deep: "#8a3a5a", high: "#fff0a0", round: 5 },
  },
  {
    points: rect(x - 5, -HIGH + 46, 10, 28),
    colors: [IVORY],
    light: 1,
    outer: 3.4,
    painted: { deep: "#8a78a8", high: "#fffbe8", round: 4 },
  },
]

const KEYS = 17
const [KEYS_TOP, KEYS_HIGH] = [-HIGH + 92, 25]
/** Its feet are at 0, and it is as large as it hurts. It shows its teeth. */
const piano: Glass = [
  // Its feet
  ...[-HALF + 22, HALF - 22].flatMap((x): Shape[] => [
    wood([x - 11, -44, x + 11, -44, x + 15, -10, x - 15, -10], 0.8),
    {
      points: ring(x, -8, 10, 8).slice(0, 24),
      colors: [GOLD],
      light: 1,
      outer: 4,
      painted: { deep: "#8a3a5a", high: "#fff0a0", round: 6 },
    },
  ]),
  {
    ...wood([
      -HALF + 14,
      -HIGH + 14,
      HALF - 14,
      -HIGH + 14,
      HALF - 14,
      -30,
      -HALF + 14,
      -30,
    ]),
    cut: (x, y) => (y > KEYS_TOP + KEYS_HIGH ? 3 : Math.floor((x + HALF) / 94)),
    painted: {
      deep: WOOD_DEEP,
      high: "#f0b8b0",
      round: 26,
      depth: 0.7,
      hatch: 0.1,
      grain: Math.PI / 2,
      strokes: [
        // A lyre of gold, in one place only
        ...[-1, 1].map((side) =>
          line(
            [
              0,
              -HIGH + 80,
              side * 22,
              -HIGH + 66,
              side * 12,
              -HIGH + 48,
              side * 24,
              -HIGH + 34,
            ],
            6,
            { paint: "#f0c050" },
          ),
        ),
        ...[-6, 0, 6].map((x) =>
          line([x, -HIGH + 44, x, -HIGH + 76], 2.6, { paint: "#f0c050" }),
        ),
        line([-14, -HIGH + 46, 14, -HIGH + 46], 5, { paint: "#f0c050" }),
        wash([-HALF + 30, -42, 0, -38, HALF - 30, -42], 14, 0.5),
      ],
    },
  },
  ...candle(-78),
  ...candle(78),
  wood(
    [
      -HALF + 2,
      -HIGH,
      HALF - 2,
      -HIGH,
      HALF - 8,
      -HIGH + 18,
      -HALF + 8,
      -HIGH + 18,
    ],
    1,
  ),
  {
    points: rect(-HALF + 8, KEYS_TOP, HALF * 2 - 16, KEYS_HIGH),
    colors: [IVORY],
    isSharp: true,
    light: 1.16,
    outer: 5,
    painted: {
      deep: "#8a78a8",
      high: "#fffbe8",
      round: 6,
      depth: 0.4,
      strokes: between(
        [-HALF + 22, KEYS_TOP, -HALF + 22, KEYS_TOP + KEYS_HIGH],
        [HALF - 22, KEYS_TOP, HALF - 22, KEYS_TOP + KEYS_HIGH],
        KEYS,
        (points, i) => {
          const [x, y] = points
          // Two black ones, and then three
          return [1, 2, 4, 5, 6].includes(i % 7)
            ? spot([x - 4, y, x + 4, y, x + 4, y + 15, x - 4, y + 15], "ink")
            : line(points, 2.4, { strength: 0.6 })
        },
      ),
    },
  },
  wood(
    [
      -HALF,
      KEYS_TOP + KEYS_HIGH,
      HALF,
      KEYS_TOP + KEYS_HIGH,
      HALF - 8,
      KEYS_TOP + KEYS_HIGH + 14,
      -HALF + 8,
      KEYS_TOP + KEYS_HIGH + 14,
    ],
    1,
  ),
]

const PATCHES = ["#5a7ab0", "#8a6aa4", "#4c9098", "#a88a6c"]
const THICK = CELL + 6
const beds = new Map<number, Glass>()
/** A mattress under a quilt, so wide. Its top is at 0. */
const mattress = (wide: number): Glass => {
  const known = beds.get(wide)
  if (known) return known
  const half = wide / 2
  const made: Glass = [
    {
      points: rect(-half, 2, wide, THICK - 6),
      colors: PATCHES,
      isSharp: true,
      light: 0.72,
      outer: 6,
      cut: (x, y) => Math.floor((x + half) / 70) + (y > 34 ? 2 : 0),
      painted: {
        deep: "#2a2060",
        high: "#e8d8d0",
        round: 20,
        depth: 0.6,
        strokes: between(
          [-half + 35, 8, -half + 35, THICK - 10],
          [half - 35, 8, half - 35, THICK - 10],
          Math.round(wide / 70),
          (points) => line(points, 2.6, { strength: 0.35 }),
        ),
      },
    },
    {
      // It is stood on, and says so.
      points: rect(-half, -1, wide, 13),
      colors: ["#f0c050", "#f8d070"],
      isSharp: true,
      light: 1.15,
      outer: 4.5,
      cut: (x) => Math.floor((x + half) / 140),
      painted: { deep: "#a85a50", high: "#fff4b0", round: 5, depth: 0.5 },
    },
  ]
  beds.set(wide, made)
  return made
}
/** A plump pillow, behind whoever lies there. Its foot is at 0. */
const pillow: Glass = [
  {
    points: [
      -96, -4, -106, -30, -92, -58, -40, -50, 0, -60, 46, -50, 94, -60, 104,
      -28, 94, -2, 40, 2, -40, 2,
    ],
    colors: ["#b4b0d0"],
    light: 0.82,
    outer: 5.5,
    painted: {
      deep: "#4a4488",
      high: "#fff4e0",
      round: 26,
      depth: 0.6,
      strokes: [
        line([-90, -52, -62, -40, -50, -28], 5, { strength: 0.6 }),
        line([88, -52, 62, -40, 52, -26], 5, { strength: 0.6 }),
        wash([-30, -20, 10, -14, 40, -22], 18, 0.35),
      ],
    },
  },
]
const post: Glass = [
  {
    points: [-9, 60, -11, -58, 11, -58, 9, 60],
    colors: [GOLD],
    isSharp: true,
    light: 0.8,
    outer: 5,
    painted: {
      deep: "#6a3a68",
      high: "#fff0a0",
      round: 8,
      strokes: [line([-10, -20, 10, -20], 4), line([-10, 14, 10, 14], 4)],
    },
  },
  {
    points: ring(0, -74, 19).slice(0, 24),
    colors: [GOLD],
    light: 1,
    outer: 5,
    painted: { deep: "#8a3a5a", high: "#fff0a0", round: 14 },
  },
]
/** What the rope is wound on: a blow on it, and it runs off. */
const crank: Glass = [
  {
    points: ring(0, 0, 31).slice(0, 24),
    colors: ["#4aa4a0", "#58b4ac"],
    light: 1.08,
    outer: 5.5,
    cut: (x, y) => (x * y > 0 ? 0 : 1),
    painted: {
      deep: "#1c3a78",
      high: "#c0f8e0",
      round: 12,
      strokes: [
        spot(ring(0, 0, 8).slice(0, 24), "ink"),
        line([0, -24, 0, 24], 4),
        line([-24, 0, 24, 0], 4),
      ],
    },
  },
  {
    points: [-7, -7, 46, -8, 50, 0, 46, 8, -7, 7],
    colors: [GOLD],
    light: 1.15,
    outer: 4.6,
    painted: { deep: "#8a3a5a", high: "#fff0a0", round: 6 },
  },
]
const pulley: Glass = [
  {
    points: ring(0, 0, 24).slice(0, 24),
    colors: ["#a07850"],
    light: 0.85,
    outer: 5,
    painted: {
      deep: "#4a2a58",
      high: "#ffe0a8",
      round: 9,
      strokes: [spot(ring(0, 0, 6).slice(0, 24), "ink")],
    },
  },
]

/** So many steps the bed shakes after the piano has come down. */
const SHAKES = 34
const RUNS = 44

const rope = (g: Graphics, points: readonly number[]) => {
  for (const [color, width] of [
    [INK, 11],
    [HEMP, 5],
  ] as const) {
    g.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2)
      g.lineTo(points[i], points[i + 1])
    g.stroke({ color, width, join: "round" })
  }
}

export const upright: TrapLook = {
  glasses: [piano, pillow, post, crank, pulley, ...kiteGlasses],
  splinters: [IVORY, GOLD, WOOD_LIGHT],
  create(trap, ceiling) {
    const { box, way } = trap
    const under = middleOf(landingOf(trap))
    const beside = middleOf(throwOf(trap))
    const far = farOf(trap)
    const beam = Math.max(ceiling(under, box.top + 20) + 30, box.top - 52)

    const bed = new Container()
    bed.position.set(middleOf(box), box.bottom)
    bed.addChild(createPart(mattress(box.right - box.left)).view)
    const pillows = [under, beside].map((x) => {
      const { view } = createPart(pillow)
      view.position.set(x, box.bottom)
      return view
    })
    const posts = [box.left + 4, box.right - 4].map((x) => {
      const { view } = createPart(post)
      view.position.set(x, box.bottom + 2)
      return view
    })
    const wheels = [under, far.x].map((x) => {
      const { view } = createPart(pulley)
      view.position.set(x, beam)
      return view
    })
    const winch = createPart(crank).view
    winch.position.set(far.x, far.y)
    const ropes = new Graphics()
    rope(ropes, [under, ceiling(under, beam) - 4, under, beam])
    rope(ropes, [far.x, ceiling(far.x, beam) - 4, far.x, beam])
    const moving = new Graphics()
    const danger = new Graphics()
    const halo = redHalo(piano)
    const heavy = new Container({ children: [halo, createPart(piano).view] })
    const kite = createKite(trap, [-way * 0.4 * CELL, -6 * CELL], 14)

    return {
      view: new Container({
        children: [
          ropes,
          moving,
          ...wheels,
          kite.view,
          ...pillows,
          ...posts,
          bed,
          winch,
          danger,
          heavy,
        ],
      }),
      draw(now, at, time) {
        const warned = warningOf(now)
        const feet = feetOf(now, at)
        const isUp = at === 0
        // Before it falls, it slips a little, and swings more and more.
        const slips = warned * warned * 12
        const swing = isUp
          ? Math.sin(time / 38) * 0.018 + Math.sin(time * 0.9) * 0.045 * warned
          : 0
        heavy.position.set(under - swing * 90, feet + slips)
        heavy.rotation = swing
        halo.alpha = now.mood === "strike" ? 1 : warned
        winch.rotation =
          -way * (0.7 + at * 16) + Math.sin(time * 1.7) * warned * 0.22

        moving.clear()
        const top = feet + slips - PIANO.high
        const [left, right] = [heavy.x - 74, heavy.x + 74]
        const knot = Math.min(top - 8, Math.max(beam + 30, top - 42))
        rope(moving, [left, top + 6, heavy.x, knot, right, top + 6])
        rope(moving, [heavy.x, knot, under, beam])
        rope(moving, [under, beam, far.x, beam, far.x, far.y])

        // The bed gives way under it, and goes on shaking for a while.
        const since =
          now.mood === "rest" ? now.moodSteps + 3 : at === 1 ? 1 : SHAKES
        const shake =
          since < SHAKES
            ? Math.cos(since * 0.6) * (1 - since / SHAKES) ** 2 * 10
            : 0
        bed.rotation = (way * Math.max(-3, shake)) / RUNS / 14
        bed.scale.y = 1 - shake * 0.012
        pillows[0].scale.set(1 + (at === 1 ? 0.12 : 0), at === 1 ? 0.45 : 1)
        pillows[1].scale.y = 1 + shake * 0.045
        pillows[1].y = box.bottom - Math.max(0, shake)
        kite.draw(now, 0, time)

        danger.clear()
        if (warned === 0) return
        const { left: from, right: to, bottom } = landingOf(now)
        drawDanger(
          danger,
          panesIn(from + 4, feet + 14, to - 4, bottom - 3, 60),
          warned,
          [
            from + 4,
            feet + 14,
            to - 4,
            feet + 14,
            to - 4,
            bottom - 3,
            from + 4,
            bottom - 3,
          ],
        )
      },
    }
  },
}
