import type { Graphics } from "pixi.js"
import { placeOf } from "../../between"
import { layStrip } from "../../grounds/ground"
import { INK } from "../../look"
import type { Realm } from "./realm"

const LACE = "#f2dcae"
const DANGER = "#ff3a1e"
/** The laces are tied so far over the higher boot. */
const KNOT = 96

type Place = Readonly<{ x: number; y: number }>

/** One lace, slack in its middle. */
const drawLace = (g: Graphics, from: Place, to: Place) => {
  const middle = {
    x: (from.x + to.x) / 2,
    y: Math.max(from.y, to.y) - Math.abs(from.y - to.y) * 0.25 + 26,
  }
  for (const [color, width] of [
    [INK, 11],
    [LACE, 5],
  ] as const) {
    g.moveTo(from.x, from.y)
      .quadraticCurveTo(middle.x, middle.y, to.x, to.y)
      .stroke({ color, width, cap: "round" })
  }
}

/** The bow that ties both together, where the giant has its knees. */
const drawBow = (g: Graphics, { x, y }: Place, time: number) => {
  const sway = Math.sin(time * 0.07) * 3
  for (const way of [-1, 1]) {
    g.moveTo(x, y)
      .bezierCurveTo(
        x + way * 16,
        y - 30 + sway,
        x + way * 46,
        y - 20,
        x + way * 34,
        y + 4 - sway,
      )
      .quadraticCurveTo(x + way * 20, y + 12, x, y)
    g.stroke({ color: INK, width: 11, join: "round" })
    g.moveTo(x, y)
      .bezierCurveTo(
        x + way * 16,
        y - 30 + sway,
        x + way * 46,
        y - 20,
        x + way * 34,
        y + 4 - sway,
      )
      .quadraticCurveTo(x + way * 20, y + 12, x, y)
    g.stroke({ color: LACE, width: 5, join: "round" })
  }
  g.circle(x, y, 8).fill(LACE).stroke({ color: INK, width: 4 })
}

/** The laces between the two, and red where the next boot comes down. */
export const lonesole = (): Realm => {
  let knot: Place | null = null
  return {
    draw(lords, { paint, alpha, time }) {
      const tops = lords.map((foe) => {
        const { x, y } = placeOf(foe, alpha)
        return { x, y: y - foe.height * 0.92 }
      })
      for (const { mood, moodSteps, aimY, x, width } of lords) {
        if (mood !== "windup" && mood !== "strike") continue
        const pulse = 0.65 + 0.25 * Math.sin(moodSteps * 0.45)
        const red = { color: DANGER, alpha: mood === "strike" ? 1 : pulse }
        const ends = [x - width / 2, x + width / 2] as const
        layStrip(
          paint,
          ends,
          () => aimY,
          24,
          14,
          () => red,
        )
      }
      if (tops.length < 2) {
        knot = null
        return
      }
      const [a, b] = tops
      const to = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - KNOT }
      knot = knot
        ? {
            x: knot.x + (to.x - knot.x) * 0.2,
            y: knot.y + (to.y - knot.y) * 0.2,
          }
        : to
      for (const top of tops) drawLace(paint, top, knot)
      drawBow(paint, knot, time)
    },
  }
}
