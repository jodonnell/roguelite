import { foes } from "@/src/sim/foes"
import type { GivesUp } from "@/src/sim/foes/foe"
import { isAfterLucky } from "@/src/sim/lucky/lucky"
import type { Hoard } from "@/src/sim/hunter/hoard"
import type { Run } from "@/src/sim/state"

/*
 * All that is said of the hunter and of what it holds, and what it says itself. It is
 * rude, as rich people are, but it isn't cruel.
 */

const NAME = foes.vespergilt.name

/** A sum of gold, as one writes it. */
const sum = (gold: number) => gold.toLocaleString("en-US")

/** Its name over its health, with what there is to win. */
export const barLine = ({ hoard }: Pick<Run, "hoard">): string =>
  hoard.gold > 0 ? `${NAME}, with ${sum(hoard.gold)} of your gold` : NAME

/** On the page after a fall, below what it took. */
export const takenLine = (gold: number): string =>
  gold > 0
    ? `It has your ${sum(gold)} gold now. Beat it to get it back.`
    : "You had no gold, so it took your hat."

/** What it does, for whoever has never met it. */
export const HUNTS = "hunts for gold"

/** What is said before a run, for as long as it holds something. */
export const reminder = ({ gold }: Hoard, hasMet: boolean): string => {
  if (gold === 0) return ""
  return hasMet
    ? `${NAME} still has ${sum(gold)} of your gold`
    : `${NAME} ${HUNTS}, and has ${sum(gold)} of yours. Beat it to get it back`
}

/** On the page of whoever has beaten it. */
export const wonBackLine = (gold: number): string =>
  gold > 0
    ? `You took ${sum(gold)} gold back from ${NAME.replace("The", "the")}`
    : `You beat ${NAME.replace("The", "the")}`

const firstOf = (name: string) => name.split(" ")[0]

/** What the chronicle counts. */
export const countLine = ({ taken, returned }: Hoard): string => {
  if (taken === 0) return ""
  const took = `${NAME} took ${sum(taken)} gold`
  const last = returned.at(-1)
  if (!last) return `${took}, and still has it`
  const names = new Set(returned.map(({ name }) => firstOf(name)))
  const back = returned.reduce((all, { gold }) => all + gold, 0)
  const who =
    names.size === 1
      ? firstOf(last.name)
      : names.size === 2
        ? [...names].join(" and ")
        : `${firstOf(last.name)} and ${names.size - 1} others`
  return `${took}.\n${who} took ${sum(back)} back`
}

/** Why it goes, in its own words: as it gives up, and to whoever finds it so. */
const GOES: Readonly<Record<GivesUp, readonly [now: string, later: string]>> = {
  hurt: ["Ow! Enough!", "Still sore!"],
  lost: ["Out of breath!", "Still out of breath!"],
  lord: ["Not in there!", "Still out of breath!"],
  lucky: ["One chase at a time!", "One chase at a time!"],
}

export const goesLine = ({
  hunter,
  lucky,
}: Pick<Run, "hunter" | "lucky">): string => {
  const why = isAfterLucky({ lucky }) ? "lucky" : (hunter?.gaveUp ?? "lost")
  // It has only just come to that.
  return GOES[why][(hunter?.steps ?? 0) > 1 ? 1 : 0]
}

/** Of one that it has killed. Each says what it did, or what it will do. */
const ABOUT: readonly ((name: string) => string)[] = [
  (name) => `${name} ran faster than you.`,
  (name) => `${name} fought harder.`,
  (name) => `I got ${name}. You are next.`,
  (name) => `I have ${name}'s gold. Now yours.`,
  (name) => `${name} ran, too. I was faster.`,
  (name) => `${name} paid. Now you pay.`,
  (name) => `I took ${name}'s things. I want yours.`,
]
const CALLED = "You rang?"
/** One meeting in so many has it say something. */
const SELDOM = 3

type Taunted = Pick<Run, "hoard" | "hunter" | "heir">

/** What it says as it comes in, if it says anything: always the same in one run. */
export const tauntOf = ({ hoard, hunter, heir }: Taunted): string => {
  const { kept, taken, felled } = hoard
  if (hunter?.isCalled) return CALLED
  // By chance, but without a die: nothing else in the run may change by it.
  const chance = taken + felled * 7 + heir.name.length * 5
  if (kept.length === 0 || chance % SELDOM !== 0) return ""
  const turn = Math.floor(chance / SELDOM)
  const { name } = kept[turn % kept.length]
  return ABOUT[turn % ABOUT.length](firstOf(name))
}
