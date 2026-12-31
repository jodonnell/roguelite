import type { Run } from "@/src/sim/state"
import { type FindName, findOf } from "./index"

/*
 * Finds go in six directions. Each further one of the same direction makes all of
 * them stronger, so that two or three of them make a run of their own.
 */

export type Theme =
  "fire" | "crits" | "thorns" | "spells" | "helpers" | "crowds"

/** What all finds of a direction gain by each further one. */
const GAINS = {
  /** Of what a burn takes. */
  fire: 0.5,
  /** Of what a blow does, on top of what a crit has. */
  crits: 0.5,
  /** Of a wound, which is taken away. */
  thorns: 0.15,
  /** Of what a hit brings a found spell. */
  spells: 0.25,
  /** Of what helpers take. */
  helpers: 0.4,
  /** Of what others feel of a blow. */
  crowds: 0.4,
} as const satisfies Record<Theme, number>

type Telling = Readonly<{
  name: string
  /** What comes of having one more of them. */
  more: string
}>

const percent = (part: number) => `${Math.round(part * 100)}%`

/** What each direction is called, and what its finds do for each other. */
export const themes: Readonly<Record<Theme, Telling>> = {
  fire: { name: "Fire", more: `Burn damage +${percent(GAINS.fire)}` },
  crits: { name: "Crits", more: `Crit damage +${percent(GAINS.crits)}` },
  thorns: { name: "Thorns", more: `Damage taken -${percent(GAINS.thorns)}` },
  spells: { name: "Spells", more: `Spell charge +${percent(GAINS.spells)}` },
  helpers: {
    name: "Helpers",
    more: `Helper damage +${percent(GAINS.helpers)}`,
  },
  crowds: {
    name: "Crowds",
    more: `Damage to others +${percent(GAINS.crowds)}`,
  },
}

/** How many finds of a direction are in the bag. */
export const countOfTheme = (has: readonly FindName[], theme: Theme): number =>
  has.filter((name) => findOf(name).theme === theme).length

/** What all of them gain by those beyond the first. */
export const gainOf = ({ finds }: Pick<Run, "finds">, theme: Theme): number =>
  GAINS[theme] * Math.max(0, countOfTheme(finds.has, theme) - 1)
