import type { FurnitureName } from "@/src/sim/furniture"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Room } from "@/src/sim/state"
import type { OddmentName } from "@/src/sim/secrets/names"
import { type Place, shuffled, spotsIn } from "@/src/sim/secrets/places"
import { type Laid, laidWith, put, type Site } from "@/src/sim/secrets/secret"

type Need = Readonly<{
  /** So many cells of even floor to each side, and of air over all of them. */
  aside: number
  over: number
  /** Whether it can be in this room at all, and at this place of it. */
  suits?: (room: Room) => boolean
  isGood?: (room: Room, place: Place) => boolean
}>
type More = Partial<Pick<Piece, "length" | "vx" | "spin">>

/** Lays a small secret that is one piece on the floor of a room, of the same name. */
export const layOddment = (
  site: Site,
  kind: OddmentName & FurnitureName,
  { suits, isGood, ...need }: Need,
  more: () => More = () => ({}),
): Laid | null => {
  const { run, keeper, rooms } = site
  for (const room of rooms) {
    const now = run.rooms[room]
    if (suits && !suits(now)) continue
    const [place] = shuffled(
      keeper,
      spotsIn(run, room, need).filter((one) => isGood?.(now, one) ?? true),
    )
    if (!place) continue
    const parts = [put(site, room, kind, place, more())]
    return laidWith({ kind, room, parts, keepsake: -1 })
  }
  return null
}
