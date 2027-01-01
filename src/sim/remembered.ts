import type { FoeName } from "./foes"
import type { Gone } from "./guild"
import { lordOf } from "./lords"

/*
 * Who of a guild is remembered once one of them has won: it is too large to tell of
 * everybody, and nobody is left out of the window.
 */

type Ringers = readonly Gone[]

export const isLost = ({ hasWon, cameHome }: Gone): boolean =>
  !hasWon && !cameHome

const fellerOf = ({ felledBy }: Gone): FoeName | null =>
  felledBy?.type === "foe" ? felledBy.kind : null

/** Those who went after the last win before this one. The winner is the last of them. */
export const sinceLastWin = (ringers: Ringers): Ringers => {
  const before = ringers.slice(0, -1).findLastIndex(({ hasWon }) => hasWon)
  return ringers.slice(before + 1)
}

const isOfLord = (one: Gone) => {
  const feller = fellerOf(one)
  return (
    !!feller && (lordOf(feller)?.part !== undefined || feller === "vespergilt")
  )
}

/** How much one adds to what was told already. */
const worthOf = (one: Gone, told: Ringers): number => {
  const isNew = (way: "quirk" | "hero") =>
    told.every((other) => other[way] !== one[way])
  const fell = JSON.stringify(one.felledBy)
  const fellAnew = told.every(
    (other) => JSON.stringify(other.felledBy) !== fell,
  )
  return (
    (one.part ?? 0) +
    (isOfLord(one) ? 4 : 0) +
    (isNew("quirk") ? 3 : 0) +
    (fellAnew ? 2 : 0) +
    (isNew("hero") ? 2 : 0)
  )
}

/**
 * At most so many of those who were lost, in the order in which they went: the first,
 * the last, and between them those with the most to tell.
 */
export const remembered = (ringers: Ringers, most: number): Ringers => {
  const lost = ringers.filter(isLost)
  if (lost.length <= most) return lost
  const told = [lost[0], lost[lost.length - 1]].slice(0, most)
  while (told.length < most) {
    const [best] = lost
      .filter((one) => !told.includes(one))
      .map((one) => ({ one, worth: worthOf(one, told) }))
      .sort((a, b) => b.worth - a.worth)
    told.push(best.one)
  }
  return lost.filter((one) => told.includes(one))
}

/** Whether it has certainly beaten the lord of this part. */
const hasBeaten = (
  { part = 0, lords = 0, hasWon, cameHome }: Gone,
  of: number,
): boolean => {
  const last = hasWon ? part : part - 1
  // Whoever went home may have had the way into the next part open before it.
  const first = last - lords + 1 + (cameHome ? 1 : 0)
  return of >= first && of <= last
}

/** Who got the better of the lord that felled this one, if anybody has. */
export const avengerOf = (ringers: Ringers, lost: Gone): Gone | null => {
  const feller = fellerOf(lost)
  if (!feller) return null
  const after = ringers.slice(ringers.indexOf(lost) + 1)
  const part = lordOf(feller)?.part
  const found =
    feller === "vespergilt"
      ? after.find(({ hasBeatenHunter }) => hasBeatenHunter)
      : after.find((one) => part !== undefined && hasBeaten(one, part))
  return found ?? null
}
