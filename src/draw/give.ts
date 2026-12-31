import { Graphics } from "pixi.js"
import { canDrop } from "@/src/sim/body"
import { CELL, cellAt, isThin } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { mix } from "./between"
import { ICE } from "./glass/edges"

/** So much of an edge gives way to the feet, to each side, and so far. */
const REACH = 92
const SAG = 7
const POINTS = 14
/** On what isn't a platform of the room, it is only right under the feet. */
const UNDER_FEET = 46
const COMES_BY = 0.24

/** How far a platform goes on from a place, to its left and its right. */
const endsOf = ({ hero, rooms, at }: Run) => {
  const { grid } = rooms[at]
  const row = Math.floor((hero.y + 1) / CELL)
  const isThere = (column: number) => isThin(cellAt(grid, column, row))
  let from = Math.floor(hero.x / CELL)
  if (!isThere(from)) return [hero.x - UNDER_FEET, hero.x + UNDER_FEET]
  let to = from + 1
  while (isThere(from - 1)) from -= 1
  while (isThere(to)) to += 1
  return [from * CELL, to * CELL]
}

/**
 * While down is held, the edge that one stands on glows and bends if one can drop
 * through it. What is solid does nothing.
 */
export const createGiveView = () => {
  const view = new Graphics()
  let part = 0
  let ends = [0, 0]
  return {
    view,
    step(run: Run) {
      const { hero, rooms, at, ending } = run
      const gives = hero.held.down && !ending && canDrop(hero, rooms[at].grid)
      if (gives) ends = endsOf(run)
      part += ((gives ? 1 : 0) - part) * COMES_BY
      // Whoever has dropped has left it.
      if (!hero.isGrounded) part *= 0.6
    },
    draw({ hero }: Run, alpha: number) {
      view.visible = part > 0.03
      if (!view.visible) return
      const x = mix(hero.wasX, hero.x, alpha)
      const y = mix(hero.wasY, hero.y, alpha)
      const from = Math.max(ends[0], x - REACH)
      const to = Math.min(ends[1], x + REACH)
      if (to <= from) return
      const line = Array.from({ length: POINTS + 1 }, (_, i) => {
        const at = from + ((to - from) * i) / POINTS
        const near = Math.cos(
          (Math.min(1, Math.abs(at - x) / REACH) * Math.PI) / 2,
        )
        return { x: at, y: y + 6 + SAG * part * near ** 2 }
      })
      view.clear()
      for (const [width, color, alpha] of [
        [22, ICE[0], 0.28],
        [8, "#ffffff", 0.95],
      ] as const) {
        view.poly(line, false)
        view.stroke({ width, color, alpha: alpha * part, cap: "round" })
      }
      // It points to where one gets.
      const down = y + 26 + 6 * part
      view.poly([x - 20, down, x, down + 13, x + 20, down], false)
      view.stroke({ width: 7, color: ICE[1], alpha: part, cap: "round" })
    },
  }
}
