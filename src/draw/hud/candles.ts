import { Container } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { smallCandles } from "../candles/flame"
import { createPart } from "../glass/part"

const APART = 21

/** Those that burn at the gate, as small as they can be told apart. */
export const createCandleRow = () => {
  const view = new Container()
  let shown: Run["candles"]["lit"] | null = null
  return {
    view,
    draw(run: Run) {
      if (shown !== run.candles.lit) {
        shown = run.candles.lit
        for (const old of view.removeChildren()) old.destroy({ children: true })
        run.candles.lit.forEach((name, i) => {
          const candle = createPart(smallCandles[name]).view
          candle.x = i * APART
          view.addChild(candle)
        })
      }
      view.children.forEach((candle, i) => {
        candle.scale.y = 1 + Math.sin(run.step / 7 + i * 1.9) * 0.06
        // The one that burns down is as high as the light that is left.
        if (shown?.[i] === "shortWick")
          candle.scale.y *= 0.45 + 0.55 * run.candles.wick.left
      })
    },
  }
}
