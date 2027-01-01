import { Container } from "pixi.js"
import { COMES_BACK, WARNS_FOR } from "@/src/sim/candles/backtalker"
import type { Echo } from "@/src/sim/candles/candles"
import type { HeroName } from "@/src/sim/heroes"
import type { Run } from "@/src/sim/state"
import { NO_LEAD } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { preloadGlass } from "../glass/part"
import { drawHero } from "../hero"
import { DANGER } from "../danger/hot"
import { withHalo } from "../shots/shotView"

/** The blow, as wide and as high as 100, from the back to the right. */
const blade: Glass = [
  {
    points: [
      -46, -48, -10, -50, 26, -36, 46, -8, 50, 14, 40, 40, 16, 50, 30, 20, 26,
      -4, 8, -24, -18, -36,
    ],
    colors: ["#c9a2ff", "#efe0ff", "#a47cf0"],
    light: 1.5,
    outer: NO_LEAD,
    cut: (x, y) => Math.floor((x - y + 100) / 24),
  },
]

const GHOST = "#c9a2ff"

const createGhost = (name: HeroName) => {
  const figure = drawHero(name)
  figure.tint = GHOST
  const swing = withHalo(blade, DANGER)
  const view = new Container({ children: [figure, swing] })
  return {
    view,
    draw({ x, y, facing, box, age }: Echo) {
      const left = COMES_BACK - age
      const isWarning = left <= WARNS_FOR
      const part = isWarning ? 1 - left / WARNS_FOR : 0
      figure.position.set(x, y)
      // It draws back a little more until it lets go.
      figure.rotation = -facing * 0.2 * part
      figure.scale.set(facing, 1)
      figure.alpha = Math.min(1, age / 12) * (0.42 + 0.33 * part)
      swing.visible = isWarning
      swing.alpha = 0.35 + 0.5 * part
      swing.position.set((box.left + box.right) / 2, (box.top + box.bottom) / 2)
      swing.scale.set(
        (facing * (box.right - box.left)) / 100,
        (box.bottom - box.top) / 100,
      )
    },
  }
}
type Ghost = ReturnType<typeof createGhost>

/** Whoever has struck there still stands there, and is about to do it again. */
export const createEchoes = () => {
  preloadGlass([blade])
  const view = new Container()
  const ghosts = new Map<Echo, Ghost>()
  return {
    view,
    draw({ candles, ringer }: Run) {
      for (const [echo, ghost] of ghosts) {
        if (candles.echoes.includes(echo)) continue
        ghost.view.destroy({ children: true })
        ghosts.delete(echo)
      }
      for (const echo of candles.echoes) {
        let ghost = ghosts.get(echo)
        if (!ghost) {
          ghost = createGhost(ringer.hero)
          ghosts.set(echo, ghost)
          view.addChild(ghost.view)
        }
        ghost.draw(echo)
      }
    },
  }
}
