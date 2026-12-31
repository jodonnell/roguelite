import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { secrets } from "./index"
import { SECRET_NAMES } from "./names"
import { shuffled } from "./places"
import type { Laid } from "./secret"
import { isWhole, PANES_EACH } from "./window"

/** So many are in each castle, all of another kind and in rooms of their own. */
export const SECRETS = 3

const roomsOf = ({ room, sign, way }: Laid) => [
  room,
  ...(sign ? [sign.room] : []),
  ...(way ? [way.to] : []),
]

/**
 * Hides secrets in the castle. Those that still keep a pane come first, so that nobody
 * looks for the last one forever.
 */
export const placeSecrets = (run: Run) => {
  // The first castle teaches, and one can't learn two things at a time.
  if (run.gone === 0) return
  // From numbers of its own, so that a run is as it would be without them.
  const keeper = { random: (run.random ^ 0x5ec2e7) >>> 0 }
  const names = shuffled(keeper, SECRET_NAMES)
  const isKept = (name: (typeof names)[number]) =>
    isWhole(run.panes) || (run.panes[name] ?? 0) < PANES_EACH
  const inOrder = [
    ...names.filter(isKept),
    ...names.filter((name) => !isKept(name)),
  ]
  const { castle } = run
  // Whoever lives in the castle has enough to say without them.
  const all = castle.rooms.flatMap(({ template }, room) =>
    room === castle.boss ||
    room === castle.lodger ||
    rooms[template].kind === "nook"
      ? []
      : [room],
  )
  for (const name of inOrder) {
    const { laid } = run.secrets
    if (laid.length === SECRETS) return
    const used = laid.flatMap(roomsOf)
    const free = shuffled(
      keeper,
      all.filter((room) => !used.includes(room)),
    )
    const one = secrets[name].lay({ run, keeper, rooms: free })
    if (one) laid.push(one)
  }
}
