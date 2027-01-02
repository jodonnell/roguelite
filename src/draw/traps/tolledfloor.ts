import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import { PANE as CELLS } from "@/src/sim/traps/tolledfloor"
import { farOf } from "@/src/sim/traps/trap"
import { clamp01 } from "../between"
import { disc, eyes, NIGHT } from "../foes/pieces"
import { createHalo } from "../glass/halo"
import { box as rect, ellipse } from "../glass/shapes"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { INK } from "../look"
import { drawRope, redHalo, type TrapLook, warningOf } from "./figure"
import { drawCrumbs } from "../danger/tells"

/** How long a pane is, and how thick. */
const PANE = CELLS * CELL
const THICK = 24

/** Told apart by their shapes too: one is all rings, and the other all points. */
const ringAt = (x: number, y: number, r: number): Shape[] => [
  disc(x, y, r, r, "#e8f6ff", { light: 1.35, outer: 3 }),
  disc(x, y, r * 0.5, r * 0.5, "#2a6ae0", { light: 1.1, outer: 2 }),
]
const pointAt = (x: number, y: number, r: number): Shape[] => [
  {
    points: [x, y - r, x + r * 1.1, y, x, y + r, x - r * 1.1, y],
    colors: ["#fff6c8", "#ffe27a"],
    isSharp: true,
    light: 1.4,
    outer: 3,
    cut: (px) => (px < x ? 0 : 1),
  },
]
const KINDS = [
  { colors: ["#3f86f4", "#2f70e0", "#5a9cff"], sign: ringAt },
  { colors: ["#4fc85a", "#3fb04c", "#74dc6a"], sign: pointAt },
] as const

const pane = ({ colors, sign }: (typeof KINDS)[number]): Glass => [
  {
    points: rect(1, 1, PANE - 2, THICK),
    colors,
    isSharp: true,
    light: 1.1,
    outer: 5,
    cut: (x) => Math.floor(x / 45),
  },
  {
    points: rect(1, 1, PANE - 2, 6),
    colors: ["#ffffff"],
    isSharp: true,
    light: 1.1,
    outer: 2,
  },
  ...[1, 2, 3].flatMap((i) => sign((i * PANE) / 4, THICK / 2 + 4, 8)),
]
const panes = KINDS.map(pane)

/** The bell, with a window in it that shows what color it thinks of. */
const bell: Glass = [
  disc(0, -58, 12, 12, "#e39a35", { outer: 5 }),
  {
    points: [
      -20, -50, 20, -50, 34, -22, 40, 20, 58, 44, 0, 52, -58, 44, -40, 20, -34,
      -22,
    ],
    colors: ["#e39a35", "#ffcf4a", "#f0b43c"],
    light: 1,
    outer: 6,
    cut: (x, y) => (x < -15 ? 0 : x < 16 ? 1 : 2) + (y < 24 ? 0 : 3),
  },
  ...eyes(
    {
      at: [
        [-13, -24],
        [14, -24],
      ],
      size: 9,
    },
    "tired",
  ),
]
const thought = KINDS.map(({ colors, sign }): Glass => [
  {
    points: ellipse(0, 14, 27, 24, 16),
    colors,
    light: 1.5,
    outer: 4.5,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < 14 ? 0 : 2),
  },
  ...sign(0, 14, 13),
])
const clapper: Glass = [
  disc(0, 62, 15, 15, "#b8703a", { outer: 5, cut: (x) => (x < 0 ? 0 : 1) }),
  {
    points: rect(-4, 40, 8, 14),
    colors: [NIGHT],
    isSharp: true,
    light: 0.5,
    outer: 2,
  },
]

const CRUMBS = ["#d8ecff", "#8fb0e8"]

export const tolledfloor: TrapLook = {
  glasses: [...panes, bell, ...thought, clapper],
  splinters: ["#d8ecff", "#ffe27a", "#5a9cff"],
  create(trap, ceiling) {
    const { box } = trap
    const crumbs = new Graphics()
    const floor = Array.from(
      { length: Math.round((box.right - box.left) / PANE) },
      (_, i) => {
        const kind = i % 2
        const halo = redHalo(panes[kind])
        const view = new Container({
          children: [halo, createPart(panes[kind]).view],
        })
        // They open like the two halves of a gate, to the left and to the right.
        const side = i % 4 < 2 ? -1 : 1
        const hinge = box.left + (i + (side < 0 ? 0 : 1)) * PANE
        view.pivot.set(side < 0 ? 0 : PANE, THICK / 2)
        view.position.set(hinge, box.top + THICK / 2)
        return { view, halo, kind, side, hinge, x: box.left + (i + 0.5) * PANE }
      },
    )
    const far = farOf(trap)
    const minds = thought.map((glass) => createPart(glass).view)
    const glows = thought.map((glass, i) => {
      const glow = createHalo(glass)
      glow.tint = KINDS[i].colors[2]
      return glow
    })
    const tongue = createPart(clapper).view
    const body = new Container({
      children: [tongue, createPart(bell).view, ...glows, ...minds],
      pivot: { x: 0, y: -66 },
      x: far.x,
      y: far.y - 66,
    })
    const rope = new Graphics()
    drawRope(rope, far.x, ceiling(far.x, far.y), far.y - 70)
    /** What the panes hang on, as trapdoors do. */
    const rail = new Graphics()
    for (const [color, width] of [
      [INK, 9],
      ["#7a6a9a", 3],
    ] as const) {
      const y = box.top + THICK / 2
      rail.moveTo(box.left, y).lineTo(box.right, y).stroke({ color, width })
    }
    const hinges = new Graphics()
    for (const { hinge } of floor) {
      hinges.circle(hinge, box.top + THICK / 2, 9)
    }
    hinges.fill("#ffcf4a").stroke({ color: INK, width: 4 })
    let swing = 0
    let before = 0
    return {
      view: new Container({
        children: [
          crumbs,
          rail,
          ...floor.map(({ view }) => view),
          hinges,
          ...(trap.plan.far ? [rope, body] : []),
        ],
      }),
      draw(now, at, time) {
        const passed = Math.max(0, Math.min(3, time - before))
        before = time
        const { mood, moodSteps } = now
        const warned = warningOf(now)
        const wanted = mood === "strike" ? 0.5 : warned * 0.34
        swing += (wanted - swing) * (1 - 0.93 ** passed)
        body.rotation =
          Math.sin(time / 7.5) * swing + Math.sin(time / 41) * 0.02
        tongue.rotation = -Math.sin(time / 7.5 - 0.7) * swing * 0.9
        minds.forEach((mind, i) => (mind.visible = i === at))
        glows.forEach((glow, i) => {
          glow.alpha = i === at ? 0.45 + 0.55 * warned : 0
        })
        floor.forEach(({ view, halo, kind, side }, i) => {
          const isGoing = kind === at
          let open = 0
          if (isGoing && warned > 0) {
            open = 0.03 + (0.11 + Math.sin(time * 2.4 + i) * 0.03) * warned
          }
          if (isGoing && mood === "strike") {
            // It falls open, and swings on its hinge until it comes to rest.
            const fall = Math.min(1, (moodSteps / 9) ** 2)
            const sway = Math.exp(-moodSteps / 16) * Math.sin(moodSteps / 4.2)
            open = (Math.PI / 2) * (fall - 0.16 * sway)
          }
          if (isGoing && mood === "rest") {
            open = (Math.PI / 2) * clamp01(1 - moodSteps / 8) ** 2
          }
          view.rotation = open * -side
          view.alpha = 1 - 0.45 * clamp01(open * 1.5 - 0.3)
          halo.alpha = isGoing ? warned : 0
        })
        crumbs.clear()
        if (warned === 0) return
        // Crumbs fall out from under each pane that goes.
        for (const { kind, x } of floor)
          if (kind === at)
            drawCrumbs(
              crumbs,
              {
                left: x - PANE / 2 + 6,
                right: x + PANE / 2 - 6,
                top: box.top + THICK,
                bottom: box.top + THICK + 170,
              },
              warned,
              time + x,
              CRUMBS,
            )
      },
    }
  },
}
