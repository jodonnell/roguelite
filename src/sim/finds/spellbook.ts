import { freshSpell } from "@/src/sim/conjure"
import { pick } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { heroMiddle } from "./harm"
import { type FindName, findOf } from "./index"

/*
 * Finds that have to do with spells are of no use to whoever has none. So each brings
 * one along, and there is none of them where no spell is left to be brought.
 */

export const canTurnUp = (
  { heir, spell, unread }: Run,
  name: FindName,
): boolean => {
  const { hero = heir.hero, theme } = findOf(name)
  const hasSpells = spell !== null || unread.length > 0
  return hero === heir.hero && (theme !== "spells" || hasSpells)
}

export const bringSpell = (run: Run) => {
  if (run.spell || run.unread.length === 0) return
  const name = pick(run, run.unread)
  run.unread = run.unread.filter((other) => other !== name)
  run.spell = freshSpell(name)
  const { x, y } = heroMiddle(run)
  run.events.push({ type: "spell", spell: name, deed: "taken", x, y, reach: 0 })
}
