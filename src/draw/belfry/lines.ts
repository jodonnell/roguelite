import { Container, type Text } from "pixi.js"
import { clamp01 } from "../between"
import { fitTo, GOLD, say } from "../pages/text"

/** So long a line takes to come, and all of them to go. */
const COMES = 28
const WIDE = 1660

export type Line = Readonly<{
  text: string
  /** In which step of its part it comes. */
  at: number
  size?: number
  color?: string
}>

/** The name of whoever it is about, above what is said of it. */
export const nameLine = (text: string): Line => ({
  text,
  at: 14,
  size: 50,
  color: GOLD,
})

/** A few lines on dark glass, each of which comes in its time. */
export const createLines = (x: number, y: number) => {
  const view = new Container({ x, y })
  let shown: readonly Line[] = []
  let texts: Text[] = []
  return {
    view,
    /** What is said now, `at` steps after its part began. */
    draw(lines: readonly Line[], at: number) {
      if (lines !== shown) {
        shown = lines
        for (const text of texts) text.destroy()
        texts = lines.map(({ text, size = 36, color }) =>
          fitTo(say(text, 0, 0, { size, color, isBare: true }), WIDE),
        )
        const highs = lines.map(({ size = 36 }) => size * 1.32)
        let top = -highs.reduce((sum, high) => sum + high, 0) / 2
        texts.forEach((text, i) => {
          text.y = top + highs[i] / 2
          top += highs[i]
          view.addChild(text)
        })
      }
      texts.forEach((text, i) => {
        text.alpha = clamp01((at - lines[i].at) / COMES)
      })
    },
  }
}
