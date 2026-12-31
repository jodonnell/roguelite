import { CELL } from "@/src/sim/grid"
import { draw } from "@/src/sim/random"
import { pickGroup, shuffled, spotsIn } from "./places"
import { laidWith, over, put, type SecretKind } from "./secret"

const URNS = 3

export const tellingWindow: SecretKind = {
  sign: "A small window shows three pots, and light in one of them.",
  answer: "Find these three in another room, and strike the one that was lit.",
  lay(site) {
    const { run, keeper, rooms } = site
    for (const room of rooms) {
      const spots = spotsIn(run, room, { aside: 1, over: 3 })
      const group = pickGroup(keeper, spots, URNS, 2 * CELL)
      if (!group) continue
      const elsewhere = rooms.filter((other) => other !== room)
      for (const other of elsewhere) {
        const walls = spotsIn(run, other, { aside: 1, over: 5 })
        const [wall] = shuffled(keeper, walls)
        if (!wall) continue
        // From the left to the right, as the picture has them.
        const places = group.toSorted((a, b) => a.x - b.x)
        const parts = places.map((place) => put(site, room, "urn", place))
        const answer = draw(keeper, URNS)
        return laidWith({
          kind: "tellingWindow",
          room,
          parts,
          answer,
          sign: { room: other, piece: put(site, other, "tellingWindow", wall) },
          keepsake: put(site, room, "keepsake", {
            x: places[answer].x,
            y: over(places[answer]).y - CELL / 2,
          }),
        })
      }
    }
    return null
  },
}
