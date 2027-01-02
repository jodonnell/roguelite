import { Container } from "pixi.js"
import type { Glass } from "../glass/paintPart"
import { DANGER } from "../danger/hot"
import { SCALE, type ShotView, shotGlass } from "./shotView"

const SHIVER_STEPS = 16

/** One that falls out of the candelabra, wax and all. It burns at its lower end. */
export const candleGlass: Glass = [
  {
    points: [0, 66, -15, 40, -14, 20, 0, 8, 14, 20, 15, 40],
    colors: ["#ffb03a", "#ffcf4a"],
    light: 1.7,
    outer: 4,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  {
    points: [0, 52, -6, 36, 0, 20, 6, 36],
    colors: ["#fff6c8"],
    light: 1.9,
    outer: 1,
  },
  {
    points: [
      -15, 14, -15, -36, -8, -42, 8, -42, 15, -36, 15, 14, 9, 20, 4, 12, -3, 21,
      -8, 13,
    ],
    colors: ["#fff3dc", "#ffe2b8", "#fff8ec"],
    light: 1.2,
    cut: (_, y) => Math.floor((y + 42) / 18),
    outer: 5,
  },
]

export const candleShot = (): ShotView => {
  const candle = shotGlass(candleGlass, DANGER)
  return {
    view: new Container({ children: [candle] }),
    draw({ waits = 0 }, age) {
      const left = waits - age
      const isHanging = left > 0
      const isComing = left < SHIVER_STEPS
      candle.rotation = isHanging && isComing ? Math.sin(age * 1.8) * 0.14 : 0
      const grown = Math.min(1, age / 8)
      candle.scale.set(SCALE * grown, SCALE * grown * (isHanging ? 1 : 1.14))
    },
  }
}
