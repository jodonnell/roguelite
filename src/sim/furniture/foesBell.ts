import { boxOf, type Box, overlaps } from "@/src/sim/body"
import { boxAround, secretOf, solve } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** It hangs this high over the floor, low enough for the shortest foe. */
export const BELL = { width: 92, height: 104, high: 34 }

const bellBox = ({ x, y }: Piece, more = 0): Box =>
  boxAround(
    { x, y: y - BELL.high + more },
    BELL.width / 2 + more,
    BELL.height + 2 * more,
  )

/** Whether one of its foes has just been thrown against it. */
const isRung = (piece: Piece, run: Run): boolean => {
  const foe = secretOf(run, piece)?.foe
  return run.rooms[run.at].foes.some(
    (one) =>
      one.kind === foe &&
      one.stunSteps > 0 &&
      overlaps(boxOf(one), bellBox(piece)),
  )
}

/** Rings it, whoever did so. */
export const ringBell = (piece: Piece, run: Run) => {
  const laid = secretOf(run, piece)
  if (piece.state !== "" || !laid) return
  setState(piece, "rings")
  tell(run, piece, "rings", { x: piece.x, y: piece.y - BELL.high })
  solve(run, laid)
}

/** Whether something fell so near to it that it still rings. */
export const isAtBell = (
  piece: Piece,
  { x, y }: Readonly<{ x: number; y: number }>,
): boolean => {
  const { left, right, top, bottom } = bellBox(piece, NEAR)
  return x > left && x < right && y > top && y < bottom
}
const NEAR = 40

/**
 * A bell with somebody's likeness on it. No weapon makes it ring, only a blow that
 * throws that somebody against it.
 */
export const foesBell: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => (piece.state === "" ? [bellBox(piece)] : []),
  struck: (piece, run) =>
    tell(run, piece, "clonks", { x: piece.x, y: piece.y - BELL.high }),
  step(piece, run) {
    if (isRung(piece, run)) ringBell(piece, run)
  },
}
