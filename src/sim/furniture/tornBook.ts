import { almanacFor } from "@/src/sim/almanac"
import { offerSpell } from "@/src/sim/lecterns"
import { spillCake, spillGold } from "@/src/sim/loot"
import { tellFound } from "@/src/sim/secrets/low/low"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, tell } from "./piece"

/** How high it is open. */
export const BOOK_HIGH = 92
/** It turns over some leaves before it gives anything. */
export const READS_AFTER = 70
const GOLD = 24

const give = (piece: Piece, run: Run) => {
  const { lecterns } = run.rooms[run.at]
  const { length } = lecterns
  if (almanacFor(run.gone).has("custom", "spells")) {
    offerSpell(run, run.at, piece)
  }
  if (lecterns.length > length) return
  spillGold(run, GOLD, piece.x, piece.y - BOOK_HIGH)
  spillCake(run, piece.x, piece.y - BOOK_HIGH)
}

/** The book that the page is out of. */
export const tornBook: FurnitureKind = {
  step(piece, run) {
    if (piece.state !== "whole") return
    if (piece.steps === 1)
      tell(run, piece, "mends", { x: piece.x, y: piece.y - BOOK_HIGH })
    if (piece.steps !== READS_AFTER) return
    give(piece, run)
    tellFound(run, "strayPage", { x: piece.x, y: piece.y - BOOK_HIGH })
  },
}
