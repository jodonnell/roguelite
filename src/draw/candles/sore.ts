import { Container } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import type { Glass } from "../glass/paintPart"
import { createCrowd } from "../things/crowd"

/** What comes out of the ears of somebody who can't lose. */
const steam: Glass = [
  {
    points: [
      -16, 6, -20, -6, -10, -15, 2, -19, 14, -14, 20, -2, 13, 9, 2, 13, -8, 12,
    ],
    colors: ["#ffffff", "#ffeec4"],
    light: 1.3,
    outer: 3,
    cut: (x) => (x < 1 ? 0 : 1),
  },
]
/** One tongue of flame, from its foot up: they stand in a row, each of its own height. */
const tongue: Glass = [
  {
    points: [
      -15, 4, -22, -20, -13, -44, -3, -56, 1, -84, 13, -52, 21, -26, 14, 4,
    ],
    colors: ["#ff9a2e", "#ffb93a", "#ffd45e"],
    light: 1.5,
    outer: 4,
    cut: (_, y) => (y > -18 ? 2 : y > -46 ? 1 : 0),
  },
]
const TONGUES_APART = 30
const PUFFS = 4
const PUFF_STEPS = 32

/** Flames behind those who take it badly, and steam from both of their ears. */
export const createTempers = () => {
  const crowd = createCrowd([tongue, steam])
  const show = (foe: Foe, step: number, alpha: number) => {
    const { x, y } = placeOf(foe, alpha)
    const { width, height, id } = foe
    const count = Math.max(3, Math.round(width / TONGUES_APART))
    for (let i = 0; i < count; i += 1) {
      const aside = (i + 0.5) / count - 0.5
      const flicker = Math.sin(step / 4 + id + i * 2.4)
      const high = 1.05 - Math.abs(aside) * 0.9 + (i % 2) * 0.22
      crowd.put(tongue, {
        x: x + aside * width * 1.06,
        y: y - height * (0.72 - Math.abs(aside) * 0.55),
        wide: 1 - flicker * 0.06,
        high: high + flicker * 0.1,
        angle: aside * 0.7 + flicker * 0.05,
      })
    }
    for (let i = 0; i < PUFFS; i += 1) {
      const age = (step + (i * PUFF_STEPS) / PUFFS) % PUFF_STEPS
      const side = i % 2 === 0 ? 1 : -1
      const part = age / PUFF_STEPS
      const size = 0.35 + part * 0.75
      crowd.put(steam, {
        x: x + side * (width * 0.36 + part * 46),
        y: y - height * 0.9 - part * 34,
        wide: size,
        high: size,
        alpha: 1 - part,
      })
    }
  }
  return {
    view: new Container({ children: [crowd.view] }),
    draw(run: Run, alpha: number) {
      for (const foe of run.rooms[run.at].foes) {
        if (foe.isSore) show(foe, run.step, alpha)
      }
      crowd.finish()
    },
  }
}
