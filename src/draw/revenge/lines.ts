import type { Revenge } from "@/src/sim/revenge/revenge"
import { firstName } from "../firstName"
import { lordLooks } from "../lords"
import { deedName } from "./names"

/*
 * What a lord says to the family of an heir that it has felled: see `lords/`. What it did stands below, in large letters: each of these goes on with that.
 */

/** The same for this heir and that one each time, and others for the next. */
const pick = (lines: readonly string[], of: string) => {
  const sum = [...of].reduce((all, letter) => all + letter.charCodeAt(0), 0)
  return lines[sum % lines.length]
}

/** Its line, and what it is about to do. */
export const comesLine = (
  { victim, opening }: Revenge,
  heir: string,
): Readonly<{ says: string; deed: string }> => {
  const { by, attack, name } = victim
  const deed = `${deedName(by, opening)}!`
  const says =
    opening === attack
      ? pick(lordLooks[by].says.comes, name + heir)
      : // That can't be done yet, and it says so.
        `# got my ${deedName(by, attack)}. For you, my`
  return { says: says.replaceAll("#", firstName(name)), deed }
}

export const pleasedLine = ({ victim }: Revenge, heir: string): string =>
  pick(lordLooks[victim.by].says.pleased, victim.name + heir).replaceAll(
    "#",
    firstName(victim.name),
  )

export const triumphLine = ({ victim }: Revenge): string =>
  `For ${firstName(victim.name)}!`
