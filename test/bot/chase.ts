import { type Box, overlaps } from "@/src/sim/body"
import {
  isDown,
  isHiddenIn,
  isTaut,
  kettleBox,
} from "@/src/sim/foes/bridegoneFalls"
import type { Foe } from "@/src/sim/foes/foe"
import { allFurniture } from "@/src/sim/furniture"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"

/*
 * What a bot knows of the Bridegone: that his kettles pull him off his feet, and what to
 * strike when he is out of reach. All of it is seen: the string, the line that sags under
 * him, and the chimney that coughs.
 */

/** What it is worth to have him flat on his face, in health. */
const FALL_WORTH = 30

const boxesOf = (piece: Piece, run: Run): readonly Box[] =>
  allFurniture()[piece.kind].boxes?.(piece, run) ?? []

/** What to strike instead of him now: a post of his line, or the pot that coughs. */
const insteadOf = (run: Run, { flight }: Foe): Piece | undefined =>
  run.rooms[run.at].pieces.find(
    (piece) =>
      isHiddenIn(run, piece) ||
      (piece.kind === "washLine" && piece.id === flight?.on),
  )

export const boxesInstead = (run: Run, foe: Foe): readonly Box[] | null => {
  if (foe.kind !== "bridegone") return null
  const piece = insteadOf(run, foe)
  return piece ? boxesOf(piece, run) : null
}

/** What a blow at this place does besides, if he falls over it. */
export const worthOfFall = (foe: Foe, box: Box): number => {
  if (foe.kind !== "bridegone" || !foe.flight || isDown(foe)) return 0
  const { kettles, on } = foe.flight
  const isWhirling = foe.attack === "string" && foe.mood === "strike"
  const isMet = overlaps(box, kettleBox(kettles))
  return (isMet && (isWhirling || isTaut(foe))) || on !== null ? FALL_WORTH : 0
}

/** The same for a blow at what holds him up, or hides him. */
export const worthOfProp = (
  run: Run,
  foes: readonly Foe[],
  box: Box,
): number => {
  const him = foes.find(({ kind }) => kind === "bridegone")
  if (!him?.flight) return 0
  const { on, leap } = him.flight
  const isIn = him.attack === "pots" && him.mood === "windup"
  const isMet = run.rooms[run.at].pieces.some(
    (piece) =>
      piece.id === on &&
      !leap &&
      (isIn || piece.kind === "washLine") &&
      boxesOf(piece, run).some((one) => overlaps(box, one)),
  )
  return isMet ? FALL_WORTH : 0
}
