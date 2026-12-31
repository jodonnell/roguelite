import { Container } from "pixi.js"
import { BASIN } from "@/src/sim/furniture/deepBasin"
import { line, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { MILK, PLINTH } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { createSpring } from "../spring"

const W = BASIN.width / 2
const H = BASIN.height

const bowl: Glass = [
  {
    points: [
      -58,
      0,
      -50,
      -14,
      -W + 24,
      -26,
      -W,
      -H + 4,
      W,
      -H + 4,
      W - 24,
      -26,
      50,
      -14,
      58,
      0,
    ],
    colors: ["#5d6a9e", "#6a78ac", "#525e90"],
    isSharp: true,
    light: 0.72,
    outer: 5.5,
    inner: 2.6,
    cut: (x, y) =>
      Math.floor((x * (1 + (y + H) / 160) + 400) / 36) + (y > -24 ? 40 : 0),
    painted: {
      ...PLINTH,
      round: 16,
      strokes: [
        wash([-W + 10, -34, 0, -26, W - 10, -34], 12, 0.6),
        // Waves, by somebody who had only heard of them
        line([-76, -46, -62, -54, -48, -44, -34, -54, -20, -44, -6, -54], 3),
        line([6, -44, 20, -54, 34, -44, 48, -54, 62, -44, 76, -52], 3),
      ],
    },
  },
]
const water: Glass = [
  {
    points: ellipse(0, -H, W + 4, 15, 34),
    colors: ["#8c9ad0", "#98a6da"],
    light: 0.9,
    outer: 5,
    inner: 2,
    cut: fan(0, -H, 18),
    painted: { ...PLINTH, round: 5 },
  },
  {
    points: ellipse(0, -H, W - 16, 9, 30),
    colors: OPAL,
    light: 1.25,
    outer: 3.4,
    inner: 1.8,
    cut: fan(0, -H, 9),
    painted: MILK,
  },
]
const bubble: Glass = [
  {
    points: ellipse(0, 0, 13, 13, 18),
    colors: ["#cfeeff"],
    light: 1.2,
    outer: 2.6,
    painted: {
      ...MILK,
      strokes: [line([-7, -2, -4, -7, 2, -8], 3, { paint: "light" })],
    },
  },
]
/** A beam that comes out of the water, though the lamp in it must be far down. */
const beam: Glass = [
  {
    points: limb([0, -H, 0, -H - 210], [W - 26, W + 30]),
    colors: ["#9fd4ee"],
    isSharp: true,
    light: 1,
    outer: 0,
  },
]

const BUBBLES = 5
const SINK_STEPS = 170

export const deepBasin = secretLook({
  glasses: [bowl, water, bubble],
  create(piece) {
    const shine = createHalo(beam, 40)
    shine.blendMode = "add"
    const bubbles = Array.from(
      { length: BUBBLES },
      () => createPart(bubble).view,
    )
    const surface = new Container({ children: [createPart(water).view] })
    surface.pivot.y = -H
    surface.y = -H
    const view = new Container({
      children: [shine, ...bubbles, createPart(bowl).view, surface],
    })
    view.position.set(piece.x, piece.y)
    const splash = createSpring(0, { stiffness: 0.1, damping: 0.9 })
    return {
      view,
      step: () => void splash.step(0),
      told({ what }) {
        if (what === "splashes") splash.kick(0.16)
      },
      draw({ step }, alpha) {
        const time = step + alpha + piece.id * 31
        bubbles.forEach((one, i) => {
          // They sink. It is only the direction that is wrong with them.
          const age = (time / SINK_STEPS + i / BUBBLES) % 1
          one.position.set(
            Math.sin(i * 2.7 + 0.4) * (W - 44) + Math.sin(time / 23 + i) * 6,
            -H - 190 * (1 - age) ** 1.4 + 8,
          )
          one.scale.set((0.5 + ((i * 7) % 5) * 0.12) * (1 - age * 0.3))
          one.alpha = Math.min(1, age * 5, (1 - age) * 9)
        })
        surface.scale.set(1, 1 + splash.now() * 2)
        shine.tint = opalTint(time)
        shine.alpha = 0.2 + 0.05 * Math.sin(time / 31)
      },
      lights: () => [
        opalLight(piece.x, piece.y - H - 30, 0.5, piece.steps, 380),
      ],
    }
  },
})
