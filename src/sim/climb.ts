import type { Castle } from "./castle"
import { LAST_PART } from "./parts"

/*
 * How bold the foes of a room are: from 0 in the first ones, which teach, to 1 in the
 * last before the boss. It is by how far the hero has come, not by how large the
 * castle is. The bolder they are, the more of them there are, the shorter they wait
 * for each other, the more often they do something together, and the more they hurt. None of them has more
 * health for it, and each still warns for as long.
 */

/**
 * How bold they are in the first and in the last rooms of each part of the castle. One
 * begins kinder than the one before has ended, so that there is time to breathe.
 */
const FROM_IN_LAST = 0.6
const LAST_IN_FIRST = 0.75

/** After so many heirs a family has learned enough for foes as bold as they get. */
const LEARNED_BY = 1
/** So bold are those of the first heir, as a part of that. */
const AT_FIRST = 0.7

/** This far from the start they are as they are drawn. */
const KIND_UNTIL = 1

export const boldnessAt = (
  away: number,
  { rooms, boss }: Castle,
  gone = LEARNED_BY,
  part = 0,
): number => {
  const last = Math.max(KIND_UNTIL + 1, rooms[boss].away - 1)
  const way = Math.max(
    0,
    Math.min(1, (away - KIND_UNTIL) / (last - KIND_UNTIL)),
  )
  // Who has got further in has learned enough on the way.
  const learned = byBoldness(Math.min(1, gone / LEARNED_BY), AT_FIRST, 1)
  if (part === 0) return LAST_IN_FIRST * way * learned
  const further = part / LAST_PART
  return byBoldness(
    way,
    FROM_IN_LAST * further,
    byBoldness(further, LAST_IN_FIRST, 1),
  )
}

/** Something between what it is where they are kind, and where they are bold. */
export const byBoldness = (boldness: number, kind: number, bold: number) =>
  kind + (bold - kind) * boldness
