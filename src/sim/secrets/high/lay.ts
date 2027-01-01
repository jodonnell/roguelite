import { isAtBeginning } from "@/src/sim/entrance"
import { draw, type Keeper } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { shuffled, spotsIn } from "@/src/sim/secrets/places"
import { put, type Site } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { highKinds } from "./kinds"
import { highLoreOf } from "./lore"
import { HIGH_NAMES } from "./names"

/** Of those that are known already, one in so many is in a castle. */
const AGAIN = 2

/** The rooms where one of these can be, those first that have no other secret. */
const roomsFor = (run: Run, keeper: Keeper): number[] => {
  const { castle, secrets, hidden } = run
  const isOther = new Set([
    ...secrets.laid.map(({ room }) => room),
    ...hidden.ways.map(({ room }) => room),
  ])
  const all = shuffled(
    keeper,
    castle.rooms.flatMap(({ template }, room) => {
      const { kind } = rooms[template]
      const isEnd = room === castle.boss || room === castle.lodger
      const isTooSmall = kind === "nook" || kind === "hidden"
      const isNotYet = isAtBeginning(run, room)
      return isEnd || isTooSmall || isNotYet ? [] : [room]
    }),
  )
  return [
    ...all.filter((room) => !isOther.has(room)),
    ...all.filter((room) => isOther.has(room)),
  ]
}

/** Hides the secrets that are only in this part, each in a room of its own. */
export const placeHigh = (run: Run) => {
  const names = HIGH_NAMES.filter((name) => highKinds[name].part === run.part)
  if (run.gone === 0 || names.length === 0) return
  // From numbers of its own, so that a run is as it would be without them.
  const keeper = { random: (run.random ^ 0x319c7b) >>> 0 }
  const { found } = highLoreOf(run)
  const free = roomsFor(run, keeper)
  for (const name of names) {
    const { aside, over, isForEach, suits, isGood, more } = highKinds[name]
    const site: Site = { run, keeper, rooms: free }
    const isDue =
      isForEach || !found.includes(name) || draw(keeper, AGAIN) === 0
    if (!isDue || !(suits?.(site) ?? true)) continue
    for (const room of free) {
      const place = shuffled(keeper, spotsIn(run, room, { aside, over })).find(
        (one) => isGood?.(site, room, one) ?? true,
      )
      if (!place) continue
      const {
        x = place.x,
        y = place.y,
        ...rest
      } = more?.(site, place, room) ?? {}
      put(site, room, name, { x, y }, rest)
      free.splice(free.indexOf(room), 1)
      break
    }
  }
}
