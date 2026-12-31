import type { Spell } from "./spell"
import { springCabbage } from "./springCabbage"

/** Every spell that can be found. */
export const spells = {
  springCabbage,
} satisfies Record<string, Spell>

export type SpellName = keyof typeof spells
