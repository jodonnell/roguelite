import { Container, Graphics } from "pixi.js"
import { LETTERS, letterAt, pathOf } from "@/src/sim/traps/letters"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { redHalo, type TrapLook, warningOf, WARM } from "./figure"
import { drawScraps } from "../danger/tells"
import { smooth } from "../between"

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
          // Scraps of paper blow out of their nest, as far as they are going to fly.
          const long = (to - from - 40) * smooth(warned * 1.6)
          const nest = { x: (way > 0 ? from : to) + way * 20, y: goal }
          drawScraps(way_, nest, way * long, time, "#fff4d8")
        }
        birds.forEach(({ view, flap }, i) => {
          const { x, y, flies } = letterAt(one, at, i)
          // The first two look out of the wall already, and rustle.
          const peeps = warned > 0 && i < 1
          view.visible = peeps || (mood === "strike" && flies)
          if (i === 0) first = { x, y }
          const edge = way > 0 ? from + 16 : to - 16
          view.position.set(
            peeps
              ? edge +
                  way * smooth(warned) * 26 +
                  Math.sin(time * 1.7) * 5 * warned
              : x,
            (peeps ? goal : y) + Math.sin(time * 0.3 + i * 1.3) * 5,
          )
          view.scale.set(way, 1)
          view.rotation = Math.sin(time * 0.3 + i * 1.3 + 1) * 0.1 * way
          flap.scale.y = Math.sin(time * 0.9 + i * 2)
        })
      },
      lights: () =>
        now.mood === "strike"
          ? [{ ...first, reach: 200, color: WARM, strength: 0.6 }]
          : [],
    }
  },
}
