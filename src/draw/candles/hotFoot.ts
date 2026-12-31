import { Container } from "pixi.js"
import { BURNS_AT, FLAME_REACH, WARM_FROM } from "@/src/sim/candles/hotFoot"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import type { Glass } from "../glass/paintPart"
import { preloadGlass } from "../glass/part"
import { DANGER, withHalo } from "../shots/shotView"

/** Hot panes in the floor, as wide as the flame will be. */
const coals: Glass = [
  {
    points: [
      -FLAME_REACH,
      0,
      -FLAME_REACH + 8,
      -9,
      FLAME_REACH - 8,
      -9,
      FLAME_REACH,
      0,
      FLAME_REACH - 8,
      7,
      -FLAME_REACH + 8,
      7,
    ],
    colors: ["#ff8a2e", "#ffb03a", "#ff6a2a"],
    isSharp: true,
    light: 1.6,
    outer: 3.5,
    cut: (x) => Math.floor((x + FLAME_REACH) / 25),
  },
]
const tongue: Glass = [
  {
    points: [-10, 2, -11, -12, -3, -26, 2, -44, 7, -24, 12, -11, 10, 2],
    colors: ["#ff7a2e"],
    light: 1.7,
    outer: 3.4,
  },
  {
    points: [-4, 1, -5, -8, 1, -22, 5, -8, 4, 1],
    colors: ["#ffe27a"],
    light: 1.8,
    outer: 1,
  },
]
const TONGUES = [-58, -30, 0, 30, 58]

/** The floor under who stands still: warm, hot, and then it burns. */
export const createHotFoot = () => {
  preloadGlass([coals, tongue])
  const floor = withHalo(coals, DANGER)
  const tongues = TONGUES.map(() => withHalo(tongue, DANGER))
  const view = new Container({ children: [floor, ...tongues] })
  return {
    view,
    draw(run: Run, alpha: number) {
      const { candles, step } = run
      const part = (candles.heat - WARM_FROM) / (BURNS_AT - WARM_FROM)
      view.visible = part > 0
      if (!view.visible) return
      const { x, y } = placeOf(run.hero, alpha)
      view.position.set(x, y)
      floor.alpha = Math.min(1, part * 1.6) * (0.85 + 0.15 * Math.sin(step / 3))
      floor.scale.x = Math.min(1, 0.5 + part)
      tongues.forEach((one, i) => {
        // They come up from the outside, as if they closed in.
        const late = 0.25 + 0.12 * (2 - Math.abs(i - 2))
        const grown = Math.max(0, Math.min(1, (part - late) / (1 - late)))
        const flicker = 1 + Math.sin(step / 3 + i * 2) * 0.2
        one.visible = grown > 0
        one.x = TONGUES[i]
        one.scale.set(0.6 + grown * 0.4, grown * 0.9 * flicker)
      })
    },
  }
}
