import { Container, Graphics, type PointData } from "pixi.js"
import { NO_WAY_BACK } from "@/src/sim/doors"
import type { HeroName } from "@/src/sim/heroes"
import { type Lucky, luckyHere } from "@/src/sim/lucky/lucky"
import type { Run } from "@/src/sim/state"
import { placeOf } from "../between"
import { createPart } from "../glass/part"
import type { Corner } from "../hud/clear"
import { KEEPSAKES } from "../hunter/keepsakes"
import { INK } from "../look"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../size"

/*
 * The hat on a small pane, at the edge of the screen or over a door: there it went, for
 * whoever has lost sight of it.
 */

const RADIUS = 38
const TIP = 60
const HAT = 0.44
/** So far from the edges, where nothing of the display is. */
const EDGE = { side: 70, top: 190, bottom: 80 }
/** It is out of sight if so much of it still sticks in. */
const HIDDEN = 10
const OVER_DOOR = 90

/** Where it went, unless it isn't on the run. */
const aimOf = (run: Run, lucky: Lucky, alpha: number): PointData | null => {
  if (luckyHere(run)) {
    const { x, y } = placeOf(lucky.foe, alpha)
    return { x, y: y - lucky.foe.height / 2 }
  }
  if (lucky.mood !== "flees") return null
  const { exits } = run.castle.rooms[run.at]
  const door = exits.findIndex(
    ({ to, by }) => to === lucky.room && by !== NO_WAY_BACK,
  )
  const box = run.rooms[run.at].doors[door]?.box
  return box
    ? { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 }
    : null
}

const within = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value))

export const createPointer = () => {
  const pane = new Graphics()
    .poly([TIP, 0, RADIUS * 0.72, 22, RADIUS * 0.72, -22])
    .circle(0, 0, RADIUS)
    .fill("#2a1650")
    .stroke({ color: INK, width: 9, join: "round" })
    .poly([TIP, 0, RADIUS * 0.72, 22, RADIUS * 0.72, -22])
    .fill("#e8a02e")
    .circle(0, 0, RADIUS)
    .fill("#2a1650")
    .stroke({ color: "#e8a02e", width: 4 })
  const hat = new Container({ y: 15 })
  const view = new Container({ children: [pane, hat], visible: false })
  let worn: HeroName | null = null
  return {
    view,
    draw(run: Run, alpha: number, seen: Corner, isSaid: boolean) {
      const { lucky } = run
      const aim =
        lucky && !run.ending && !isSaid ? aimOf(run, lucky, alpha) : null
      view.visible = false
      if (!lucky || !aim) return
      const right = seen.x + STAGE_WIDTH / seen.scale
      const bottom = seen.y + STAGE_HEIGHT / seen.scale
      const isSeen =
        aim.x > seen.x - HIDDEN &&
        aim.x < right + HIDDEN &&
        aim.y > seen.y - HIDDEN &&
        aim.y < bottom + HIDDEN
      if (isSeen && luckyHere(run)) return
      view.visible = true
      const { hero } = lucky.hats[lucky.hats.length - 1]
      if (worn !== hero) {
        worn = hero
        for (const old of hat.removeChildren()) old.destroy({ children: true })
        const part = createPart(KEEPSAKES[hero]).view
        part.scale.set(HAT)
        hat.addChild(part)
      }
      const time = run.step + alpha
      const bobs = Math.sin(time * 0.13) * 5
      const x = within(aim.x, seen.x + EDGE.side, right - EDGE.side)
      const over = isSeen ? OVER_DOOR : 0
      const y = within(aim.y - over, seen.y + EDGE.top, bottom - EDGE.bottom)
      view.position.set(x, y + bobs)
      pane.rotation = Math.atan2(aim.y - y, aim.x - x)
    },
  }
}
