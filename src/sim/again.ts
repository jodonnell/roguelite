import { lordsIn } from "./legacy"
import { parts } from "./parts"
import type { RoomName } from "./rooms"
import type { Run } from "./state"

/*
 * What the lords remember: how often the family has beaten each of them. One who was
 * beaten more than once has thought about it, and may come with something new.
 */

/** So often each lord was beaten, by its hall. */
export type Beaten = Readonly<Partial<Record<RoomName, number>>>

/** The halls of those that have fallen in this run, the first of them first. */
export const beatenIn = (run: Run): RoomName[] =>
  parts.slice(run.from, run.from + lordsIn(run)).map(({ boss }) => boss)

/** How often each has fallen, by what every heir has done. */
export const timesBeaten = (
  family: readonly Readonly<{ beaten?: readonly RoomName[] }>[],
): Beaten => {
  const times: Partial<Record<RoomName, number>> = {}
  for (const hall of family.flatMap(({ beaten = [] }) => beaten)) {
    times[hall] = (times[hall] ?? 0) + 1
  }
  return times
}
