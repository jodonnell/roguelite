import { roomsSeen } from "@/src/sim/entrance"
import { backLine } from "@/src/draw/lucky/lines"
import { wonBackLine } from "@/src/draw/hunter/telling"
import type { Legacy } from "@/src/sim/legacy"
import { parts } from "@/src/sim/parts"
import { foes } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/** With less than this left of a lord, it was close. */
const CLOSE = 0.5
/** So many have to have gone before, for the farthest to be worth a word. */
const FEW = 3

/** How near a fallen hero came to beating the lord, if that was near. */
export const closeLine = ({ rooms, at, castle }: Run): string | null => {
  const lords = rooms[at].foes.filter(({ kind }) => kindOf(kind).isBoss)
  if (at !== castle.boss || lords.length === 0) return null
  const left = lords.reduce((sum, { health }) => sum + health, 0)
  const all = lords.reduce((sum, { kind }) => sum + foes[kind].health, 0)
  const part = Math.max(1, Math.round((left / all) * 100))
  return part <= CLOSE * 100 ? `So close: the boss had ${part}% left` : null
}

/**
 * What was near, or better than ever, in a run that is over: a reason to go again.
 * The family has this heir already, as the last. If there is nothing, it is null.
 */
export const featOf = (run: Run, family: Legacy["family"]): string | null => {
  const { ending, part, seenBefore } = run
  const { hunter, hoard, heir } = run
  if (hunter?.isBeaten) {
    const last = hoard.returned.at(-1)
    return wonBackLine(last?.name === heir.name ? last.gold : 0)
  }
  const back = family.at(-1)?.hatBack
  if (back) return backLine(back.name, back.from)
  if (ending === "won") return null
  const close = closeLine(run)
  if (close) return close
  const before = family.slice(0, -1)
  if (part > 0 && before.every((one) => (one.part ?? 0) < part)) {
    return `Your first time in ${parts[part].name}`
  }
  const seen = seenBefore + roomsSeen(run)
  const isFarthest = before.every((one) => one.rooms < seen)
  return before.length >= FEW && isFarthest
    ? `${seen} rooms seen: your most so far`
    : null
}
