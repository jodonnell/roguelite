import type { FurnitureName } from "@/src/sim/furniture"
import type { Piece } from "@/src/sim/furniture/piece"
import { shuffled, spotsIn } from "@/src/sim/secrets/places"
import { pieceIn, put, type Site } from "@/src/sim/secrets/secret"

/** Lays one that is a single piece, and gives that. */
export const layOne = (
  site: Site,
  kind: FurnitureName,
  need: Readonly<{ aside: number; over: number }>,
): Piece | undefined => {
  const { run, keeper, rooms } = site
  for (const room of rooms) {
    const [place] = shuffled(keeper, spotsIn(run, room, need))
    if (place) return pieceIn(run, room, put(site, room, kind, place))
  }
  return undefined
}
