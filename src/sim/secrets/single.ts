import type { FurnitureName } from "@/src/sim/furniture"
import type { SecretName } from "./names"
import { shuffled, spotsIn } from "./places"
import { laidWith, over, put, type Laid, type Site } from "./secret"

/** Lays a secret that is one piece on the floor of a room, of the same name. */
export const layOne = (
  site: Site,
  kind: SecretName & FurnitureName,
  need: Readonly<{ aside: number; over: number }>,
): Laid | null => {
  for (const room of site.rooms) {
    const [place] = shuffled(site.keeper, spotsIn(site.run, room, need))
    if (!place) continue
    return laidWith({
      kind,
      room,
      parts: [put(site, room, kind, place, { length: 0 })],
      keepsake: put(site, room, "keepsake", over(place)),
    })
  }
  return null
}
