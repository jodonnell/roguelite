import { shuffled, spotsIn } from "@/src/sim/secrets/places"
import { put } from "@/src/sim/secrets/secret"
import type { LowSecret } from "./low"

export const supper: LowSecret = {
  sign: "A supper in a hatch goes up or down on a rope as one comes near. In the next room is a hatch as well.",
  answer:
    "Send it off, strike the rope while it is away, and go to the other room.",
  lay(site) {
    const { run, keeper, rooms } = site
    const placeIn = (room: number) =>
      shuffled(keeper, spotsIn(run, room, { aside: 1, over: 5 }))[0]
    for (const room of rooms) {
      const next = run.castle.rooms[room].exits.find(({ to }) =>
        rooms.includes(to),
      )
      if (!next) continue
      const [here, there] = [placeIn(room), placeIn(next.to)]
      if (!here || !there) continue
      put(site, room, "supperHatch", here, { vx: next.to })
      put(site, next.to, "supperHatch", there, { vx: room })
      // The other is empty until it comes there.
      const other = run.rooms[next.to].pieces.at(-1)
      if (other) other.state = "away"
      const first = run.rooms[room].pieces.at(-1)
      if (first) first.state = "here"
      return true
    }
    return false
  },
}
