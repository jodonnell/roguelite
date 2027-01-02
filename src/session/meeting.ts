import { champions } from "@/src/sim/champions"
import type { FoeName } from "@/src/sim/foes"
import { parts } from "@/src/sim/parts"

/*
 * Which monster one wants to meet: the page that shows all of them, and the keys that
 * lead from one to the next in the middle of a fight.
 */

/** A kind of monster, or the champion of its kind. */
export type Monster = Readonly<{ kind: FoeName; isChampion: boolean }>
export type Meeting = Monster & Readonly<{ part: number; count: 1 | 3 }>
type One = Omit<Meeting, "count">

/** Whether an earlier part has it already. */
const isKnown = (kind: FoeName, part: number) =>
  parts.slice(0, part).some(({ foes }) => foes?.includes(kind))

/** All that are at home in each part, each with its champion right after it, and each once. */
export const monsterRows: readonly (readonly One[])[] = parts.map(
  ({ foes = [] }, part) =>
    foes
      .filter((kind) => !isKnown(kind, part))
      .flatMap((kind) => [
        { kind, part, isChampion: false },
        ...(champions[kind] ? [{ kind, part, isChampion: true }] : []),
      ]),
)
const all = monsterRows.flat()

export const isSame = (one: Monster, other: Monster) =>
  one.kind === other.kind && one.isChampion === other.isChampion

export type MeetingDesk = Readonly<{
  /** The one that is chosen. */
  readonly at: One
  /** What a press gives now: who has just met one of them meets three. */
  readonly next: Meeting
  move: (right: number, down: number) => void
  pointAt: (one: Monster) => void
  /** Meets the one that is chosen. */
  take: () => Meeting
  /** Meets the next of all, or the one before. */
  turn: (by: number) => Meeting
}>

export const createMeetingDesk = (): MeetingDesk => {
  let at = all[0]
  let last: Meeting | null = null

  const around = <Item>(list: readonly Item[], now: number, by: number) =>
    list[(now + by + list.length) % list.length]
  const meet = (meeting: Meeting) => {
    last = meeting
    return meeting
  }
  const nextOf = (): Meeting => ({
    ...at,
    count: last && isSame(last, at) && last.count === 1 ? 3 : 1,
  })
  /** The place of a monster in its row, whether those before it have champions or not. */
  const columnOf = ({ kind, part }: One) => parts[part].foes?.indexOf(kind) ?? 0

  return {
    get at() {
      return at
    },
    get next() {
      return nextOf()
    },
    move(right, down) {
      if (down) {
        const row = around(monsterRows, at.part, down)
        const kinds = row.filter(({ isChampion }) => !isChampion)
        const { kind } = kinds[Math.min(columnOf(at), kinds.length - 1)]
        const isIt = (one: One) => one.kind === kind
        at = row.findLast(
          (one) => isIt(one) && (at.isChampion || !one.isChampion),
        )!
      }
      if (right) {
        const row = monsterRows[at.part]
        at = around(row, row.indexOf(at), right)
      }
    },
    pointAt(one) {
      at = all.find((other) => isSame(one, other)) ?? at
    },
    take: () => meet(nextOf()),
    turn(by) {
      at = around(all, all.indexOf(at), by)
      return meet({ ...at, count: 1 })
    },
  }
}
