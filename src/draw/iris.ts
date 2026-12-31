import { Container, Graphics } from "pixi.js"
import { GOING_STEPS } from "@/src/sim/hidden/goIn"
import { wayHomeIn } from "@/src/sim/homeward"
import type { Run } from "@/src/sim/state"
import { smooth } from "./between"
import type { Corner } from "./hud/clear"
import { line } from "./glass/brush"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { easeOut } from "./pose"
import { OPAL } from "./secrets/opal"
import { MILK } from "./secrets/paint"

/*
 * What is seen on the way into a hidden room: a rose window closes around the hero, and
 * opens again on the other side. It closes around whoever is taken home, too.
 */

/** The leaves of the window around a hole of this size. They grow and shrink with it. */
/** What is between two rooms: darker than any lead. */
const BEYOND = "#0d0a1c"
const HOLE = 150
const LEAF = 92
const LEAVES = 18
const leaves: Glass = Array.from({ length: LEAVES }, (_, i) => {
  const part = (Math.PI * 2) / LEAVES
  const at = (turn: number, far: number) => [
    Math.cos(turn * part) * far,
    Math.sin(turn * part) * far,
  ]
  return {
    points: [
      ...at(i + 0.62, HOLE),
      ...at(i + 1.62, HOLE),
      ...at(i + 1.5, HOLE + LEAF * 0.6),
      ...at(i + 1, HOLE + LEAF),
      ...at(i + 0.5, HOLE + LEAF * 0.6),
    ],
    colors: [OPAL[i % OPAL.length]],
    isSharp: true,
    light: 1.05,
    outer: 6,
    painted: {
      ...MILK,
      strokes: [line([...at(i + 1.1, HOLE + 10), ...at(i + 1, HOLE + 66)], 3)],
    },
  }
})

const OPENS_STEPS = 40
/** The steps of the ending in which it closes around a basket that has gone up. */
const HOME = { from: 64, to: 122 }
const WIDEST = 1500

export const createIris = () => {
  const dark = new Graphics()
  const ring = new Container({ children: [createPart(leaves).view] })
  const view = new Container({ children: [dark, ring], visible: false })
  /** For how many steps it has been opening, or null once it is open. */
  let opening: number | null = null
  let wasGoing = false

  const drawHole = (hole: number, turn: number) => {
    const wide = 2 * WIDEST
    const scale = hole / HOLE
    // It begins behind the leaves, whose points are seen against it.
    dark
      .clear()
      .circle(0, 0, hole + LEAF * 0.4 * scale + wide / 2)
      .stroke({ color: BEYOND, width: wide })
    ring.scale.set(scale)
    ring.rotation = turn
  }

  return {
    view,
    step(run: Run) {
      // It has to be there when somebody finds a way in.
      const isNear = run.hidden.ways.some(({ room }) => room === run.at)
      if (isNear || wayHomeIn(run)) {
        preloadGlass([leaves])
      }
      const isGoing = run.hidden.going !== null
      if (wasGoing && !isGoing) opening = 0
      wasGoing = isGoing
      if (opening !== null) opening += 1
      if (opening !== null && opening > OPENS_STEPS) opening = null
    },
    draw(run: Run, alpha: number, { x, y, scale }: Corner) {
      const { going } = run.hidden
      const isHome = run.ending === "home" && run.endingSteps >= HOME.from
      view.visible = going !== null || opening !== null || isHome
      if (!view.visible) return
      const { hero } = run
      view.position.set(
        (hero.x - x) * scale,
        (hero.y - hero.height / 2 - y) * scale,
      )
      if (isHome) {
        const steps = run.endingSteps + alpha - HOME.from
        const left = 1 - smooth(steps / (HOME.to - HOME.from))
        drawHole(left ** 1.8 * WIDEST * 0.8, (1 - left) * 1.5)
        return
      }
      const part = going
        ? 1 - easeOut(Math.min(1, (going.steps + alpha) / (GOING_STEPS - 5)))
        : easeOut(Math.min(1, ((opening ?? 0) + alpha) / OPENS_STEPS)) ** 1.6
      drawHole(part * WIDEST * 0.8, (1 - part) * 1.5)
    },
  }
}
