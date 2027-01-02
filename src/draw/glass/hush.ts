import { Container, FillGradient, Graphics, GraphicsContext } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { isWon } from "@/src/sim/room"
import { hushOfFoes, hushOfHero } from "../clear"
import { isOnPaper } from "./edges"
import { castleLight } from "./nightfall"

const SIZE = 100
/** How much wider than who stands there it is. */
const ROOM = 1.5
/** And how much farther it reaches, in pixels: a blot of ink ends more sharply. */
const REACH = { shade: 34, blot: 46 }
const LIT_ROOM_PART = 0.42
const DARK = "#0a0820"

/** From the middle to where it ends. */
const shadeOf = (
  stops: readonly (readonly [offset: number, color: string])[],
) =>
  new GraphicsContext().circle(0, 0, SIZE).fill(
    new FillGradient({
      type: "radial",
      center: { x: 0.5, y: 0.5 },
      innerRadius: 0,
      outerCenter: { x: 0.5, y: 0.5 },
      outerRadius: 0.5,
      colorStops: stops.map(([offset, color]) => ({ offset, color })),
    }),
  )

/**
 * The glass is quieter behind the hero and foes, so that they are clear to see
 * before a lit window too.
 */
export const createHush = () => {
  const view = new Container<Graphics>()
  const shade = shadeOf([
    [0, `${DARK}e4`],
    [0.55, `${DARK}ab`],
    [1, `${DARK}00`],
  ])
  // On light paper it is a blot of ink, so that the page can stay light around it.
  const blot = shadeOf([
    [0, `${DARK}fa`],
    [0.74, `${DARK}f0`],
    [0.88, `${DARK}80`],
    [1, `${DARK}00`],
  ])
  return {
    view,
    draw(run: Run) {
      view.alpha = castleLight(run)
      const isPeace = isWon(run.rooms[run.at])
      const bodies = [run.hero, ...run.rooms[run.at].foes]
      while (view.children.length < bodies.length)
        view.addChild(new Graphics(shade))
      const context = isOnPaper() ? blot : shade
      const reach = isOnPaper() ? REACH.blot : REACH.shade
      view.children.forEach((one, i) => {
        const body = bodies[i]
        one.context = context
        one.visible = !!body
        if (!body) return
        const { x, y, width, height } = body
        // In a room that is won nobody has to look for the hero.
        one.alpha =
          i > 0 ? hushOfFoes() : isPeace ? LIT_ROOM_PART : hushOfHero()
        one.position.set(x, y - height / 2)
        const half = Math.hypot(width, height) / 2
        one.scale.set((half * ROOM + reach) / SIZE)
      })
    },
  }
}
