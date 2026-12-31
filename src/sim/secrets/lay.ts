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
  const all = castle.rooms.map((_, room) => room)
  for (const name of inOrder) {
    const { laid } = run.secrets
    if (laid.length === SECRETS) return
    const used = laid.flatMap(roomsOf)
    const rooms = shuffled(
      keeper,
      all.filter((room) => room !== castle.boss && !used.includes(room)),
    )
    const one = secrets[name].lay({ run, keeper, rooms })
    if (one) laid.push(one)
  }
}
