import type { FurnitureName } from "@/src/sim/furniture"
import type { Piece } from "@/src/sim/furniture/piece"

/*
 * What goes on for long is heard bit by bit. So it goes as fast as the piece does,
 * and is over as soon as that stops, or the hero leaves, or the game is paused.
 */

type CountBits = (piece: Piece) => number

/** One bit for each time that it has turned so far, in radians. */
const eachTurnOf =
  (turn: number): CountBits =>
  (piece) =>
    Math.floor(Math.abs(piece.turn) / turn)
const eachSteps =
  (steps: number): CountBits =>
  (piece) =>
    Math.floor(piece.steps / steps)
const once: CountBits = () => 0

/** For each state that is heard for as long as it lasts, which bit it is at. */
const GOING: Partial<
  Record<FurnitureName, Readonly<Record<string, CountBits>>>
> = {
  cheese: { rolls: eachTurnOf(Math.PI / 3) },
  doorstop: { lifts: once, lowers: once },
  honeyPlug: { runs: eachSteps(42) },
  lighthouse: { shines: eachSteps(30) },
  moth: { flies: eachSteps(34) },
  mouseTrap: { winds: eachSteps(9) },
  sand: { runs: eachSteps(20) },
  spool: {
    rolls: eachTurnOf(Math.PI / 2),
    spans: eachTurnOf(Math.PI / 2),
    stops: eachTurnOf(Math.PI / 2),
  },
  towerClock: { strikes: eachSteps(9) },
  trolley: { "": eachTurnOf(Math.PI / 2) },
}

/** Which bit of its state a piece is at, or null if there is nothing to hear. */
export const bitOf = (piece: Piece): number | null =>
  GOING[piece.kind]?.[piece.state]?.(piece) ?? null
