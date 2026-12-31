import { CELL } from "@/src/sim/grid"
import { type Place, shuffled, spotsIn } from "@/src/sim/secrets/places"
import { laidWith, put, type SecretKind } from "@/src/sim/secrets/secret"

/** How far it is to its hole, in cells. */
const NEAREST = 6
const FARTHEST = 10

/** How many cells there are from here that it can tiptoe along. */
const wayFrom = (free: ReadonlySet<string>, { x, y }: Place, way: 1 | -1) => {
  let cells = 0
  while (cells < FARTHEST && free.has(`${x + way * (cells + 1) * CELL},${y}`)) {
    cells += 1
  }
  return cells
}

export const shyPot: SecretKind = {
  sign: "A pot with feet trembles where there was a fight, and shows a white flag.",
  answer: "Step back, do nothing, and let it go home.",
  lay(site) {
    const { run, keeper, rooms } = site
    for (const room of rooms) {
      // It hid from a fight, so there has to be one.
      if (run.rooms[room].lostFoes === 0) continue
      const spots = spotsIn(run, room, { aside: 0, over: 2 })
      const free = new Set(spots.map(({ x, y }) => `${x},${y}`))
      const ways = shuffled(keeper, spots).flatMap((place) =>
        ([1, -1] as const).map((way) => ({
          place,
          way,
          cells: wayFrom(free, place, way),
        })),
      )
      const good = ways.find(({ cells }) => cells >= NEAREST)
      if (!good) continue
      const { place, way, cells } = good
      return laidWith({
        kind: "shyPot",
        room,
        parts: [put(site, room, "shyPot", place, { vx: way, length: cells })],
        keepsake: -1,
      })
    }
    return null
  },
}
