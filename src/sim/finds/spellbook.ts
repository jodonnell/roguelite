import { freshSpell } from "@/src/sim/conjure"
import { pick } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { heroMiddle } from "./harm"
import { type FindName, findOf } from "./index"

/*
 * Finds that have to do with spells are of no use to whoever has none. So each brings
 * one along, and there is none of them where no spell is left to be brought.
 */

/** What changes a knack is of no use to a hero of another kind either. */
export const canTurnUp = (
  { spell, unread, heir }: Run,
  name: FindName,
): boolean => {
  const { theme, only } = findOf(name)
  if (only && only !== heir.hero) return false
  return theme !== "spells" || spell !== null || unread.length > 0
}

export const bringSpell = (run: Run) => {
  if (run.spell || run.unread.length === 0) return
  const name = pick(run, run.unread)
  run.unread = run.unread.filter((other) => other !== name)
  run.spell = freshSpell(name)
  const { x, y } = heroMiddle(run)
  run.events.push({ type: "spell", spell: name, deed: "taken", x, y, reach: 0 })
}
