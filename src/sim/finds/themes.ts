import type { Run } from "@/src/sim/state"
import { findOf } from "./index"

/**
 * Finds go in five directions, so that two or three that go in the same one make a run
 * of their own.
 */
export type Theme = "fire" | "crits" | "thorns" | "spells" | "helpers"

/** What all finds of a direction gain by each further one. */
const GAINS = {
  /** Of what a burn takes. */
  fire: 0.5,
  /** Of what a blow does, on top of what a crit has. */
  crits: 0.5,
  /** Of a wound, which is taken away. */
  thorns: 0.15,
  /** Of what a hit brings a spell. */
  spells: 0.25,
  /** Of what they do to a foe. */
  helpers: 0.4,
} as const

/** What all of them gain by those beyond the first. */
export const gainOf = (
  { finds }: Pick<Run, "finds">,
  theme: keyof typeof GAINS,
): number => {
  const count = finds.has.filter((name) => findOf(name).theme === theme).length
  return GAINS[theme] * Math.max(0, count - 1)
}
