import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** How near one has to come for the drops that he takes for his nerves. */
const WITHIN = 1.3 * CELL
/** One thing after the other is put down. */
const PUTS_EVERY = 45

/** Puts down what the family has found for him, one by one. */
const bring = (piece: Piece, run: Run) => {
  const { lore } = run.hidden
  const next = lore?.gifts.find((one) => !lore.brought.includes(one))
  if (!lore || !next) return
  piece.length += 1
  if (piece.length % PUTS_EVERY > 0) return
  lore.brought.push(next)
  tell(run, piece, "puts", { x: piece.x, y: piece.y - 1.6 * CELL })
}

/**
 * What stands beside his bed. The drops on it do anybody good, once. Over it hang the
 * shapes of three things that he misses, and it takes them from who has found them.
 */
export const nightstand: FurnitureKind = {
  step(piece, run) {
    const { hero, stats } = run
    if (Math.abs(hero.x - piece.x) >= WITHIN || !hero.isGrounded) return
    bring(piece, run)
    if (piece.state !== "" || hero.health >= stats.health) return
    hero.health = stats.health
    setState(piece, "empty")
    tell(run, piece, "drops", { x: piece.x, y: piece.y - 1.6 * CELL })
  },
}
