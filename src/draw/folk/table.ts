import { Container, Graphics } from "pixi.js"
import { fan, strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { brushed } from "./brushed"

const WIDE = 1180
const HIGH = 62
const CLOTH = ["#f4ecff", "#e2d8f8", "#fff6ea"]

const cloth: Glass = [
  brushed(
    [
      -WIDE / 2,
      -HIGH,
      WIDE / 2,
      -HIGH,
      ...Array.from({ length: 21 }, (_, i) => [
        WIDE / 2 + 6 - (i * (WIDE + 12)) / 20,
        i % 2 ? -2 : -12,
      ]).flat(),
    ],
    CLOTH,
    {
      cut: (x, y) => Math.floor((x + 900) / 59) * 2 + (y < -HIGH + 14 ? 1 : 0),
      isSharp: true,
      light: 1.02,
      outer: 5,
      inner: 2.6,
    },
  ),
  ...[-WIDE / 2 + 40, WIDE / 2 - 40].map((x) =>
    brushed(box(x - 8, -14, 16, 14), "#a8643c", { outer: 4, light: 0.9 }),
  ),
]
/** It wobbles, and somebody has bet on it. */
const pudding: Glass = [
  brushed(
    [-34, 0, -30, -30, -18, -48, 0, -54, 18, -48, 30, -30, 34, 0],
    ["#ff9ad8", "#ffb4e4", "#e884c4"],
    { cut: fan(0, 8, 13), light: 1.3, outer: 4, inner: 2 },
  ),
  brushed(ellipse(0, -58, 7, 7), "#ffd45a", { outer: 3, light: 1.4 }),
  brushed(ellipse(0, 1, 46, 6), "#e8f4ff", { outer: 3.4, light: 1.2 }),
]
const tureen: Glass = [
  brushed(
    [-40, -32, 40, -32, 32, -6, 16, 0, -16, 0, -32, -6],
    ["#5a98f0", "#6eaaff"],
    { cut: strips(0, 20), light: 1.15, outer: 4, inner: 2 },
  ),
  brushed([-42, -32, -20, -48, 20, -48, 42, -32], ["#7ab4ff", "#5a98f0"], {
    cut: strips(0, 24),
    light: 1.2,
    outer: 4,
    inner: 2,
  }),
  brushed(ellipse(0, -53, 7, 6), "#ffd45a", { outer: 3, light: 1.3 }),
]
const candles: Glass = [
  brushed(limb([0, 0, 0, -30], [5, 4]), "#ffd45a", { outer: 3.4 }),
  brushed(
    limb([-26, -44, -24, -30, 0, -26, 24, -30, 26, -44], [4]),
    "#ffd45a",
    {
      outer: 3.4,
    },
  ),
  ...[-26, 0, 26].map((x) =>
    brushed(box(x - 5, x ? -66 : -62, 10, x ? 22 : 34), "#fff6ea", {
      outer: 3,
      light: 1.3,
    }),
  ),
  brushed(ellipse(0, 0, 18, 5), "#ffd45a", { outer: 3 }),
]
const pie: Glass = [
  brushed(
    [-40, -4, -34, -20, 0, -28, 34, -20, 40, -4],
    ["#e8a04a", "#ffbc62"],
    {
      cut: fan(0, 10, 11),
      light: 1.2,
      outer: 4,
      inner: 2.2,
    },
  ),
  brushed(ellipse(0, -1, 46, 6), "#c8d4f0", { outer: 3.4 }),
]

/** They stand between the guests, so that no face is hidden. */
const DISHES: readonly (readonly [Glass, number])[] = [
  [candles, -360],
  [pie, -180],
  [tureen, 0],
  [pudding, 180],
  [candles, 360],
]

/** The table that all of them sit at in the end. It hides their feet. */
export const createTable = () => {
  const dishes = DISHES.map(([glass, x]) =>
    Object.assign(createPart(glass).view, { x, y: -HIGH }),
  )
  const flames = new Graphics()
  const view = new Container({
    children: [...dishes, createPart(cloth).view, flames],
    visible: false,
  })
  return {
    view,
    draw([left, right]: readonly [number, number], y: number, now: number) {
      view.position.set((left + right) / 2, y)
      const wobble = Math.sin(now * 0.21) * Math.max(0, Math.sin(now * 0.017))
      dishes[3].skew.x = 0.13 * wobble
      flames.clear()
      for (const [glass, x] of DISHES) {
        if (glass !== candles) continue
        for (const by of [-26, 0, 26]) {
          const lean = 2.4 * Math.sin(now * 0.13 + x + by)
          const foot = -HIGH - (by ? 66 : 62)
          flames
            .circle(x + by, foot - 9, 21)
            .fill({ color: "#ffd98a", alpha: 0.13 })
            .poly([
              x + by - 5,
              foot - 5,
              x + by + lean,
              foot - 24,
              x + by + 5,
              foot - 5,
              x + by,
              foot,
            ])
            .fill("#fff0b0")
        }
      }
    },
  }
}
