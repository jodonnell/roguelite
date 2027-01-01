import { type FoeName, foes } from "@/src/sim/foes"
import type { Luck } from "@/src/sim/lucky/luck"
import type { Saying } from "@/src/sim/lucky/lucky"

/*
 * All that is said by the lucky one, of it, and once it is beaten. It was never any
 * good at this, and knows it.
 */

type Worn = Pick<Luck, "hats" | "isClaim">
type Line = string | ((name: string) => string)

const firstOf = (name: string) => name.split(" ")[0]

/** With more than one hat on, it has begun to believe in itself. */
const BOLD: Readonly<Partial<Record<Saying | "three", readonly Line[]>>> = {
  struts: [
    "Two hats! Two!",
    "I do this for a living now.",
    "Who's next? Nobody? Thought so.",
    "Autographs later, please.",
  ],
  gasps: [
    "Another one? Take a number!",
    "Come on then! ...No, wait, don't!",
    "Ha! I've done this twice! ...RUN!",
    "You again! You all look the same!",
  ],
  cornered: [
    "*pant* You'd make a nice third.",
    "*pant* I've won this before. Twice!",
    "*pant* Mind the hats.",
  ],
  three: [
    "Three hats. THREE. I'm a hat rack of doom!",
    "I ran out of head. Worth it.",
    "They named a cake after me!",
  ],
}

const PLAIN: Readonly<Record<Saying, readonly Line[]>> = {
  struts: [
    "...and then I said: BOO!",
    "Who's the best? I'm the best.",
    "It was nothing. One blow!",
    "Does this hat say “hero”?",
    "No autographs. Well... one.",
    (name) => `${name} never saw me coming!`,
  ],
  gasps: [
    "YOU?! But I...",
    "There are MORE of you?!",
    "Oh no. The whole FAMILY?",
    "I can explain the hat!",
    "I thought you were an only child!",
    "That's... a very familiar nose.",
  ],
  again: [
    "Still YOU?!",
    "Don't you have a home?",
    "Oh, come ON!",
    "I moved house for this!",
  ],
  runs: [
    "Not the face!",
    "Nobody home!",
    "Excuse me! Pardon me!",
    "I left the oven on!",
    "Bye! Lovely meeting you!",
  ],
  stumbles: ["Oof!", "Who put that floor there?", "My knee!", "I meant that!"],
  ouch: [
    "OW! Mind the hat!",
    "Hey! That's my good side!",
    "I bruise easily!",
    "That's going in my diary!",
  ],
  waits: [
    "Is it gone?",
    "...Hello?",
    "Too slow! Please stay slow!",
    "Did I win? I think I won.",
  ],
  shouts: [
    "There's nobody in here!",
    "This room is taken!",
    "It went the other way!",
    "You can keep the coins!",
  ],
  cornered: [
    "*pant* ...fine. FINE!",
    "*pant* Can we... talk?",
    "*pant* I did it once. I think.",
    "*pant* No more doors. Typical.",
  ],
  blind: [
    "Who turned off the lights?!",
    "I can't see! Is that me?",
    "The hat! It's eating me!",
    "Stand still, I'm over here!",
  ],
  triumphs: [
    "I... did it AGAIN?",
    "Did everybody SEE that?!",
    "I'll need a bigger head.",
  ],
}

/** It was only standing nearby, and hopes that nobody asks. */
const CLAIMS: readonly Line[] = [
  "That was me. Definitely.",
  "Yes, yes. All my own work.",
  "I was THERE. Basically I did it.",
]

const say = (lines: readonly Line[], pick: number, name: string): string => {
  const line = lines[pick % lines.length]
  return typeof line === "string" ? line : line(name)
}

const linesFor = (what: Saying, { hats, isClaim }: Worn) => {
  if (what === "struts" && hats.length > 2) return BOLD.three
  if (hats.length > 1 && BOLD[what]) return BOLD[what]
  return what === "struts" && isClaim ? CLAIMS : undefined
}

export const lineOf = (what: Saying, pick: number, worn: Worn): string => {
  const name = firstOf(worn.hats.at(-1)?.name ?? "")
  return say(linesFor(what, worn) ?? PLAIN[what], pick, name)
}

const TENDER: readonly Line[] = [
  (name) => `There you are, ${name}.`,
  (name) => `Come on, ${name}. Let's go and see the rest.`,
  (name) => `I've got you, ${name}.`,
  (name) => `It still fits nobody but ${name}.`,
]

/** What the hero says with the hat in its hands. */
export const tenderLine = (pick: number, { hats }: Worn): string =>
  hats.length > 1
    ? `All ${hats.length} of you. Let's go.`
    : say(TENDER, pick, firstOf(hats[0]?.name ?? ""))

const called = (kind: FoeName) => foes[kind].name
const withA = (name: string) => `${/^[AEIOU]/.test(name) ? "An" : "A"} ${name}`

/** What is said of it at the start of a run, if there is one. */
export const rumor = ({ kind, hats, isClaim }: Luck, pick: number): string => {
  if (!kind || hats.length === 0) return ""
  const who = called(kind)
  const name = firstOf(hats[hats.length - 1].name)
  if (hats.length > 2) return `Three hats. One ${who}. Enough is enough.`
  if (hats.length > 1) return `That ${who} has two of your hats now.`
  if (isClaim) return `${withA(who)} says it got ${name}. It has the hat on.`
  const lines = [
    `${withA(who)} goes about in ${name}'s hat.`,
    `${withA(who)} has ${name}'s hat on. And the purse.`,
    `${withA(who)} got lucky with ${name}. It won't stop telling.`,
  ]
  return lines[pick % lines.length]
}

/** On the page of who has just fallen, where the gold is told of. */
export const halfLine = ({ kind, hats }: Luck): string | null =>
  !kind || hats.length === 0
    ? null
    : `But ${withA(called(kind)).replace(/^A/, "a")} ran off with half of it, and the hat`

/** On the page of whoever got a hat back. */
export const backLine = (name: string, from: FoeName): string => {
  const who = called(from)
  return `Got ${firstOf(name)}'s hat back from ${withA(who).replace(/^A/, "a")}`
}
