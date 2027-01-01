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
    pleased: ["Paid, just like #. Next!", "First #, now you!"],
  },
  huffkin: {
    comes: [
      "Knew a #, once. Then came my",
      "# never saw it coming: my",
      "By request of the late #, my",
    ],
    pleased: ["Ha! Just like #!", "Dame! It worked again!"],
  },
  treble: {
    comes: [
      "# fainted at my",
      "For #, who can't be here: my",
      "# was so moved by my",
    ],
    pleased: ["Brava, me! Just like #!", "# fell for it, too."],
  },
  eiderdowager: {
    comes: [
      "Poor # slept right through my",
      "# was no match for my",
      "You have #'s nose. Mind my",
    ],
    pleased: ["Say good night to #, dear.", "Just like #, dear."],
  },
  hundredwight: {
    comes: [
      "# made light of my",
      "# is still under my",
      "# said it couldn't hurt. My",
    ],
    pleased: ["Hm. Just like #.", "Flat. It was the same with #."],
  },
  bridegone: {
    comes: [
      "# wouldn't take no. It took my",
      "# caught up with me. And with my",
      "I told #, and I tell you: mind my",
    ],
    pleased: ["I did say no to #, too.", "Tell #: it isn't you, it's me."],
  },
  notarantula: {
    comes: [
      "# was left a great deal. Above all my",
      "To the heirs of #: one",
      "As read to #: one",
    ],
    pleased: ["I still have #'s copy.", "# didn't read it either."],
  },
  insomniarch: {
    comes: [
      "I heard #. Then they heard my",
      "# was loud, too. Shh. My",
      "# is asleep now. That was my",
    ],
    pleased: ["# slept so well after that.", "Tell # I envy them."],
  },
  butlerfly: {
    comes: [
      "# sent nothing back. Here is my",
      "# had seconds of my",
      "Compliments of #: my",
    ],
    pleased: ["# didn't finish, either.", "I laid a place next to #."],
  },
  stenotaph: {
    comes: [
      "See under #: my",
      "#, deceased. Cause: my",
      "As I wrote of #: one",
    ],
    pleased: ["#, ditto.", "See above, under #."],
  },
  nobody: {
    comes: [
      "Nobody misses #. Here is my",
      "Who got #? Nobody, with my",
      "Nobody told # about my",
    ],
    pleased: ["Nobody did that to #, too.", "Nobody is sorry."],
  },
  tallboyar: {
    comes: [
      "# is in the third drawer. My",
      "# is filed under lost socks. My",
      "I still have #'s hat. And my",
    ],
    pleased: ["Away with you. Next to #.", "You'll fold, just like #."],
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
  pick(VOICES[victim.by].pleased, victim.name + heir).replaceAll(
    "#",
    firstName(victim.name),
  )

export const triumphLine = ({ victim }: Revenge): string =>
  `For ${firstName(victim.name)}!`
