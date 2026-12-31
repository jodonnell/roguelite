import { Container, Graphics } from "pixi.js"
import { MOON_REACH, MOON_STEPS } from "@/src/sim/trinkets/moon"
import { line, ring } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { INK } from "../look"
import { comeAndGo, type TrinketLook } from "./look"

const PALE = "#d8f0ff"
const COLORS = ["#a8d8ff", PALE, "#8ab8ff"]

const crescent: Glass = [
  {
    points: [
      10, -30, -12, -27, -28, -10, -28, 11, -13, 27, 10, 30, 24, 20, 6, 15, -3,
      0, 5, -15, 24, -20,
    ],
    colors: ["#a8d4ff"],
    light: 1.4,
    outer: 5,
    painted: {
      deep: "#4a5cd8",
      high: "#ffffff",
      round: 12,
      strokes: [
        line(ring(-15, 5, 4), 2, { width: [2], strength: 0.6 }),
        line(ring(-9, -14, 3), 2, { width: [2], strength: 0.6 }),
      ],
    },
  },
  {
    points: [17, -12, 20, -3, 29, 0, 20, 3, 17, 12, 14, 3, 5, 0, 14, -3],
    colors: ["#ffe880"],
    isSharp: true,
    light: 1.6,
    outer: 3,
    painted: { deep: "#e09030", high: "#ffffe0" },
  },
]

/** Panes that are drawn in from as far as it draws foes. */
const PANES = 26
const PANE_STEPS = 48

const drawPanes = (g: Graphics, age: number, much: number) => {
  g.clear()
  for (let i = 0; i < PANES; i += 1) {
    const part = ((age + (i * PANE_STEPS) / PANES) % PANE_STEPS) / PANE_STEPS
    const away = 44 + (MOON_REACH - 44) * (1 - part) ** 1.7
    // Each comes round a little as it comes in.
    const way = i * 2.4 + part * 1.5
    const wide = 5 + 9 * (1 - part)
    const long = 12 + 16 * (1 - part)
    const [cos, sin] = [Math.cos(way), Math.sin(way)]
    const at = (along: number, aside: number) => [
      cos * (away + along) - sin * aside,
      sin * (away + along) + cos * aside,
    ]
    g.poly([
      ...at(long, 0),
      ...at(0, wide / 2),
      ...at(-long, 0),
      ...at(0, -wide / 2),
    ])
      .fill({ color: COLORS[i % 3], alpha: Math.min(1, part * 4) * much * 0.8 })
      .stroke({ color: INK, width: 2, alpha: Math.min(1, part * 4) * much })
  }
}

export const moon: TrinketLook = {
  glass: crescent,
  colors: COLORS,
  spin: 0.16,
  lies: {
    pictures: [],
    create() {
      const panes = new Graphics()
      const halo = createHalo(crescent, 60)
      halo.tint = "#a8d8ff"
      const body = new Container({
        children: [halo, createPart(crescent).view],
      })
      return {
        view: new Container({ children: [panes, body] }),
        draw(_, age) {
          const big = comeAndGo(age, MOON_STEPS, 8, 24)
          drawPanes(panes, age, big)
          body.scale.set((1.45 + Math.sin(age * 0.12) * 0.07) * big)
          body.rotation = Math.sin(age * 0.05) * 0.3
          halo.alpha = 0.6
        },
      }
    },
  },
}
