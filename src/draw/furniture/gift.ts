import { Container } from "pixi.js"
import { giftHere } from "@/src/sim/furniture/gift"
import type { Gift } from "@/src/sim/hidden/lore"
import { line, ring, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { GILT, MILK } from "../secrets/paint"
import { opalLight, opalTint } from "../secrets/opal"
import type { FurnitureLook } from "./figure"

const slipper = (x: number): Glass => [
  {
    points: [
      x - 30,
      14,
      x - 32,
      -2,
      x - 18,
      -10,
      x - 2,
      -4,
      x + 8,
      -14,
      x + 24,
      -10,
      x + 32,
      4,
      x + 28,
      14,
    ],
    colors: ["#c85c7c", "#dc7490", "#f4d8c0"],
    light: 1.05,
    outer: 4,
    inner: 1.8,
    cut: (px, y) => (y < -1 && px < x - 2 ? 2 : px < x + 8 ? 0 : 1),
    painted: MILK,
  },
  {
    // Ears. They were a present.
    points: limb([x + 14, -10, x + 8, -26, x + 12, -34], [5, 5, 2]),
    colors: ["#f4d8c0"],
    light: 1.05,
    outer: 3,
    painted: MILK,
  },
]

/** The three things that he misses. Their middle is at 0, 0. */
export const giftGlass: Readonly<Record<Gift, Glass>> = {
  slippers: [...slipper(-18), ...slipper(22)],
  spectacles: [
    ...[-22, 22].map((x) => ({
      points: limb(ring(x, 0, 18, 18, 0, Math.PI * 2), [3.4]),
      colors: ["#ffd564"],
      isSharp: true,
      light: 1.15,
      outer: 3,
      painted: GILT,
    })),
    ...[-22, 22].map((x) => ({
      points: ellipse(x, 0, 14, 14, 18),
      colors: ["#c4ecff"],
      light: 1.15,
      outer: 0,
      painted: {
        strokes: [line([x - 7, 4, x + 4, -7], 3, { paint: "light" as const })],
      },
    })),
    {
      points: limb([-6, -3, 0, -7, 6, -3], [3]),
      colors: ["#ffd564"],
      light: 1.1,
      outer: 2.6,
    },
  ],
  tea: [
    {
      points: [-26, -12, 26, -12, 22, 10, 10, 20, -10, 20, -22, 10],
      colors: ["#e8f0ff", "#8cb0e8", "#d4e0f8"],
      light: 1.06,
      outer: 4,
      inner: 1.8,
      cut: fan(0, -30, 13),
      painted: { ...MILK, strokes: [wash([-10, 12, 0, 14, 10, 12], 7, 0.4)] },
    },
    {
      points: limb([25, -7, 38, -6, 36, 6, 22, 8], [3.4]),
      colors: ["#e8f0ff"],
      light: 1.04,
      outer: 3,
    },
    {
      points: ellipse(0, -12, 25, 6, 20),
      colors: ["#d89850"],
      light: 1.15,
      outer: 3.4,
      painted: MILK,
    },
  ],
}
const GIFTS = Object.keys(giftGlass) as Gift[]
/** It hangs a little over the ground. */
const OVER = 46

export const gift: FurnitureLook = {
  glasses: Object.values(giftGlass),
  create(piece, run) {
    const views = GIFTS.map((name) => {
      const shine = createHalo(giftGlass[name], 34)
      shine.blendMode = "add"
      const view = new Container({
        children: [shine, createPart(giftGlass[name]).view],
      })
      view.position.set(piece.x, piece.y - OVER)
      return { name, view, shine }
    })
    let shown = giftHere(run)
    const view = new Container({ children: views.map((one) => one.view) })
    return {
      view,
      step: (now) => void (shown = giftHere(now) ?? shown),
      draw({ step }, alpha) {
        const time = step + alpha
        const isFound = piece.state === "found"
        const age = isFound ? (piece.steps + alpha) / 60 : 0
        for (const { name, view: one, shine } of views) {
          one.visible = name === shown && age < 1
          one.y = piece.y - OVER + Math.sin(time / 30) * 6 - age * 120
          one.scale.set(1.15 + age * 0.7)
          one.alpha = Math.min(1, (1 - age) * 3)
          shine.tint = opalTint(time)
          shine.alpha = 0.5 + 0.14 * Math.sin(time / 22)
        }
      },
      lights: () =>
        shown && piece.state !== "found"
          ? [opalLight(piece.x, piece.y - OVER, 0.6, piece.steps, 260)]
          : [],
    }
  },
}
