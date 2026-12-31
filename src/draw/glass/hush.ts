import { Container, FillGradient, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { castleLight } from "./nightfall"

const SIZE = 100
/** How much wider than who stands there it is. */
const ROOM = 1.5
/** The hero is easy to find, and is there in lit rooms too. */
const HERO_PART = 0.6
const DARK = "#0a0820"

const createShade = () => {
  const gradient = new FillGradient({
    type: "radial",
    center: { x: 0.5, y: 0.5 },
    innerRadius: 0,
    outerCenter: { x: 0.5, y: 0.5 },
    outerRadius: 0.5,
    colorStops: [
      { offset: 0, color: `${DARK}a0` },
      { offset: 0.55, color: `${DARK}78` },
      { offset: 1, color: `${DARK}00` },
    ],
  })
  return new Graphics().circle(0, 0, SIZE).fill(gradient)
}

/**
 * The glass is quieter behind the hero and foes, so that they are clear to see
 * before a lit window too.
 */
export const createHush = () => {
  const view = new Container()
  return {
    view,
    step(run: Run) {
      view.alpha = castleLight(run)
      const bodies = [run.hero, ...run.rooms[run.at].foes]
      while (view.children.length < bodies.length) view.addChild(createShade())
      view.children.forEach((shade, i) => {
        const body = bodies[i]
        shade.visible = !!body
        if (!body) return
        const { x, y, width, height } = body
        shade.alpha = body === run.hero ? HERO_PART : 1
        shade.position.set(x, y - height / 2)
        const half = Math.hypot(width, height) / 2
        shade.scale.set((half * ROOM + 34) / SIZE)
      })
    },
  }
}
