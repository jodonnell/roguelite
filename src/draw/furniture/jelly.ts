import { Container } from "pixi.js"
import { JELLY_HEIGHT, JELLY_WIDTH } from "@/src/sim/furniture/jelly"
import { mix } from "../between"
import { shards } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { oval } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const W = JELLY_WIDTH / 2
const H = JELLY_HEIGHT

/** Three rounds of it, each paler than the one below, with fruit inside. */
const glass: Glass = [
  {
    points: [
      -W - 6,
      0,
      -W,
      -H * 0.3,
      -W * 0.93,
      -H * 0.36,
      W * 0.93,
      -H * 0.36,
      W,
      -H * 0.3,
      W + 6,
      0,
    ],
    colors: ["#3fa86a", "#4ab878", "#359a62"],
    isSharp: true,
    light: 0.68,
    outer: 6,
    cut: shards(84, 4),
  },
  {
    points: [
      -W * 0.96,
      -H * 0.34,
      -W * 0.94,
      -H * 0.62,
      -W * 0.88,
      -H * 0.68,
      W * 0.88,
      -H * 0.68,
      W * 0.94,
      -H * 0.62,
      W * 0.96,
      -H * 0.34,
    ],
    colors: ["#5ac890", "#66d49c", "#4fbc84"],
    isSharp: true,
    light: 0.72,
    outer: 6,
    cut: shards(78, 9),
  },
  {
    points: [
      -W * 0.92,
      -H * 0.66,
      -W * 0.92,
      -H + 12,
      W * 0.92,
      -H + 12,
      W * 0.92,
      -H * 0.66,
    ],
    colors: ["#8ae0b0", "#98e8bc", "#7cd6a6"],
    isSharp: true,
    light: 0.76,
    outer: 6,
    cut: shards(72, 2),
  },
  ...[
    [-128, -40, 22],
    [-30, -76, 18],
    [92, -46, 25],
    [140, -104, 15],
    [-92, -118, 16],
    [34, -126, 20],
  ].map(([x, y, size]) => ({
    points: oval(x, y, size),
    colors: ["#d8a0e0", "#f0c070"],
    light: 0.86,
    outer: 4,
    cut: (px: number) => (px < x ? 0 : 1),
  })),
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
