import { Container, FillGradient, Graphics } from "pixi.js"
import type { Run } from "@/src/sim/state"
import { isWon } from "@/src/sim/room"
import { edgesNow, hushOfFoes, hushOfHero } from "../clear"
import { castleLight } from "./nightfall"

const SIZE = 100
/** How much wider than who stands there it is. */
const ROOM = 1.5
const LIT_ROOM_PART = 0.42
const WHITE = "#ffffff"

const createShade = () => {
  const gradient = new FillGradient({
    type: "radial",
    center: { x: 0.5, y: 0.5 },
    innerRadius: 0,
    outerCenter: { x: 0.5, y: 0.5 },
    outerRadius: 0.5,
    colorStops: [
      { offset: 0, color: `${WHITE}e4` },
      { offset: 0.55, color: `${WHITE}ab` },
      { offset: 1, color: `${WHITE}00` },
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
    draw(run: Run) {
      view.alpha = castleLight(run)
      const { hush } = edgesNow()
      const isPeace = isWon(run.rooms[run.at])
      const bodies = [run.hero, ...run.rooms[run.at].foes]
      while (view.children.length < bodies.length) view.addChild(createShade())
      view.children.forEach((shade, i) => {
        const body = bodies[i]
        shade.visible = !!body
        shade.tint = hush
        if (!body) return
        const { x, y, width, height } = body
        // In a room that is won nobody has to look for the hero.
        shade.alpha =
          i > 0 ? hushOfFoes() : isPeace ? LIT_ROOM_PART : hushOfHero()
        shade.position.set(x, y - height / 2)
        const half = Math.hypot(width, height) / 2
        shade.scale.set((half * ROOM + 34) / SIZE)
      })
    },
  }
}
