import type { LordName } from "@/src/sim/revenge/attacks"
import type { Revenge } from "@/src/sim/revenge/revenge"
import { firstName } from "../firstName"
import { deedName } from "./names"

/*
 * What a lord says to the family of an heir that it has felled, with # for that one's
 * name. What it did stands below, in large letters: each of these goes on with that.
 */

type Voice = Readonly<{
  comes: readonly string[]
  /** It has hit again. */
  pleased: readonly string[]
}>

const VOICES: Readonly<Record<LordName, Voice>> = {
  tollcrab: {
    comes: [
      "# didn't care for my",
      "# paid in full. It was my",
      "Same toll as #. One",
    ],
    pleased: ["Toll paid. Next!", "It runs in the family!"],
  },
  huffkin: {
    comes: [
      "Knew a #, once. Then came my",
      "# never saw it coming: my",
      "By request of the late #, my",
    ],
    pleased: ["Ha! Still got it!", "Hear that, Dame? An encore!"],
  },
  treble: {
    comes: [
      "# fainted at my",
      "For #, who can't be here: my",
      "# was so moved by my",
    ],
    pleased: ["Brava, me!", "They always fall for it."],
  },
  eiderdowager: {
    comes: [
      "Poor # slept right through my",
      "# was no match for my",
      "You have #'s nose. Mind my",
    ],
    pleased: ["Sleep tight, dear.", "Another one tucked in!"],
  },
  hundredwight: {
    comes: [
      "# made light of my",
      "# is still under my",
      "# said it couldn't hurt. My",
    ],
    pleased: ["Hm. Still works.", "You people are so flat."],
  },
  stenotaph: {
    comes: [
      "See under #: my",
      "#, deceased. Cause: my",
      "As I wrote of #: one",
    ],
    pleased: ["Ditto.", "See above."],
  },
  nobody: {
    comes: [
      "Nobody misses #. Here is my",
      "Who got #? Nobody, with my",
      "Nobody told # about my",
    ],
    pleased: ["Nobody's perfect.", "Nobody is sorry."],
  },
}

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
      ? pick(VOICES[by].comes, name + heir)
      : // That can't be done yet, and it says so.
        `# got my ${deedName(by, attack)}. For you, my`
  return { says: says.replaceAll("#", firstName(name)), deed }
}

export const pleasedLine = ({ victim }: Revenge, heir: string): string =>
  pick(VOICES[victim.by].pleased, victim.name + heir)

export const triumphLine = ({ victim }: Revenge): string =>
  `For ${firstName(victim.name)}!`
