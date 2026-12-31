import { Graphics } from "pixi.js"
import { windOf } from "@/src/sim/heroes/knacks/miller"
import type { Run } from "@/src/sim/state"
import { startTurning, stoneAt } from "@/src/sim/stone"
import { INK } from "../look"

const PANES = 14
const LIGHT = ["#fff6dc", "#ffe6a8", "#dfe9f6"]
const THICK = 13
/** What there is left between two panes. */
const GAP = 0.2
const FADE = 0.16

/**
 * A ring that closes pane by pane around him while he holds the key. When it is
 * closed, the stone goes round where it was.
 */
export const createPromise = () => {
  const view = new Graphics()
  let wind = 0
  let fading = 0

  return {
    view,
    step({ hero }: Run) {
      const now = hero.knack?.of === "miller" ? windOf(hero.knack) : 0
      if (now > 0) {
        wind = now
        fading = 1
      } else fading = hero.move === "knack" ? 0 : Math.max(0, fading - FADE)
    },
    draw(run: Run, x: number, y: number) {
      view.clear()
      if (fading === 0) return
      view.alpha = fading
      const turning = startTurning(run, "attack")
      const at = { ...run.hero, x, y }
      const place = (part: number, out: number) => {
        const angle = turning.angle + turning.spin * part * Math.PI * 2
        const { hand, stone } = stoneAt(at, { ...turning, angle })
        const [across, down] = [stone.x - hand.x, stone.y - hand.y]
        const far = Math.hypot(across, down) || 1
        return [stone.x + (across / far) * out, stone.y + (down / far) * out]
      }
      for (let i = 0; i < PANES; i += 1) {
        const much = Math.min(1, wind * PANES - i)
        if (much <= 0) break
        const from = (i + GAP / 2) / PANES
        const to = (i + 1 - GAP / 2) / PANES
        const half = (THICK * much) / 2
        const middle = (from + to) / 2
        view
          .poly([
            ...place(from, half),
            ...place(middle, half),
            ...place(to, half),
            ...place(to, -half),
            ...place(middle, -half),
            ...place(from, -half),
          ])
          .fill(LIGHT[i % LIGHT.length])
          .stroke({ color: INK, width: 3, join: "round" })
      }
    },
  }
}
