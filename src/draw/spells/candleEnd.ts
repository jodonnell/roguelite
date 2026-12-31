import { Container, Graphics } from "pixi.js"
import { eyes } from "../foes/pieces"
import { drawArc } from "../glass/arcs"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { glowing, popIn, type SpellLook } from "./look"

const LIGHT = ["#fff3cf", "#ffd76a", "#ffe9a8"]
const VIOLET = ["#a98aff", "#7c5cf0"]
const GATHERING_STEPS = 24
const FLARING_STEPS = 16

/** Not much is left of it, and it means to make the most of that. */
const stub = (y: number): Shape[] => [
  {
    points: ellipse(0, y + 2, 34, 8),
    colors: ["#8a6ae0", "#b8a0ff"],
    light: 1.1,
    outer: 4,
    cut: (x) => (x < 8 ? 0 : 1),
  },
  {
    points: [
      -19,
      y,
      -20,
      y - 18,
      -17,
      y - 31,
      -6,
      y - 27,
      6,
      y - 32,
      18,
      y - 28,
      20,
      y - 12,
      24,
      y - 2,
      19,
      y + 2,
    ],
    colors: ["#fff3cf", "#f5dca8"],
    light: 1.15,
    outer: 4,
    cut: (x) => (x < 6 ? 0 : 1),
  },
  ...eyes(
    {
      at: [
        [-7, y - 14],
        [8, y - 14],
      ],
      size: 5.5,
    },
    "angry",
  ),
]
/** Its foot is at 0, 0. */
const flame: Glass = [
  {
    points: [-11, -2, -14, -16, -6, -30, 1, -50, 8, -30, 15, -14, 11, -1, 0, 3],
    colors: ["#ffd76a"],
    light: 1.8,
    outer: 3.4,
  },
  {
    points: [-6, 0, -7, -10, 0, -24, 7, -9, 6, 0, 0, 2],
    colors: VIOLET,
    light: 1.7,
    outer: 1.4,
  },
]
const candle: Glass = [
  ...stub(0),
  {
    points: limb([1, -28, 2, -38], [1.8, 1.6]),
    colors: ["#2b1a3a"],
    light: 0.4,
    outer: 0.8,
  },
]
const emblem: Glass = [
  ...stub(36),
  ...flame.map((shape) => ({
    ...shape,
    points: shape.points.map((value, i) => (i % 2 ? value + 5 : value)),
  })),
]

/** Over the head of the hero, who has to do without a hand for it. */
const OVER = 34

export const candleEnd: SpellLook = {
  emblem,
  colors: [...LIGHT, ...VIOLET],
  light: [1, 0.82, 0.5],
  pictures: [candle, flame],
  create({ height }) {
    const fire = glowing(flame, "#ffd76a")
    const inner = new Container({
      children: [fire, glowing(candle, "#ffe9a8", 14)],
    })
    fire.y = -35
    const light = new Graphics()
    return {
      view: new Container({ children: [light, inner] }),
      draw({ look, reach }, time) {
        light.clear()
        const y = -height / 2
        inner.visible = look === "wick"
        if (look === "wick") {
          const part = Math.min(1, time / GATHERING_STEPS)
          inner.y = -height - OVER - 10 * part
          inner.scale.set(0.8 * popIn(time, 7))
          const flicker = Math.sin(time * 1.1) * 0.12
          fire.scale.set(0.7 + part * 0.6 - flicker, 0.6 + part * 1.1 + flicker)
          // It is seen how far it will get, and light comes in from there.
          drawArc(light, {
            x: 0,
            y,
            inner: reach - 6,
            outer: reach + 4,
            from: time * 0.02,
            to: time * 0.02 + Math.PI * 2,
            count: Math.round(reach / 13),
            filled: 0.3 + 0.35 * part,
            colors: LIGHT,
            alpha: 0.3 + 0.6 * part,
            lead: 2,
          })
          for (let i = 0; i < 10; i += 1) {
            const way = i * 0.63 + (i % 3)
            const near = (time / 14 + i * 0.37) % 1
            const far = reach * (1 - near) * 0.9
            const [px, py] = [Math.cos(way) * far, y + Math.sin(way) * far]
            const size = 3 + 6 * near
            light
              .poly([
                px,
                py - size,
                px + size,
                py,
                px,
                py + size,
                px - size,
                py,
              ])
              .fill({ color: LIGHT[i % 3], alpha: 0.9 * near })
          }
          return
        }
        // Rays of glass, out to where it burns and no further.
        const part = Math.min(1, time / FLARING_STEPS)
        // All of it burns at once, so it is nearly there from the start.
        const out = 0.82 + 0.18 * (1 - (1 - Math.min(1, part * 2.6)) ** 3)
        const fade = 1 - part ** 2
        const rays = Math.max(12, Math.round(reach / 15) * 2)
        light.circle(0, y, reach * out)
        light.fill({ color: "#ffe9a8", alpha: 0.2 * fade ** 2 })
        drawArc(light, {
          x: 0,
          y,
          inner: reach * out * (0.35 + 0.5 * part),
          outer: reach * out * (0.35 + 0.5 * part) + reach * 0.3 * (1 - part),
          from: 0.2,
          to: 0.2 + Math.PI * 2,
          count: rays / 2,
          filled: 0.7 * fade,
          colors: VIOLET,
          alpha: fade,
        })
        for (let i = 0; i < rays; i += 1) {
          const way = (i / rays) * Math.PI * 2 + 0.1
          const tip = reach * out * (i % 2 ? 1 : 0.84)
          const root = tip * (0.25 + 0.6 * part)
          const wide = ((Math.PI * 2) / rays) * 0.42 * fade
          const middle = (tip + root) / 2
          const at = (far: number, off: number) => [
            Math.cos(way + off) * far,
            y + Math.sin(way + off) * far,
          ]
          light
            .poly([
              ...at(root, 0),
              ...at(middle, wide),
              ...at(tip, 0),
              ...at(middle, -wide),
            ])
            .fill({ color: LIGHT[i % 3], alpha: Math.min(1, fade * 1.4) })
            .stroke({ color: "#2b2433", width: 3 * fade, join: "bevel" })
        }
      },
    }
  },
}
