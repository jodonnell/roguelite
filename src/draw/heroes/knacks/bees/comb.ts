import type { Graphics } from "pixi.js"
import { INK } from "@/src/draw/look"
import { hasHoney } from "@/src/sim/heroes/knacks/bees/bee"
import { BEES_TO_GUARD, settledIn } from "@/src/sim/heroes/knacks/bees/guard"
import type { Run } from "@/src/sim/state"

const SIDES = 6
const SIDES_PER_BEE = SIDES / BEES_TO_GUARD
const HALF = { wide: 62, high: 70 }
const STING = { long: 17, wide: 7 }

/** One at each corner, pointing out. */
const drawStings = (
  comb: Graphics,
  corner: (i: number) => readonly [number, number],
  x: number,
  y: number,
) => {
  for (let i = 0; i < SIDES; i += 1) {
    const [fromX, fromY] = corner(i)
    const far = Math.hypot(fromX - x, fromY - y)
    const [outX, outY] = [(fromX - x) / far, (fromY - y) / far]
    const { long, wide } = STING
    comb
      .moveTo(fromX - outY * wide, fromY + outX * wide)
      .lineTo(fromX + outX * long, fromY + outY * long)
      .lineTo(fromX + outY * wide, fromY - outX * wide)
      .closePath()
      .fill({ color: "#fff0a0" })
      .stroke({ color: INK, width: 3 })
  }
}

/**
 * A cell of a comb around her, two of its sides for each bee that has settled. Once it is shut,
 * they would take the next blow for her: so one sees it, and what one more bee costs.
 * With honey on somebody it grows stings, as then they would strike back as well.
 */
export const drawComb = (comb: Graphics, run: Run, x: number, y: number) => {
  comb.clear()
  const { hero, rooms, at } = run
  const { knack } = hero
  if (knack?.of !== "beekeeper" || run.ending) return
  if (rooms[at].foes.length === 0 || run.finds.tallies.teacupStorm) return
  const sides = Math.min(SIDES, settledIn(knack).length * SIDES_PER_BEE)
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
  const isArmed =
    isShut && rooms[at].foes.some(({ id }) => hasHoney(knack, run.step, id))
  if (isArmed) drawStings(comb, corner, x, middle)
  if (isShut) {
    trace().fill({ color: "#ffc84a", alpha: isArmed ? 0.24 : 0.13 })
  }
  const line = { join: "round", cap: "round" } as const
  trace().stroke({ color: INK, width: 9, alpha: 0.5, ...line })
  trace().stroke({
    color: isArmed ? "#fff0a0" : isShut ? "#ffd66a" : "#a8743a",
    width: isArmed ? 6 : isShut ? 4.5 : 3,
    alpha: isArmed ? 1 : isShut ? 0.85 : 0.6,
    ...line,
  })
}
