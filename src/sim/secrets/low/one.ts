import type { FurnitureName } from "@/src/sim/furniture"
import { CELL } from "@/src/sim/grid"
import type { Piece } from "@/src/sim/furniture/piece"
import { shuffled, spotsIn } from "@/src/sim/secrets/places"
import { pieceIn, put, type Site } from "@/src/sim/secrets/secret"

/** Lays one that is a single piece, and gives that. */
export const layOne = (
  site: Site,
  kind: FurnitureName,
  {
    fromTop = 0,
    ...need
  }: Readonly<{
    aside: number
    over: number
    /** So many cells of the room are over its floor, or the health bar hides it. */
    fromTop?: number
  }>,
): Piece | undefined => {
  const { run, keeper, rooms } = site
  for (const room of rooms) {
    const [place] = shuffled(
      keeper,
      spotsIn(run, room, need).filter(({ y }) => y >= fromTop * CELL),
    )
    if (place) return pieceIn(run, room, put(site, room, kind, place))
  }
  return undefined
}
