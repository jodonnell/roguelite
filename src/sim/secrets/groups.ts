import type { FurnitureName } from "@/src/sim/furniture"
import { CELL } from "@/src/sim/grid"
import type { SecretName } from "./names"
import { pickGroup, spotsIn } from "./places"
import { laidWith, over, put, type Laid, type Site } from "./secret"

type Group = Readonly<{
  kind: SecretName
  piece: FurnitureName
  count: number
  /** So many cells lie between two of them, and are free over each. */
  apart: number
  high: number
}>

/** Lays a few of the same in one room, all in sight of each other. */
export const layGroup = (
  site: Site,
  { kind, piece, count, apart, high }: Group,
): Laid | null => {
  const { run, keeper, rooms } = site
  for (const room of rooms) {
    const spots = spotsIn(run, room, { aside: 1, over: high })
    const group = pickGroup(keeper, spots, count, apart * CELL)
    if (!group) continue
    const parts = group.map((place) => put(site, room, piece, place))
    const x = group.reduce((sum, place) => sum + place.x, 0) / count
    const [middle] = group.toSorted(
      (a, b) => Math.abs(a.x - x) - Math.abs(b.x - x),
    )
    const keepsake = put(site, room, "keepsake", over(middle))
    return laidWith({ kind, room, parts, keepsake })
  }
  return null
}
