import { kneelsBy } from "@/src/sim/hidden/gestures"
import { scatterGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** The shell with the slot, before which one kneels. */
export const TILL = { width: 150, height: 92 }
const WITHIN = 110
/** So much gold goes in at a time, after so many steps, and no more than so much. */
const COIN = 5
const EACH_STEPS = 9
export const MOST_KEPT = 120
/** What a family gets back, for each piece of gold that one before has left. */
const INTEREST = 2
/** It looks through its books first. */
const COUNTS_STEPS = 50
/** How soon it comes to whoever kneels. */
const COMES_BY = 0.03

const pay = (
  piece: Piece,
  run: Run,
  slot: Readonly<{ x: number; y: number }>,
) => {
  const { lore } = run.hidden
  if (!lore) return
  scatterGold(run, run.hidden.owed * INTEREST, slot.x, slot.y)
  lore.deposit -= run.hidden.owed
  lore.hasPaid = true
  run.hidden.owed = 0
  setState(piece, "paid")
  tell(run, piece, "pays", slot)
}

/**
 * A carp that keeps gold for a family until another of them comes. `turn` is how near
 * it is, from 0 to 1.
 */
export const oldCarp: FurnitureKind = {
  step(piece, run) {
    const { lore, owed } = run.hidden
    const isAsked = kneelsBy(run, piece, WITHIN)
    const by = isAsked || piece.state === "paid" ? COMES_BY : -COMES_BY / 2
    piece.turn = Math.max(0, Math.min(1, piece.turn + by))
    const slot = { x: piece.x, y: piece.y - TILL.height }
    // Who was paid has to get up before it can leave something again.
    if (piece.state === "paid") {
      if (!run.hero.held.down) setState(piece, "")
      return
    }
    if (!isAsked || !lore) {
      if (piece.state !== "") setState(piece, "")
      return
    }
    if (piece.turn < 1) return
    if (piece.state === "") {
      setState(piece, owed > 0 ? "counts" : "takes")
      tell(run, piece, piece.state)
    }
    if (piece.state === "counts") {
      if (piece.steps >= COUNTS_STEPS) pay(piece, run, slot)
      return
    }
    if (piece.steps % EACH_STEPS > 0) return
    const coin = Math.min(COIN, run.gold, MOST_KEPT - lore.deposit)
    if (coin <= 0) return
    run.gold -= coin
    lore.deposit += coin
    tell(run, piece, lore.deposit >= MOST_KEPT ? "full" : "keeps", slot)
  },
}
