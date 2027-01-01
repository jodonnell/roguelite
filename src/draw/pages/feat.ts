import { roomsSeen } from "@/src/sim/entrance"
import { backLine } from "@/src/draw/lucky/lines"
import { wonBackLine } from "@/src/draw/hunter/telling"
import type { Guild } from "@/src/sim/guild"
import { parts } from "@/src/sim/parts"
import { foes } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/** With less than this left of a lord, it was close. */
const CLOSE = 0.5
/** So many have to have gone before, for the farthest to be worth a word. */
const FEW = 3

/**
 * What was near, or better than ever, in a run that is over: a reason to go again.
 * The guild has this ringer already, as the last. If there is nothing, it is null.
 */
export const featOf = (run: Run, ringers: Guild["ringers"]): string | null => {
  const { rooms, at, ending, castle, part, seenBefore } = run
  const { hunter, hoard, ringer } = run
  if (hunter?.isBeaten) {
    const last = hoard.returned.at(-1)
    return wonBackLine(last?.name === ringer.name ? last.gold : 0)
  }
  const back = ringers.at(-1)?.hatBack
  if (back) return backLine(back.name, back.from)
  if (ending === "won") return null
  const lords = rooms[at].foes.filter(({ kind }) => kindOf(kind).isBoss)
  if (at === castle.boss && lords.length > 0) {
    const left = lords.reduce((sum, { health }) => sum + health, 0)
    const all = lords.reduce((sum, { kind }) => sum + foes[kind].health, 0)
    const part = Math.max(1, Math.round((left / all) * 100))
    if (part <= CLOSE * 100) return `So close: the boss had ${part}% left`
  }
  const before = ringers.slice(0, -1)
  if (part > 0 && before.every((one) => (one.part ?? 0) < part)) {
    return `Nobody before ever came as far as ${parts[part].name}`
  }
  const seen = seenBefore + roomsSeen(run)
  const isFarthest = before.every((one) => one.rooms < seen)
  return before.length >= FEW && isFarthest
    ? `${seen} rooms seen, more than anybody before`
    : null
}
