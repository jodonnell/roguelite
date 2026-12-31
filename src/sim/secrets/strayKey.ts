import { draw } from "@/src/sim/random"
import { type Place, shuffled, spotsIn } from "./places"
import { laidWith, over, put, type SecretKind } from "./secret"

/** Its head and its keyhole have one of so many shapes. */
export const KEY_SHAPES = 4

export const strayKey: SecretKind = {
  sign: "A key that comes along, and pulls one way when it hangs still.",
  answer: "Go where it pulls, to the little door with a keyhole of its shape.",
  lay(site) {
    const { run, keeper, rooms } = site
    const found: { room: number; place: Place }[] = []
    for (const room of rooms) {
      const spots = spotsIn(run, room, { aside: 1, over: 4 })
      const [place] = shuffled(keeper, spots)
      if (place) found.push({ room, place })
      if (found.length === 2) break
    }
    const [here, there] = found
    if (!there) return null
    return laidWith({
      kind: "strayKey",
      room: there.room,
      parts: [put(site, there.room, "keyhole", there.place)],
      answer: draw(keeper, KEY_SHAPES),
      sign: {
        room: here.room,
        piece: put(site, here.room, "strayKey", over(here.place)),
      },
      keepsake: put(site, there.room, "keepsake", over(there.place)),
    })
  },
}
