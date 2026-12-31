import { draw, seedRandom } from "./random"
import type { RoomName } from "./rooms"
import type { Run } from "./state"

/*
 * What a lord has thought of since the family last beat it. The first two fights are as
 * they always were. After that it comes with something new about every second time. It
 * keeps to that until it is beaten with it, so that one can learn the answer.
 */

/** The ideas of each lord, by its hall, in the order in which it has them. What they do is up to it. */
const IDEAS = {
  bellChamber: ["guest", "echo"],
  organLoft: ["rope", "umbrella"],
  dryingLoft: ["elastic", "springs"],
  weighHouse: ["bowls", "plumb"],
  recordHall: ["stop", "stays"],
} as const satisfies Partial<Record<RoomName, readonly string[]>>

type Hall = keyof typeof IDEAS
/** What the lord of this hall can think of. */
export type IdeaOf<H extends Hall> = (typeof IDEAS)[H][number]
export type IdeaName = IdeaOf<Hall>

/** How often the family has beaten each lord, by its hall. */
export type Beaten = Partial<Record<RoomName, number>>

/** So often a lord is beaten before it thinks about it. */
const THINKS_AFTER = 2
/** It comes with an idea once in so many times. */
const ONCE_IN = 2
/** What such a fight pays, as many times as others do. */
const PAYS = 1.25
/** From numbers of its own, so that nothing else depends on it. */
const OWN_NUMBERS = 47

export const ideasOf = (lord: RoomName): readonly IdeaName[] =>
  (IDEAS as Partial<Record<RoomName, readonly IdeaName[]>>)[lord] ?? []

/** What the lord of this hall has thought of in this run, if it is met here at all. */
export const thoughtIn = <H extends Hall>(
  { idea }: Pick<Run, "idea">,
  hall: H,
): IdeaOf<H> | null =>
  IDEAS[hall].some((own) => own === idea) ? (idea as IdeaOf<H>) : null

/** What the lord of this hall comes with this time, if it is anything new. */
export const drawIdea = (
  random: number,
  lord: RoomName,
  beaten: Beaten,
): IdeaName | null => {
  const ideas = ideasOf(lord)
  const times = beaten[lord] ?? 0
  if (ideas.length === 0 || times < THINKS_AFTER) return null
  const own = { random: seedRandom(random + OWN_NUMBERS) }
  if (draw(own, ONCE_IN) > 0) return null
  return ideas[(times - THINKS_AFTER) % ideas.length]
}

/** How often each was beaten, with the lord of this part, if it has fallen. */
export const beatenIn = ({ beaten, castle, way, ending }: Run): Beaten => {
  if (!way && ending !== "won") return beaten
  const { template } = castle.rooms[castle.boss]
  return { ...beaten, [template]: (beaten[template] ?? 0) + 1 }
}

/** How many times as much a lord leaves behind. */
export const payOfIdea = ({ idea, at, castle }: Run): number =>
  idea && at === castle.boss ? PAYS : 1
