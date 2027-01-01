import type { Feller } from "@/src/sim/feller"
import { foes } from "@/src/sim/foes"
import { isLord, type LordName } from "@/src/sim/lords"
import { deedOf } from "@/src/sim/revenge/memory"
import { lordLooks } from "../lords"
import type { Deed } from "../lords/look"

/*
 * What everybody in the castle calls the attacks of the lords: by what one sees. The
 * page after a run, and the lord itself, call each by the same name. Those names are in
 * the files of the lords: see `lords/`.
 */

const nameOf = (by: LordName, attack: string): Deed =>
  (lordLooks[by].deeds as Readonly<Record<string, Deed>>)[attack]

/** What it is called. */
export const deedName = (by: LordName, attack: string): string =>
  nameOf(by, attack)[1]

/** What one calls a lord in the middle of a sentence. */
export const lordName = (by: LordName): string => {
  const { name } = foes[by]
  return lordLooks[by].isOwnName ? name : `the ${name}`
}

/** What a lord did to somebody, if it was one: the page after a run begins with it. */
export const deedLine = (by: Feller | null): string | null => {
  const deed = deedOf(by)
  if (!deed || !isLord(deed.by)) return null
  const [did, what] = nameOf(deed.by, deed.attack)
  return `${did} by the ${what} of ${lordName(deed.by)}.`
}
