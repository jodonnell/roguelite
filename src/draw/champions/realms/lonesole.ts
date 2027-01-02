import type { Graphics } from "pixi.js"
import { TREADS } from "@/src/sim/champions/lonesole"
import type { Foe } from "@/src/sim/foes/foe"
import { placeOf } from "../../between"
import { INK } from "../../look"
import type { Realm } from "./realm"

const LACE = "#f2dcae"
/** The light of a sole, where it falls. */
const LIGHT = "#ffd98a"
const SHADOW = "#05031a"
/** The laces are tied so far over the higher boot. */
const KNOT = 64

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

/**
 * The shadow of a boot that is up there, as large as the boot. It grows darker, and then the
 * light of its sole falls into it.
 */
const drawUnder = (
  g: Graphics,
  { mood, moodSteps, aimY, x, y, width }: Foe,
) => {
  if (mood !== "windup" && mood !== "strike") return
  const isFalling = mood === "strike"
  const comes = isFalling ? 1 : Math.min(1, moodSteps / 20)
  const since = moodSteps - TREADS.claps
  const lights = isFalling ? 1 : Math.max(0, Math.min(1, since / 6))
  const near = Math.max(0, Math.min(1, 1 - (aimY - y) / 220))
  const half = (width / 2) * (0.8 + comes * 0.15 + near * 0.1)
  for (const [part, alpha] of [
    [1.12, 0.3],
    [1, 0.45],
  ])
    g.ellipse(x, aimY + 1, half * part, 13 * part).fill({
      color: SHADOW,
      alpha: alpha * comes,
    })
  for (const [part, alpha] of [
    [0.95, 0.16],
    [0.72, 0.24],
    [0.45, 0.34],
  ])
    g.ellipse(x, aimY, half * part, 11 * part).fill({
      color: LIGHT,
      alpha: alpha * lights,
    })
}

/** The laces between the two, and the shadow of the one that is about to come down. */
export const lonesole = (): Realm => {
  let knot: Place | null = null
  return {
    draw(lords, { paint, alpha, time }) {
      const tops = lords.map((foe) => {
        const { x, y } = placeOf(foe, alpha)
        return { x, y: y - foe.height * 0.92 }
      })
      for (const foe of lords) drawUnder(paint, foe)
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
