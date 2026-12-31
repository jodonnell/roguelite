import { shuffled, spotsIn } from "@/src/sim/secrets/places"
import { pieceIn, put } from "@/src/sim/secrets/secret"
import type { LowSecret } from "./low"

/** So far from its book it is in the last room. */
const FROM_BOOK = 240

export const strayPage: LowSecret = {
  sign: "A page flutters on the floor, and flies off by a door as one comes near. Rooms away lies a torn book.",
  answer: "Go after it, through three rooms, until it is home.",
  lay(site) {
    const { run, keeper, rooms } = site
    const needs = { aside: 1, over: 3 }
    for (const last of rooms) {
      const [book] = shuffled(keeper, spotsIn(run, last, needs))
      if (!book) continue
      const { exits } = run.castle.rooms[last]
      for (const { to: middle } of shuffled(keeper, exits)) {
        const before = run.castle.rooms[middle].exits.find(
          ({ to }) => to !== last && rooms.includes(to),
        )
        if (!before || !rooms.includes(middle)) continue
        const pages = [before.to, middle, last].map((room) => ({
          room,
          place: shuffled(keeper, spotsIn(run, room, needs)).find(
            ({ x, y }) =>
              room !== last || Math.hypot(x - book.x, y - book.y) > FROM_BOOK,
          ),
        }))
        if (pages.some(({ place }) => !place)) continue
        pages.forEach(({ room, place }, i) => {
          if (!place) return
          const next = pages[i + 1]?.room
          const door = run.castle.rooms[room].exits.findIndex(
            ({ to }) => to === next,
          )
          const id = put(site, room, "strayPage", place, { length: door })
          const page = pieceIn(run, room, id)
          if (page) page.state = i === 0 ? "rests" : "waits"
        })
        put(site, last, "tornBook", book)
        return true
      }
    }
    return false
  },
}
