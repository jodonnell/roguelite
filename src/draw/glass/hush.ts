import { Container, FillGradient, Graphics, GraphicsContext } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { isWon } from "@/src/sim/room"
import { hushOfFoes, hushOfHero } from "../clear"
import { darkOf } from "./haze"
import { castleLight } from "./nightfall"
import type { Color } from "./paint"

const SIZE = 100
/** How much wider than who stands there it is. */
const ROOM = 1.5
/** And so much farther it reaches, in pixels: small ones need that the most. */
const MARGIN = 34
/** The room is light in a fight, so that has to be kept farther off then. */
const IN_FIGHT = { wider: 1.25, margin: 46 }
const LIT_ROOM_PART = 0.42
/** It gets the color of the room: see `setColor`. */
const DARK = "#ffffff"

/**
 * The glass is quieter behind the hero and foes, so that they are clear to see
 * before a lit window too.
 */
export const createHush = () => {
  const view = new Container<Graphics>()
  const shade = new GraphicsContext().circle(0, 0, SIZE).fill(
    new FillGradient({
      type: "radial",
      center: { x: 0.5, y: 0.5 },
      innerRadius: 0,
      outerCenter: { x: 0.5, y: 0.5 },
      outerRadius: 0.5,
      colorStops: [
        { offset: 0, color: `${DARK}e4` },
        { offset: 0.55, color: `${DARK}ab` },
        { offset: 1, color: `${DARK}00` },
      ],
    }),
  )
  return {
    view,
    /** It is as dark as it gets in a room of this color. */
    setColor(color: Color) {
      view.tint = darkOf(color)
    },
    draw(run: Run) {
      view.alpha = castleLight(run)
      const isPeace = isWon(run.rooms[run.at])
      const bodies = [run.hero, ...run.rooms[run.at].foes]
      while (view.children.length < bodies.length)
        view.addChild(new Graphics(shade))
      view.children.forEach((one, i) => {
        const body = bodies[i]
        one.visible = !!body
        if (!body) return
        const { x, y, width, height } = body
        // In a room that is won nobody has to look for the hero.
        one.alpha =
          i > 0 ? hushOfFoes() : isPeace ? LIT_ROOM_PART : hushOfHero()
        one.position.set(x, y - height / 2)
        const half = Math.hypot(width, height) / 2
        const size = isPeace
          ? half * ROOM + MARGIN
          : (half * ROOM + IN_FIGHT.margin) * IN_FIGHT.wider
        one.scale.set(size / SIZE)
      })
    },
  }
}
