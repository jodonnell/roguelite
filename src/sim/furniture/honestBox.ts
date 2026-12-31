import { almanacFor } from "@/src/sim/almanac"
import { loseFind } from "@/src/sim/finds/bag"
import { dealCards, openCards } from "@/src/sim/finds/offers"
import { kneelsBy } from "@/src/sim/hidden/gestures"
import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const HONEST_BOX = { width: 190, height: 110 }
const WITHIN = 120
/** What is in it for a family that has yet to hear of finds. */
const GOLD = 25

const lidOf = ({ x, y }: Piece) => ({ x, y: y - HONEST_BOX.height })

/** Puts the oldest find of the hero in, for somebody who comes later. */
const leave = (run: Run, piece: Piece, had: readonly string[]) => {
  const { finds, hidden } = run
  const taken = finds.has.find((name) => !had.includes(name))
  const [oldest] = finds.has.filter((name) => name !== taken)
  if (!hidden.lore) return
  hidden.lore.box = oldest ?? null
  if (oldest) loseFind(run, oldest)
  tell(run, piece, oldest ? "keeps" : "sighs", lidOf(piece))
}

/**
 * A box that trusts people. Whoever takes a find out of it leaves the oldest of its own
 * there, if it has one. `length` is how many finds the hero had when it was opened.
 */
export const honestBox: FurnitureKind = {
  step(piece, run) {
    const { finds, hidden } = run
    if (piece.state === "shut") return
    if (piece.state === "open") {
      // The cards are away again.
      const isTaken = finds.has.length > piece.length
      if (isTaken) leave(run, piece, finds.has.slice(0, piece.length))
      setState(piece, isTaken ? "shut" : "waits")
      return
    }
    const isAsked = kneelsBy(run, piece, WITHIN)
    if (piece.state === "waits") {
      if (!isAsked) setState(piece, "")
      return
    }
    if (!isAsked) return
    if (!almanacFor(run.gone).has("custom", "finds")) {
      spillGold(run, GOLD, piece.x, lidOf(piece).y)
      setState(piece, "shut")
      tell(run, piece, "sighs", lidOf(piece))
      return
    }
    const left = hidden.lore?.box
    const isNew = left && !finds.has.includes(left)
    const cards = dealCards(run).filter((name) => name !== left)
    piece.length = finds.has.length
    setState(piece, "open")
    tell(run, piece, "opens", lidOf(piece))
    openCards(run, isNew ? [left, ...cards.slice(0, 2)] : cards)
  },
}
