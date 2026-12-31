import { answerOddment } from "@/src/sim/secrets/recipe"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import { feed } from "@/src/sim/tricks/honey"
import {
  type FurnitureKind,
  isOn,
  KEEPS_QUIET,
  type Ledge,
  type Piece,
  setState,
  tell,
} from "./piece"

export const TABLE = { half: 74, high: 84 }
/** The seat of the chair that is free. `vx` says on which side of the table it is. */
export const CHAIR = { aside: 132, half: 38, high: 58 }
/** Whoever sits politely for so long is served. */
export const SERVED_AFTER = 110
/** What the supper heals, as a part of all health. */
const FILLS = 0.4
/** What is too much is taken along, up to this much. */
const LEFTOVERS = 15

const seat = ({ x, y, vx }: Piece): Ledge => ({
  left: x + vx * CHAIR.aside - CHAIR.half,
  right: x + vx * CHAIR.aside + CHAIR.half,
  y: y - CHAIR.high,
})

/** A table that is laid for the hero, and for somebody whom nobody sees. */
export const tableForTwo: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => [boxAround(piece, TABLE.half, TABLE.high)],
  ledges: (piece) => [seat(piece)],
  struck(piece, run) {
    tell(run, piece, "tuts", { x: piece.x, y: piece.y - TABLE.high })
    if (piece.state === "sits") setState(piece, "")
  },
  step(piece, run) {
    const { hero, stats } = run
    if (piece.state === "served") return
    const isSitting =
      isPeaceful(run) &&
      isOn(run, seat(piece)) &&
      hero.move === "free" &&
      Math.abs(hero.vx) < 1
    if (!isSitting) {
      if (piece.state !== "") setState(piece, "")
      return
    }
    const at = { x: piece.x, y: piece.y - TABLE.high }
    if (piece.state === "") {
      setState(piece, "sits")
      tell(run, piece, "sits", at)
      return
    }
    if (piece.steps < SERVED_AFTER) return
    setState(piece, "served")
    tell(run, piece, "serves", at)
    const value = Math.ceil(stats.health * FILLS)
    const left = value - (stats.health - hero.health)
    feed(run, value)
    if (left > 0) hero.honey = Math.max(hero.honey, Math.min(LEFTOVERS, left))
    run.events.push({ type: "cake", value, x: hero.x, y: hero.y - 90 })
    answerOddment(run, piece, at)
  },
}
