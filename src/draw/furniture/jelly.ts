import { Container } from "pixi.js"
import { JELLY_HEIGHT, JELLY_WIDTH } from "@/src/sim/furniture/jelly"
import { mix } from "../between"
import { strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { oval } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const W = JELLY_WIDTH / 2
const H = JELLY_HEIGHT

const LOBES = 7
const LOBE = (W * 2) / LOBES

/** One of the round lobes at its foot, with its middle here. */
const lobe = (x: number): number[] => {
  const half = LOBE / 2
  const top = -H * 0.44
  return [
    x - half * 0.94,
    -8,
    x - half * 1.06,
    -H * 0.16,
    x - half * 0.94,
    top,
    x - half * 0.56,
    top - 17,
    x,
    top - 24,
    x + half * 0.56,
    top - 17,
    x + half * 0.94,
    top,
    x + half * 1.06,
    -H * 0.16,
    x + half * 0.94,
    -8,
  ]
}

/** It came out of a mold: a body that is twisted, and a foot of lobes, with fruit inside. */
const glass: Glass = [
  {
    points: [
      -W - 22,
      -17,
      W + 22,
      -17,
      W + 12,
      -5,
      W * 0.7,
      0,
      -W * 0.7,
      0,
      -W - 12,
      -5,
    ],
    colors: ["#a8c4f4", "#bcd4fc"],
    light: 0.8,
    outer: 5,
    cut: strips(0, 74),
  },
  {
    points: [
      -W * 0.9,
      -H * 0.3,
      -W * 0.94,
      -H * 0.5,
      -W * 0.96,
      -H * 0.66,
      -W * 0.96,
      -H * 0.8,
      -W * 0.945,
      -H + 16,
      -W * 0.91,
      -H + 10,
      -W * 0.84,
      -H + 9,
      0,
      -H + 9,
      W * 0.84,
      -H + 9,
      W * 0.91,
      -H + 10,
      W * 0.945,
      -H + 16,
      W * 0.96,
      -H * 0.8,
      W * 0.96,
      -H * 0.66,
      W * 0.94,
      -H * 0.5,
      W * 0.9,
      -H * 0.3,
    ],
    colors: ["#4cdc98", "#6cf0b0", "#38c884"],
    light: 0.74,
    outer: 6,
    cut: strips(0.42, 50),
  },
  ...[
    [-118, -112, 17, "#ff9ad8"],
    [-34, -132, 15, "#ffc860"],
    [44, -110, 19, "#ff9ad8"],
    [134, -128, 16, "#ffc860"],
  ].map(([x, y, size, color]) => ({
    points: oval(Number(x), Number(y), Number(size)),
    colors: [String(color)],
    light: 0.9,
    outer: 4,
    cut: (px: number) => (px < Number(x) ? 0 : 1),
  })),
  // From both sides to the middle, so that the nearest lobe is whole.
  ...[0, 6, 1, 5, 2, 4, 3].map((i) => ({
    points: lobe(-W + LOBE * (i + 0.5)),
    colors: i % 2 ? ["#28b070", "#34bc7c"] : ["#3cc888", "#48d494"],
    light: 0.72,
    outer: 5,
  })),
  // Light that is caught on its shoulder
  {
    points: limb(
      [-W * 0.88, -H * 0.62, -W * 0.89, -H * 0.76, -W * 0.8, -H * 0.86],
      [3, 6, 3],
    ),
    colors: ["#ecfff4"],
    light: 1,
    outer: 1.5,
  },
  { ...lip(-W * 0.96, W * 0.96, -H + 1) },
]

/** While somebody fights there, it is as dark as a bottle, so that no foe hides in it. */
const DARK = 0.56
const BRIGHTENS = 0.02

export const jelly: FurnitureLook = {
  glasses: [glass],
  create(piece) {
    const body = createPart(glass).view
    const view = new Container({ children: [body] })
    view.position.set(piece.x, piece.y)
    let light: number | null = null
    return {
      view,
      draw(run, alpha) {
        const aim = run.rooms[run.at].foes.length > 0 ? DARK : 1
        light ??= aim
        light += Math.max(-BRIGHTENS, Math.min(BRIGHTENS, aim - light))
        body.tint = [light * light, light, light]
        const by = Math.max(
          -0.42,
          Math.min(0.3, mix(piece.wasTurn, piece.turn, alpha)),
        )
        // It trembles a little at all times, as jelly does.
        const tremble = Math.sin((run.step + alpha) * 0.21) * 0.006
        body.scale.set(1 - (by + tremble) * 0.45, 1 + by + tremble)
        body.skew.x = Math.sin((run.step + alpha) * 0.13) * 0.012 + by * 0.12
      },
    }
  },
}
