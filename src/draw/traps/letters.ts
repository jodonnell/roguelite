import { Container, Graphics } from "pixi.js"
import { LETTERS, letterAt, pathOf } from "@/src/sim/traps/letters"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { RED, redHalo, type TrapLook, warningOf } from "./figure"

const PAPER = { deep: "#8a7ab8", high: "#fffbe8", round: 7, relief: 0.6 }

/** A letter folded in a temper. Its seal is unbroken, and it flies to the right. */
const body: Glass = [
  {
    points: [-34, 10, -30, -12, 0, -8, 14, -14, 36, 2, 12, 10, -6, 16],
    colors: ["#fff4d8", "#ffeabc", "#f0dcb0"],
    isSharp: true,
    light: 1.15,
    outer: 4.6,
    inner: 2,
    cut: (x, y) => (x > 10 ? 2 : y < 2 ? 0 : 1),
    painted: PAPER,
  },
  {
    points: ellipse(-2, 4, 7, 7, 10),
    colors: ["#d0603c"],
    light: 1.1,
    outer: 3,
  },
]
const wing: Glass = [
  {
    points: [-20, 0, 12, 0, -8, -24, -34, -32],
    colors: ["#fffbe8", "#ffeabc"],
    isSharp: true,
    light: 1.2,
    outer: 4.2,
    inner: 1.8,
    cut: (x, y) => (x - y * 0.6 > 0 ? 0 : 1),
    painted: PAPER,
  },
]

/** An arrowhead in red glass, pointing this way. */
const arrow = (g: Graphics, x: number, y: number, way: number, alpha: number) =>
  g
    .poly([x - way * 9, y - 13, x + way * 11, y, x - way * 9, y + 13])
    .fill({ color: "#ff3a1e", alpha })

export const letters: TrapLook = {
  glasses: [body, wing],
  splinters: ["#fff4d8", "#ffeabc", "#d0603c"],
  create(trap) {
    const way_ = new Graphics()
    const birds = Array.from({ length: LETTERS }, () => {
      const halo = redHalo(body)
      halo.alpha = 0.8
      const flap = createPart(wing).view
      const view = new Container({
        children: [halo, createPart(body).view, flap],
      })
      return { view, flap }
    })
    let now = trap
    let first = { x: 0, y: 0 }
    return {
      view: new Container({
        children: [way_, ...birds.map(({ view }) => view)],
      }),
      draw(one, at, time) {
        now = one
        const { way, goal, mood } = one
        const { from, to } = pathOf(one)
        const warned = warningOf(one)
        way_.clear()
        if (warned > 0) {
          // The row lights up from its nest on, as far as they are going to fly.
          const wide = to - from
          for (let far = 40; far < wide - 20; far += 62) {
            const alpha = Math.max(0, Math.min(1, warned * 2.4 - far / wide))
            if (alpha > 0)
              arrow(way_, way > 0 ? from + far : to - far, goal, way, alpha)
          }
        }
        birds.forEach(({ view, flap }, i) => {
          const { x, y, flies } = letterAt(one, at, i)
          // The first two look out of the wall already, and rustle.
          const peeps = warned > 0 && i < 1
          view.visible = peeps || (mood === "strike" && flies)
          if (i === 0) first = { x, y }
          const edge = way > 0 ? from + 16 : to - 16
          view.position.set(
            peeps ? edge + Math.sin(time * 1.7) * 4 * warned : x,
            (peeps ? goal : y) + Math.sin(time * 0.3 + i * 1.3) * 5,
          )
          view.scale.set(way, 1)
          view.rotation = Math.sin(time * 0.3 + i * 1.3 + 1) * 0.1 * way
          flap.scale.y = Math.sin(time * 0.9 + i * 2)
        })
      },
      lights: () =>
        now.mood === "strike"
          ? [{ ...first, reach: 200, color: RED, strength: 0.6 }]
          : [],
    }
  },
}
