import type { Graphics } from "pixi.js"
import { INK } from "@/src/draw/look"
import type { Run } from "@/src/sim/state"

const SIDES = 6
const HALF = { wide: 62, high: 70 }

/**
 * A cell of a comb around her, two of its sides for each bee at home. Once it is shut,
 * they would take the next blow for her: so one sees it, and what one more bee costs.
 */
export const drawComb = (comb: Graphics, run: Run, x: number, y: number) => {
  comb.clear()
  const { hero, rooms, at } = run
  const { knack } = hero
  if (knack?.of !== "beekeeper" || run.ending) return
  if (rooms[at].foes.length === 0 || run.finds.tallies.teacupStorm) return
  const isFlown = knack.lift?.foe === null
  const home = knack.bees.filter(
    ({ task }) => task === "home" || (isFlown && task === "carry"),
  ).length
  const sides = Math.min(SIDES, home * 2)
  const isShut = sides === SIDES
  const middle = y - hero.height * 0.62
  const corner = (i: number) => {
    // From the top on, and with a point there as in a comb.
    const turn = (i / SIDES) * Math.PI * 2 - Math.PI / 2
    return [
      x - hero.facing * Math.cos(turn) * HALF.wide,
      middle + Math.sin(turn) * HALF.high,
    ] as const
  }
  const trace = () => {
    comb.moveTo(...corner(0))
    for (let i = 1; i <= sides; i += 1) comb.lineTo(...corner(i))
    if (isShut) comb.closePath()
    return comb
  }
  if (sides === 0) return
  if (isShut) trace().fill({ color: "#ffc84a", alpha: 0.13 })
  const line = { join: "round", cap: "round" } as const
  trace().stroke({ color: INK, width: 9, alpha: 0.5, ...line })
  trace().stroke({
    color: isShut ? "#ffd66a" : "#a8743a",
    width: isShut ? 4.5 : 3,
    alpha: isShut ? 0.85 : 0.6,
    ...line,
  })
}
