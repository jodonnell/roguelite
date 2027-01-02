import { type Box, overlaps } from "@/src/sim/body"
import { isDown, isTaut, kettleBox } from "@/src/sim/foes/bridegoneFalls"
import type { Foe } from "@/src/sim/foes/foe"
import { allFurniture } from "@/src/sim/furniture"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"

/*
 * What a bot knows of the Bridegone: that his kettles pull him off his feet, and what to
 * strike when he is out of reach. All of it is seen: the string, and the line that sags
 * under him.
 */

/** What it is worth to have him flat on his face, in health. */
const FALL_WORTH = 30

const boxesOf = (piece: Piece, run: Run): readonly Box[] =>
  allFurniture()[piece.kind].boxes?.(piece, run) ?? []

/** What to strike instead of him now: a post of the line that he bends. */
const insteadOf = (run: Run, { flight }: Foe): Piece | undefined =>
  run.rooms[run.at].pieces.find(
    ({ kind, id }) => kind === "washLine" && id === flight?.on,
  )

export const boxesInstead = (run: Run, foe: Foe): readonly Box[] | null => {
  if (foe.kind !== "bridegone") return null
  const piece = insteadOf(run, foe)
  return piece ? boxesOf(piece, run) : null
}

/** What a blow at this place does besides, if he falls over it. */
export const worthOfFall = (foe: Foe, box: Box): number => {
  if (foe.kind !== "bridegone" || !foe.flight || isDown(foe)) return 0
  const { kettles } = foe.flight
  const isWhirling = foe.attack === "string" && foe.mood === "strike"
  const isMet = overlaps(box, kettleBox(kettles))
  return isMet && (isWhirling || isTaut(foe)) ? FALL_WORTH : 0
}

/** The same for a blow at what holds him up. */
export const worthOfProp = (
  run: Run,
  foes: readonly Foe[],
  box: Box,
): number => {
  const him = foes.find(({ kind }) => kind === "bridegone")
  if (!him?.flight) return 0
  const { on, leap } = him.flight
  const isMet = run.rooms[run.at].pieces.some(
    (piece) =>
      piece.id === on &&
      !leap &&
      piece.kind === "washLine" &&
      boxesOf(piece, run).some((one) => overlaps(box, one)),
  )
  return isMet ? FALL_WORTH : 0
}
