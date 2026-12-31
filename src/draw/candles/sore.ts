import { Container } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import { NO_LEAD } from "../foes/pieces"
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
const temper: Glass = [
  {
    points: [
      -30, 6, -40, -26, -26, -52, -20, -30, -8, -84, 4, -40, 14, -70, 22, -34,
      34, -54, 40, -20, 28, 6, 0, 12,
    ],
    colors: ["#ffb03a", "#ffcf4a", "#ff9a2e"],
    light: 1.6,
    outer: NO_LEAD,
    cut: (x) => Math.floor((x + 40) / 20),
  },
]
const PUFFS = 4
const PUFF_STEPS = 32

/** Flames behind those who take it badly, and steam from both of their ears. */
export const createTempers = () => {
  const crowd = createCrowd([temper, steam])
  const show = (foe: Foe, step: number, alpha: number) => {
    const { x, y } = placeOf(foe, alpha)
    const { width, height, id } = foe
    const flicker = Math.sin(step / 3 + id)
    crowd.put(temper, {
      x,
      y: y - height * 0.45,
      wide: (width / 80) * (1.2 - flicker * 0.05),
      high: (height / 84) * (1.1 + flicker * 0.12),
      alpha: 0.75,
    })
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
