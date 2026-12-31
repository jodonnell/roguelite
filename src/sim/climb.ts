import type { Castle } from "./castle"

/*
 * How bold the foes of a room are: from 0 in the first ones, which teach, to 1 in the
 * last before the boss. It is by how far the hero has come, not by how large the
 * castle is. The bolder they are, the more of them there are, the shorter they wait
 * for each other, the more often they do something together, and the more they hurt. None of them has more
 * health for it, and each still warns for as long.
 */

/** After so many heirs a family has learned enough for foes as bold as they get. */
const LEARNED_BY = 2

/** This far from the start they are as they are drawn. */
const KIND_UNTIL = 1

export const boldnessAt = (
  away: number,
  { rooms, boss }: Castle,
  gone = LEARNED_BY,
): number => {
  const last = Math.max(KIND_UNTIL + 1, rooms[boss].away - 1)
  const part = (away - KIND_UNTIL) / (last - KIND_UNTIL)
  return Math.max(0, Math.min(1, part)) * Math.min(1, gone / LEARNED_BY)
}

/** Something between what it is where they are kind, and where they are bold. */
export const byBoldness = (boldness: number, kind: number, bold: number) =>
  kind + (bold - kind) * boldness
