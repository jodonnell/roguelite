import { isAtBeginning } from "@/src/sim/entrance"
import { rooms as templates } from "@/src/sim/rooms"
import { shuffled } from "@/src/sim/secrets/places"
import type { Run } from "@/src/sim/state"
import { lowSecrets } from "./index"
import { LOW_IN } from "./names"

/** So many are in each of the two parts. */
export const LOW_EACH = 2

/** Hides some of those that are at home in this part. The first castle has none: it teaches. */
export const placeLow = (run: Run) => {
  const { castle, secrets, gone, part } = run
  const names = LOW_IN[part]
  if (!names || gone === 0) return
  // From numbers of its own, so that a run is as it would be without them.
  const keeper = { random: (run.random ^ 0x10e5ec) >>> 0 }
  const taken = new Set(secrets.laid.map(({ room }) => room))
  const all = castle.rooms.flatMap(({ template }, room) => {
    const { kind } = templates[template]
    const isOther = kind === "nook" || kind === "hidden" || kind === "boss"
    const isNotYet = isAtBeginning(run, room)
    return isOther || isNotYet || room === castle.lodger ? [] : [room]
  })
  let count = 0
  for (const name of shuffled(keeper, names)) {
    if (count === LOW_EACH) return
    const { lay } = lowSecrets[name]
    const mixed = shuffled(keeper, all)
    // Rooms that keep no secret yet come first.
    const rooms = [
      ...mixed.filter((room) => !taken.has(room)),
      ...mixed.filter((room) => taken.has(room)),
    ]
    if (lay({ run, keeper, rooms })) count += 1
  }
}
