import type { Ancestor } from "./legacy"
import { parts } from "./parts"
import { draw } from "./random"
import type { RoomName } from "./rooms"
import type { Run } from "./state"

/*
 * A lord who has lost to a family again and again thinks about it, and sometimes comes
 * with an idea. What it thinks of is in the file of its own ideas.
 */

/** How often it has lost to them when it begins to think. */
export const KNOWN_FROM = 2
/** Once in so many times it has an idea then. */
const ODDS = 2
/** All that is won in its hall is worth so much more then. */
const RICHER = 1.25

export type Beaten = Partial<Record<RoomName, number>>

/** The halls whose lords have fallen in a run, the first of them first. */
export const beatenIn = ({
  part,
  from,
  way,
  ending,
}: Pick<Run, "part" | "from" | "way" | "ending">): RoomName[] =>
  parts
    .slice(from, part + (way || ending === "won" ? 1 : 0))
    .map(({ boss }) => boss)

/** How often each lord has lost to the family. */
export const timesBeaten = (family: readonly Ancestor[]): Beaten => {
  const times: Beaten = {}
  for (const hall of family.flatMap(({ beaten }) => beaten ?? [])) {
    times[hall] = (times[hall] ?? 0) + 1
  }
  return times
}

/** Whether the lord of this hall has an idea now. Ask it once, as it wakes. */
export const hasIdea = (run: Run): boolean => {
  const { template } = run.castle.rooms[run.at]
  const times = run.left?.beaten?.[template] ?? 0
  // Nothing is drawn before that, so that the first fights are as they always were.
  if (times < KNOWN_FROM || draw(run, ODDS) > 0) return false
  run.rooms[run.at].riches *= RICHER
  return true
}
