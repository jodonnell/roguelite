import { cosOf } from "@/src/sim/angles"
import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { bowlOver } from "./fight"
import { type FurnitureKind, isOn, type Piece, setState, tell } from "./piece"

export const DECK = { width: 9 * CELL, deep: 1.5 * CELL }
/** How far it is to the other quay. */
const ACROSS = 15 * CELL
/** So long it takes, and so long it waits before it comes back for the next. */
export const FERRY_STEPS = 150
export const WAITS_STEPS = 240
/** It rings before it casts off, so that one can still step back. */
const RINGS_STEPS = 30
const DAMAGE = 24

const deckOf = ({ x, homeY }: Piece) => ({
  left: x - DECK.width / 2,
  right: x + DECK.width / 2,
  y: homeY,
})
const hullOf = (piece: Piece): Box => {
  const { left, right, y } = deckOf(piece)
  return { left, right, top: y, bottom: y + DECK.deep }
}

const castOff = (piece: Piece, run: Run, state: "goes" | "returns") => {
  setState(piece, state)
  piece.met = []
  tell(run, piece, "casts")
}

/** What it does next, once it has crossed. */
const LANDS = { goes: "there", returns: "" } as const

/**
 * A ferry that hangs on a rail over nothing. It lies at its quay (""), "rings" when somebody
 * has stepped aboard, "goes" across, waits "there" and "returns", with or without anybody.
 */
export const airFerry: FurnitureKind = {
  ledges: (piece) => [deckOf(piece)],
  step(piece, run) {
    const { state, steps } = piece
    if (state === "" && isOn(run, deckOf(piece))) {
      setState(piece, "rings")
      tell(run, piece, "rings")
    }
    if (state === "rings" && steps >= RINGS_STEPS) castOff(piece, run, "goes")
    if (state === "there" && steps >= WAITS_STEPS) {
      castOff(piece, run, "returns")
    }
    if (state !== "goes" && state !== "returns") return
    const way = state === "goes" ? 1 : -1
    const part = Math.min(1, steps / FERRY_STEPS)
    // It is slow to start and to stop.
    const eased = (1 - cosOf(part * Math.PI)) / 2
    piece.x = piece.homeX + ACROSS * (way > 0 ? eased : 1 - eased)
    bowlOver(piece, run, hullOf(piece), DAMAGE, () => way)
    if (part < 1) return
    setState(piece, LANDS[state])
    tell(run, piece, "lands")
  },
}
