import type { FoeName } from "./foes"
import type { Ancestor } from "./legacy"

/*
 * Who of a family is remembered once one of them has won: it is too large to tell of
 * everybody, and nobody is left out of the window.
 */

type Family = readonly Ancestor[]

/** In which part each of the lords is. */
export const LORDS: Partial<Record<FoeName, number>> = {
  tollcrab: 0,
  butlerfly: 0,
  treble: 1,
  huffkin: 1,
  insomniarch: 1,
  eiderdowager: 2,
  tallboyar: 2,
  hundredwight: 3,
  bridegone: 3,
  stenotaph: 4,
  notarantula: 4,
}

export const isLost = ({ hasWon, cameHome }: Ancestor): boolean =>
  !hasWon && !cameHome

const fellerOf = ({ felledBy }: Ancestor): FoeName | null =>
  felledBy?.type === "foe" ? felledBy.kind : null

/** Those who went after the last win before this one. The winner is the last of them. */
export const sinceLastWin = (family: Family): Family => {
  const before = family.slice(0, -1).findLastIndex(({ hasWon }) => hasWon)
  return family.slice(before + 1)
}

const isOfLord = (one: Ancestor) => {
  const feller = fellerOf(one)
  return !!feller && (feller in LORDS || feller === "vespergilt")
}

/** How much one adds to what was told already. */
const worthOf = (one: Ancestor, told: Family): number => {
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
export const remembered = (family: Family, most: number): Family => {
  const lost = family.filter(isLost)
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
  { part = 0, lords = 0, hasWon, cameHome }: Ancestor,
  of: number,
): boolean => {
  const last = hasWon ? part : part - 1
  // Whoever went home may have had the way into the next part open before it.
  const first = last - lords + 1 + (cameHome ? 1 : 0)
  return of >= first && of <= last
}

/** Who got the better of the lord that felled this one, if anybody has. */
export const avengerOf = (family: Family, lost: Ancestor): Ancestor | null => {
  const feller = fellerOf(lost)
  if (!feller) return null
  const after = family.slice(family.indexOf(lost) + 1)
  const part = LORDS[feller]
  const found =
    feller === "vespergilt"
      ? after.find(({ hasBeatenHunter }) => hasBeatenHunter)
      : after.find((one) => part !== undefined && hasBeaten(one, part))
  return found ?? null
}
