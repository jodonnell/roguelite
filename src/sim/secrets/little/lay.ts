import { isAtBeginning } from "@/src/sim/entrance"
import { rooms as templates } from "@/src/sim/rooms"
import { shuffled, spotsIn } from "@/src/sim/secrets/places"
import { put, type Site } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { littleSecrets } from "./index"
import { LITTLE_IN, type LittleName } from "./names"

/** So many are in each part. */
export const LITTLE_EACH = 3

/** Puts one into the first of these rooms that has a place for it, and tells which. */
export const layLittle = (site: Site, name: LittleName): number | null => {
  const { run, keeper, rooms } = site
  const { aside, over, more } = littleSecrets[name]
  for (const room of rooms) {
    const { grid } = run.rooms[room]
    for (const place of shuffled(keeper, spotsIn(run, room, { aside, over }))) {
      const own = more ? more(site, grid, place) : {}
      if (!own) continue
      put(site, room, name, place, own)
      return room
    }
  }
  return null
}

/** Hides some of those that are at home in this part. The first castle has none: it teaches. */
export const placeLittle = (run: Run) => {
  const { castle, hidden, secrets, gone, part } = run
  if (gone === 0) return
  // From numbers of its own, so that a run is as it would be without them.
  const keeper = { random: (run.random ^ 0x17771e) >>> 0 }
  const isTaken = (room: number) =>
    secrets.laid.some((laid) => laid.room === room) ||
    hidden.ways.some((way) => way.room === room)
  const mixed = shuffled(
    keeper,
    castle.rooms.flatMap(({ template }, room) => {
      const { kind } = templates[template]
      const isOther = kind === "nook" || kind === "hidden" || kind === "boss"
      return isOther || isAtBeginning(run, room) || room === castle.lodger
        ? []
        : [room]
    }),
  )
  // Rooms that keep no secret yet come first, and none gets two of these.
  let rooms = [
    ...mixed.filter((room) => !isTaken(room)),
    ...mixed.filter(isTaken),
  ]
  let count = 0
  for (const name of shuffled(keeper, LITTLE_IN[part] ?? [])) {
    if (count === LITTLE_EACH) return
    const room = layLittle({ run, keeper, rooms }, name)
    if (room === null) continue
    rooms = rooms.filter((other) => other !== room)
    count += 1
  }
}
